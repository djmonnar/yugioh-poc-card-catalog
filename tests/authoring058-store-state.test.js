import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {AuthoringStore039,PROJECT039,IDENTITY039} from '../authoring039-store.js';
const clone=structuredClone,hash=value=>createHash('sha256').update(value).digest('hex');
const A='지원-공용',B='효과-드로우',C='효과-버리기';
const payloadText=JSON.stringify({catalog:[],deck_rules035:{},opponents:{opponents:[]},starters:{starters:[]},content022:{},meta017:{},characters:[],shop_rules:{}});

async function groupHarness(t,{initialMembers=[A],initialRevision=50,groupVersion=12}={}){
 const remote={revision:initialRevision,calls:[],requests:new Map(),sqlTimeout:false,annotation:{entity_type:'card_annotation',entity_id:'2420',version:12,state:'saved',issues:[],content:{tags:[],links:[]}},group:{entity_type:'category_group',entity_id:'category-group-pointer-probe',version:groupVersion,state:'saved',issues:[],content:{name:'누르는 중 갱신 검증',categories:[...initialMembers],archived:false}},categories:[...new Set([A,B,C,...initialMembers])].map(name=>({entity_type:'category',entity_id:name,version:1,content:{name,archived:false},state:'saved',issues:[]}))};
 const wire=()=>({schema:1,kind:'unified039-bootstrap',project_id:PROJECT039,view:'authoring',project_revision:remote.revision,unchanged:false,permissions:{can_edit:true},capabilities:{entities:{category_group:{operations:['create','patch']}}},authoring:{entities:[...clone(remote.categories),clone(remote.annotation)]},category_groups055:{schema:1,groups:[clone(remote.group)]},game:{schema:1,kind:'poc-unified-game039',authoring_revision:50,game_revision:50,metadata_revision:'50',identity:IDENTITY039,payload_json:payloadText,source_fingerprint:hash(payloadText)}});
 const client={auth:{getSession:async()=>({data:{session:{user:{id:'pointer-editor'}}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args)=>{
  if(name==='poc_bootstrap039')return {data:wire()};
  const intent=args.p_intent,change=intent.changes[0];remote.calls.push(clone(intent));
  if(remote.sqlTimeout)return {error:{code:'57014',message:'canceling statement due to statement timeout'}};
  if(remote.requests.has(intent.request_id))return {data:clone(remote.requests.get(intent.request_id))};
  const old=change.entity_type==='category_group'?remote.group:remote.annotation;assert.equal(intent.expected_project_revision,remote.revision);assert.equal(change.expected_entity_version,old.version);
  const next={...old,version:++remote.revision,content:{...old.content,...clone(change.fields)}};if(change.entity_type==='category_group')remote.group=next;else remote.annotation=next;
  const ack={schema:1,kind:'unified039-write-ack',request_id:intent.request_id,applied_revision:remote.revision,observed_project_revision:remote.revision,entities:change.entity_type==='category_group'?[]:[clone(next)],category_groups055:{schema:1,groups:change.entity_type==='category_group'?[clone(next)]:[]},game_revision:50,game_source_fingerprint:hash(payloadText)};remote.requests.set(intent.request_id,clone(ack));return {data:ack};
 }};
 const store=new AuthoringStore039({client,storage:null,events:{},crypto:webcrypto,debounceMs:100000,idleRefreshMs:100000,pollMs:0});await store.start();
 t.after(()=>store.stop());return {store,remote};
}

test('rapid group membership saves and canonical ACKs preserve the members and versions',async t=>{
 const m=await groupHarness(t);
 for(const categories of [[A,B],[A,B,C]]){const done=m.store.patch('category_group',m.remote.group.entity_id,{categories});await m.store.drain();await done;assert.equal(m.store.phase,'ready');assert.deepEqual(m.store.getRow('category_group',m.remote.group.entity_id).content.categories,categories);}
 await m.store.refresh(true);assert.deepEqual(m.remote.group.content.categories,[A,B,C]);assert.equal(m.store.getRow('category_group',m.remote.group.entity_id).version,m.remote.group.version);assert.equal(m.store.snapshot().pending,0);
});

test('a group never overtakes a timed-out earlier card save, and recovery replays the same request once',async t=>{
 const members=Array.from({length:15},(_,index)=>'효과-기존'+(index+1)),m=await groupHarness(t,{initialMembers:members,initialRevision:170,groupVersion:156});
 m.remote.sqlTimeout=true;const earlier=m.store.patch('card_annotation','2420',{tags:[A],links:[]});await m.store.drain();assert.equal(m.store.phase,'error');const originalRequest=m.store.queue[0].requestId;
 const later=m.store.patch('category_group',m.remote.group.entity_id,{categories:[...members,B]});await m.store.drain();
 assert.equal(m.store.phase,'error');assert.deepEqual(m.store.queue.map(item=>item.type),['card_annotation','category_group']);assert.equal(m.store.queue[1].body,undefined,'The group must not be sent ahead of the uncertain earlier write.');assert.equal(m.remote.group.version,156);
 m.remote.sqlTimeout=false;await m.store.retry();await m.store.drain();await earlier;await m.store.drain();await later;
 const annotationCalls=m.remote.calls.filter(intent=>intent.changes[0].entity_type==='card_annotation');assert.equal(annotationCalls.length,3);assert.ok(annotationCalls.every(intent=>intent.request_id===originalRequest),'Timeout recovery must retain the exact original request UUID.');
 assert.equal(m.remote.requests.size,2,'The annotation and group each commit once.');assert.equal(m.store.phase,'ready');assert.equal(m.store.queue.length,0);assert.deepEqual(m.remote.group.content.categories,[...members,B]);
});
