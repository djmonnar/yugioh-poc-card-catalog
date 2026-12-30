import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {MAP_FIELDS052,parseMapRules052,parseMapPatch052,validateMapDraft052,completeMapPatch307} from '../authoring052-map.js';
import {createAuthoringPanels039,publicEntities039,AUTHORING_SECTIONS039} from '../authoring039-panels.js';
import {AuthoringStore039,normalizeBootstrap039,PROJECT039,IDENTITY039} from '../authoring039-store.js';
import {Document041,fixture041,field041,button041} from './authoring041-test-dom.js';
import {studio307,seed307,flush307,until307,bar307,status307,link307,follow307,conflicts307,discard307} from './studio307-harness.js';

const config=()=>({schema:1,battle_percent:55,event_percent:20,shop_percent:15,rest_percent:10,elite_percent:24});
const balanced=()=>({schema:1,battle_percent:40,event_percent:25,shop_percent:20,rest_percent:15,elite_percent:30});
const patch=value=>Object.fromEntries(MAP_FIELDS052.map(({key})=>[key,value[key]]));
const clone=structuredClone;
const metadata=value=>{const config_json=JSON.stringify(value);return {schema:1,revision:1,config_json,sha256:createHash('sha256').update(config_json).digest('hex')};};
const entity=(value=config(),version=1)=>({entity_type:'map_rules',entity_id:'main',version,state:'saved',issues:[],content:clone(value)});
function state052({canEdit=true}={}){
  const state=fixture041();state.canEdit=canEdit;state.user=canEdit?{id:'map-editor'}:null;
  state.entities.push(entity());state.bootstrap.authoring={entities:clone(state.entities)};
  state.bootstrap.capabilities.entities.map_rules={operations:['patch'],fields:Object.fromEntries(MAP_FIELDS052.map(({key})=>[key,{type:'integer',min:0,max:100}]))};
  return state;
}
function mounted(t,state=state052()){
  const doc=new Document041(),root=doc.createElement('main');doc.body.append(root);const changes=[];
  const panels=createAuthoringPanels039({document:doc,onChange:(...args)=>{changes.push(clone(args));return Promise.resolve();},onError:error=>{throw error;}});
  t.after(()=>panels.destroy());panels.render('map',root,state);return {doc,root,panels,changes,state};
}
// The editor with its store, its drafts and its save bar, opened on 맵 분포.
const map307=(t,options={})=>studio307(t,{search:'?section=map',...options});
async function edit(m,label,value){const input=field041(m.root,`${label} (%)`);assert.ok(input,label);input.focus();input.value=String(value);input.fire('input');input.blur();await flush307();return input;}
async function setBalanced(m){for(const [label,value] of [['전투',40],['이벤트',25],['상점',20],['휴식',15],['엘리트 전투',30]])await edit(m,label,value);}
const value307=(m,label)=>field041(m.root,`${label} (%)`).value;
const note307=(m,label)=>field041(m.root,`${label} (%)`).closest('.s307-map-row').querySelectorAll('small').at(-1).textContent;
const save307=m=>button041(bar307(m),'변경 사항 저장');
const stored307=m=>m.store.getRow('map_rules','main').content;
function wire052(value=config()){
  const payload={catalog:[],deck_rules035:{},opponents:{},starters:{},content022:{},meta017:{},characters:[],shop_rules:{}};
  const payload_json=JSON.stringify(payload);
  return {schema:1,kind:'unified039-bootstrap',project_id:PROJECT039,project_revision:1,unchanged:false,permissions:{can_edit:true},authoring:{entities:[entity(value)]},map_rules052:metadata(value),
    capabilities:{entities:{map_rules:{operations:['patch']}}},game:{schema:1,kind:'poc-unified-game039',authoring_revision:1,game_revision:1,metadata_revision:'1',identity:IDENTITY039,payload_json,source_fingerprint:createHash('sha256').update(payload_json).digest('hex')}};
}

