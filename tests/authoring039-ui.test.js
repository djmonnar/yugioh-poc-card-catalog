import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {normalizeCatalog039,sourceId039,nativeExtra039,changeDeckCard039,validateInput039,fieldValue039,formSchema039,deckDisplayName039,createAuthoringPanels039,publicEntities039} from '../authoring039-panels.js';
import {route039,saveLabel039,mountAuthoringShell039} from '../authoring039-shell.js';
import {authoringFixtureData039} from './authoring-fixture039.js';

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

class Node039{
  constructor(tag,doc){this.tagName=tag.toUpperCase();this.ownerDocument=doc;this.children=[];this.dataset={};this.attributes={};this.listeners={};this._text='';this._value=null;this.className='';this.hidden=false;this.disabled=false;this.open=false;this.style={};if(tag==='textarea')Object.defineProperty(this,'type',{get:()=> 'textarea'});}
  set textContent(v){this._text=String(v??'');this.children=[];}get textContent(){return this._text+this.children.map(c=>c.textContent??'').join('');}
  set value(v){this._value=String(v??'');}get value(){return this._value??(this.tagName==='SELECT'?this.options.find(o=>!o.disabled)?.value??'':'');}
  get options(){return this.querySelectorAll('option');}get selectedOptions(){return this.options.filter(o=>o.value===this.value);}get lastChild(){return this.children.at(-1);}get parentElement(){return this.parentNode??null;}
  get classList(){return {add:v=>{this.className+=' '+v;},toggle:(v,on)=>{const all=new Set(this.className.split(/\s/).filter(Boolean));if(on??!all.has(v))all.add(v);else all.delete(v);this.className=[...all].join(' ');},contains:v=>this.className.split(/\s/).includes(v)};}
  append(...nodes){for(const n of nodes){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(x=>x!==n);n.parentNode=this;this.children.push(n);}}
  prepend(n){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(x=>x!==n);n.parentNode=this;this.children.unshift(n);}
  replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];this._text='';this.append(...nodes);}
  insertBefore(n,before){n.parentNode=this;const i=this.children.indexOf(before);this.children.splice(i<0?this.children.length:i,0,n);}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;}
  setAttribute(k,v){this.attributes[k]=String(v);if(k==='id')this.id=String(v);}getAttribute(k){return this.attributes[k]??null;}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}focus(){this.ownerDocument.activeElement=this;}setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b;}showModal(){this.open=true;}close(){this.open=false;}
  fire(name){const e={target:this,preventDefault(){}};this['on'+name]?.(e);for(const fn of this.listeners[name]??[])fn(e);}click(){this.fire('click');}
  querySelectorAll(selector){const predicates=selector.split(',').map(s=>s.trim()),matches=n=>predicates.some(s=>s==='[data-edit-key]'?n.dataset.editKey!==undefined:s.startsWith('.')?n.className.split(/\s/).includes(s.slice(1)):s.startsWith('#')?n.id===s.slice(1):s==='input:checked'?n.tagName==='INPUT'&&n.checked:n.tagName===s.toUpperCase());return this.children.flatMap(n=>[...(matches(n)?[n]:[]),...n.querySelectorAll(selector)]);}
  querySelector(s){return this.querySelectorAll(s)[0]??null;}
}
class Document039{constructor(){this.body=new Node039('body',this);this.activeElement=this.body;}createElement(tag){return new Node039(tag,this);}}
function mounted(section,state=fixture()){const document=new Document039(),root=document.createElement('main'),writes=[],errors=[];document.body.append(root);const panels=createAuthoringPanels039({document,onChange:(...args)=>{writes.push(args);return Promise.resolve();},onError:e=>errors.push(e)});panels.render(section,root,state);return {document,root,panels,writes,errors,state};}
const find=(root,label)=>root.querySelectorAll('input,select,textarea').find(n=>n.getAttribute('aria-label')===label);
const button=(root,label)=>root.querySelectorAll('button').find(n=>n.textContent===label);
const deckOptions=root=>root.querySelectorAll('button').filter(n=>n.classList.contains('au-deck-option170'));
const activeDeck=root=>deckOptions(root).find(n=>n.getAttribute('aria-current')==='true')?.getAttribute('data-deck-id')??null;

