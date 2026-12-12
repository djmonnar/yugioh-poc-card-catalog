import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {AuthoringStore039,PROJECT039,IDENTITY039} from '../authoring039-store.js';

const hash=value=>createHash('sha256').update(value).digest('hex');
const row=(entity_type,entity_id,content)=>({entity_type,entity_id,version:1,state:'saved',issues:[],content});
const editor={user:{id:'editor',email:'editor@example.test'}};
const privateRow=row('recovery_archive','private',{source_key:'hidden-recovery'});
function bootstrap(revision,known,mapRevision,canEdit){
  const config_json=JSON.stringify({schema:1,battle_percent:50,event_percent:20,shop_percent:20,rest_percent:10,elite_percent:20});
  const common={schema:1,kind:'unified039-bootstrap',project_id:PROJECT039,view:'authoring',permissions:{can_edit:canEdit},
    project_revision:revision,unchanged:known===revision,authoring:null,authoring044:null,game:null,
    map_rules052:{schema:1,revision:mapRevision,config_json,sha256:hash(config_json)}};
  if(common.unchanged)return common;
  const payload_json=JSON.stringify({catalog:[{source_id:1,name:'공개 카드 '+revision}],deck_rules035:{},opponents:{},
    starters:{},content022:{},meta017:{},characters:[],shop_rules:{}});
  const deck=row('deck','shared',{deck_name:'공개 덱',main:[],extra:[]});
  return {...common,capabilities:{deck_compositions044:true},identity:IDENTITY039,
    authoring:canEdit?{entities:[privateRow]}:null,
    authoring044:{schema:1,decks:[deck],chapter_roles:[],starter_list:row('starter_list','main',{entries:[{deck_id:'shared'}]})},
    category_groups055:{schema:1,groups:[row('category_group','category-group-test',{name:'분류',categories:[],archived:false})]},
    category_group_order056:{schema:1,entity:row('category_group_order','main',{group_ids:['category-group-test']})},
    game:{schema:1,kind:'poc-unified-game039',game_revision:revision,authoring_revision:revision,metadata_revision:'1',
      payload_json,source_fingerprint:hash(payload_json),identity:IDENTITY039}};
}
function fixture(t){
  const remote={revision:7,map:1,session:null,calls:[],records:new Map(),writes:0};
  const client={auth:{getSession:async()=>({data:{session:remote.session}})},rpc:async(name,args)=>{
    remote.calls.push([name,args.p_known_revision]);
    if(name==='poc_authoring_sync256')return {error:{code:'PGRST202'}};
    assert.equal(name,'poc_bootstrap039');
    assert.equal(args.p_view,'authoring');
    const data=bootstrap(remote.revision,args.p_known_revision,remote.map,Boolean(remote.session));
    await remote.intercept?.(data);
    return {data};
  }};
  const snapshotCache={
    read:async key=>structuredClone(remote.records.get(key)),
    clear:async key=>remote.records.delete(key),
    write:async(key,record,current)=>{
      if(current()&&!(remote.records.get(key)?.revision>record.revision)){
        remote.records.set(key,structuredClone(record));remote.writes++;
      }
    }
  };
  remote.create=(options={})=>{
    const store=new AuthoringStore039({client,crypto:webcrypto,storage:null,pollMs:0,events:{},
      cacheScope:'https://public.example.test',snapshotCache,...options});
    const tasks=[],write=store.cacheGuest277.bind(store);
    store.cacheGuest277=(...args)=>{const task=write(...args);tasks.push(task);return task;};
    store.settle=()=>Promise.all(tasks);
    t.after(()=>store.stop());return store;
  };
  remote.open=async options=>{const store=remote.create(options);await store.start();await store.settle();return store;};
  return remote;
}

test('guest reload needs one live revision check and restores all public sections with live map settings',async t=>{
  const f=fixture(t),first=await f.open(),original=first.snapshot();
  assert.equal(f.writes,1);
  assert.equal(original.canEdit,false);
  assert.deepEqual(original.entities.map(r=>r.entity_type),['category_group','category_group_order']);
  const record=f.records.get(first.guestKey277);
  assert.equal(JSON.parse(record.body)[1].authoring,null);
  assert.equal(record.body.includes('hidden-recovery'),false);
  f.map=2;
  const second=f.create(),started=Promise.withResolvers(),release=Promise.withResolvers();
  f.intercept=async data=>{assert.equal(data.unchanged,true);started.resolve();await release.promise;};
  const reading=second.start();await started.promise;
  assert.equal(second.snapshot().bootstrap,null);
  release.resolve();await reading;await second.settle();
  assert.equal(second.snapshot().bootstrap.mapRules052.revision,2);
  assert.deepEqual(second.snapshot().gamePayload,original.gamePayload);
  assert.deepEqual(second.snapshot().bootstrap.authoring044,original.bootstrap.authoring044);
  assert.deepEqual(second.snapshot().entities,original.entities);
  assert.deepEqual(f.calls,[['poc_bootstrap039',null],['poc_bootstrap039',7]]);
  assert.equal(f.writes,1);
});

