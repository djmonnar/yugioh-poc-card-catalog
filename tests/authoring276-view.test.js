import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {AuthoringStore039} from '../authoring039-store.js';
import {createPreviewClient170} from '../authoring170-preview.js';
import {deckOptions041,deckReadiness041} from '../authoring041-decks.js';
import {createAuthoringCache256} from '../authoring256-cache.js';

const render={readOnlyGame:true,readOnlyEntities:true};
const deck=(id,fields={})=>({entity_type:'deck',entity_id:id,version:1,state:'saved',issues:[],
  content:{name:'조이',deck_name:'전사',main:[],extra:[],banlist_enabled:true,...fields}});
async function fixture(t){
  const seed={rows:[deck('one'),deck('two')],catalog:[],characters:[],capabilities:{},
    payload:{catalog:[],deck_rules035:{},opponents:{},starters:{},content022:{},meta017:{},characters:[],shop_rules:{}}};
  const client=createPreviewClient170({seed,crypto:webcrypto});
  const store=new AuthoringStore039({client,storage:null,crypto:webcrypto,pollMs:0,debounceMs:60000,events:{}});
  t.after(()=>store.stop());
  await store.start();
  return {store,client};
}

test('read-only editor projections reuse frozen data and isolate pending edits and acknowledgements',async t=>{
  const {store}=await fixture(t);
  let observed;
  store.subscribe(view=>observed=view,render);
  const initial=store.snapshot(render);
  assert.equal(initial.entities,initial.bootstrap.authoring.entities);
  assert.equal(initial.entities,observed.entities);
  assert.notEqual(initial.entities[0],store.getRow('deck','one'));
  assert.throws(()=>initial.entities[0].content.main.push({source_id:1}),TypeError);
  assert.throws(()=>initial.bootstrap.authoring.entities.splice(1),TypeError);
  await store.refresh();
  assert.equal(store.snapshot(render).entities,initial.entities);
  const saving=store.patch('deck','one',{name:'변경'});
  assert.equal(observed.entities[0].content.name,'변경');
  assert.equal(observed.bootstrap.authoring.entities,initial.entities);
  assert.equal(observed.entities[1],initial.entities[1]);
  assert.throws(()=>observed.entities[0].content.name='오염',TypeError);
  await store.drain();await saving;
  const committed=store.snapshot(render);
  assert.equal(committed.entities[0].content.name,'변경');
  assert.equal(initial.entities[0].content.name,'조이');
  assert.equal(committed.entities[1],initial.entities[1]);
  assert.equal(committed.entities,observed.entities);
  const editable=store.snapshot({readOnlyGame:true});
  editable.entities[0].content.name='별도 작업';
  assert.equal(store.snapshot(render).entities[0].content.name,'변경');
  await store.logout();
  assert.equal(store.snapshot(render).entities.length,0);
  assert.equal(store.snapshot(render).canEdit,false);
});

test('one deck list shares card indexes, recomputes changed alias limits and keeps duplicate labels distinct',()=>{
  const cards=Array.from({length:20},(_,id)=>({source_id:id+1,identity_key:'card'+id,code:id+101,deck_limit:3}));
  const main=cards.map(({source_id,identity_key})=>({source_id,identity_key,count:1}));
  cards[1].alias=cards[0].code;
  const decks=Array.from({length:25},(_,i)=>deck('d'+i,{main,skills:[{kind:'skill',value:i%2}]}));
  let scans=0;
  const observed=new Proxy(cards,{get(array,key){if(key===Symbol.iterator)scans++;return Reflect.get(array,key);}});
  const rows=deckOptions041(decks,{cards:observed});
  assert.equal(scans,1);
  assert.equal(rows.length,decks.length);
  assert.equal(new Set(rows.map(row=>row.variant)).size,2);
  assert.ok(rows.every(row=>row.readiness.ready));
  cards[1].deck_limit=1;
  const after=deckOptions041(decks,{cards:observed});
  assert.equal(scans,2);
  assert.ok(after.every(row=>!row.readiness.ready));
  for(const row of after)assert.deepEqual(row.readiness,deckReadiness041(row.entity,cards));
});

test('an acknowledged revision goes straight to an authorized parts request',async t=>{
  const {store,client}=await fixture(t),requests=[];
  store.syncSnapshot256={revision:1,parts:new Map()};
  store.pendingRevision=2;
  client.rpc=async(name,params)=>{requests.push([name,params]);return {error:{code:'57014',message:'test timeout'}};};
  await assert.rejects(store.readParts256(false,store.generation),/test timeout/);
  assert.deepEqual(requests,[['poc_authoring_sync256',{p_known_revision:1,p_known_parts:{}}]]);
});

test('blocked IndexedDB is retried after the lock clears',async()=>{
  let opens=0;
  const cache=createAuthoringCache256({open(){
    ++opens;
    const req={};
    queueMicrotask(()=>{
      if(opens===1){req.onblocked();return;}
      req.result={transaction(){
        const tx={objectStore(){return {get(){
          const result={result:{revision:8}};
          queueMicrotask(()=>{result.onsuccess();tx.oncomplete();});
          return result;
        }};}};
        return tx;
      }};
      req.onsuccess();
    });
    return req;
  }});
  assert.equal(await cache.read('account'),null);
  assert.equal((await cache.read('account')).revision,8);
  assert.equal(opens,2);
});