test('1456 DB catalog rows normalize without changing source data or immutable source-zero identity',()=>{const state=fixture(),before=JSON.stringify(state.bootstrap.catalog),cards=normalizeCatalog039(state);assert.equal(cards.length,1456);assert.equal(new Set(cards.map(c=>c.source_id)).size,1456);const blue=mainCard(cards);assert.equal(sourceId039(blue),0);assert.equal(blue.code,89631139);assert.equal(blue.type,'일반 몬스터');assert.equal(blue.race,'드래곤족');assert.equal(blue.attribute,'빛');assert.match(blue.image,/0816\.webp/);assert.equal(JSON.stringify(state.bootstrap.catalog),before);assert.equal(cards.filter(c=>!c.special).length,1450);});
test('authoring entity IDs apply display/settings/tags even when content has no source ID, and cannot replace immutable metadata',()=>{const state=fixture(),blue=state.bootstrap.catalog.cards.find(c=>c.source_id===0);state.entities.push({entity_type:'card_display',entity_id:'0',content:{name:'새 이름',description:'수정된 설명',code:123,native_type:4},version:2},{entity_type:'card_setting',entity_id:'0',content:{rarity:'N',stock:false,draw_enabled:false},version:2},{entity_type:'card_annotation',entity_id:'0',content:{tags:['테스트'],links:[]},version:2});const card=mainCard(normalizeCatalog039(state));assert.equal(card.name_ko,'새 이름');assert.equal(card.description_ko,'수정된 설명');assert.equal(card.rarity,'N');assert.equal(card.stock,false);assert.deepEqual(card.tags,['테스트']);assert.equal(card.code,blue.code);assert.equal(card.native_type,blue.native_type);});
test('nullable limit overrides keep explicit defaults and speed-unrestricted separate',()=>{const state=fixture();state.entities.push({entity_type:'card_limit',entity_id:'0',version:2,content:{normal_limit:null,speed_limit:-1,frozen_normal_limit:3,frozen_speed_limit:null}});const card=mainCard(normalizeCatalog039(state));assert.equal(card.normal_limit_setting,null);assert.equal(card.speed_limit_setting,-1);assert.equal(card.speed_limit,null);});
test('all 30 new cards have Korean/English/code search material and correct source-based art',()=>{for(const c of normalizeCatalog039(fixture()).filter(c=>c.source_id>=2390)){assert.match(c.image,new RegExp(`/239[0-9]\\.jpg|/24[01][0-9]\\.jpg`));assert.ok(c.searchText.includes(String(c.code)));assert.ok(c.searchText.includes(c.name_en.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'')));}});
test('source zero adds/removes normally, rejects token/extra placement and never mutates the previous deck',()=>{const cards=normalizeCatalog039(fixture()),blue=mainCard(cards),before={name:'적',deck_name:'덱',banlist_enabled:false,main:[],extra:[],skills:[{kind:'parasite_deck'}]},next=changeDeckCard039(before,blue,1,cards);assert.equal(next.main[0].source_id,0);assert.equal(before.main.length,0);assert.deepEqual(next.skills,before.skills);assert.equal(changeDeckCard039(next,blue,-1,cards).main.length,0);assert.throws(()=>changeDeckCard039(before,cards.find(c=>c.special),1,cards));const fusion=cards.find(nativeExtra039);assert.ok(fusion);assert.equal(changeDeckCard039(before,fusion,1,cards).extra.length,1);});
test('physical alias copies and absent lower-limit siblings are checked before an add',()=>{const a={source_id:0,identity_key:'a',code:100,alias:0,deck_limit:3,native_type:17,playable:true},b={source_id:1,identity_key:'b',code:101,alias:100,deck_limit:1,native_type:17,playable:true},deck={banlist_enabled:false,main:[{source_id:0,identity_key:'a',count:3}],extra:[]};assert.throws(()=>changeDeckCard039(deck,b,1,[a,b]),/3장/);const limited={...deck,banlist_enabled:true,main:[{source_id:0,identity_key:'a',count:1}]};assert.throws(()=>changeDeckCard039(limited,a,1,[a,b]),/제한/);assert.equal(changeDeckCard039({...limited,banlist_enabled:false},a,1,[a,b]).main[0].count,2);});
test('every runtime57 relic and33 event parameter has the exact C# exported bound in the generated form',()=>{const state=fixture();for(const kind of ['relic','event'])for(const e of state.entities.filter(e=>e.entity_type===kind)){const schema=formSchema039(state,e),bound=seed.form[kind==='relic'?'relics':'events'].find(r=>r.id===e.entity_id).bounds;for(const [key,b]of Object.entries(bound)){assert.equal(schema.properties.params.properties[key].minimum,b.min);assert.equal(schema.properties.params.properties[key].maximum,b.max);}for(const immutable of ['id','kind','iconKey','supportStatus','encounterId'])assert.equal(schema.properties[immutable],undefined);}});
test('bounded field conversion preserves numeric enums, nullable choices and invalid input failures',()=>{assert.equal(validateInput039({type:'integer',minimum:0,maximum:3},'0'),0);assert.throws(()=>validateInput039({type:'integer',minimum:0,maximum:3},''));assert.throws(()=>validateInput039({type:'integer',minimum:0,maximum:3},'1.2'));assert.equal(validateInput039({enum:[null,0,1]},null),null);assert.equal(validateInput039({enum:[0,1]},0),0);assert.throws(()=>validateInput039({enum:[0,1]},'0'));assert.throws(()=>fieldValue039({},['__proto__','polluted'],true));});
test('same-name rich decks remain distinct and show their actual chapter/starter usage',()=>{const state={entities:[{entity_type:'deck',entity_id:'a',content:{deck_name:'메이 초급'}},{entity_type:'deck',entity_id:'b',content:{deck_name:'메이 초급'}},{entity_type:'chapter_role',entity_id:'1:battle',content:{chapter:1,role:'battle',entries:[{deck_id:'a'}]}},{entity_type:'chapter_role',entity_id:'2:elite',content:{chapter:2,role:'elite',entries:[{deck_id:'b'}]}},{entity_type:'starter_list',entity_id:'main',content:{entries:[{deck_id:'b'}]}}]};assert.match(deckDisplayName039(state,state.entities[0]),/1장 일반/);assert.match(deckDisplayName039(state,state.entities[1]),/2장 엘리트, 시작 덱/);});
test('single-app route keeps card links, and save labels never claim invalid/pending data is saved',()=>{assert.deepEqual(route039('https://example.test/index.html?section=decks&deck=x#card-816'),{section:'decks',deck:'x',card:'816'});assert.equal(route039('https://example.test/?section=unknown').section,'cards');assert.match(saveLabel039({bootstrap:{},phase:'invalid'}),/입력 확인/);assert.match(saveLabel039({bootstrap:{},phase:'pending',pending:1}),/저장 중/);assert.equal(saveLabel039({bootstrap:{},phase:'ready',pending:0,canEdit:false}),'열람 중');});
test('actual catalog render and card dialog support read-only textarea.type without assigning it',()=>{const m=mounted('cards'),cards=normalizeCatalog039(m.state),card=cards.find(c=>c.source_id===2390);assert.ok(m.root.textContent.includes('1,456종'));assert.doesNotThrow(()=>m.panels.openCard(card));const modal=m.document.body.querySelector('dialog');assert.equal(modal.open,true);assert.equal(find(modal,'카드 설명').tagName,'TEXTAREA');assert.equal(m.errors.length,0);});
test('actual Native card grade input emits one typed DB target and does not transmit immutable fields',async()=>{const m=mounted('cards'),card=normalizeCatalog039(m.state).find(c=>c.source_id===2390);m.panels.openCard(card);const modal=m.document.body.querySelector('dialog'),rarity=find(modal,'등급');assert.equal(rarity.options.some(o=>o.value==='L'),false);rarity.value='UR';rarity.fire('change');await Promise.resolve();assert.deepEqual(m.writes[0],['card_setting','2390',{rarity:'UR'},{operation:'patch'}]);assert.equal(m.errors.length,0);});
test('actual base legend grade remains selectable and atomically turns stock/reward off',async()=>{const m=mounted('cards'),card=normalizeCatalog039(m.state).find(c=>c.source_id<2390&&!c.special);m.panels.openCard(card);const rarity=find(m.document.body.querySelector('dialog'),'등급');assert.ok(rarity.options.find(o=>o.value==='L'&&!o.disabled));rarity.value='L';rarity.fire('change');await Promise.resolve();assert.deepEqual(m.writes[0].slice(0,3),['card_setting',String(card.source_id),{rarity:'L',stock:false,draw_enabled:false}]);});
test('new deck action creates the reviewed rich authoring shape with zero cards and no old-engine fields',()=>{const m=mounted('decks');button(m.root,'새 덱').click();const [type,id,value,options]=m.writes[0];assert.equal(type,'deck');assert.ok(id.startsWith('deck-'));assert.deepEqual(value.main,[]);assert.equal(value.deck_name,'새 덱');assert.equal(value.opening_draw_bonus,0);assert.equal(value.profile_id,characters[0].profile_id);for(const forbidden of ['ruleset','source_recipe','groups','side','strategy','character_id','deck_id'])assert.equal(value[forbidden],undefined);assert.equal(options.operation,'create');});
test('editing a rich deck name emits only its changed field and preserves original inline skills',()=>{const state=fixture(),deck=state.entities.find(e=>e.entity_type==='deck'),original=JSON.stringify(deck.content.skills),m=mounted('decks',state),name=find(m.root,'덱 이름');name.value='새 이름';name.fire('input');assert.deepEqual(m.writes[0].slice(0,3),['deck',deck.entity_id,{deck_name:'새 이름'}]);assert.equal(JSON.stringify(deck.content.skills),original);assert.ok(m.root.textContent.includes('전투 특성'));});
test('the deck editor searches by management title and edits it independently of the game name',()=>{
  const state=fixture(),[first,second]=state.entities.filter(row=>row.entity_type==='deck');
  Object.assign(first.content,{deck_name:'듀얼몬스터',management_title:'듀얼몬스터 초급'});
  Object.assign(second.content,{deck_name:'듀얼몬스터',management_title:'듀얼몬스터 중급'});
  const m=mounted('decks',state),management=find(m.root,'관리용 제목'),game=find(m.root,'덱 이름');
  assert.equal(management.value,'듀얼몬스터 초급');assert.equal(game.value,'듀얼몬스터');
  management.value='  듀얼몬스터 상급  ';management.fire('input');
  assert.deepEqual(m.writes[0].slice(0,3),['deck',first.entity_id,{management_title:'듀얼몬스터 상급'}]);
  management.value='';management.fire('input');
  assert.deepEqual(m.writes[1].slice(0,3),['deck',first.entity_id,{management_title:''}]);
  const search=find(m.root,'편집할 덱 검색');
  search.value='듀얼 몬스터 중급';search.fire('input');
  assert.deepEqual(deckOptions(m.root).map(option=>option.getAttribute('data-deck-id')),[second.entity_id]);
  assert.match(deckOptions(m.root).find(option=>option.getAttribute('data-deck-id')===second.entity_id).textContent,/듀얼몬스터 중급/);
  search.value='듀얼몬스터';search.fire('input');
  assert.ok(deckOptions(m.root).some(option=>option.getAttribute('data-deck-id')===first.entity_id));
});
test('starter registration displays the management title in the picker and defaults to the game deck name',()=>{
  const state=fixture(),starters=state.entities.find(row=>row.entity_type==='starter_list');
  const deck=state.entities.find(row=>row.entity_type==='deck'&&!starters.content.entries.some(entry=>entry.deck_id===row.entity_id));
  Object.assign(deck.content,{deck_name:'듀얼몬스터',management_title:'듀얼몬스터 중급'});
  const m=mounted('starters',state),select=find(m.root,'추가할 시작 덱');
  assert.match(select.options.find(option=>option.value===deck.entity_id).textContent,/듀얼몬스터 중급/);
  select.value=deck.entity_id;select.fire('change');
  assert.equal(find(m.root,'등록할 게임 표시 이름').value,'듀얼몬스터');
});
test('starter name fields identify and edit the game label and the linked deck management title independently',()=>{
  const state=fixture(),starters=state.entities.find(row=>row.entity_type==='starter_list'),entry=starters.content.entries[0];
  const deck=state.entities.find(row=>row.entity_type==='deck'&&row.entity_id===entry.deck_id);
  entry.name='게임 선택창 이름';
  Object.assign(deck.content,{deck_name:'원본 덱 이름',management_title:'제작소 관리 제목'});
  const m=mounted('starters',state),row=m.root.querySelector('.au-starter-row');
  assert.equal(row.querySelector('h3').textContent,'게임 선택창 이름');
  assert.match(row.textContent,/관리용 제목 · 제작소 관리 제목/);
  const game=find(row,'게임 표시 이름'),management=find(row,'관리용 제목');
  assert.equal(game.value,entry.name);assert.equal(management.value,deck.content.management_title);
  game.value='수정한 게임 표시 이름';game.fire('input');
  management.value='  수정한 관리 제목  ';management.fire('input');
  assert.deepEqual(m.writes[0].slice(0,3),['starter_list',starters.entity_id,{entries:starters.content.entries.map(item=>item===entry?{...item,name:'수정한 게임 표시 이름'}:item)}]);
  assert.deepEqual(m.writes[1].slice(0,3),['deck',entry.deck_id,{management_title:'수정한 관리 제목'}]);
  assert.equal(deck.content.deck_name,'원본 덱 이름');
  state.canEdit=false;state.entities=[];state.gamePayload=state.bootstrap.game;
  const reader=mounted('starters',state),publicRow=reader.root.querySelector('.au-starter-row');
  assert.equal(find(publicRow,'게임 표시 이름').disabled,true);assert.equal(find(publicRow,'관리용 제목').disabled,true);
  assert.equal(reader.writes.length,0);
});
test('shared deck cover switches to a single member and clears on its last copy removal',async()=>{
  const state=fixture(),deck=state.entities.find(row=>row.entity_type==='deck');
  state.bootstrap.capabilities.entities.deck.fields.representative_source_id={type:'nullable_integer',min:0,max:2147483647};
  const cards=normalizeCatalog039(state);
  const [first,second]=deck.content.main.slice(0,2).map(ref=>cards.find(card=>card.source_id===ref.source_id));
  assert(first&&second);
  deck.content.representative_source_id=first.source_id;
  const m=mounted('decks',state),cover=(card)=>find(m.root,`${card.name_ko}를 시작 덱 대표 카드로 지정`);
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
  m.root.querySelector('.au-deck-owned').querySelectorAll('button').find(
    button=>button.getAttribute('aria-label')===`${second.name_ko} 빼기`).click();
  const patch=m.writes.at(-1)[2];
  assert.equal(patch.representative_source_id,null);
  assert(!patch.main.some(row=>row.source_id===second.source_id));
});
test('relic and event views expose actual runtime parameter controls instead of raw JSON editors',()=>{for(const section of ['relics','events']){const m=mounted(section);assert.ok(m.root.querySelectorAll('input').some(n=>n.type==='number'));assert.ok(m.root.querySelectorAll('textarea').length>=1);assert.equal(m.root.querySelectorAll('textarea').some(n=>n.value.startsWith('{')),false);}});
test('new pack action uses the actual017 template shape and global price/count settings stay separate',()=>{const m=mounted('packs');button(m.root,'새 카드팩').click();const [type,id,content]=m.writes[0];assert.equal(type,'meta_pack');assert.equal(content.id,id);assert.deepEqual(content.sourceIds,[]);assert.equal(content.price,undefined);assert.equal(content.cardsPerPack,undefined);});
test('pending zero-card deck says the DB write is pending and game application needs completion',()=>{const state=fixture(),deck=state.entities.find(e=>e.entity_type==='deck');deck.content.main=[];deck.pending=true;deck.state='draft';const m=mounted('decks',state);assert.ok(m.root.textContent.includes('DB에 저장 중'));assert.ok(m.root.textContent.includes('0/20장'));assert.ok(m.root.textContent.includes('완성하면 게임에 반영'));});
test('shop editor uses the real runtime shop schema and fixed-source cardinality rather than old166 fields',()=>{const state=fixture(),rules=read('Runtime/Export/shop-rules039.json');state.entities.push({entity_type:'shop_rules',entity_id:'main',version:1,content:rules,state:'saved',issues:[]});const schema=formSchema039(state,state.entities.at(-1));assert.equal(schema.properties.regular_card_count.minimum,1);assert.equal(schema.properties.regular_card_count.maximum,10);assert.equal(schema.properties.fixed_source_ids.maxItemsFrom,'regular_card_count');const m=mounted('shop',state);assert.ok(find(m.root,'일반 카드 진열 수'));assert.ok(find(m.root,'첫 새로고침 골드'));assert.equal(find(m.root,'첫 새로고침 골드').max,1000000);});
test('shared-trait binding sends UUID independently of the installed presentation profile',()=>{const state=fixture();assert.ok(fields.deck.fields.shared_character_id,'shared binding schema must be present');const deck=state.entities.find(e=>e.entity_type==='deck'),oldProfile=deck.content.profile_id,m=mounted('decks',state),select=find(m.root,'공용 특성 연결');assert.ok(select);select.value=characters[0].id;select.fire('change');assert.deepEqual(m.writes[0].slice(0,3),['deck',deck.entity_id,{shared_character_id:characters[0].id,shared_skill_profile_id:null,use_shared_skills:true}]);assert.equal(deck.content.profile_id,oldProfile);});
test('category restore and owner recovery download use typed targets without activating old drafts',()=>{const state=fixture();state.entities.push({entity_type:'category',entity_id:'보관 분류',version:3,content:{name:'보관 분류',archived:true}},{entity_type:'recovery_archive',entity_id:'a'.repeat(64),version:1,content:{source_key:'poc-ai-decks-v1',bytes:100}});const m=mounted('categories',state);button(m.root,'보관 분류 복원').click();assert.deepEqual(m.writes[0],['category','보관 분류',{archived:false},{operation:'patch'}]);m.panels.render('recovery',m.root,state);assert.ok(m.root.textContent.includes('자동으로 게임 설정을 바꾸지 않습니다'));assert.equal(m.writes.length,1);});
test('anonymous readers see validated DB game decks/roles/content without receiving unfinished authoring entities',()=>{const state=fixture();state.canEdit=false;state.entities=[];state.bootstrap.authoring=null;state.gamePayload={...seed.payload,shop_rules:read('Runtime/Export/shop-rules039.json')};const rows=publicEntities039(state);assert.equal(rows.filter(e=>e.entity_type==='chapter_role').length,9);assert.equal(rows.filter(e=>e.entity_type==='relic').length,57);assert.equal(rows.filter(e=>e.entity_type==='event').length,33);assert.equal(rows.some(e=>e.entity_type==='recovery_archive'),false);const m=mounted('decks',state);assert.ok(Number(/^([\d,]+)개 중/.exec(m.root.querySelector('.au-deck-count170').textContent)?.[1].replace(/,/g,''))>=127);assert.ok(deckOptions(m.root).length>=40);assert.equal(find(m.root,'덱 이름').disabled,true);assert.equal(button(m.root,'새 덱').disabled,true);assert.equal(button(m.root,'덱 복사').disabled,true);assert.equal(m.writes.length,0);});
test('entry page and all legacy routes run only the unified DB app, never the old draft modules or iframes',()=>{const index=fs.readFileSync(new URL('index.html',web),'utf8'),app=fs.readFileSync(new URL('app.js',web),'utf8');assert.match(index,/authoring-root/);assert.doesNotMatch(index,/<iframe|온라인 저장본|기기 편집본|builder-engine/);assert.doesNotMatch(app,/data\/cards\.json|loadNativeDraft038|loadReviews037/);for(const file of ['ai-decks.html','native035.html','campaign164.html','starters026.html','characters.html','card-packs.html','expedition-content.html','expedition-content166.html']){const body=fs.readFileSync(new URL(file,web),'utf8');assert.match(body,/location\.replace/);assert.doesNotMatch(body,/<iframe|native035-editor\.js|ai-decks\.js|campaign164\.js|starters026\.js|expedition-content166\.js/);}});


