import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {AuthoringStore039,PROJECT039,IDENTITY039} from '../authoring039-store.js';

const sync='poc_authoring_sync256',bootstrap='poc_bootstrap039';
const hash=text=>createHash('sha256').update(text).digest('hex');
const cards=[{source_id:12,name:'첫 카드',description:'①: ”카드”를 고른다.\n②: 1장 드로우한다.'},{source_id:21,name:'둘째 카드'}];
const row={entity_type:'deck',entity_id:'deck',version:1,state:'saved',issues:[],content:{name:'저장 덱',main:[],extra:[]}};
const turns={deck_rules035:{},opponents:{},starters:{},content022:{},meta017:{},characters:[],shop_rules:{}};

function fixture(){
  const remote={revision:1,cards,row,canEdit:true,calls:[],user:'editor',mutateDelta:null,beforeRead:null,rpcError:null};
  const session=()=>({user:{id:remote.user}});
  const client={auth:{getSession:async()=>({data:{session:session()}})},rpc:async(name,args)=>{
    const call={name,args};remote.calls.push(call);
    await remote.beforeRead?.(call);
    const project_revision=remote.revision,permissions={can_edit:remote.canEdit};
    const payload={catalog:remote.cards,...turns},payload_json=JSON.stringify(payload);
    const identity={schema:1,kind:'unified039-bootstrap',project_id:PROJECT039,view:'authoring',project_revision,permissions};
    const game={schema:1,kind:'poc-unified-game039',authoring_revision:project_revision,game_revision:project_revision,metadata_revision:String(project_revision),identity:IDENTITY039,source_fingerprint:hash(payload_json)};
    const full={...identity,unchanged:false,authoring:permissions.can_edit?{entities:[remote.row]}:null,game:{...game,payload_json}};
    if(name===bootstrap)return {data:full};
    assert.equal(name,sync);
    if(remote.rpcError)return {error:remote.rpcError};
    if(args.p_known_parts===null){
      const data=args.p_known_revision===project_revision?{...identity,unchanged:true,authoring:null,game:null}:
        {schema:1,kind:'unified039-authoring-probe256',project_revision,permissions};
      call.reply=data;return {data};
    }
    const known=args.p_known_parts;
    const fields={...full,game,authoring:permissions.can_edit?{}:null};
    const source=[...Object.entries(fields).map(([k,v])=>[`b:${k}`,v]),
      ...Object.entries(turns).map(([k,v])=>[`g:${k}`,v]),...remote.cards.map(card=>[`c:${card.source_id}`,card])];
    if(permissions.can_edit)source.push(['e:0',[remote.row]]);
    const entries=source.map(([key,value])=>{const body=JSON.stringify(value);return [key,hash(body),body];});
    const keys=new Set(entries.map(part=>part[0]));
    const data={schema:1,kind:'unified039-authoring-parts256',base_revision:args.p_known_revision,project_revision,permissions,
      changed:entries.filter(([key,digest])=>known[key]!==digest),removed:Object.keys(known).filter(key=>!keys.has(key)),payload_keys:Object.keys(payload)};
    remote.mutateDelta?.(data);call.reply=data;return {data};
  }};
  const readCache=new Map(),writes=[];
  let didWrite;
  const snapshotCache={read:async key=>readCache.get(key),clear:async key=>readCache.delete(key),write:async(key,record,stillCurrent)=>{
    if(stillCurrent()){readCache.set(key,structuredClone(record));writes.push(record);didWrite?.();}
  }};
  const nextWrite=()=>new Promise(resolve=>{didWrite=resolve;});
  const create=(options={})=>new AuthoringStore039({client,cacheScope:'https://db.project.example',snapshotCache,storage:null,crypto:webcrypto,pollMs:0,events:{},...options});
  return {remote,readCache,writes,nextWrite,create,session};
}

test('persisted cards hydrate on a small unchanged response after live authorization',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  assert.deepEqual(f.remote.calls[0].args,{p_known_revision:null,p_known_parts:{}});
  assert.deepEqual(first.snapshot().gamePayload.catalog,cards);

  let probeStarted,releaseProbe;
  const started=new Promise(resolve=>{probeStarted=resolve;});
  const blocked=new Promise(resolve=>{releaseProbe=resolve;});
  f.remote.beforeRead=async()=>{probeStarted();await blocked;};
  const second=f.create();t.after(()=>second.stop());
  const reentry=second.start();await started;
  assert.equal(second.snapshot().canEdit,false);assert.equal(second.snapshot().bootstrap,null);
  releaseProbe();await reentry;
  assert.equal(second.snapshot().canEdit,true);assert.deepEqual(second.snapshot().gamePayload.catalog,cards);
  assert.equal(f.remote.calls.length,2);assert.deepEqual(f.remote.calls[1].args,{p_known_revision:1,p_known_parts:null});
  assert.ok(JSON.stringify(f.remote.calls[1].reply).length<300);
});

