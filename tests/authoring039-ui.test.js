import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {normalizeCatalog039,sourceId039,nativeExtra039,changeDeckCard039,validateInput039,fieldValue039,formSchema039,createAuthoringPanels039,publicEntities039} from '../authoring039-panels.js';
import {route039,saveLabel039,mountAuthoringShell039} from '../authoring039-shell.js';
import {tellDecks307} from '../studio307-decks.js';
import {authoringFixtureData039} from './authoring-fixture039.js';
import {Document041,named041} from './authoring041-test-dom.js';
import {opponent307} from './studio307-kit.js';

const web=new URL('../',import.meta.url),{seed,catalog,characters,fields,traitForm,shopRules}=authoringFixtureData039(),read=path=>{if(path==='Runtime/Export/shop-rules039.json')return structuredClone(shopRules);throw Error(`Unknown synthetic fixture ${path}`);};
function fixture(){return {canEdit:true,phase:'ready',pending:0,bootstrap:{catalog:{cards:structuredClone(catalog)},characters:structuredClone(characters),capabilities:{entities:structuredClone(fields),form:seed.form,trait_form:traitForm},game:seed.payload},entities:structuredClone(seed.entities).map(e=>({...e,version:1,state:'saved',issues:[]}))};}
function mainCard(cards){return cards.find(c=>c.source_id===0);}

test('read-only card projection survives status and deck edits but updates with card overrides',()=>{
  const state=fixture(),raw=Object.freeze(state.bootstrap.catalog.cards),first=normalizeCatalog039(state);
  const deckEdit={...state,phase:'saving',entities:[...state.entities,{entity_type:'deck',entity_id:'draft',content:{name:'수정 덱'}}]};
  assert.equal(normalizeCatalog039(deckEdit),first);
  const cardEdit={...deckEdit,entities:[...deckEdit.entities,{entity_type:'card_display',entity_id:'0',content:{source_id:0,name:'수정 카드'}}]};
  const updated=normalizeCatalog039(cardEdit);
  assert.notEqual(updated,first);assert.equal(mainCard(updated).name_ko,'수정 카드');assert.notEqual(mainCard(first).name_ko,'수정 카드');
  assert.notEqual(normalizeCatalog039({...cardEdit,bootstrap:{...cardEdit.bootstrap,catalog:{cards:Object.freeze([...raw])}}}),updated);
});

function mounted(section,state=fixture(),place=null){const document=new Document041(),root=document.createElement('main'),writes=[],errors=[];document.body.append(root);const panels=createAuthoringPanels039({document,onChange:(...args)=>{writes.push(args);return Promise.resolve();},onError:e=>errors.push(e)});if(place)panels.openPlace307(section,place,state);panels.render(section,root,state);return {document,root,panels,writes,errors,state};}
const find=(root,label)=>root.querySelectorAll('input,select,textarea').find(n=>n.getAttribute('aria-label')===label);
const button=(root,label)=>root.querySelectorAll('button').find(n=>n.textContent===label);
const listed=root=>root.querySelectorAll('.s307-item-open').map(node=>node.dataset.id);