test('null overrides inherit exact DB frozen limits while -1 clears speed, without using the older published override',()=>{const state=fixture(),source=1449;state.entities.push({entity_type:'card_limit',entity_id:String(source),version:1,content:{normal_limit:null,speed_limit:null,frozen_normal_limit:1,frozen_speed_limit:2}});let card=normalizeCatalog039(state).find(c=>c.source_id===source);assert.equal(card.deck_limit,1);assert.equal(card.speed_limit,2);assert.equal(card.normal_limit_setting,null);assert.equal(card.speed_limit_setting,null);state.entities.at(-1).content.speed_limit=-1;state.entities.at(-1).content.normal_limit=2;card=normalizeCatalog039(state).find(c=>c.source_id===source);assert.equal(card.deck_limit,2);assert.equal(card.speed_limit,null);delete state.entities.at(-1).content.frozen_normal_limit;state.entities.at(-1).content.normal_limit=null;assert.throws(()=>normalizeCatalog039(state),/기본 자료/);});
test('inherited speed group still prevents an illegal second copy in the actual deck editor policy',()=>{const state=fixture();for(const source of [197,1449])state.entities.push({entity_type:'card_limit',entity_id:String(source),content:{normal_limit:null,speed_limit:null,frozen_normal_limit:3,frozen_speed_limit:2}});const cards=normalizeCatalog039(state),a=cards.find(c=>c.source_id===197),b=cards.find(c=>c.source_id===1449),deck={main:[{source_id:a.source_id,identity_key:a.identity_key,count:2}],extra:[],banlist_enabled:true};assert.throws(()=>changeDeckCard039(deck,b,1,cards),/제한 2/);});
test('deck LP and opening controls use reviewed deck bounds, not chapter-role bounds',()=>{const m=mounted('decks'),lp=find(m.root,'덱의 추가 LP'),opening=find(m.root,'시작 패 추가 장수');assert.equal(lp.min,0);assert.equal(lp.max,8000);assert.equal(opening.max,3);lp.value='1';lp.fire('input');opening.value='4';opening.fire('input');assert.equal(m.writes.length,0);lp.value='100';lp.fire('input');opening.value='3';opening.fire('input');assert.equal(m.writes.length,2);assert.deepEqual(m.writes[0][2],{lp_bonus:100});assert.deepEqual(m.writes[1][2],{opening_draw_bonus:3});});
test('category inputs take the actual 40-character DB cap and reject programmatic over-limit input',()=>{assert.equal(fields.category.fields.name.max,40);const m=mounted('categories'),input=find(m.root,'새 카테고리 이름');assert.equal(input.maxLength,40);input.value='가'.repeat(41);button(m.root,'카테고리 추가').click();assert.equal(m.writes.length,0);assert.equal(m.errors.length,1);input.value='가'.repeat(40);button(m.root,'카테고리 추가').click();assert.equal(m.writes.length,1);});
test('starter names stop at80 while list cardinality follows the actual100-entry DB capability',()=>{assert.equal(fields.starter_list.fields.entries.max,100);const m=mounted('starters'),name=find(m.root,'게임 표시 이름');assert.equal(name.maxLength,80);name.value='가'.repeat(81);name.fire('input');assert.equal(m.writes.length,0);name.value='가'.repeat(80);name.fire('input');assert.equal(m.writes.length,1);const state=fixture(),entity=state.entities.find(e=>e.entity_type==='starter_list');state.bootstrap.capabilities.entities.starter_list.fields.entries.max=entity.content.entries.length;const bounded=mounted('starters',state);assert.equal(button(bounded.root,'시작 덱 등록').disabled,true);button(bounded.root,'시작 덱 등록').click();assert.equal(bounded.writes.length,0);});
test('registering a100-character deck keeps its full name and asks for a separate valid starter label',()=>{const state=fixture(),entity=state.entities.find(e=>e.entity_type==='starter_list'),deck=state.entities.find(e=>e.entity_type==='deck'&&!entity.content.entries.some(r=>r.deck_id===e.entity_id));assert.ok(deck);deck.content.banlist_enabled=true;deck.content.deck_name='가'.repeat(100);const m=mounted('starters',state),select=find(m.root,'추가할 시작 덱');select.value=deck.entity_id;select.fire('change');const label=find(m.root,'등록할 게임 표시 이름');assert.equal(label.value.length,100);button(m.root,'시작 덱 등록').click();assert.equal(m.writes.length,0);label.value='별도의 시작 덱 이름';button(m.root,'시작 덱 등록').click();assert.equal(m.writes[0][2].entries.at(-1).name,label.value);assert.equal(deck.content.deck_name.length,100);});
test('start-grave entries allow twelve per row while enforcing the current twelve-card total',()=>{const state=fixture(),deck=state.entities.find(e=>e.entity_type==='deck');deck.content.skills=[{kind:'start_grave',value:0,threshold:0,sourceId:-1,position:0,entries:[{sourceId:0,count:7},{sourceId:22,count:5}]}];const m=mounted('decks',state),counts=m.root.querySelectorAll('input').filter(n=>n.getAttribute('aria-label')==='매수');assert.equal(counts.length,2);assert.equal(counts[0].max,12);assert.equal(counts[1].max,12);counts[0].value='8';counts[0].fire('input');assert.equal(m.writes.length,0);assert.equal(counts[0].getAttribute('aria-invalid'),'true');assert.match(counts[0].parentElement.textContent,/12/);const trait=m.root.querySelectorAll('details').find(n=>n.textContent.includes('시작 묘지 · 12/12장'));assert.ok(trait);assert.equal(trait.querySelectorAll('.au-card-pick').length,0);counts[0].value='6';counts[0].fire('input');assert.equal(m.writes[0][2].skills[0].entries.reduce((n,r)=>n+r.count,0),11);});


