import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto,createHash} from 'node:crypto';
import {AuthoringStore039,PROJECT039,IDENTITY039} from '../authoring039-store.js';
import {mountAuthoringShell039} from '../authoring039-shell.js';
import {Document041,field041,button041,deckOption170,activeDeck170} from './authoring041-test-dom.js';
const copy=structuredClone,hash=value=>createHash('sha256').update(value).digest('hex'),tick=()=>new Promise(resolve=>setImmediate(resolve)),flush=async()=>{await tick();await tick();};
class Storage068{constructor(){this.values=new Map();}getItem(key){return this.values.get(key)??null;}setItem(key,value){this.values.set(key,String(value));}removeItem(key){this.values.delete(key);}}
const row=(type,id,content,version=1)=>({entity_type:type,entity_id:id,version,state:'saved',issues:[],content:copy(content)});
const cards=Array.from({length:8},(_,i)=>({source_id:i+1,code:10001+i,alias:0,identity_key:hash('synthetic068-card-'+i),web_slot:i+1,native_type:17,playable:true,token:false,name:'합성 카드 '+(i+1),name_english:'Synthetic '+i,description:'검증 전용 카드',rarity:'N',stock:true,draw_enabled:true,normal_limit:3,speed_limit:null,attack:1000,defense:1000,level:4,race:1,attribute:1,type_name:'일반 몬스터'}));
const composition=offset=>cards.slice(offset,offset+7).map((c,i)=>({source_id:c.source_id,identity_key:c.identity_key,count:i===6?2:3}));
const deck=(id='deck-a',offset=0)=>row('deck',id,{name:id,deck_name:id,main:composition(offset),extra:[],banlist_enabled:false,profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false});
const encounter=(name='기존 상대')=>({name,deck_name:'표시 덱',profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false});
const entry=(id,deckId='deck-a')=>({entry_id:id,deck_id:deckId,weight:1,encounter:encounter(id)});
const role=(id,entries=[])=>{const [chapter,kind]=id.split(':');return row('chapter_role',id,{chapter:Number(chapter),role:kind,lp_bonus:0,entries});};
const characters=[{id:'character-yugi',profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',profile:{name:'합성 유희',skills:[],skill_profiles:[]}},{id:'character-kaiba',profile_id:'kaiba',art_key:'CharacterPresentation012/images/kaiba/start',profile:{name:'합성 카이바',skills:[{kind:'lp_bonus',value:500}],skill_profiles:[{profile_id:'kaiba-one',name:'같은 이름 특성',skills:[{kind:'lp_bonus',value:1200}]},{profile_id:'kaiba-two',name:'같은 이름 특성',skills:[{kind:'lp_bonus',value:2400}]}]}}];
characters.push({id:'character-yugi-alt',profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',profile:{name:'합성 다른 유희',skills:[{kind:'lp_bonus',value:700}],skill_profiles:[{profile_id:'alt-profile',name:'다른 유희 특성',skills:[{kind:'lp_bonus',value:1400}]}]}});
async function setup(t,{guest=false}={}){
  const capabilities=JSON.parse(fs.readFileSync(new URL('./fixtures/authoring-capabilities066.json',import.meta.url),'utf8'));capabilities.deck_compositions044=true;
  const initial=[deck(),deck('deck-b',1),...['1:battle','1:elite','1:boss','2:battle','2:elite','2:boss','3:battle','3:elite','3:boss'].map(id=>role(id)),...characters.map(c=>row('character',c.id,{...c.profile,portrait:''}))];
  const remote={rows:initial,revision:1,writes:[],requests:new Map(),commits:0,rejectOnce:null},payload=JSON.stringify({catalog:cards,deck_rules035:{rows:[]},opponents:{opponents:[],chapters:[]},starters:{starters:[]},content022:{relics:[],events:[]},meta017:{},characters,shop_rules:{}});
  const wire=()=>({schema:1,kind:'unified039-bootstrap',project_id:PROJECT039,view:'authoring',project_revision:remote.revision,unchanged:false,permissions:{can_edit:!guest},capabilities:copy(capabilities),catalog:{cards:copy(cards)},characters:copy(characters),authoring:guest?null:{entities:copy(remote.rows)},game:{schema:1,kind:'poc-unified-game039',authoring_revision:remote.revision,game_revision:1,metadata_revision:'1',identity:IDENTITY039,source_fingerprint:hash(payload),payload_json:payload}});
  const client={auth:{getSession:async()=>({data:{session:guest?null:{user:{id:'synthetic068-editor'}}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args)=>{
    if(name==='poc_bootstrap039')return {data:wire()};assert.equal(name,'poc_apply_intent039');const intent=copy(args.p_intent);remote.writes.push(intent);if(remote.requests.has(intent.request_id))return {data:copy(remote.requests.get(intent.request_id))};if(remote.rejectOnce){const error=remote.rejectOnce;remote.rejectOnce=null;return {error};}
    assert.equal(intent.expected_project_revision,remote.revision);assert.ok(intent.changes.length<=32);for(const c of intent.changes){const before=remote.rows.find(r=>r.entity_type===c.entity_type&&r.entity_id===c.entity_id);assert.equal(c.expected_entity_version,before?.version??0);}
    const next=copy(remote.rows),revision=remote.revision+1,changed=[];
    for(const c of intent.changes){
      const index=next.findIndex(r=>r.entity_type===c.entity_type&&r.entity_id===c.entity_id);
      if(c.operation==='delete'){
        next.splice(index,1);
        changed.push({entity_type:c.entity_type,entity_id:c.entity_id,deleted:true,version:revision});
        continue;
      }
      const value=row(c.entity_type,c.entity_id,{...(next[index]?.content??{}),...c.fields},revision);
      if(index<0)next.push(value);else next[index]=value;
      changed.push(copy(value));
    }
    remote.rows=next;remote.revision=revision;remote.commits++;
    const ack={schema:1,kind:'unified039-write-ack',request_id:intent.request_id,applied_revision:revision,observed_project_revision:revision,entities:changed,game_revision:1,game_source_fingerprint:hash(payload),issues:[]};remote.requests.set(intent.request_id,copy(ack));return {data:ack};
  }};
  const store=new AuthoringStore039({client,storage:new Storage068(),crypto:webcrypto,events:{},debounceMs:100000,idleRefreshMs:100000,pollMs:0});await store.start();
  store.flushPending083=()=>{}; // This fixture inspects the durable queue before explicitly draining it.
  const document=new Document041(),root=document.createElement('main');document.body.append(root);
  const window={location:{href:'https://example.test/index.html?section=decks&deck=deck-a'},history:{replaceState(_state,_title,url){window.location.href=new URL(url,window.location.href).href;},pushState(_state,_title,url){window.location.href=new URL(url,window.location.href).href;}},addEventListener(){},removeEventListener(){},setTimeout(fn,ms){const timer=setTimeout(fn,ms);timer.unref?.();return timer;},clearTimeout,scrollTo(){}};
  const shell=mountAuthoringShell039({root,store,manualSave:true,draftStorage:new Storage068(),document,window});t.after(()=>{shell.destroy();store.stop();});
  return {store,shell,root,document,window,remote,canonical:(type,id)=>remote.rows.find(r=>r.entity_type===type&&r.entity_id===id),async refresh(){await store.refresh(true);await flush();}};
}
function click(m,label,root=m.root){const node=button041(root,label);assert.ok(node,'Missing '+label);node.click();return node;}
async function input(m,label,value,event='input',root=m.root){const control=field041(root,label);assert.ok(control,'Missing '+label);control.focus();control.value=String(value);control.fire(event);control.blur();await flush();return control;}
const setupEditor=m=>m.root.querySelector('.au-setup-editor068');
test('a private deck link survives public mode and read errors are not reported as failed writes',async t=>{
  const m=await setup(t,{guest:true});
  assert.match(m.root.textContent,/로그인하면 기존 덱/);
  assert.doesNotMatch(m.root.textContent,/새 덱을 만들어/);
  assert.equal(new URL(m.window.location.href).searchParams.get('deck'),'deck-a');
  m.store.setError(new Error('network unavailable'));
  await flush();
  assert.match(m.root.textContent,/자료를 불러오지 못했습니다/);
  assert.doesNotMatch(m.root.textContent,/DB에 저장하지 못했습니다/);
  assert.equal(m.remote.writes.length,0);
});
const footer=m=>m.root.querySelector('.au-manual-save060');
async function openAdd(m){click(m,'배치 설정');await flush();click(m,'배치 추가');await flush();return setupEditor(m);}
async function drain(m){await flush();assert.equal(m.store.queue.length,1,'One atomic outbox item must contain the whole save');await m.store.drain();await flush();}

test('confirming deck deletion sends only that deck and leaves unrelated local drafts unsaved',async t=>{
  const m=await setup(t);
  await input(m,'덱 이름','편집 중 이름');
  assert.equal(m.shell.drafts060.summary().dirtyCount,1);
  click(m,'덱 삭제');
  const dialog=m.document.querySelector('.au-deck-delete153');
  assert.ok(dialog?.open);
  const rows=dialog.querySelectorAll('.au-deck-delete-row153');
  const draft=rows.find(row=>row.textContent.includes('편집 중 이름'));
  // (174) 저장 전 변경이 있는 덱도 직접 고를 수 있지만(초안 취소 안내), 한꺼번에 고르기에는 들어가지 않는다.
  assert.equal(draft.querySelector('input').disabled,false);
  assert.match(draft.textContent,/저장 전 변경은 취소돼요/);
  // (307) 열려 있던 덱이 맨 위에 체크되어 있고, 다른 덱을 지우려면 체크를 풀면 된다.
  assert.equal(rows[0],draft);assert.equal(draft.querySelector('input').checked,true);
  const tick=draft.querySelector('input');tick.checked=false;tick.fire('change');
  click(m,'검색 결과 선택',dialog);
  click(m,'선택 확인',dialog);
  click(m,'1개 삭제',dialog);
  await drain(m);
  assert.deepEqual(m.remote.writes[0].changes.map(({entity_id,operation})=>[entity_id,operation]),[['deck-b','delete']]);
  assert.equal(m.canonical('deck','deck-b'),undefined);
  assert.equal(m.canonical('deck','deck-a').content.deck_name,'deck-a');
  assert.equal(m.shell.drafts060.summary().dirtyCount,1);
  assert.equal(button041(footer(m),'변경 사항 저장').disabled,false);
  click(m,'변경 사항 저장',footer(m));await drain(m);
  assert.equal(m.canonical('deck','deck-a').content.deck_name,'편집 중 이름');
  assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});

// (174) 대표님 제보 2026-11-20: 저장 전 변경이 있는 덱을 직접 고르면 그 초안을 취소하고 삭제한다.
test('a deck with an unsaved draft can be picked; its draft is cancelled and only that deck is deleted',async t=>{
  const m=await setup(t);
  await input(m,'덱 이름','편집 중 이름');
  assert.equal(m.shell.drafts060.summary().dirtyCount,1);
  click(m,'덱 삭제');
  const dialog=m.document.querySelector('.au-deck-delete153');
  const draft=dialog.querySelectorAll('.au-deck-delete-row153').find(row=>row.textContent.includes('편집 중 이름'));
  const check=draft.querySelector('input');check.checked=true;check.fire('change');
  click(m,'선택 확인',dialog);
  click(m,'1개 삭제',dialog);
  await drain(m);
  assert.deepEqual(m.remote.writes.at(-1).changes.map(({entity_id,operation})=>[entity_id,operation]),[['deck-a','delete']]);
  assert.equal(m.canonical('deck','deck-a'),undefined);
  assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});
test('a fully configured local Add enables the global footer and saves character, named traits and renamed deck in one intent',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'배치할 장',2,'change');await input(m,'전투 종류','boss','change');await input(m,'캐릭터','character-kaiba','change');const traits=field041(setupEditor(m),'특성');assert.ok(traits);const duplicateLabels=traits.children.filter(option=>option.textContent.includes('같은 이름 특성'));assert.equal(duplicateLabels.length,2);assert.notEqual(duplicateLabels[0].textContent,duplicateLabels[1].textContent);
  await input(m,'특성',JSON.stringify(['character-kaiba','kaiba-two']),'change');await input(m,'상대 추가 LP',800);await input(m,'시작 패 추가 장수',2);assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(m.remote.writes.length,0);assert.equal(button041(footer(m),'변경 사항 저장').disabled,false,'Unstaged configuration is saveable directly');
  await input(m,'덱 이름','새 이름으로 함께 저장');click(m,'변경 사항 저장',footer(m));await drain(m);assert.equal(m.remote.writes.length,1);assert.equal(m.remote.commits,1);const changes=m.remote.writes[0].changes;assert.deepEqual(changes.map(c=>[c.entity_type,c.entity_id]),[['deck','deck-a'],['chapter_role','2:boss']]);const added=m.canonical('chapter_role','2:boss').content.entries[0];assert.equal(added.deck_id,'deck-a');assert.equal(added.encounter.profile_id,'kaiba');assert.equal(added.encounter.shared_character_id,'character-kaiba');assert.equal(added.encounter.shared_skill_profile_id,'kaiba-two');assert.equal(added.encounter.use_shared_skills,true);assert.equal(added.encounter.lp_bonus,800);assert.equal(added.encounter.opening_draw_bonus,2);assert.equal(m.canonical('deck','deck-a').content.deck_name,'새 이름으로 함께 저장');assert.equal(m.canonical('deck','deck-a').content.profile_id,'yugi');assert.deepEqual(m.canonical('deck','deck-a').content.skills,[]);assert.equal(m.remote.rows.filter(r=>r.entity_type==='deck').length,2);assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});
test('clicking Add then global Save in the same turn waits for local preparation and stages only one entry',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'캐릭터','character-kaiba','change');await input(m,'덱 이름','빠른 추가 저장');const id=setupEditor(m).dataset.entryId;click(m,'이 배치 추가');click(m,'변경 사항 저장',footer(m));await drain(m);assert.equal(m.remote.writes.length,1);assert.equal(m.remote.writes[0].changes.length,2);assert.deepEqual(m.canonical('chapter_role','1:battle').content.entries.map(e=>e.entry_id),[id]);
});
test('scoped Save commits only this deck’s edits and removals, then global Save resolves other new deck dependencies',async t=>{
  const m=await setup(t),existing=m.canonical('chapter_role','1:battle');existing.content.entries=[entry('remove-this')];existing.version=++m.remote.revision;await m.refresh();
  m.shell.drafts060.stage('chapter_role','1:battle',{entries:[]});m.shell.drafts060.stage('chapter_role','2:elite',{entries:[entry('a-use'),entry('new-use','new-deck')]});m.shell.drafts060.stage('deck','new-deck',deck('new-deck',1).content,{operation:'create'});m.shell.drafts060.stage('deck','deck-a',{deck_name:'범위 저장'});m.shell.drafts060.stage('deck','deck-b',{deck_name:'범위 밖 덱'});m.shell.drafts060.stage('chapter_role','3:boss',{lp_bonus:700});await flush();
  click(m,'덱과 배치 저장');await drain(m);const changes=m.remote.writes[0].changes;
  assert.deepEqual(changes.map(c=>[c.entity_type,c.entity_id]),[['deck','deck-a'],['chapter_role','1:battle'],['chapter_role','2:elite']]);
  assert.deepEqual(m.canonical('chapter_role','1:battle').content.entries,[]);
  assert.deepEqual(m.canonical('chapter_role','2:elite').content.entries.map(value=>value.deck_id),['deck-a']);
  assert.deepEqual(m.shell.drafts060.summary().items.map(r=>r.id).sort(),['2:elite','3:boss','deck-b','new-deck']);
  assert.equal(m.remote.commits,1);
  click(m,'변경 사항 저장',footer(m));await drainAll(m);
  assert.equal(m.canonical('chapter_role','2:elite').content.entries[1].deck_id,'new-deck');
  assert.equal(m.remote.writes[1].changes.find(c=>c.entity_id==='new-deck').expected_entity_version,0);
  assert.equal(m.remote.commits,2);assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});
test('any invalid role prevents the renamed deck and every placement from reaching RPC',async t=>{
  const m=await setup(t),bad=entry('invalid-encounter');bad.encounter.skills=[{kind:'draw_once',value:4,threshold:100,sourceId:-1,position:0,entries:[]}];m.shell.drafts060.stage('chapter_role','2:boss',{entries:[bad]});m.shell.drafts060.stage('deck','deck-a',{deck_name:'거절돼야 하는 덱 이름'});await flush();click(m,'덱과 배치 저장');await flush();assert.equal(m.remote.writes.length,0);assert.equal(m.remote.commits,0);assert.equal(m.store.queue.length,0);assert.equal(m.shell.drafts060.summary().submittedCount,0);assert.equal(m.shell.drafts060.summary().dirtyCount,2);assert.equal(m.canonical('deck','deck-a').content.deck_name,'deck-a');assert.match(m.root.querySelector('.au-notice').textContent,/invalid-encounter|특성/);
});
test('canceling local setup through the global footer never stages or enqueues an opponent',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'상대 이름','취소할 비공개 상대');assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(button041(footer(m),'변경 취소').disabled,false);click(m,'변경 취소',footer(m));await flush();assert.equal(setupEditor(m),null);assert.equal(m.store.queue.length,0);assert.equal(m.remote.writes.length,0);assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(m.canonical('chapter_role','1:battle').content.entries.length,0);
});
test('changing character after selecting a named trait resets its ownership and keeps direct traits separate',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'캐릭터','character-kaiba','change');await input(m,'특성',JSON.stringify(['character-kaiba','kaiba-one']),'change');await input(m,'캐릭터','character-yugi','change');assert.equal(field041(setupEditor(m),'특성').value,'');assert.ok(!field041(setupEditor(m),'특성').children.some(option=>option.value.includes('kaiba-one')));click(m,'덱과 배치 저장');await drain(m);const value=m.canonical('chapter_role','1:battle').content.entries[0].encounter;assert.equal(value.profile_id,'yugi');assert.equal(value.use_shared_skills,false);assert.equal(value.shared_character_id,'character-yugi');assert.equal(value.shared_skill_profile_id,null);
});
test('a second character sharing the presentation keeps its exact identity after None, Save and rerender',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'캐릭터','character-yugi-alt','change');await input(m,'특성',JSON.stringify(['character-yugi-alt','alt-profile']),'change');await input(m,'특성','','change');click(m,'덱과 배치 저장');await drain(m);const value=m.canonical('chapter_role','1:battle').content.entries[0].encounter;assert.equal(value.profile_id,'yugi');assert.equal(value.shared_character_id,'character-yugi-alt');assert.equal(value.shared_skill_profile_id,null);assert.equal(value.use_shared_skills,false);assert.deepEqual(value.skills,[]);m.shell.navigate('decks','deck-a');await flush();assert.equal(field041(setupEditor(m),'캐릭터').value,'character-yugi-alt');assert.equal(field041(setupEditor(m),'특성').value,'');assert.equal(m.remote.writes.length,1);
});
test('the global Save also prepares a local-only configuration when there is no existing draft to select',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'상대 이름','글로벌 저장만 누를 상대');assert.equal(m.shell.drafts060.summary().dirtyCount,0);click(m,'변경 사항 저장',footer(m));await drain(m);assert.deepEqual(m.remote.writes[0].changes.map(c=>c.entity_type),['chapter_role']);assert.equal(m.canonical('chapter_role','1:battle').content.entries[0].encounter.name,'글로벌 저장만 누를 상대');
});
test('a real rejected atomic request returns every member to durable drafts before release and resaves one complete intent',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'캐릭터','character-kaiba','change');await input(m,'특성',JSON.stringify(['character-kaiba','kaiba-two']),'change');await input(m,'덱 이름','거절 전 덱 이름');m.remote.rejectOnce={code:'P0001',message:'unified039_validation',details:JSON.stringify({reason:'unified039_unknown_validation'})};click(m,'변경 사항 저장',footer(m));await drain(m);assert.equal(m.store.phase,'invalid');assert.equal(m.remote.commits,0);assert.equal(m.shell.drafts060.summary().submittedCount,2);assert.equal(m.canonical('deck','deck-a').content.deck_name,'deck-a');const first=m.remote.writes[0],entryId=first.changes.find(c=>c.entity_type==='chapter_role').fields.entries[0].entry_id;
  await input(m,'덱 이름','거절 뒤 최신 이름');click(m,'초안으로 돌려 수정',m.root.querySelector('.au-notice'));await flush();assert.equal(m.store.queue.length,0);assert.equal(m.store.phase,'ready');assert.equal(m.shell.drafts060.summary().submittedCount,0);assert.equal(m.shell.drafts060.summary().dirtyCount,2);const persisted=JSON.parse(m.shell.drafts060.storage.getItem(m.shell.drafts060.storageKey()));assert.equal(persisted.items.length,2);assert.ok(persisted.items.every(r=>r.submitted===null));assert.equal(persisted.items.find(r=>r.type==='deck').fields.deck_name,'거절 뒤 최신 이름');
  click(m,'변경 사항 저장',footer(m));await drain(m);assert.equal(m.remote.writes.length,2);assert.equal(m.remote.commits,1);const second=m.remote.writes[1];assert.notEqual(second.request_id,first.request_id);assert.deepEqual(second.changes.map(c=>c.entity_type),['deck','chapter_role']);assert.deepEqual(m.canonical('chapter_role','1:battle').content.entries.map(e=>e.entry_id),[entryId]);assert.equal(m.canonical('chapter_role','1:battle').content.entries[0].encounter.shared_skill_profile_id,'kaiba-two');assert.equal(m.canonical('deck','deck-a').content.deck_name,'거절 뒤 최신 이름');assert.equal(m.remote.rows.filter(r=>r.entity_type==='deck').length,2);assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});