test('1456 DB catalog rows normalize without changing source data or immutable source-zero identity',()=>{const state=fixture(),before=JSON.stringify(state.bootstrap.catalog),cards=normalizeCatalog039(state);assert.equal(cards.length,1456);assert.equal(new Set(cards.map(c=>c.source_id)).size,1456);const blue=mainCard(cards);assert.equal(sourceId039(blue),0);assert.equal(blue.code,89631139);assert.equal(blue.type,'일반 몬스터');assert.equal(blue.race,'드래곤족');assert.equal(blue.attribute,'빛');assert.match(blue.image,/0816\.webp/);assert.equal(JSON.stringify(state.bootstrap.catalog),before);assert.equal(cards.filter(c=>!c.special).length,1450);});
test('authoring entity IDs apply display/settings/tags even when content has no source ID, and cannot replace immutable metadata',()=>{const state=fixture(),blue=state.bootstrap.catalog.cards.find(c=>c.source_id===0);state.entities.push({entity_type:'card_display',entity_id:'0',content:{name:'새 이름',description:'수정된 설명',code:123,native_type:4},version:2},{entity_type:'card_setting',entity_id:'0',content:{rarity:'N',stock:false,draw_enabled:false},version:2},{entity_type:'card_annotation',entity_id:'0',content:{tags:['테스트'],links:[]},version:2});const card=mainCard(normalizeCatalog039(state));assert.equal(card.name_ko,'새 이름');assert.equal(card.description_ko,'수정된 설명');assert.equal(card.rarity,'N');assert.equal(card.stock,false);assert.deepEqual(card.tags,['테스트']);assert.equal(card.code,blue.code);assert.equal(card.native_type,blue.native_type);});
test('nullable limit overrides keep explicit defaults and speed-unrestricted separate',()=>{const state=fixture();state.entities.push({entity_type:'card_limit',entity_id:'0',version:2,content:{normal_limit:null,speed_limit:-1,frozen_normal_limit:3,frozen_speed_limit:null}});const card=mainCard(normalizeCatalog039(state));assert.equal(card.normal_limit_setting,null);assert.equal(card.speed_limit_setting,-1);assert.equal(card.speed_limit,null);});
test('all 30 new cards have Korean/English/code search material and correct source-based art',()=>{for(const c of normalizeCatalog039(fixture()).filter(c=>c.source_id>=2390)){assert.match(c.image,new RegExp(`/239[0-9]\\.jpg|/24[01][0-9]\\.jpg`));assert.ok(c.searchText.includes(String(c.code)));assert.ok(c.searchText.includes(c.name_en.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'')));}});
test('source zero adds/removes normally, rejects token/extra placement and never mutates the previous deck',()=>{const cards=normalizeCatalog039(fixture()),blue=mainCard(cards),before={name:'적',deck_name:'덱',banlist_enabled:false,main:[],extra:[],skills:[{kind:'parasite_deck'}]},next=changeDeckCard039(before,blue,1,cards);assert.equal(next.main[0].source_id,0);assert.equal(before.main.length,0);assert.deepEqual(next.skills,before.skills);assert.equal(changeDeckCard039(next,blue,-1,cards).main.length,0);assert.throws(()=>changeDeckCard039(before,cards.find(c=>c.special),1,cards));const fusion=cards.find(nativeExtra039);assert.ok(fusion);assert.equal(changeDeckCard039(before,fusion,1,cards).extra.length,1);});
test('physical alias copies and absent lower-limit siblings are checked before an add',()=>{const a={source_id:0,identity_key:'a',code:100,alias:0,deck_limit:3,native_type:17,playable:true},b={source_id:1,identity_key:'b',code:101,alias:100,deck_limit:1,native_type:17,playable:true},deck={banlist_enabled:false,main:[{source_id:0,identity_key:'a',count:3}],extra:[]};assert.throws(()=>changeDeckCard039(deck,b,1,[a,b]),/3장/);const limited={...deck,banlist_enabled:true,main:[{source_id:0,identity_key:'a',count:1}]};assert.throws(()=>changeDeckCard039(limited,a,1,[a,b]),/제한/);assert.equal(changeDeckCard039({...limited,banlist_enabled:false},a,1,[a,b]).main[0].count,2);});
test('every runtime57 relic and33 event parameter has the exact C# exported bound in the generated form',()=>{const state=fixture();for(const kind of ['relic','event'])for(const e of state.entities.filter(e=>e.entity_type===kind)){const schema=formSchema039(state,e),bound=seed.form[kind==='relic'?'relics':'events'].find(r=>r.id===e.entity_id).bounds;for(const [key,b]of Object.entries(bound)){assert.equal(schema.properties.params.properties[key].minimum,b.min);assert.equal(schema.properties.params.properties[key].maximum,b.max);}for(const immutable of ['id','kind','iconKey','supportStatus','encounterId'])assert.equal(schema.properties[immutable],undefined);}});
test('bounded field conversion preserves numeric enums, nullable choices and invalid input failures',()=>{assert.equal(validateInput039({type:'integer',minimum:0,maximum:3},'0'),0);assert.throws(()=>validateInput039({type:'integer',minimum:0,maximum:3},''));assert.throws(()=>validateInput039({type:'integer',minimum:0,maximum:3},'1.2'));assert.equal(validateInput039({enum:[null,0,1]},null),null);assert.equal(validateInput039({enum:[0,1]},0),0);assert.throws(()=>validateInput039({enum:[0,1]},'0'));assert.throws(()=>fieldValue039({},['__proto__','polluted'],true));});
test('same-name decks are told apart by who uses them, and then by a card only one of them has',()=>{
  const deck=(id,...main)=>({entity_type:'deck',entity_id:id,content:{deck_name:'메이 초급',main:main.map(source_id=>({source_id,count:1})),extra:[]}}),cardName=id=>`카드 ${id}`,users={a:['메이'],b:['메이','시작 덱']},usersOf=id=>users[id]??[];
  const used=tellDecks307([deck('a',1),deck('b',1),{...deck('c',1),content:{deck_name:'다른 덱'}}],{usersOf,cardName});assert.equal(used.get('a'),'메이');assert.equal(used.get('b'),'메이, 시작 덱');assert.equal(used.has('c'),false,'a name of its own needs no more words');
  const free=tellDecks307([deck('x',1,2),deck('y',1,3)],{cardName});assert.equal(free.get('x'),'쓰는 곳 없음 (카드 2 있음)');assert.equal(free.get('y'),'쓰는 곳 없음 (카드 3 있음)');
});
test('single-app route keeps card links, and save labels never claim invalid/pending data is saved',()=>{assert.deepEqual(route039('https://example.test/index.html?section=decks&deck=x#card-816'),{section:'decks',deck:'x',card:'816'});assert.equal(route039('https://example.test/?section=unknown').section,'cards');assert.match(saveLabel039({bootstrap:{},phase:'invalid'}),/입력 확인/);assert.match(saveLabel039({bootstrap:{},phase:'pending',pending:1}),/저장 중/);assert.equal(saveLabel039({bootstrap:{},phase:'ready',pending:0,canEdit:false}),'열람 중');});
test('actual catalog render and card dialog support read-only textarea.type without assigning it',()=>{const m=mounted('cards'),cards=normalizeCatalog039(m.state),card=cards.find(c=>c.source_id===2390);assert.ok(m.root.textContent.includes('1,456종'));assert.doesNotThrow(()=>m.panels.openCard(card));const modal=m.document.body.querySelector('dialog');assert.equal(modal.open,true);assert.equal(find(modal,'카드 설명').tagName,'TEXTAREA');assert.equal(m.errors.length,0);});
test('actual Native card grade input emits one typed DB target and does not transmit immutable fields',async()=>{const m=mounted('cards'),card=normalizeCatalog039(m.state).find(c=>c.source_id===2390);m.panels.openCard(card);const modal=m.document.body.querySelector('dialog'),rarity=find(modal,'등급');assert.equal(rarity.options.some(o=>o.value==='L'),false);rarity.value='UR';rarity.fire('change');await Promise.resolve();assert.deepEqual(m.writes[0],['card_setting','2390',{rarity:'UR'},{operation:'patch'}]);assert.equal(m.errors.length,0);});
test('actual base legend grade remains selectable and atomically turns stock/reward off',async()=>{const m=mounted('cards'),card=normalizeCatalog039(m.state).find(c=>c.source_id<2390&&!c.special);m.panels.openCard(card);const rarity=find(m.document.body.querySelector('dialog'),'등급');assert.ok(rarity.options.find(o=>o.value==='L'&&!o.disabled));rarity.value='L';rarity.fire('change');await Promise.resolve();assert.deepEqual(m.writes[0].slice(0,3),['card_setting',String(card.source_id),{rarity:'L',stock:false,draw_enabled:false}]);});
test('new deck action creates the reviewed rich authoring shape with zero cards and no old-engine fields',()=>{const m=mounted('decks');named041(m.root,'새 덱').click();const [type,id,value,options]=m.writes[0];assert.equal(type,'deck');assert.ok(id.startsWith('deck-'));assert.deepEqual(value.main,[]);assert.equal(value.deck_name,'새 덱');assert.equal(value.opening_draw_bonus,0);assert.equal(value.profile_id,characters[0].profile_id);for(const forbidden of ['ruleset','source_recipe','groups','side','strategy','character_id','deck_id'])assert.equal(value[forbidden],undefined);assert.equal(options.operation,'create');});
test('editing a deck name keeps the original inline skills and the opponent it is used by',()=>{const state=fixture(),deck=state.entities.find(e=>e.entity_type==='deck'),original=JSON.stringify(deck.content.skills),m=mounted('decks',state,{deck:deck.entity_id,part:'name'}),name=find(m.root,'덱 이름');name.value='새 이름';name.fire('input');assert.deepEqual(m.writes[0].slice(0,3),['deck',deck.entity_id,{deck_name:'새 이름',name:'새 이름'}]);assert.equal(JSON.stringify(deck.content.skills),original);assert.equal(m.writes.length,1);});
test('the deck list searches by management title, and the deck edits it independently of the game name',()=>{
  const state=fixture(),[first,second]=state.entities.filter(row=>row.entity_type==='deck');
  Object.assign(first.content,{deck_name:'듀얼몬스터',management_title:'듀얼몬스터 초급'});
  Object.assign(second.content,{deck_name:'듀얼몬스터',management_title:'듀얼몬스터 중급'});
  const m=mounted('decks',state,{deck:first.entity_id,part:'name'}),management=find(m.root,'관리용 제목'),game=find(m.root,'덱 이름');
  assert.equal(management.value,'듀얼몬스터 초급');assert.equal(game.value,'듀얼몬스터');
  management.value='  듀얼몬스터 상급  ';management.fire('input');
  assert.deepEqual(m.writes[0].slice(0,3),['deck',first.entity_id,{management_title:'듀얼몬스터 상급'}]);
  management.value='';management.fire('input');
  assert.deepEqual(m.writes[1].slice(0,3),['deck',first.entity_id,{management_title:''}]);
  const list=mounted('decks',state),search=find(list.root,'덱 검색');
  search.value='듀얼 몬스터 중급';search.fire('input');
  assert.deepEqual(listed(list.root),[second.entity_id]);
  assert.match(list.root.querySelector('.s307-item-open').textContent,/듀얼몬스터 중급/);
  search.value='듀얼몬스터';search.fire('input');
  assert.ok(listed(list.root).includes(first.entity_id));
});
test('starter registration finds the deck by its management title and defaults to the game deck name',async()=>{
  const state=fixture(),starters=state.entities.find(row=>row.entity_type==='starter_list');starters.content.entries=starters.content.entries.slice(0,2);
  const deck=state.entities.find(row=>row.entity_type==='deck'&&row.content.banlist_enabled&&!starters.content.entries.some(entry=>entry.deck_id===row.entity_id));
  Object.assign(deck.content,{deck_name:'듀얼몬스터',management_title:'듀얼몬스터 중급'});
  const m=mounted('starters',state);named041(m.root,'시작 덱 추가').click();
  const sheet=m.document.querySelector('.s307-sheet'),search=find(sheet,'시작 덱으로 넣을 덱 찾기');search.value='듀얼몬스터 중급';search.fire('input');
  const [only]=sheet.querySelectorAll('.s307-pick-row');assert.match(only.textContent,/듀얼몬스터 중급/);only.click();await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(m.writes[0].slice(0,2),['starter_list',starters.entity_id]);assert.equal(m.writes[0][2].entries.at(-1).name,'듀얼몬스터');assert.equal(m.writes[0][2].entries.at(-1).deck_id,deck.entity_id);assert.deepEqual(m.writes[0][2].entries.slice(0,2),starters.content.entries);
});
test('the name the game shows and the management title of its deck are edited independently',()=>{
  const state=fixture(),starters=state.entities.find(row=>row.entity_type==='starter_list'),entry=starters.content.entries[0];
  const deck=state.entities.find(row=>row.entity_type==='deck'&&row.entity_id===entry.deck_id);
  entry.name='게임 선택창 이름';
  Object.assign(deck.content,{deck_name:'원본 덱 이름',management_title:'제작소 관리 제목'});
  const row=mounted('starters',state).root.querySelector('.s307-item-open');
  assert.equal(row.querySelector('strong').textContent,'게임 선택창 이름');
  assert.equal(row.querySelector('.s307-item-sub').textContent,'제작소 관리 제목');
  const m=mounted('decks',state,{deck:entry.deck_id,part:'starter'}),game=find(m.root,'게임에 보이는 이름');
  assert.equal(game.value,entry.name);game.value='수정한 게임 표시 이름';game.fire('input');
  m.panels.openPlace307('decks',{deck:entry.deck_id,part:'name'},state);m.panels.render('decks',m.root,state,{force:true});
  const management=find(m.root,'관리용 제목');assert.equal(management.value,'제작소 관리 제목');management.value='  수정한 관리 제목  ';management.fire('input');
  assert.deepEqual(m.writes[0].slice(0,3),['starter_list',starters.entity_id,{entries:starters.content.entries.map(item=>item===entry?{...item,name:'수정한 게임 표시 이름'}:item)}]);
  assert.deepEqual(m.writes[1].slice(0,3),['deck',entry.deck_id,{management_title:'수정한 관리 제목'}]);
  assert.equal(deck.content.deck_name,'원본 덱 이름');
  state.canEdit=false;state.entities=[];state.gamePayload=state.bootstrap.game;
  const reader=mounted('starters',state);assert.ok(listed(reader.root).length);assert.equal(named041(reader.root,'시작 덱 추가'),undefined);
  for(const [part,label] of [['starter','게임에 보이는 이름'],['name','관리용 제목']]){reader.panels.openPlace307('decks',{deck:listed(reader.root)[0]??entry.deck_id,part},state);reader.panels.render('decks',reader.root,state,{force:true});assert.equal(find(reader.root,label).disabled,true);reader.panels.render('starters',reader.root,state,{force:true});}
  assert.equal(reader.writes.length,0);
});
test('shared deck cover switches to a single member and clears on its last copy removal',async()=>{
  const state=fixture(),deck=state.entities.find(row=>row.entity_type==='deck');
  state.bootstrap.capabilities.entities.deck.fields.representative_source_id={type:'nullable_integer',min:0,max:2147483647};
  const cards=normalizeCatalog039(state);
  const [first,second]=deck.content.main.slice(0,2).map(ref=>cards.find(card=>card.source_id===ref.source_id));
  assert(first&&second);
  deck.content.representative_source_id=first.source_id;
  const m=mounted('decks',state,{deck:deck.entity_id}),cover=card=>{if(find(m.root,`${card.name_ko} 대표 카드`)===undefined)m.root.querySelector('.s307-now').querySelectorAll('button').find(node=>node.getAttribute('aria-label')?.startsWith(card.name_ko+' ')&&node.getAttribute('aria-pressed')!==null).click();return find(m.root,`${card.name_ko} 대표 카드`);};
  assert.equal(cover(first).checked,true);
  assert.equal(cover(second).checked,false);
  cover(second).checked=true;
  await cover(second).onchange();
  assert.deepEqual(m.writes.at(-1).slice(0,3),['deck',deck.entity_id,{representative_source_id:second.source_id}]);
  deck.content.representative_source_id=second.source_id;
  const ref=deck.content.main.find(row=>row.source_id===second.source_id);
  ref.count=1;
  m.panels.render('decks',m.root,state);
  assert.equal(cover(first).checked,false);
  assert.equal(cover(second).checked,true);
  m.root.querySelector('.s307-now').querySelectorAll('button').find(
    button=>button.getAttribute('aria-label')===`${second.name_ko} 빼기`).click();
  const patch=m.writes.at(-1)[2];
  assert.equal(patch.representative_source_id,null);
  assert(!patch.main.some(row=>row.source_id===second.source_id));
});
test('relic and event views expose actual runtime parameter controls instead of raw JSON editors',()=>{const state=fixture();for(const [section,type] of [['relics','relic'],['events','event']]){const row=state.entities.find(e=>e.entity_type===type&&Object.keys(e.content.params??{}).length),m=mounted(section,state,{item:row.entity_id});assert.ok(m.root.querySelector('.s307-detail').querySelectorAll('input').some(n=>n.type==='number'));assert.ok(m.root.querySelectorAll('textarea').length>=1);assert.equal(m.root.querySelectorAll('textarea').some(n=>n.value.startsWith('{')),false);}});
test('new pack action uses the actual017 template shape and global price/count settings stay separate',()=>{const m=mounted('packs');named041(m.root,'새 카드팩').click();const [type,id,content]=m.writes[0];assert.equal(type,'meta_pack');assert.equal(content.id,id);assert.deepEqual(content.sourceIds,[]);assert.equal(content.price,undefined);assert.equal(content.cardsPerPack,undefined);});
test('a deck without cards says what it needs, and that the game keeps the last complete one',()=>{const state=fixture(),deck=state.entities.find(e=>e.entity_type==='deck');deck.content.main=[];const m=mounted('decks',state,{deck:deck.entity_id});assert.match(m.root.querySelector('.s307-now-sum').textContent,/메인 0\/20/);assert.match(m.root.querySelector('.s307-deck-head').textContent,/마지막 정상 버전.*메인 0장, 20장 필요/);const list=mounted('decks',state);assert.match(list.root.querySelectorAll('.s307-item').find(n=>n.dataset.id===deck.entity_id).textContent,/20~30장 필요/);});
test('shop editor uses the real runtime shop schema and fixed-source cardinality rather than old166 fields',()=>{const state=fixture(),rules=read('Runtime/Export/shop-rules039.json');state.entities.push({entity_type:'shop_rules',entity_id:'main',version:1,content:rules,state:'saved',issues:[]});const schema=formSchema039(state,state.entities.at(-1));assert.equal(schema.properties.regular_card_count.minimum,1);assert.equal(schema.properties.regular_card_count.maximum,10);assert.equal(schema.properties.fixed_source_ids.maxItemsFrom,'regular_card_count');const m=mounted('shop',state);assert.ok(find(m.root,'일반 카드 진열 수'));assert.ok(find(m.root,'첫 새로고침 골드'));assert.equal(find(m.root,'첫 새로고침 골드').max,1000000);});
test('shared-trait binding sends UUID independently of the presentation profile',t=>{const state=fixture();assert.ok(fields.deck.fields.shared_character_id,'shared binding schema must be present');state.bootstrap.characters[0].profile.skills=[{kind:'heal_once',value:500}];const own=state.bootstrap.characters[0],ui=opponent307(t,state,{encounter:{profile_id:own.profile_id,art_key:own.art_key}}),select=find(ui.root,'공용 특성');assert.ok(select);select.value=select.options.find(o=>/기본 특성/.test(o.textContent)).value;select.fire('change');const next=ui.written();assert.deepEqual([next.shared_character_id,next.shared_skill_profile_id,next.use_shared_skills],[own.id,null,true]);assert.equal(next.profile_id,own.profile_id);});
test('category restore and owner recovery download use typed targets without activating old drafts',()=>{const state=fixture();state.entities.push({entity_type:'category',entity_id:'보관 분류',version:3,content:{name:'보관 분류',archived:true}},{entity_type:'recovery_archive',entity_id:'a'.repeat(64),version:1,content:{source_key:'poc-ai-decks-v1',bytes:100}});const m=mounted('categories',state);m.root.querySelectorAll('button').find(node=>node.getAttribute('aria-label')==='보관 분류 복원').click();assert.deepEqual(m.writes[0],['category','보관 분류',{archived:false},{operation:'patch'}]);m.panels.render('recovery',m.root,state);assert.equal(m.root.querySelector('h1').textContent,'이전 자료');assert.equal(m.writes.length,1);});
test('anonymous readers see validated DB game decks/roles/content without receiving unfinished authoring entities',()=>{const state=fixture();state.canEdit=false;state.entities=[];state.bootstrap.authoring=null;state.gamePayload={...seed.payload,shop_rules:read('Runtime/Export/shop-rules039.json')};const rows=publicEntities039(state);assert.equal(rows.filter(e=>e.entity_type==='chapter_role').length,9);assert.equal(rows.filter(e=>e.entity_type==='relic').length,57);assert.equal(rows.filter(e=>e.entity_type==='event').length,33);assert.equal(rows.some(e=>e.entity_type==='recovery_archive'),false);const m=mounted('decks',state);assert.ok(Number(m.root.querySelectorAll('button').find(n=>n.dataset.scope==='').querySelector('small').textContent)>=127);assert.ok(listed(m.root).length>=40);assert.equal(named041(m.root,'새 덱'),undefined);const deck=mounted('decks',state,{deck:listed(m.root)[0],part:'name'});assert.equal(find(deck.root,'덱 이름').disabled,true);named041(deck.root,'덱 관리').click();assert.equal(button(deck.document,'덱 복사').disabled,true);assert.equal(button(deck.document,'덱 삭제').disabled,true);assert.equal(deck.writes.length,0);assert.equal(m.writes.length,0);});
test('entry page and all legacy routes run only the unified DB app, never the old draft modules or iframes',()=>{const index=fs.readFileSync(new URL('index.html',web),'utf8'),app=fs.readFileSync(new URL('app.js',web),'utf8');assert.match(index,/authoring-root/);assert.doesNotMatch(index,/<iframe|온라인 저장본|기기 편집본|builder-engine/);assert.doesNotMatch(app,/data\/cards\.json|loadNativeDraft038|loadReviews037/);for(const file of ['ai-decks.html','native035.html','campaign164.html','starters026.html','characters.html','card-packs.html','expedition-content.html','expedition-content166.html']){const body=fs.readFileSync(new URL(file,web),'utf8');assert.match(body,/location\.replace/);assert.doesNotMatch(body,/<iframe|native035-editor\.js|ai-decks\.js|campaign164\.js|starters026\.js|expedition-content166\.js/);}});