test('map052 reads six strict saved fields and writes only the complete five editable percentages',()=>{
  assert.deepEqual(parseMapRules052(config()),config());assert.deepEqual(parseMapPatch052(patch(config())),patch(config()));
  for(const bad of [null,{}, {...config(),schema:2},{...config(),extra:1},{...config(),battle_percent:'55'},{...config(),battle_percent:55.1},{...config(),battle_percent:-1},{...config(),elite_percent:101},{...config(),rest_percent:9}])assert.throws(()=>parseMapRules052(bad));
  for(const bad of [{battle_percent:55},config(),{...patch(config()),elite_percent:NaN}])assert.throws(()=>parseMapPatch052(bad));
  for(const elite_percent of [0,100])assert.equal(parseMapRules052({...config(),elite_percent}).elite_percent,elite_percent);
});
test('map052 invalid input and non100 totals never turn into a saveable partial configuration',()=>{
  const raw=Object.fromEntries(MAP_FIELDS052.map(({key})=>[key,String(config()[key])]));
  for(const value of ['', '-', '1.5', 'Infinity', 'abc', '１０', '101'])assert.equal(validateMapDraft052({...raw,battle_percent:value}).valid,false,value);
  const low=validateMapDraft052({...raw,battle_percent:'54'});assert.equal(low.total,99);assert.match(low.message,/99%.*100%/);assert.equal(low.config,null);
  const valid=validateMapDraft052({...raw,elite_percent:'100'});assert.equal(valid.total,100);assert.equal(valid.valid,true);
});
test('map052 a save fills in the shares that were not edited, so the server always gets all five',()=>{
  assert.deepEqual(completeMapPatch307(config(),{battle_percent:50,event_percent:25}),{battle_percent:50,event_percent:25,shop_percent:15,rest_percent:10,elite_percent:24});
  assert.equal(Object.hasOwn(completeMapPatch307(config(),{}),'schema'),false);
});
test('map307 edits are ordinary drafts: the save bar opens, saved values stay visible and one save writes all five',async t=>{
  const m=await map307(t);assert.ok(AUTHORING_SECTIONS039.some(([id,label])=>id==='map'&&label==='맵 분포'));
  assert.match(m.root.textContent,/1층 전투와 마지막 보스는 고정/);assert.match(m.root.textContent,/진행 중인 원정의 맵은 바뀌지 않/);
  assert.equal(value307(m,'전투'),'55');assert.equal(status307(m),'저장됨');assert.equal(button041(m.root,'분포 저장'),undefined,'there is one save control, not two');
  await edit(m,'전투',40);assert.match(status307(m),/저장 전 변경 1개/);assert.equal(bar307(m).hidden,false);assert.equal(note307(m,'전투'),'저장된 값 55%');assert.match(m.root.querySelector('.s307-map-total').textContent,/15% 부족85%/);
  await setBalanced(m);assert.equal(m.writes.length,0);assert.equal(stored307(m).battle_percent,55);assert.equal(note307(m,'전투'),'저장된 값 55%','an unsaved draft never relabels the saved value');
  save307(m).click();await until307(()=>m.writes.length===1&&!m.shell.drafts060.summary().saving,'the map is saved');await flush307();
  assert.equal(m.writes[0].changes.length,1);assert.deepEqual(m.writes[0].changes[0].fields,patch(balanced()));assert.deepEqual(stored307(m),balanced());
  assert.equal(status307(m),'저장됨');assert.equal(note307(m,'전투'),'');
});
test('map307 a total other than 100% stays behind as a draft while everything else is saved',async t=>{
  const m=await map307(t);m.shell.drafts060.stage('deck','preview-deck-001',{deck_name:'함께 바꾼 덱'});
  await edit(m,'전투',50);save307(m).click();await flush307();
  await until307(()=>m.writes.length===1&&!m.shell.drafts060.summary().saving,'the deck is saved');await flush307();
  assert.deepEqual(m.writes[0].changes.map(row=>row.entity_type),['deck']);assert.equal(stored307(m).battle_percent,55);assert.deepEqual(m.shell.drafts060.summary().items.map(row=>row.type),['map_rules']);
  assert.equal(link307(m),'확인 필요 1개');assert.match(m.root.querySelector('.s307-map-total').textContent,/5% 부족95%/);assert.equal(m.root.querySelector('.au-toast').hidden,true,'the reason is said once');
  save307(m).click();await flush307();assert.equal(m.writes.length,1,'nothing is left that can be sent');
  m.shell.navigate('decks');await flush307();await follow307(m);
  assert.match(m.window.location.href,/section=map/);assert.equal(m.document.activeElement,field041(m.root,'전투 (%)'));
  await edit(m,'이벤트',25);assert.doesNotMatch(status307(m),/저장됨|입력 확인/);save307(m).click();await until307(()=>m.writes.length===2&&!m.shell.drafts060.summary().saving,'both changes are saved');await flush307();
  assert.equal(stored307(m).battle_percent,50);assert.equal(stored307(m).event_percent,25);assert.equal(status307(m),'저장됨');
});
test('map307 an unfinished number is never dropped, never shown as saved and never sent',async t=>{
  const m=await map307(t);
  for(const typed of ['','1.5','abc','101']){
    await edit(m,'휴식',typed);assert.doesNotMatch(status307(m),/저장됨/,typed);assert.equal(note307(m,'휴식'),'0~100 사이의 정수');
    save307(m).click();await flush307();assert.equal(m.writes.length,0);assert.equal(link307(m),'확인 필요 1개');assert.equal(note307(m,'휴식'),'0~100 사이의 정수');assert.equal(value307(m,'휴식'),typed);
  }
  await edit(m,'휴식','１０');assert.equal(status307(m),'저장됨','a full-width 10 is the saved 10');
});
test('map307 drafts survive navigation, unrelated answers and a reload, and undo and cancel return to the saved values',async t=>{
  const m=await map307(t);await edit(m,'전투',40);m.shell.navigate('decks');await flush307();assert.match(status307(m),/저장 전 변경 1개/);m.shell.navigate('map');await flush307();assert.equal(value307(m,'전투'),'40');
  m.client.remoteEdit170('deck','preview-deck-003',{deck_name:'다른 창에서 바꾼 덱'});await m.store.refresh();await flush307();assert.equal(value307(m,'전투'),'40');
  await m.reload();assert.equal(value307(m,'전투'),'40');assert.match(status307(m),/저장 전 변경 1개/);assert.equal(m.writes.length,0);
  await edit(m,'상점',30);button041(bar307(m),'되돌리기').click();await flush307();assert.equal(value307(m,'상점'),'15');assert.equal(value307(m,'전투'),'40');
  await discard307(m);assert.equal(value307(m,'전투'),'55');assert.equal(status307(m),'저장됨');assert.equal(m.writes.length,0);
});
test('map307 a closed tab offers its map draft for restoring',async t=>{
  const first=await map307(t);await edit(first,'전투',40);first.backup.markClosed();
  const second=await map307(t,{local:first.local});assert.equal(value307(second,'전투'),'55');
  button041(second.root,'초안 복원').click();await flush307();assert.equal(value307(second,'전투'),'40');assert.equal(second.writes.length,0);
});
test('map052 public metadata is read only and missing data never becomes silently saved defaults',t=>{
  const empty={canEdit:false,bootstrap:{},entities:[]},ui=mounted(t,empty);assert.match(ui.root.textContent,/맵 설정을 불러오는 중/);assert.equal(ui.root.querySelectorAll('input').length,0);assert.equal(ui.changes.length,0);
  const state={canEdit:false,bootstrap:{mapRules052:{revision:1,config:config()}},entities:[]};ui.panels.render('map',ui.root,state);assert.match(ui.root.textContent,/55%/);assert.match(ui.root.textContent,/로그인/);assert.equal(field041(ui.root,'전투 (%)'),undefined);assert.equal(publicEntities039(state).find(row=>row.entity_type==='map_rules').content.battle_percent,55);
});
test('map052 mobile composition owns its input through ACK and unfinished text is not staged',async t=>{
  const ui=mounted(t),input=field041(ui.root,'전투 (%)');input.focus();input.fire('compositionstart');input.value='４';input.fire('input',{isComposing:true});
  ui.panels.render('map',ui.root,clone(ui.state));assert.equal(field041(ui.root,'전투 (%)'),input);assert.equal(ui.doc.activeElement,input);assert.equal(input.value,'４');assert.equal(ui.changes.length,0);
  input.value='40';input.fire('compositionend');input.fire('input');assert.deepEqual(ui.changes,[['map_rules','main',{battle_percent:40},{operation:'patch'}]]);
});
test('map307 the same share changed elsewhere needs an explicit choice before either value wins',async t=>{
  const m=await map307(t);await setBalanced(m);m.client.remoteEdit170('map_rules','main',{battle_percent:50,event_percent:25});await m.store.refresh();await flush307();
  assert.equal(value307(m,'전투'),'40');assert.equal(save307(m).disabled,true);assert.equal(link307(m),'DB와 다름 1개');const sheet=await conflicts307(m);assert.match(sheet.textContent,/맵 분포.*전투/);assert.match(sheet.textContent,/40%/);assert.match(sheet.textContent,/50%/);
  save307(m).click();await flush307();assert.equal(m.writes.length,0);
  button041(sheet,'DB 내용 사용').click();await flush307();assert.equal(sheet.open,false,'decided');assert.equal(value307(m,'전투'),'50');assert.equal(value307(m,'이벤트'),'25');assert.equal(value307(m,'상점'),'20','the other edits stay');assert.equal(m.writes.length,0);
});
test('map307 a number typed while the save is on its way stays a draft after the answer',async t=>{
  const m=await map307(t);let release;const rpc=m.client.rpc;m.client.rpc=async(name,args)=>{if(name==='poc_apply_intent039')await new Promise(resolve=>release=resolve);return rpc(name,args);};
  await setBalanced(m);save307(m).click();await until307(()=>release,'the save starts');assert.doesNotMatch(status307(m),/저장됨/);assert.equal(note307(m,'전투'),'저장된 값 55%');
  await edit(m,'전투',35);release();await until307(()=>!m.shell.drafts060.summary().saving,'the save is confirmed');await flush307();
  assert.equal(value307(m,'전투'),'35');assert.equal(note307(m,'전투'),'저장된 값 40%');assert.match(status307(m),/저장 전 변경 1개/);assert.equal(m.writes.length,1);
});
test('map052 does not change the legacy eight-section game payload and validates optional top metadata',async()=>{
  const value=wire052(),next=await normalizeBootstrap039(value,webcrypto);assert.equal(Object.keys(next.gamePayload).length,8);assert.equal(next.gamePayload.map_rules,undefined);assert.deepEqual(next.mapRules052.config,config());
  for(const mutate of [v=>v.map_rules052.sha256='0'.repeat(64),v=>v.map_rules052.revision=-1,v=>v.map_rules052.extra=true,v=>v.map_rules052=metadata({...config(),rest_percent:9})]){const bad=wire052();mutate(bad);await assert.rejects(normalizeBootstrap039(bad,webcrypto));}
  const old=wire052();delete old.map_rules052;assert.equal((await normalizeBootstrap039(old,webcrypto)).mapRules052,null);
});
test('map052 uses the existing idempotent queue and an acknowledged reload reads DB values',async t=>{
  let remote=wire052(),writes=0;const calls=[],storage={getItem:()=>null,setItem:()=>writes++},client={auth:{getSession:async()=>({data:{session:{user:{id:'fixture-editor'}}}}),onAuthStateChange:()=>({})},rpc:async(name,args)=>{
    if(name==='poc_bootstrap039')return {data:clone(remote)};calls.push(clone(args.p_intent));const change=args.p_intent.changes[0];assert.equal(change.entity_type,'map_rules');assert.equal(Object.keys(change.fields).length,5);remote.project_revision++;const row=entity({...config(),...change.fields},2);remote.authoring.entities=[row];remote.map_rules052={...metadata(row.content),revision:2};return {data:{schema:1,kind:'unified039-write-ack',request_id:args.p_intent.request_id,applied_revision:remote.project_revision,observed_project_revision:remote.project_revision,entities:[row]}};
  }};
  const make=()=>new AuthoringStore039({client,storage,crypto:webcrypto,pollMs:0,debounceMs:100000,events:{}}),store=make();t.after(()=>store.stop());await store.start();assert.throws(()=>store.patch('map_rules','main',{event_percent:25}));assert.throws(()=>store.patch('map_rules','main',config()));assert.equal(store.queue.length,0);assert.equal(writes,0);
  const promise=store.patch('map_rules','main',patch(balanced()));await store.drain();await promise;assert.equal(calls.length,1);assert.deepEqual(calls[0].changes[0].fields,patch(balanced()));
  const reload=make();t.after(()=>reload.stop());await reload.start();assert.deepEqual(reload.getRow('map_rules','main').content,balanced());assert.deepEqual(reload.bootstrap.mapRules052.config,balanced());
});