test('navigation stages a valid local setup without RPC and later global Save includes it from another menu',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'배치할 장',2,'change');await input(m,'전투 종류','elite','change');await input(m,'캐릭터','character-kaiba','change');await input(m,'특성',JSON.stringify(['character-kaiba','kaiba-two']),'change');const id=setupEditor(m).dataset.entryId;assert.equal(m.shell.drafts060.summary().dirtyCount,0);
  await m.shell.navigate('decks','deck-b');await flush();assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);assert.equal(m.shell.drafts060.summary().dirtyCount,1);await input(m,'덱 이름','다른 덱 변경도 함께');await m.shell.navigate('cards');await flush();click(m,'변경 사항 저장',footer(m));await drain(m);
  assert.equal(m.remote.writes.length,1);assert.deepEqual(m.remote.writes[0].changes.map(c=>[c.entity_type,c.entity_id]),[['deck','deck-b'],['chapter_role','2:elite']]);const saved=m.canonical('chapter_role','2:elite').content.entries[0];assert.equal(saved.entry_id,id);assert.equal(saved.deck_id,'deck-a');assert.equal(saved.encounter.shared_skill_profile_id,'kaiba-two');assert.equal(m.canonical('deck','deck-b').content.deck_name,'다른 덱 변경도 함께');assert.equal(m.remote.commits,1);
});
test('navigation followed by global Cancel discards the staged local setup without any RPC or leftover form',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'상대 이름','이동한 뒤 취소할 상대');await m.shell.navigate('cards');await flush();assert.equal(m.shell.drafts060.summary().dirtyCount,1);assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);click(m,'변경 취소',footer(m));await flush();assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(m.canonical('chapter_role','1:battle').content.entries.length,0);await m.shell.navigate('decks','deck-a');await flush();assert.equal(setupEditor(m),null);assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);
});
test('invalid local LP blocks deck navigation and global Save while preserving the exact input and selected deck',async t=>{
  const m=await setup(t);await openAdd(m);const id=setupEditor(m).dataset.entryId;await input(m,'상대 추가 LP',50);assert.equal(field041(setupEditor(m),'상대 추가 LP').getAttribute('aria-invalid'),'true');deckOption170(m.root,'deck-b').click();await flush();assert.equal(activeDeck170(m.root),'deck-a');assert.equal(setupEditor(m).dataset.entryId,id);assert.equal(field041(setupEditor(m),'상대 추가 LP').value,'50');assert.equal(field041(setupEditor(m),'상대 추가 LP').getAttribute('aria-invalid'),'true');assert.ok(setupEditor(m).querySelectorAll('.au-field-error').some(node=>/0 또는 100/.test(node.textContent)));assert.equal(button041(footer(m),'변경 취소').disabled,false,'The unsubmitted local session remains tracked');
  click(m,'변경 사항 저장',footer(m));await flush();assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(m.canonical('chapter_role','1:battle').content.entries.length,0);assert.equal(activeDeck170(m.root),'deck-a');assert.equal(field041(setupEditor(m),'상대 추가 LP').value,'50');assert.match(m.root.querySelector('.au-toast').textContent,/입력한 값/);
  click(m,'추가 취소');await flush();assert.equal(setupEditor(m),null);click(m,'배치 추가');await flush();assert.notEqual(setupEditor(m).dataset.entryId,id);const freshLP=field041(setupEditor(m),'상대 추가 LP');assert.equal(freshLP.value,'0');assert.notEqual(freshLP.getAttribute('aria-invalid'),'true');assert.ok(!setupEditor(m).querySelectorAll('.au-field-error').some(node=>/0 또는 100/.test(node.textContent)));assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(m.store.queue.length,0);assert.equal(m.remote.writes.length,0);assert.equal(m.canonical('chapter_role','1:battle').content.entries.length,0);
});
test('New Deck preserves the previous local setup and global Save sends its role with the new deck in one intent',async t=>{
  const m=await setup(t);await m.shell.navigate('decks','deck-a');await flush();await openAdd(m);await input(m,'캐릭터','character-kaiba','change');await input(m,'특성',JSON.stringify(['character-kaiba','kaiba-two']),'change');await input(m,'상대 이름','새 덱 전에 설정한 상대');const id=setupEditor(m).dataset.entryId;click(m,'새 덱');await flush();const created=m.shell.drafts060.summary().items.filter(r=>r.type==='deck'&&r.operation==='create');assert.equal(created.length,1);assert.equal(new URL(m.window.location.href).searchParams.get('deck'),created[0].id);assert.equal(activeDeck170(m.root),created[0].id);assert.equal(field041(m.root,'덱 이름').value,'새 덱');assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);const oldRole=m.shell.drafts060.summary().items.find(r=>r.type==='chapter_role'&&r.id==='1:battle');assert.ok(oldRole);assert.equal(oldRole.content.entries[0].entry_id,id);assert.equal(oldRole.content.entries[0].deck_id,'deck-a');
  click(m,'변경 사항 저장',footer(m));await drain(m);assert.equal(m.remote.writes.length,1);assert.equal(m.remote.commits,1);const changes=m.remote.writes[0].changes;assert.deepEqual(changes.map(c=>[c.entity_type,c.entity_id]),[['deck',created[0].id],['chapter_role','1:battle']]);assert.equal(changes[0].operation,'create');assert.equal(changes[0].expected_entity_version,0);const saved=m.canonical('chapter_role','1:battle').content.entries[0];assert.equal(saved.entry_id,id);assert.equal(saved.deck_id,'deck-a');assert.equal(saved.encounter.name,'새 덱 전에 설정한 상대');assert.equal(saved.encounter.shared_skill_profile_id,'kaiba-two');assert.equal(m.canonical('deck','deck-a').content.deck_name,'deck-a');assert.equal(m.remote.rows.filter(r=>r.entity_type==='deck').length,3);assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});