test('null overrides inherit exact DB frozen limits while -1 clears speed, without using the older published override',()=>{const state=fixture(),source=1449;state.entities.push({entity_type:'card_limit',entity_id:String(source),version:1,content:{normal_limit:null,speed_limit:null,frozen_normal_limit:1,frozen_speed_limit:2}});let card=normalizeCatalog039(state).find(c=>c.source_id===source);assert.equal(card.deck_limit,1);assert.equal(card.speed_limit,2);assert.equal(card.normal_limit_setting,null);assert.equal(card.speed_limit_setting,null);state.entities.at(-1).content.speed_limit=-1;state.entities.at(-1).content.normal_limit=2;card=normalizeCatalog039(state).find(c=>c.source_id===source);assert.equal(card.deck_limit,2);assert.equal(card.speed_limit,null);delete state.entities.at(-1).content.frozen_normal_limit;state.entities.at(-1).content.normal_limit=null;assert.throws(()=>normalizeCatalog039(state),/기본 자료/);});
test('inherited speed group still prevents an illegal second copy in the actual deck editor policy',()=>{const state=fixture();for(const source of [197,1449])state.entities.push({entity_type:'card_limit',entity_id:String(source),content:{normal_limit:null,speed_limit:null,frozen_normal_limit:3,frozen_speed_limit:2}});const cards=normalizeCatalog039(state),a=cards.find(c=>c.source_id===197),b=cards.find(c=>c.source_id===1449),deck={main:[{source_id:a.source_id,identity_key:a.identity_key,count:2}],extra:[],banlist_enabled:true};assert.throws(()=>changeDeckCard039(deck,b,1,cards),/제한 2/);});
test('LP and opening controls of an opponent use reviewed deck bounds, not chapter-role bounds',t=>{const ui=opponent307(t,fixture()),lp=find(ui.box(),'추가 LP'),opening=find(ui.box(),'시작 패 추가 장수');assert.equal(Number(lp.min),0);assert.equal(Number(lp.max),8000);assert.equal(Number(opening.max),3);lp.value='1';lp.fire('input');opening.value='4';opening.fire('input');assert.equal(ui.writes.length,0);lp.value='100';lp.fire('input');opening.value='3';opening.fire('input');assert.equal(ui.writes.length,2);const values=ui.writes.map(([,,fields])=>fields.entries[0].encounter);assert.equal(values[0].lp_bonus,100);assert.equal(values[1].opening_draw_bonus,3);});
test('starter names stop at80 while list cardinality follows the actual100-entry DB capability',()=>{assert.equal(fields.starter_list.fields.entries.max,100);const state=fixture(),entity=state.entities.find(e=>e.entity_type==='starter_list'),m=mounted('decks',state,{deck:entity.content.entries[0].deck_id,part:'starter'}),name=find(m.root,'게임에 보이는 이름');assert.equal(Number(name.maxLength),80);name.value='가'.repeat(81);name.fire('input');assert.equal(m.writes.length,0);name.value='가'.repeat(80);name.fire('input');assert.equal(m.writes.length,1);
  state.bootstrap.capabilities.entities.starter_list.fields.entries.max=entity.content.entries.length;const other=state.entities.find(e=>e.entity_type==='deck'&&!entity.content.entries.some(r=>r.deck_id===e.entity_id));other.content.banlist_enabled=true;const bounded=mounted('decks',state,{deck:other.entity_id,part:'starter'}),on=find(bounded.root,'시작 덱으로 쓰기');assert.equal(on,undefined,'no switch where none can be added');assert.deepEqual(bounded.root.querySelector('.s307-why').querySelectorAll('button').map(node=>node.textContent),[],'and no other way in');assert.match(bounded.root.textContent,/개까지 등록할 수 있습니다/);assert.equal(bounded.writes.length,0);});
