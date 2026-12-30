import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuthoringPanels039,publicEntities039,normalizeCatalog039} from '../authoring039-panels.js';
import {Document041,fixture041,field041,button041,named041} from './authoring041-test-dom.js';

const clone=structuredClone;
function fixture044(){
  const state=fixture041();state.bootstrap.capabilities.deck_compositions044=true;
  const source=state.entities.find(row=>row.entity_type==='deck'&&row.content.main.reduce((n,r)=>n+r.count,0)===20),deck=clone(source);deck.entity_id='shared-deck';deck.content={...deck.content,name:'공유 덱',deck_name:'공유 덱',profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false};
  const encounter={...clone(source.content),name:'카이바',deck_name:'푸른 눈 상대',profile_id:'kaiba',art_key:'CharacterPresentation012/images/kaiba/start',lp_bonus:500,banlist_enabled:false,shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false};delete encounter.main;delete encounter.extra;
  const role={entity_type:'chapter_role',entity_id:'1:battle',version:1,state:'saved',issues:[],content:{chapter:1,role:'battle',lp_bonus:0,entries:[{entry_id:'enc-first',deck_id:deck.entity_id,weight:1,encounter:clone(encounter)},{entry_id:'enc-second',deck_id:deck.entity_id,weight:3,encounter:{...clone(encounter),name:'메이',profile_id:'mai',art_key:'CharacterPresentation012/images/mai/start',lp_bonus:2000}}]}};
  const starter={entity_type:'starter_list',entity_id:'main',version:1,state:'saved',issues:[],content:{entries:[{starter_id:'lineage-original',name:'시작 덱',deck_id:deck.entity_id}]}};
  state.entities=state.entities.filter(row=>!['deck','chapter_role','starter_list'].includes(row.entity_type));state.entities.push(deck,role,starter);
  return {state,deck,role,starter};
}
function mount(state){const doc=new Document041(),root=doc.createElement('main');doc.body.append(root);const changes=[],errors=[],navigations=[];const panels=createAuthoringPanels039({document:doc,onChange:(...args)=>{changes.push(args);return Promise.resolve();},onError:e=>errors.push(e.message),onNavigate:(...args)=>navigations.push(args)});return {doc,root,panels,changes,errors,navigations,state};}
function input(node,value){node.value=String(value);node.fire('input');}
// Opens one of the two 편성 that share the deck, or a part of the deck, and returns the form.
function openEncounter(ui,index=0){ui.panels.openPlace307('chapters',{entry:['enc-first','enc-second'][index]},ui.state);ui.panels.render('chapters',ui.root,ui.state,{force:true});return ui.root.querySelector('.s307-place');}
function openDeck(ui,part='cards',id='shared-deck'){ui.panels.openPlace307('decks',{deck:id,part},ui.state);ui.panels.render('decks',ui.root,ui.state,{force:true});}
const flush=()=>new Promise(resolve=>setTimeout(resolve,0));

test('the deck keeps only card settings, and its name stands for both names of the DB row',async()=>{
  const {state}=fixture044(),ui=mount(state);
  for(const part of ['cards','name']){openDeck(ui,part);for(const label of ['상대 이름','추가 LP','캐릭터','시작 패 추가 장수','공용 특성'])assert.equal(field041(ui.root,label),undefined,`${part} ${label}`);}
  input(field041(ui.root,'덱 이름'),'새 공유 덱');await flush();
  assert.deepEqual(ui.changes[0].slice(0,3),['deck','shared-deck',{deck_name:'새 공유 덱',name:'새 공유 덱'}]);
  named041(ui.root,'덱 관리').click();assert.equal(button041(ui.doc,'덱 복사').disabled,false);
});

test('two characters with one deck keep separate settings',async()=>{
  const {state,role}=fixture044(),ui=mount(state);ui.panels.render('chapters',ui.root,state);
  assert.deepEqual(ui.root.querySelectorAll('.s307-item').map(row=>row.dataset.id).sort(),['enc-first','enc-second']);
  input(field041(openEncounter(ui),'추가 LP'),1500);await flush();
  const [type,id,fields]=ui.changes[0];assert.equal(type,'chapter_role');assert.equal(id,'1:battle');
  assert.equal(fields.entries[0].encounter.lp_bonus,1500);assert.equal(fields.entries[1].encounter.lp_bonus,2000);
  assert.deepEqual(fields.entries[0].encounter.skills,role.content.entries[0].encounter.skills);
  assert.equal(ui.changes.some(row=>row[0]==='deck'),false);
});