test('incremental reentry fetches only changed cards and retains authoring rows',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  f.remote.revision=2;f.remote.cards=[{...cards[0],name:'변경 카드'},cards[1]];
  const second=f.create();t.after(()=>second.stop());
  const updated=f.nextWrite();await second.start();await updated;
  assert.deepEqual(f.remote.calls.map(call=>call.name),[sync,sync,sync]);
  assert.deepEqual(f.remote.calls[1].args,{p_known_revision:1,p_known_parts:null});
  const delta=f.remote.calls[2];
  assert.match(delta.args.p_known_parts['c:21'],/^[a-f0-9]{64}$/);
  assert.deepEqual(delta.reply.changed.map(([key])=>key).filter(key=>key.startsWith('c:')),['c:12']);
  assert.deepEqual(second.snapshot().gamePayload.catalog,f.remote.cards);assert.equal(second.getRow('deck','deck').content.name,row.content.name);
  assert.equal(f.writes.at(-1).revision,2);
  f.remote.revision=3;f.remote.cards=[f.remote.cards[0]];
  const removed=f.nextWrite();await second.refresh();await removed;
  assert.deepEqual(f.remote.calls.at(-1).reply.removed,['c:21']);
  assert.deepEqual(second.snapshot().gamePayload.catalog,f.remote.cards);
});

test('a same-revision permission revoke requires live replacement of authoring fragments',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  f.remote.canEdit=false;
  const views=[],second=f.create();t.after(()=>second.stop());
  second.subscribe(state=>views.push(state));
  const replacement=f.nextWrite();await second.start();await replacement;
  assert.ok(views.every(state=>!state.canEdit&&state.entities.length===0));
  assert.equal(second.snapshot().canEdit,false);assert.equal(second.snapshot().bootstrap.authoring,null);
  assert.deepEqual(f.remote.calls[2].reply.removed,['e:0']);
  assert.equal(f.writes.at(-1).data[3].find(part=>part[0]==='e:0'),undefined);
});

test('corrupt delta falls back to a fresh legacy snapshot',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  f.remote.revision=2;f.remote.cards=[{...cards[0],name:'변경 카드'},cards[1]];
  f.remote.mutateDelta=data=>{const changed=data.changed.find(part=>part[0]==='c:12');changed[2]=changed[2].replace('변경 카드','손상 카드');changed[1]=hash(changed[2]);};
  const second=f.create();t.after(()=>second.stop());
  await second.start();
  assert.deepEqual(f.remote.calls.map(call=>call.name),[sync,sync,sync,bootstrap]);
  assert.deepEqual(f.remote.calls.at(-1).args,{p_view:'authoring',p_known_revision:null});
  assert.deepEqual(second.snapshot().gamePayload.catalog,f.remote.cards);
  assert.equal(f.readCache.size,0);
});

test('separate projects and accounts do not use previous edit caches',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  const otherSite=f.create({cacheScope:'https://db.other.example'});t.after(()=>otherSite.stop());
  const otherSaved=f.nextWrite();await otherSite.start();await otherSaved;
  f.remote.user='another-editor';
  const otherAccountSaved=f.nextWrite();await first.acceptSession(f.session());await otherAccountSaved;
  assert.ok(f.remote.calls.every(call=>call.args.p_known_revision===null));
  assert.equal(f.readCache.size,2);
  await first.acceptSession(null);
  assert.equal(first.snapshot().canEdit,false);assert.equal(f.readCache.size,1);
});

test('a missing delta RPC or unavailable storage still permits a full authorized read',async t=>{
  const f=fixture();f.remote.rpcError={code:'PGRST202',message:'Missing function'};
  const oldServer=f.create();t.after(()=>oldServer.stop());await oldServer.start();
  assert.deepEqual(f.remote.calls.map(call=>call.name),[sync,bootstrap]);
  assert.equal(oldServer.snapshot().canEdit,true);assert.equal(f.readCache.size,0);
  const blockedStorage=f.create({snapshotCache:null});t.after(()=>blockedStorage.stop());await blockedStorage.start();
  assert.deepEqual(f.remote.calls.map(call=>call.name),[sync,bootstrap,bootstrap]);
  assert.deepEqual(blockedStorage.snapshot().gamePayload.catalog,cards);
});