test('registering a100-character deck keeps its full name and starts with a valid starter label',async()=>{const state=fixture(),entity=state.entities.find(e=>e.entity_type==='starter_list'),deck=state.entities.find(e=>e.entity_type==='deck'&&!entity.content.entries.some(r=>r.deck_id===e.entity_id));assert.ok(deck);entity.content.entries=entity.content.entries.slice(0,3);deck.content.banlist_enabled=true;deck.content.deck_name='가'.repeat(100);const m=mounted('decks',state,{deck:deck.entity_id,part:'starter'}),on=find(m.root,'시작 덱으로 쓰기');assert.equal(on.disabled,false);on.checked=true;on.fire('change');await Promise.resolve();assert.equal(m.writes[0][2].entries.at(-1).name,'가'.repeat(80));assert.equal(m.writes[0][2].entries.at(-1).deck_id,deck.entity_id);assert.equal(deck.content.deck_name.length,100);assert.equal(m.writes.length,1);});
test('start-grave entries allow twelve per row while enforcing the current twelve-card total',t=>{const ui=opponent307(t,fixture(),{encounter:{skills:[{kind:'start_grave',value:0,threshold:0,sourceId:-1,position:0,entries:[{sourceId:0,count:7},{sourceId:22,count:5}]}]}}),trait=ui.root.querySelector('.s307-trait'),counts=trait.querySelectorAll('input').filter(n=>/매수$/.test(n.getAttribute('aria-label')));assert.equal(counts.length,2);assert.equal(Number(counts[0].max),12);assert.equal(Number(counts[1].max),12);assert.equal(trait.querySelector('.s307-counted-total').textContent,'합계 12 / 12장');assert.equal(trait.querySelectorAll('.au-card-pick').length,0);counts[0].value='8';counts[0].fire('input');assert.equal(ui.writes.length,0);assert.equal(counts[0].getAttribute('aria-invalid'),'true');assert.match(counts[0].parentElement.textContent,/12/);counts[0].value='6';counts[0].fire('input');assert.equal(ui.written().skills[0].entries.reduce((n,r)=>n+r.count,0),11);});