test('changing a deep-linked deck updates the common route instead of leaving the old query deck active',()=>{const document=new Document039(),root=document.createElement('main'),state=fixture(),navigations=[],decks=state.entities.filter(e=>e.entity_type==='deck'),panels=createAuthoringPanels039({document,onChange:()=>Promise.resolve(),onNavigate:(section,id)=>navigations.push([section,id])});panels.selectDeck(decks[0].entity_id);panels.render('decks',root,state);assert.equal(activeDeck(root),decks[0].entity_id);const search=find(root,'편집할 덱 검색');search.value=decks[1].entity_id;search.fire('input');deckOptions(root).find(n=>n.getAttribute('data-deck-id')===decks[1].entity_id).click();assert.deepEqual(navigations,[['decks',decks[1].entity_id]]);panels.render('decks',root,state);assert.equal(activeDeck(root),decks[1].entity_id);});
test('intentional section navigation resets page scroll and focuses main while autosave preserves the editor caret',()=>{
 const document=new Document039(),root=document.createElement('div'),state=fixture(),scrolls=[],events={};let update;
 const window={location:{href:'https://example.test/index.html?section=cards'},scrollY:500,history:{pushState(_a,_b,path){window.location.href=new URL(path,window.location.href).href;}},scrollTo(options){scrolls.push(options);this.scrollY=options.top;},setTimeout,clearTimeout,addEventListener(name,fn){events[name]=fn;},removeEventListener(name){delete events[name];}};
 const store={snapshot:()=>state,subscribe(fn){update=fn;fn(state);return ()=>{};},patch:()=>Promise.resolve()},shell=mountAuthoringShell039({root,store,document,window});
 assert.equal(scrolls.length,0);shell.navigate('decks');assert.equal(window.scrollY,0);assert.deepEqual(scrolls[0],{top:0,left:0,behavior:'instant'});assert.equal(document.activeElement.id,'authoring-main');assert.equal(document.activeElement.getAttribute('tabindex'),'-1');
 const input=find(root,'덱 이름');input.focus();input.setSelectionRange(1,3);window.scrollY=480;state.entities.find(e=>e.entity_type==='deck').content.deck_name+=' 수정';update(state);
 assert.equal(scrolls.length,1);assert.equal(window.scrollY,480);assert.equal(document.activeElement,find(root,'덱 이름'));assert.equal(document.activeElement.selectionStart,1);assert.equal(document.activeElement.selectionEnd,3);
 window.location.href='https://example.test/index.html?section=events';events.popstate();assert.equal(scrolls.length,2);assert.equal(window.scrollY,0);assert.equal(document.activeElement.id,'authoring-main');shell.destroy();
});