test('a transient sync error leaves the stored fragments available for the next successful probe',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  const second=f.create();t.after(()=>second.stop());
  f.remote.rpcError={code:'57014',message:'statement timeout'};
  await second.start();
  assert.equal(f.readCache.size,1);assert.deepEqual(second.snapshot().gamePayload.catalog,cards);
  f.remote.rpcError=null;await second.refresh();
  assert.deepEqual(f.remote.calls.map(call=>call.name),[sync,sync,bootstrap,sync]);
  assert.deepEqual(f.remote.calls.at(-1).args,{p_known_revision:1,p_known_parts:null});
});

test('a saved deck followed by two 57014 reads stays committed and retries only the read',async t=>{
  const f=fixture(),store=f.create({idleRefreshMs:1,debounceMs:60000});
  t.after(()=>store.stop());
  const cached=f.nextWrite();await store.start();await cached;
  const rpc=store.client.rpc,requests=[],timeout={code:'57014',message:'statement timeout'};
  let failed=true;
  store.client.rpc=async(name,args)=>{
    requests.push(name);
    if(name==='poc_apply_intent039'){
      f.remote.revision=2;
      f.remote.row={...row,version:2,content:{...row.content,name:'수정한 덱'}};
      return {data:{schema:1,kind:'unified039-write-ack',request_id:args.p_intent.request_id,
        applied_revision:2,observed_project_revision:2,game_revision:2,game_source_fingerprint:'0'.repeat(64),
        entities:[f.remote.row]}};
    }
    if(failed)return {error:timeout};
    return rpc(name,args);
  };
  const firstError=new Promise(resolve=>store.subscribe(s=>{if(s.phase==='error')resolve(s);}));
  const saved=store.patch('deck','deck',{name:'수정한 덱'});await store.drain();await saved;
  store.idleTimer.ref();
  const failedRead=await firstError;
  assert.deepEqual(requests,['poc_apply_intent039',sync,bootstrap]);
  assert.match(failedRead.error,/저장은 완료/);
  assert.doesNotMatch(failedRead.error,/저장 요청|같은 요청/);
  assert.equal(failedRead.error,failedRead.sync083.readError);
  assert.equal(failedRead.pending,0);assert.equal(failedRead.writeState,null);
  assert.equal(failedRead.entities[0].content.name,'수정한 덱');
  assert.equal(f.readCache.size,1);
  const retry=store.retry();
  assert.equal(store.phase,'error');assert.equal(store.error,failedRead.error);
  await retry;
  assert.equal(store.phase,'error');assert.equal(store.pendingRevision,2);
  failed=false;await store.retry();
  assert.deepEqual(requests,['poc_apply_intent039',sync,bootstrap,sync,bootstrap,sync]);
  assert.equal(store.phase,'ready');assert.equal(store.pendingRevision,null);
  assert.equal(store.getRow('deck','deck').content.name,'수정한 덱');
  assert.equal(store.snapshot().sync083.savedAt,failedRead.sync083.savedAt);
  assert.equal(store.snapshot().sync083.readError,null);
});

test('retry after an ordinary poll timeout requires a fresh server check even with no pending revision',async t=>{
  const f=fixture(),store=f.create();t.after(()=>store.stop());
  const cached=f.nextWrite();await store.start();await cached;
  const timeout={code:'57014',message:'statement timeout'};
  f.remote.rpcError=timeout;
  f.remote.beforeRead=({name})=>{if(name===bootstrap)throw timeout;};
  const error=new Promise(resolve=>store.subscribe(s=>{if(s.phase==='error')resolve(s);}));
  store.pollOnce170();
  const snapshot=await error;
  assert.match(snapshot.error,/최신 자료/);assert.doesNotMatch(snapshot.error,/저장/);
  assert.equal(store.pendingRevision,null);
  await store.retry();assert.equal(store.phase,'error');assert.equal(store.error,snapshot.error);
  f.remote.rpcError=null;await store.retry();
  assert.deepEqual(f.remote.calls.map(call=>call.name),[sync,sync,bootstrap,sync,bootstrap,sync]);
  assert.equal(store.phase,'ready');assert.equal(store.error,null);
  assert.equal(store.snapshot().sync083.savedAt,null);
});

test('a corrupt stored checksum starts a fresh fragments read',async t=>{
  const f=fixture(),first=f.create();t.after(()=>first.stop());
  const saved=f.nextWrite();await first.start();await saved;
  f.readCache.values().next().value.data[3].find(part=>part[0]==='c:12')[2]='tampered';
  const second=f.create();t.after(()=>second.stop());
  const replacement=f.nextWrite();await second.start();await replacement;
  assert.deepEqual(f.remote.calls.at(-1).args,{p_known_revision:null,p_known_parts:{}});
  assert.deepEqual(second.snapshot().gamePayload.catalog,cards);
});