test('changing a deep-linked deck updates the common route instead of leaving the old query deck active',()=>{const state=fixture(),decks=state.entities.filter(e=>e.entity_type==='deck'),navigations=[],document=new Document041(),root=document.createElement('main'),panels=createAuthoringPanels039({document,onChange:()=>Promise.resolve(),onNavigate:(section,place)=>navigations.push([section,{...place}])});document.body.append(root);panels.openPlace307('decks',{deck:decks[0].entity_id},state);panels.render('decks',root,state);assert.equal(panels.place307('decks').deck,decks[0].entity_id);panels.openPlace307('decks',{},state);panels.render('decks',root,state);const search=find(root,'덱 검색');search.value=decks[1].entity_id;search.fire('input');root.querySelectorAll('.s307-item-open').find(n=>n.dataset.id===decks[1].entity_id).click();assert.deepEqual(navigations,[['decks',{deck:decks[1].entity_id}]]);panels.openPlace307(...navigations[0],state);panels.render('decks',root,state);assert.equal(panels.place307('decks').deck,decks[1].entity_id);});
test('intentional section navigation resets page scroll and focuses main while autosave preserves the editor caret',()=>{
 const document=new Document041(),root=document.createElement('div'),state=fixture(),deck=state.entities.find(e=>e.entity_type==='deck'),scrolls=[],events={};let update;document.body.append(root);
 const window={location:{href:'https://example.test/index.html?section=cards'},scrollY:500,history:{pushState(_a,_b,path){window.location.href=new URL(path,window.location.href).href;}},scrollTo(options){scrolls.push(options);this.scrollY=options.top;},setTimeout,clearTimeout,addEventListener(name,fn){events[name]=fn;},removeEventListener(name){delete events[name];}};
 const store={snapshot:()=>state,subscribe(fn){update=fn;fn(state);return ()=>{};},patch:()=>Promise.resolve()},shell=mountAuthoringShell039({root,store,document,window});
 assert.equal(scrolls.length,0);shell.navigate('decks',{deck:deck.entity_id,part:'name'});assert.equal(window.scrollY,0);assert.deepEqual(scrolls[0],{top:0,left:0,behavior:'instant'});assert.equal(document.activeElement.id,'authoring-main');assert.equal(document.activeElement.getAttribute('tabindex'),'-1');
 const input=find(root,'덱 이름');input.focus();input.setSelectionRange(1,3);window.scrollY=480;deck.content.deck_name+=' 수정';update({...state});
 assert.equal(scrolls.length,1);assert.equal(window.scrollY,480);assert.equal(document.activeElement,find(root,'덱 이름'));assert.equal(document.activeElement.selectionStart,1);assert.equal(document.activeElement.selectionEnd,3);
 window.location.href='https://example.test/index.html?section=events';events.popstate();assert.equal(scrolls.length,2);assert.equal(window.scrollY,0);assert.equal(document.activeElement.id,'authoring-main');shell.destroy();
});