test('weight and removal target encounter IDs rather than every use of a shared deck',async()=>{
  const {state}=fixture044(),ui=mount(state);
  input(field041(openEncounter(ui,1),'1장 일반'),9);await flush();
  assert.deepEqual(ui.changes[0][2].entries.map(entry=>entry.weight),[1,9]);
  button041(openEncounter(ui),'편성에서 빼기').click();await flush();
  assert.deepEqual(ui.changes[1][2].entries.map(entry=>entry.entry_id),['enc-second']);
});

test('inline skill changes stay on one encounter and keep the other opponent untouched',async()=>{
  const {state,role}=fixture044(),skill=value=>({kind:'heal_once',value,threshold:0,sourceId:-1,position:0,entries:[]});role.content.entries[0].encounter.skills=[skill(1000)];role.content.entries[1].encounter.skills=[skill(1500)];
  const ui=mount(state);input(field041(openEncounter(ui),'LP 수치'),700);await flush();
  const [type,id,fields]=ui.changes[0];assert.equal(type,'chapter_role');assert.equal(id,'1:battle');assert.equal(fields.entries[0].encounter.skills[0].value,700);assert.equal(fields.entries[1].encounter.skills[0].value,1500);assert.equal(ui.changes.some(row=>row[0]==='deck'),false);
});

test('another character for the same deck gets a new encounter ID and leaves the deck and the others alone',async()=>{
  const {state,role}=fixture044(),before=clone(role.content.entries),ui=mount(state);openDeck(ui,'place');
  button041(ui.root,'편성 추가').click();const sheet=ui.doc.querySelectorAll('.s307-sheet').find(node=>node.open),who=field041(sheet,'캐릭터'),yugi=who.options.find(option=>/유희/.test(option.textContent));who.value=yugi.value;who.fire('change');
  sheet.querySelectorAll('.s307-zone').find(node=>node.dataset.zone==='1:battle').click();button041(sheet,'편성 추가').click();await flush();
  const [type,,fields]=ui.changes[0],entry=fields.entries.at(-1);assert.equal(type,'chapter_role');assert.equal(entry.deck_id,'shared-deck');assert.match(entry.entry_id,/^enc-/);
  assert.equal(new Set(fields.entries.map(row=>row.entry_id)).size,3);assert.deepEqual(fields.entries.slice(0,2),before);assert.equal(entry.encounter.profile_id,'yugi');assert.equal(entry.encounter.deck_name,'공유 덱');
  assert.equal(ui.changes.some(row=>row[0]==='deck'),false);
});

test('public authoring graph preserves shared IDs without reconstructing runtime copies',()=>{
  const {state,deck,role,starter}=fixture044(),payload=state.bootstrap.game;
  const guest={canEdit:false,gamePayload:payload,bootstrap:{authoring044:{schema:1,decks:[deck],chapter_roles:[role],starter_list:starter}}};
  const rows=publicEntities039(guest);
  assert.equal(rows.filter(row=>row.entity_type==='deck').length,1);
  assert.equal(rows.find(row=>row.entity_type==='starter_list').content.entries[0].deck_id,'shared-deck');
  assert.deepEqual(rows.find(row=>row.entity_type==='chapter_role').content.entries.map(entry=>entry.entry_id),['enc-first','enc-second']);
});

test('restriction labels appear on catalog cards, owned cards and card details',()=>{
  const {state,deck}=fixture044(),id=deck.content.main[0].source_id;
  const original=state.bootstrap.catalog.cards.find(card=>card.source_id===id);original.normal_limit=1;original.speed_limit=2;
  const limit=state.entities.find(row=>row.entity_type==='card_limit'&&row.entity_id===String(id));if(limit)limit.content={...limit.content,normal_limit:1,speed_limit:2};
  const card=normalizeCatalog039(state).find(row=>row.source_id===id),ui=mount(state);openDeck(ui);
  const owned=ui.root.querySelector('.s307-now');assert.ok(owned.textContent.includes('스피드 제한 2'));assert.ok(owned.textContent.includes('제한'));
  const search=field041(ui.root,'카드 검색');input(search,String(card.code));
  const row=ui.root.querySelectorAll('.s307-pool-row').find(row=>row.textContent.includes(card.name_ko));assert.ok(row?.textContent.includes('스피드 제한 2'));
  ui.panels.openCard(card);const dialog=ui.doc.querySelectorAll('dialog').find(node=>node.classList.contains('au-card-dialog')),chosen=label=>field041(dialog,label).selectedOptions[0].textContent;assert.match(chosen('일반 제한'),/^1장/);assert.match(chosen('스피드 제한'),/^2장/);
  const guest={...state,canEdit:false};ui.panels.render('decks',ui.root,guest,{force:true});ui.panels.openCard(card);assert.ok(dialog.querySelector('.au-limit-badges').textContent.includes('스피드 제한 2'),'A viewer reads the same limits as labels.');
});