test('switching account while New Deck prepares the old local setup cannot create a deck for the new owner',async t=>{
  const m=await setup(t);await openAdd(m);await input(m,'상대 이름','계정 A의 준비 중 상대');const id=setupEditor(m).dataset.entryId;click(m,'새 덱');await new Promise(resolve=>queueMicrotask(()=>resolve(m.store.acceptSession({user:{id:'synthetic068-editor-b'}}))));await flush();assert.equal(m.store.user.id,'synthetic068-editor-b');assert.equal(m.shell.drafts060.summary().dirtyCount,0);assert.equal(m.shell.drafts060.summary().items.some(r=>r.operation==='create'),false);assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);assert.equal(m.remote.rows.filter(r=>r.entity_type==='deck').length,2);
  await m.store.acceptSession({user:{id:'synthetic068-editor'}});await flush();const savedLocal=m.shell.drafts060.summary().items.find(r=>r.type==='chapter_role'&&r.id==='1:battle');assert.ok(savedLocal,'The placement staged before the account change stays in A’s bank');assert.equal(savedLocal.content.entries[0].entry_id,id);assert.equal(savedLocal.content.entries[0].encounter.name,'계정 A의 준비 중 상대');assert.equal(m.shell.drafts060.summary().items.some(r=>r.operation==='create'),false);assert.equal(m.remote.writes.length,0);assert.equal(m.store.queue.length,0);
});
// Production rejected a new deck and its placements with
// unified039_invalid_shared_profile: they linked a trait set that the same save
// added to the character, but the deck batch reached the server first.
function rejectUnsavedTraitSets(m){
  const rpc=m.store.client.rpc;
  m.store.client.rpc=async(name,args)=>{
    if(name==='poc_apply_intent039'){
      // The existing SQL writer sees rows earlier in the same transaction.
      const profiles=new Map(m.remote.rows.filter(row=>row.entity_type==='character').map(row=>[row.entity_id,row.content.skill_profiles??[]]));
      for(const c of args.p_intent.changes){
        if(c.entity_type==='character'&&c.fields.skill_profiles)profiles.set(c.entity_id,c.fields.skill_profiles);
        const links=(c.entity_type==='deck'?[c.fields]:c.entity_type==='chapter_role'?(c.fields.entries??[]).map(e=>e.encounter):[]).filter(v=>v?.use_shared_skills&&v.shared_skill_profile_id);
        if(links.some(v=>!profiles.get(v.shared_character_id)?.some(p=>p.profile_id===v.shared_skill_profile_id))){m.remote.writes.push(copy(args.p_intent));return {error:{code:'P0001',message:'unified039_validation',details:'{"reason": "unified039_invalid_shared_profile"}'}};}
      }
    }
    return rpc(name,args);
  };
}
async function stageTraitDeck(m){
  const kaiba=characters.find(c=>c.id==='character-kaiba').profile,profiles=[...kaiba.skill_profiles,{profile_id:'kaiba-new',name:'새 특성',skills:[{kind:'lp_bonus',value:900}]}];
  const linked={shared_character_id:'character-kaiba',shared_skill_profile_id:'kaiba-new',use_shared_skills:true};
  m.shell.drafts060.stage('character','character-kaiba',{skill_profiles:profiles});
  m.shell.drafts060.stage('deck','trait-deck',{...deck('trait-deck',1).content,profile_id:'kaiba',art_key:'CharacterPresentation012/images/kaiba/start',...linked},{operation:'create'});
  const use=entry('trait-use','trait-deck');use.encounter={...use.encounter,profile_id:'kaiba',art_key:'CharacterPresentation012/images/kaiba/start',...linked};
  m.shell.drafts060.stage('chapter_role','1:elite',{entries:[use]});
  m.shell.drafts060.stage('chapter_role','2:battle',{entries:[use]});await flush();
}
async function drainAll(m){for(let i=0;i<8;i++){await flush();if(m.store.queue.length)await m.store.drain();}await flush();}
test('a new trait set, deck and linked placements commit once in dependency order',async t=>{
  const m=await setup(t);rejectUnsavedTraitSets(m);await stageTraitDeck(m);
  click(m,'변경 사항 저장',footer(m));await drainAll(m);
  assert.deepEqual(m.remote.writes.map(w=>w.changes.map(c=>[c.entity_type,c.entity_id])),[[['character','character-kaiba'],['deck','trait-deck'],['chapter_role','1:elite'],['chapter_role','2:battle']]]);
  assert.equal(m.remote.commits,1);assert.ok(m.canonical('character','character-kaiba').content.skill_profiles.some(p=>p.profile_id==='kaiba-new'));
  assert.equal(m.canonical('deck','trait-deck').content.shared_skill_profile_id,'kaiba-new');assert.equal(m.canonical('chapter_role','2:battle').content.entries[0].deck_id,'trait-deck');
  assert.equal(m.shell.drafts060.summary().dirtyCount,0);
});
test('the scoped deck Save also takes the character draft that its trait set lives in',async t=>{
  const m=await setup(t);rejectUnsavedTraitSets(m);await stageTraitDeck(m);m.shell.drafts060.stage('character','character-yugi',{name:'범위 밖 캐릭터'});await flush();
  const keys=(await import('../authoring068-scope.js')).draftScope068({scope:{deckSetup068:'trait-deck'},items:m.shell.drafts060.summary().items,state:m.store.snapshot(),canonical:m.store.snapshot()});
  assert.deepEqual(keys.map(k=>[k.type,k.id]).sort(),[['chapter_role','1:elite'],['chapter_role','2:battle'],['character','character-kaiba'],['deck','trait-deck']]);
});
test('saving one deck edits its linked trait only, leaving sibling profiles, portrait and unlinked placements as drafts',async t=>{
  const m=await setup(t);rejectUnsavedTraitSets(m);
  const kaiba=m.canonical('character','character-kaiba').content;
  const selected=entry('selected'),other=entry('other','deck-b');
  const link={shared_character_id:'character-kaiba',use_shared_skills:true};
  Object.assign(selected.encounter,link,{shared_skill_profile_id:'kaiba-one'});
  Object.assign(other.encounter,link,{shared_skill_profile_id:'kaiba-two'});
  const role=m.canonical('chapter_role','1:battle');role.content.entries=[selected,other];role.version=++m.remote.revision;await m.refresh();
  m.shell.drafts060.stage('character','character-kaiba',{portrait:'assets/portrait.png',skill_profiles:kaiba.skill_profiles.map((p,i)=>({...p,name:'새 이름 '+i}))});
  m.shell.drafts060.stage('chapter_role','1:battle',{entries:[{...selected,weight:7},{...other,weight:5}]});await flush();
  click(m,'덱과 배치 저장');await drain(m);
  assert.deepEqual(m.remote.writes[0].changes.map(c=>c.entity_type),['character','chapter_role']);
  const after=m.canonical('character','character-kaiba').content;
  assert.equal(after.portrait,'');assert.equal(after.skill_profiles[0].name,'새 이름 0');
  assert.deepEqual(after.skill_profiles[1],kaiba.skill_profiles[1]);
  assert.deepEqual(m.canonical('chapter_role','1:battle').content.entries.map(e=>e.weight),[7,1]);
  const pending=m.shell.drafts060.summary();assert.equal(pending.dirtyCount,2);assert.equal(pending.blockedReason,null);
  assert.equal(pending.items.find(r=>r.type==='character').content.skill_profiles[1].name,'새 이름 1');
  assert.deepEqual(pending.items.find(r=>r.type==='chapter_role').content.entries.map(e=>e.weight),[7,5]);
});
test('a rejected three-kind batch retains every draft and recovers as one new request',async t=>{
  const m=await setup(t);rejectUnsavedTraitSets(m);await stageTraitDeck(m);
  m.remote.rejectOnce={code:'P0001',message:'unified039_validation',details:JSON.stringify({reason:'unified039_invalid_shared_profile'})};
  click(m,'변경 사항 저장',footer(m));await drain(m);
  assert.equal(m.remote.commits,0);assert.equal(m.store.phase,'invalid');
  assert.equal(m.shell.drafts060.summary().submittedCount,4);
  assert.ok(!m.canonical('character','character-kaiba').content.skill_profiles.some(p=>p.profile_id==='kaiba-new'));
  click(m,'초안으로 돌려 수정',m.root.querySelector('.au-notice'));await flush();
  assert.equal(m.shell.drafts060.summary().dirtyCount,4);assert.equal(m.store.queue.length,0);
  click(m,'변경 사항 저장',footer(m));await drain(m);
  assert.equal(m.remote.commits,1);assert.equal(m.shell.drafts060.summary().dirtyCount,0);
  assert.notEqual(m.remote.writes[0].request_id,m.remote.writes[1].request_id);
  assert.deepEqual(m.remote.writes[0].changes,m.remote.writes[1].changes);
});
test('a linked profile-only edit enables scoped Save and an unrelated edit cannot trigger that Save',async t=>{
  const m=await setup(t);
  const role=m.canonical('chapter_role','1:battle'),selected=entry('existing');
  Object.assign(selected.encounter,{shared_character_id:'character-kaiba',use_shared_skills:true,shared_skill_profile_id:'kaiba-one'});
  role.content.entries=[selected];role.version=++m.remote.revision;await m.refresh();
  const kaiba=m.canonical('character','character-kaiba').content;
  m.shell.drafts060.stage('character','character-kaiba',{skill_profiles:kaiba.skill_profiles.map((p,i)=>i?p:{...p,name:'새 공용 특성'})});
  await flush();assert.equal(button041(m.root,'덱과 배치 저장').disabled,false);
  click(m,'덱과 배치 저장');await drain(m);
  assert.equal(m.canonical('character','character-kaiba').content.skill_profiles[0].name,'새 공용 특성');
  assert.deepEqual(m.remote.writes[0].changes.map(c=>c.entity_type),['character']);
  m.shell.drafts060.stage('character','character-kaiba',{name:'나중에 바꿀 이름'});await flush();
  assert.equal(button041(m.root,'덱과 배치 저장').disabled,true);
});
test('a malformed role draft blocks its deck save without breaking the editor',async t=>{
  const m=await setup(t);
  m.shell.drafts060.stage('chapter_role','1:battle',{entries:[entry('dup'),entry('dup')]});await flush();
  const save=button041(m.root,'덱과 배치 저장');
  assert.equal(save.disabled,true);assert.match(save.title,/중복/);assert.equal(m.remote.writes.length,0);
});
test('a portrait binding with shared skills off cannot accidentally publish a pending base trait',async t=>{
  const m=await setup(t),selected=entry('portrait-only');
  Object.assign(selected.encounter,{shared_character_id:'character-kaiba',use_shared_skills:false,shared_skill_profile_id:null});
  m.shell.drafts060.stage('character','character-kaiba',{skills:[{kind:'lp_bonus',value:300}]});
  m.shell.drafts060.stage('chapter_role','1:battle',{entries:[selected]});await flush();
  click(m,'덱과 배치 저장');await drain(m);
  assert.deepEqual(m.remote.writes[0].changes.map(c=>c.entity_type),['chapter_role']);
  assert.equal(m.shell.drafts060.summary().dirtyCount,1);
});