test('renaming a deck carries a management title that only mirrored the old name, and keeps a distinct one', () => {
  const state = fixture(), [first] = state.entities.filter(row => row.entity_type === 'deck');
  Object.assign(first.content, {deck_name: '복사한 덱', management_title: '복사한 덱'});
  const m = mounted('decks', state, {deck: first.entity_id, part: 'name'}), game = find(m.root, '덱 이름');
  game.value = '새 덱 이름'; game.fire('input');
  assert.deepEqual(m.writes[0].slice(0, 3), ['deck', first.entity_id, {deck_name: '새 덱 이름', name: '새 덱 이름', management_title: '새 덱 이름'}]);
  const distinct = fixture(), [kept] = distinct.entities.filter(row => row.entity_type === 'deck');
  Object.assign(kept.content, {deck_name: '다른 덱', management_title: '다른 덱 관리용'});
  const k = mounted('decks', distinct, {deck: kept.entity_id, part: 'name'}), keptName = find(k.root, '덱 이름');
  keptName.value = '다른 덱 새 이름'; keptName.fire('input');
  assert.deepEqual(k.writes[0].slice(0, 3), ['deck', kept.entity_id, {deck_name: '다른 덱 새 이름', name: '다른 덱 새 이름'}]);
});

test('the deck list names the game deck when the management title differs', () => {
  const state = fixture(), [first] = state.entities.filter(row => row.entity_type === 'deck');
  Object.assign(first.content, {deck_name: '게임에 나오는 이름', management_title: '관리용 이름'});
  const m = mounted('decks', state), row = m.root.querySelectorAll('.s307-item').find(node => node.dataset.id === first.entity_id) ?? (() => { const search = find(m.root, '덱 검색'); search.value = '관리용 이름'; search.fire('input'); return m.root.querySelector('.s307-item'); })();
  assert.equal(row.querySelector('strong').textContent, '관리용 이름'); assert.match(row.querySelector('.s307-item-sub').textContent, /^덱 이름 게임에 나오는 이름/);
  const open = mounted('decks', state, {deck: first.entity_id}); assert.equal(open.root.querySelector('h1').textContent, '관리용 이름'); assert.match(open.root.querySelector('.s307-deck-head').textContent, /덱 이름 게임에 나오는 이름/);
});