test('new deck stands beside the search of the list and opens a separate empty draft',async()=>{
  const {state,deck}=fixture044(),ui=mount(state),before=clone(deck);
  ui.panels.render('decks',ui.root,state);
  const start=named041(ui.root,'새 덱');
  assert.ok(start.closest('.s307-find'));
  start.click();start.click();await flush();
  assert.equal(ui.changes.length,1);
  const [type,id,fields,options]=ui.changes[0];
  assert.equal(type,'deck');assert.notEqual(id,deck.entity_id);
  assert.deepEqual([fields.main,fields.extra],[[],[]]);assert.equal(options.operation,'create');
  assert.deepEqual(ui.navigations.map(([section,place])=>[section,{...place}]),[['decks',{deck:id}]]);assert.deepEqual(deck,before);
  ui.panels.render('decks',ui.root,{...state,phase:'error',error:'timeout'});
  assert.equal(named041(ui.root,'새 덱').disabled,true);
  ui.panels.render('decks',ui.root,{...state,canEdit:false,user:null});
  assert.equal(named041(ui.root,'새 덱'),undefined);
});

test('copy creates an independent deck with both card zones, cover and a distinct name',async()=>{
  const {state,deck,role,starter}=fixture044();
  deck.content.management_title='관리 이름';
  deck.content.banlist_enabled=true;
  deck.content.representative_source_id=deck.content.main[0].source_id;
  deck.content.extra=[{source_id:42,identity_key:'extra-example',count:1}];
  const before=clone({deck,role,starter}),ui=mount(state),press=()=>{named041(ui.root,'덱 관리').click();button041(ui.doc,'덱 복사').click();};
  openDeck(ui);press();await flush();
  assert.equal(ui.changes.length,1);
  const [type,id,content,options]=ui.changes[0];
  assert.equal(type,'deck');assert.match(id,/^deck-[\da-f-]{36}$/);
  assert.deepEqual(options,{operation:'create'});
  assert.deepEqual(content,{...before.deck.content,name:'공유 덱 복사본',deck_name:'공유 덱 복사본',management_title:'관리 이름 복사본'});
  assert.deepEqual(ui.navigations.map(([section,place])=>[section,{...place}]),[['decks',{deck:id}]]);
  state.entities.push({...deck,entity_id:id,content});
  openDeck(ui);press();await flush();
  assert.notEqual(ui.changes[1][1],id);
  assert.equal(ui.changes[1][2].deck_name,'공유 덱 복사본 (2)');
  assert.equal(ui.changes[1][2].management_title,'관리 이름 복사본 (2)');
  content.main[0].count--;
  assert.deepEqual({deck,role,starter},before);
  assert.deepEqual(ui.errors,[]);
});

test('editing a deck can restore a card composition shared by another deck',async()=>{
  const {state,deck}=fixture044(),draft=clone(deck);draft.entity_id='other-deck';draft.content.deck_name='편집 중인 덱';const removed=draft.content.main[0];removed.count--;const source=removed.source_id;if(!removed.count)draft.content.main.shift();state.entities.push(draft);
  const ui=mount(state);openDeck(ui,'cards',draft.entity_id);
  const card=normalizeCatalog039(state).find(row=>row.source_id===source);ui.panels.openCard(card);button041(ui.doc.querySelector('dialog'),'「편집 중인 덱」에 추가').click();await flush();
  assert.equal(ui.changes.length,1);
  const [type,id,fields,options]=ui.changes[0];
  assert.deepEqual([type,id,options],['deck','other-deck',{operation:'patch'}]);
  const order=rows=>rows.toSorted((a,b)=>a.source_id-b.source_id);
  assert.deepEqual(order(fields.main),order(deck.content.main));
  assert.deepEqual(ui.errors,[]);
});

test('copying a deck whose management title only mirrors its name keeps the two names together', async () => {
  const {state, deck} = fixture044();
  deck.content.deck_name = '공유 덱';
  deck.content.management_title = '공유 덱';
  const ui = mount(state);
  openDeck(ui); named041(ui.root, '덱 관리').click();
  button041(ui.doc, '덱 복사').click(); await flush();
  const [, , content] = ui.changes[0];
  assert.equal(content.deck_name, '공유 덱 복사본');
  assert.equal(content.management_title, '공유 덱 복사본', 'the copy is not labelled with the source deck name');
  assert.deepEqual(ui.errors, []);
});