test('guest stale revision receives the full current response in the same call and updates its cache',async t=>{
  const f=fixture(t);await f.open();f.revision=8;
  const latest=await f.open();await f.open();await latest.refresh(true);await latest.settle();
  assert.equal(latest.snapshot().gamePayload.catalog[0].name,'공개 카드 8');
  assert.deepEqual(f.calls.map(c=>c[1]),[null,7,8,null]);
  assert.equal(f.writes,3);
});

test('guest cache is isolated from signed-in sessions and other hosts, including logout and delayed responses',async t=>{
  const f=fixture(t),store=await f.open(),guestKey=store.guestKey277;
  await f.open({cacheScope:'https://another.example.test'});
  assert.equal(f.records.size,2);
  const entered=Promise.withResolvers(),release=Promise.withResolvers();
  f.intercept=async()=>{entered.resolve();await release.promise;};
  const old=store.refresh(true);await entered.promise;
  f.intercept=null;
  const login=store.acceptSession(f.session=editor);
  release.resolve();await Promise.all([old,login]);await store.settle();
  assert.equal(f.writes,2);
  assert.equal(store.snapshot().canEdit,true);
  assert.ok(store.getRow('recovery_archive','private'));
  assert.notEqual(store.cacheKey256,guestKey);
  assert.equal(store.guestKey277,null);
  await store.acceptSession(f.session=null);
  assert.equal(store.guestKey277,guestKey);
  assert.equal(store.snapshot().canEdit,false);
  assert.equal(store.getRow('recovery_archive','private'),undefined);
  assert.equal(f.records.get(guestKey).body.includes('hidden-recovery'),false);
  assert.deepEqual(f.calls.slice(-3),[['poc_authoring_sync256',null],['poc_bootstrap039',null],['poc_bootstrap039',7]]);
});

test('guest storage rejects editor replies, private fields, unknown metadata and privileged revision checks',async t=>{
  for(const edit of [data=>{data.permissions.can_edit=true;},data=>{data.authoring={entities:[privateRow]};}]){
    const f=fixture(t);f.intercept=edit;
    const rejected=await f.open();
    assert.equal(rejected.snapshot().bootstrap,null);assert.equal(f.writes,0);
    f.intercept=null;await f.open();f.intercept=edit;
    const refused=await f.open();
    assert.equal(refused.snapshot().bootstrap,null);assert.equal(f.writes,1);
  }
  for(const edit of [data=>{data.user=editor.user;},data=>{data.game.private=true;},
     data=>{data.category_groups055.groups[0].owner='private';},
     data=>{data.authoring044.decks[0].content.management_title='관리용';}]){
    const f=fixture(t);f.intercept=edit;await f.open();assert.equal(f.writes,0);
  }
});

test('truncated, cross-scope, altered and invalid cached snapshots fail closed and self-repair with one full fetch',async t=>{
  for(const mutate of [record=>{delete record.body;},record=>{record.body+=' ';},record=>{record.revision=12345;},
    record=>{const data=JSON.parse(record.body);data[0]='other';record.body=JSON.stringify(data);record.checksum=hash(record.body);},
    record=>{const data=JSON.parse(record.body);data[1].authoring={entities:[privateRow]};record.body=JSON.stringify(data);record.checksum=hash(record.body);},
    record=>{record.body=record.body.replace('공개 카드','변조 카드');record.checksum=hash(record.body);}]){
    const f=fixture(t),first=await f.open();mutate(f.records.get(first.guestKey277));
    const next=await f.open();
    assert.equal(next.snapshot().gamePayload.catalog[0].name,'공개 카드 7');
    assert.equal(next.getRow('recovery_archive','private'),undefined);
    assert.equal(f.calls.filter(([,rev])=>rev!==f.revision).length,2);
    assert.equal(f.writes,2);await f.open();assert.equal(f.calls.at(-1)[1],7);
  }
});

test('unavailable disk does not prevent guest reads and an offline check never presents cached data',async t=>{
  const f=fixture(t);
  const fallback=await f.open({snapshotCache:{read(){throw Error('blocked');},write(){throw Error('quota');}}});
  assert.equal(fallback.snapshot().phase,'ready');assert.equal(f.writes,0);
  const unsupported=await f.open({snapshotCache:null});
  assert.equal(unsupported.snapshot().phase,'ready');assert.equal(f.writes,0);
  await f.open();
  const next=f.create();f.intercept=()=>{throw Error('offline');};
  await assert.rejects(next.start(),/offline/);assert.equal(next.snapshot().bootstrap,null);
  f.intercept=data=>{data.project_revision++;};
  await assert.rejects(f.create().start(),/개정 확인/);assert.equal(f.writes,1);
  f.intercept=null;await f.open();assert.equal(f.calls.at(-1)[1],7);
});