test('renaming a deck carries a management title that only mirrored the old name, and keeps a distinct one', () => {
  const state = fixture(), [first] = state.entities.filter(row => row.entity_type === 'deck');
  Object.assign(first.content, {deck_name: '복사한 덱', management_title: '복사한 덱'});
  const m = mounted('decks', state), game = find(m.root, '덱 이름');
  game.value = '새 덱 이름'; game.fire('input');
  assert.deepEqual(m.writes[0].slice(0, 3), ['deck', first.entity_id, {deck_name: '새 덱 이름', management_title: '새 덱 이름'}]);
  const distinct = fixture(), [kept] = distinct.entities.filter(row => row.entity_type === 'deck');
  Object.assign(kept.content, {deck_name: '다른 덱', management_title: '다른 덱 관리용'});
  const k = mounted('decks', distinct), keptName = find(k.root, '덱 이름');
  keptName.value = '다른 덱 새 이름'; keptName.fire('input');
  assert.deepEqual(k.writes[0].slice(0, 3), ['deck', kept.entity_id, {deck_name: '다른 덱 새 이름'}]);
});

test('the deck list names the game deck when the management title differs', () => {
  const state = fixture(), [first] = state.entities.filter(row => row.entity_type === 'deck');
  Object.assign(first.content, {deck_name: '게임에 나오는 이름', management_title: '관리용 이름'});
  const m = mounted('decks', state);
  assert.ok(m.root.textContent.includes('관리용 이름 (덱 이름: 게임에 나오는 이름)'), 'header and list show both names');
});
