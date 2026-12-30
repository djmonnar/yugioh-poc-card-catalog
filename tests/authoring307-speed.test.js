import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {AuthoringStore039,normalizeBootstrap039} from '../authoring039-store.js';
import {createPreviewClient170} from '../authoring170-preview.js';
import {createAuthoringDrafts060} from '../authoring060-drafts.js';
import {createAuthoringPanels039,normalizeCatalog039,publicEntities039} from '../authoring039-panels.js';
import {cardFiltersMatch091,cardQueryTokens091,sortCards091} from '../authoring091-search.js';
import {SITE_URL307,thumbnailUrl170} from '../authoring170-catalog.js';
import {STUDIO_STYLES,unlistedStudioStyles} from '../scripts/studio-styles.mjs';
import {Document041,fixture041,field041,button041,named041,filters307,filter307,poolDeck307,poolCards307} from './authoring041-test-dom.js';

const repo=new URL('../',import.meta.url),render={readOnlyGame:true,readOnlyEntities:true};
const row=(entity_type,entity_id,content)=>({entity_type,entity_id,version:1,state:'saved',issues:[],content});
const deck=(id,fields={})=>row('deck',id,{name:'조이',deck_name:id,main:[],extra:[],banlist_enabled:true,...fields});
function unfrozen(value,path='view'){
  if(value===null||typeof value!=='object')return [];
  return [...(Object.isFrozen(value)?[]:[path]),...Object.entries(value).flatMap(([key,child])=>unfrozen(child,`${path}.${key}`))];
}
class Storage{map=new Map();getItem(key){return this.map.get(key)??null;}setItem(key,value){this.map.set(key,String(value));}removeItem(key){this.map.delete(key);}}

async function editor(t){
  const seed={rows:[deck('one'),deck('two'),deck('three'),row('category','전사',{name:'전사',archived:false}),row('card_annotation','7',{source_id:7,tags:['전사'],note:''})],
    catalog:[{source_id:7,name_ko:'용사',tags:['전사']}],characters:[],capabilities:{limits:{deck:3}},
    payload:{catalog:[{source_id:7}],deck_rules035:{},opponents:{},starters:{},content022:{},meta017:{},characters:[],shop_rules:{}}};
  const client=createPreviewClient170({seed,crypto:webcrypto});
  const store=new AuthoringStore039({client,storage:new Storage(),crypto:webcrypto,pollMs:0,debounceMs:60000,events:{}});
  t.after(()=>store.stop());await store.start();
  // Every view is frozen as it is made, so an in-place change anywhere in the
  // save paths below throws. The recorded text also has to stay as it was.
  const seen=[];store.subscribe(view=>seen.push({view,text:JSON.stringify(view)}),render);
  const settle=async promise=>{await store.drain();return promise;};
  const check=label=>{for(const {view,text} of seen){assert.deepEqual(unfrozen(view.bootstrap),[],label);assert.equal(JSON.stringify(view),text,`${label}: an earlier view changed`);}};
  return {client,store,seen,settle,check,name:id=>store.getRow('deck',id)?.content.name};
}

test('307 the screen shares stored rows: saves, creates, deletes, renames and batches replace rows and never edit them',async t=>{
  const {store,settle,check,name}=await editor(t),first=store.snapshot(render);
  assert.equal(first.entities[0].content,store.getRow('deck','one').content,'Row contents are shared with the store, not copied.');
  assert.throws(()=>{store.getRow('deck','one').content.name='직접 수정';},TypeError);
  assert.equal(Object.isFrozen(store.bootstrap),false);assert.equal(Object.isFrozen(store.bootstrap.authoring.entities),false);

  await settle(store.patch('deck','one',{name:'변경'}));check('save');assert.equal(name('one'),'변경');
  await settle(store.patch('deck','four',deck('four').content,{operation:'create'}));check('create');assert.equal(name('four'),'조이');
  await settle(store.patch('deck','three',{},{operation:'delete'}));check('delete');assert.equal(name('three'),undefined);
  await settle(store.patch('category','전사',{name:'전사단'}));check('rename');
  assert.deepEqual(store.getRow('card_annotation','7').content.tags,['전사단']);
  await settle(store.patchTogether068([{type:'deck',id:'one',fields:{name:'묶음 1'}},{type:'deck',id:'two',fields:{name:'묶음 2'}}]));check('batch');
  assert.deepEqual([name('one'),name('two')],['묶음 1','묶음 2']);
  await store.refresh(true);check('refresh');assert.deepEqual([name('one'),name('two')],['묶음 1','묶음 2']);
  assert.equal(first.entities.find(e=>e.entity_id==='one').content.name,'조이');
});

test('307 conflicts, rejected saves, drafts and undo keep the shared rows unchanged',async t=>{
  const {client,store,seen,settle,check,name}=await editor(t);
  const drafts=createAuthoringDrafts060({storage:new Storage(),onSave:(...args)=>store.patch(...args)});
  drafts.observe(store.snapshot(render));
  drafts.stage('deck','two',{name:'초안'});
  assert.equal(drafts.overlay(store.snapshot(render)).entities.find(e=>e.entity_id==='two').content.name,'초안');
  assert.equal(name('two'),'조이');check('draft');
  assert.equal(drafts.undo('deck','two'),true);
  assert.equal(drafts.overlay(store.snapshot(render)).entities.find(e=>e.entity_id==='two').content.name,'조이');check('undo');

  for(const [choice,theirs,expected] of [['remote','다른 편집자','다른 편집자'],['retry','또 다른 편집자','내 수정']]){
    client.remoteEdit170('deck','one',{name:theirs});
    const mine=store.patch('deck','one',{name:'내 수정'});await store.drain();
    assert.equal(store.phase,'conflict');assert.equal(name('one'),theirs);check('conflict');
    store.resolveConflict(choice);await settle(mine);
    assert.equal(store.phase,'ready');assert.equal(name('one'),expected);check(`conflict ${choice}`);
  }

  const rpc=client.rpc;client.rpc=async(fn,args)=>fn==='poc_apply_intent039'?{error:{code:'P0001',message:'unified039_validation'}}:rpc(fn,args);
  const refused=store.patch('deck','two',{name:'거절'});await store.drain();
  assert.equal(store.phase,'invalid');check('rejected');
  client.rpc=rpc;const record=store.releaseRejected065({type:'deck',id:'two'});await refused;
  record.baseContent.main.push(1);record.fields.name='고침';
  assert.equal(name('two'),'조이');check('released');assert.ok(seen.length>10);
});

test('307 a response is detached from the wire once, without copying the payload text or sharing it with editable copies',async t=>{
  const {client,store}=await editor(t),wire=(await client.rpc('poc_bootstrap039',{p_known_revision:null})).data,before=JSON.stringify(wire);
  const large=[],native=globalThis.structuredClone;
  globalThis.structuredClone=value=>{if(value?.payload_json!==undefined||value?.game?.payload_json!==undefined)large.push(value);return native(value);};
  let normalized;try{normalized=await normalizeBootstrap039(wire,webcrypto);}finally{globalThis.structuredClone=native;}
  assert.equal(large.length,0);
  assert.deepEqual(normalized.gameEnvelope,wire.game);
  assert.deepEqual(normalized.game,{...wire.game,...JSON.parse(wire.game.payload_json)});
  normalized.authoring.entities[0].content.name='떼어 낸 사본';normalized.gameEnvelope.identity.extra=1;normalized.catalog.cards[0].tags.push('추가');
  assert.equal(JSON.stringify(wire),before);
  // The plain snapshot is for callers that edit their copy.
  store.snapshot(render);const copy=store.snapshot();assert.deepEqual(unfrozen(copy).includes('view.entities.0.content'),true);
  copy.entities[0].content.name='작업 사본';copy.bootstrap.catalog.cards.length=0;copy.gamePayload.catalog.push(1);
  assert.equal(store.getRow('deck','one').content.name,'조이');assert.equal(store.bootstrap.catalog.cards.length,1);assert.equal(store.bootstrap.gamePayload.catalog.length,1);
});

test('307 guest rows are derived once for a loaded response and afresh for editable states',()=>{
  const state=fixture041();state.canEdit=false;state.entities=[];state.bootstrap.authoring=null;
  const expected=publicEntities039(state);assert.ok(expected.length);
  assert.notEqual(publicEntities039(state),expected,'An editable state is read again.');
  const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);Object.values(value).forEach(freeze);}return value;};
  const loaded={...state,bootstrap:freeze(structuredClone(state.bootstrap)),gamePayload:undefined};
  const rows=publicEntities039(loaded);
  assert.equal(publicEntities039({...loaded}),rows,'Each render makes a new state around the same response.');
  assert.deepEqual(unfrozen(rows),[]);
  assert.notEqual(publicEntities039({...loaded,bootstrap:freeze({...loaded.bootstrap})}),rows,'The next response is derived again.');
  assert.notEqual(publicEntities039({...loaded,gamePayload:{catalog:[]}}),rows,'Another payload is not answered from the memory.');
});

// A document with a window, whose timers run only when the test moves the clock.
// `drawMs` gives the window a clock on which every redraw of the results takes that long.
function typing(t,section,keep=card=>[0,81,297,1002].includes(card.source_id),{onChange=()=>{throw Error('Searching must not edit.');},drawMs=null}={}){
  const state=fixture041();state.bootstrap.capabilities.deck_compositions044=true;
  state.bootstrap.catalog.cards=state.bootstrap.catalog.cards.filter(keep);
  const chosen=state.entities.find(e=>e.entity_type==='deck');chosen.content.main=[];chosen.content.extra=[];
  state.entities=state.entities.filter(e=>e.entity_type!=='deck'||e===chosen);
  let now=0,serial=0;const timers=new Map(),document=new Document041(),root=document.createElement('main');document.body.append(root);
  document.defaultView={setTimeout:(run,delay)=>{timers.set(++serial,{run,at:now+delay});return serial;},clearTimeout:id=>timers.delete(id)};
  if(drawMs!==null){let reads=0;document.defaultView.performance={now:()=>reads++%2?now+m.drawMs:now};}
  const m={drawMs},panels=createAuthoringPanels039({document,onChange,onError:error=>{throw error;}});
  poolDeck307(panels,section,state);panels.render(section,root,state);t.after(()=>panels.destroy());
  // Untouched cards keep their nodes in a redraw; the line that counts the results is always written again.
  const search=field041(root,'카드 검색'),drawn=()=>root.querySelector('.au-card-results-summary').children[0];let marker=drawn();
  Object.assign(m,{root,panels,state,search,timers,
    names:()=>poolCards307(root).map(tile=>tile.querySelector('strong').textContent).sort(),
    advance(ms){now+=ms;for(const [id,timer] of [...timers])if(timer.at<=now){timers.delete(id);timer.run();}},
    type(value,event='input',isComposing=false){search.value=value;search.fire(event,{isComposing});},
    redrawn(){const changed=drawn()!==marker;marker=drawn();return changed;}});
  search.focus();return m;
}
const BLUE='푸른 눈의 백룡',FLAME='푸른 화염의 검사',RED='붉은 눈의 흑룡',TRAP='함정 속으로';

for(const section of ['cards','decks'])test(`307 ${section}: one redraw follows a burst of Korean composition, before the composition ends`,t=>{
  const m=typing(t,section),all=[BLUE,FLAME,RED,TRAP].sort();assert.deepEqual(m.names(),all);
  m.search.fire('compositionstart');
  for(const text of ['ㅍ','푸','풀','푸르','푸른','푸른 ','푸른 ㄴ','푸른 누','푸른 눈']){m.type(text,'input',true);m.advance(60);assert.equal(m.redrawn(),false,`${text} must wait for the next key.`);}
  assert.deepEqual(m.names(),all);assert.equal(named041(m.root,'검색 지우기').hidden,false);
  m.advance(60);assert.equal(m.redrawn(),true);assert.deepEqual(m.names(),[BLUE],'The text being composed is searched.');
  assert.equal(field041(m.root,'카드 검색'),m.search);assert.equal(m.root.ownerDocument.activeElement,m.search);
  // Android sends compositionend later, often on blur, with the same text.
  m.type('푸른 눈','compositionend');m.search.fire('change');assert.equal(m.timers.size,0);m.advance(500);assert.equal(m.redrawn(),false);
  // A composition that ends on other text is searched like a key.
  m.search.fire('compositionstart');m.type('붉은','compositionend');m.advance(119);assert.equal(m.redrawn(),false);m.advance(1);assert.deepEqual(m.names(),[RED]);
});

for(const section of ['cards','decks'])test(`307 ${section}: results follow every key while a redraw keeps up with typing, and wait again once it does not`,t=>{
  const m=typing(t,section,undefined,{drawMs:100});
  m.search.fire('compositionstart');
  for(const [text,names] of [['ㅍ',[]],['푸',[BLUE,FLAME]],['푸른 눈',[BLUE]]]){m.type(text,'input',true);assert.equal(m.timers.size,0);assert.equal(m.redrawn(),true,text);assert.deepEqual(m.names(),names);}
  m.type('푸른 눈','compositionend');m.search.fire('change');m.search.fire('search');assert.equal(m.redrawn(),false,'The same text is not drawn twice.');
  assert.equal(field041(m.root,'카드 검색'),m.search);assert.equal(m.root.ownerDocument.activeElement,m.search);
  // One slow redraw is enough to go back to waiting, one quick redraw to follow the keys again.
  m.drawMs=101;m.type('붉은');assert.deepEqual(m.names(),[RED]);m.redrawn();
  m.type('함');m.advance(60);m.type('함정');m.advance(119);assert.equal(m.redrawn(),false);m.drawMs=20;m.advance(1);assert.deepEqual(m.names(),[TRAP]);m.redrawn();
  m.type('푸른');assert.equal(m.timers.size,0);assert.deepEqual(m.names(),[BLUE,FLAME].sort());
});

test('307 Enter, clearing and filters never show results of an older search',t=>{
  const m=typing(t,'cards');
  m.type('붉은');m.search.fire('search');assert.deepEqual(m.names(),[RED]);assert.equal(m.timers.size,0,'Enter draws once.');
  m.type('푸른');named041(m.root,'검색 지우기').click();assert.equal(m.names().length,4);assert.equal(m.timers.size,0);assert.equal(m.search.value,'');
  m.type('푸른');filter307(m,'등급 SR');assert.deepEqual(m.names(),[FLAME]);assert.equal(m.timers.size,0);
  button041(filters307(m),'필터 초기화').click();assert.equal(m.names().length,4);
  // The filter sheet counts the cards of the text in the search box, and a filter keeps that text.
  button041(filters307(m),'4종 보기').click();
  m.type('푸른');assert.equal(m.timers.size,1);const sheet=filters307(m);assert.equal(m.timers.size,0);assert.deepEqual(m.names(),[BLUE,FLAME].sort());assert.ok(button041(sheet,'2종 보기'));button041(sheet,'2종 보기').click();
  m.type('');m.advance(120);assert.equal(m.names().length,4);
  // A redraw of the whole page takes the text along and drops the old timer.
  m.type('함정');m.panels.render('cards',m.root,{...m.state},{force:true});assert.deepEqual(m.names(),[TRAP]);
  m.redrawn();m.advance(500);assert.equal(m.redrawn(),false);
});

test('307 a page button pressed before the redraw opens the first page of the new search',t=>{
  const m=typing(t,'cards',()=>true),page=()=>m.root.querySelector('.au-pagination').children.find(node=>/^\d+ \/ \d+$/.test(node.textContent)).textContent;
  button041(m.root,'다음').click();assert.match(page(),/^2 \//);const all=page().split(' / ')[1];
  m.type('용');button041(m.root,'다음').click();
  assert.match(page(),/^1 \//);assert.notEqual(page().split(' / ')[1],all);assert.equal(m.timers.size,0);
  button041(m.root,'다음').click();assert.match(page(),/^2 \//);
});

// The results on screen are older than the search box until the redraw. The bulk buttons used to take that old list.
for(const [label,size] of [['검색 결과 모두 고르기',Infinity],['이 쪽 모두 고르기',24]])for(const drawMs of [null,20])test(`307 ${label} pressed right after typing selects the cards of the text in the search box (${drawMs===null?'waiting':'quick'} redraw)`,t=>{
  const writes=[],m=typing(t,'cards',()=>true,{drawMs,onChange:(...args)=>{writes.push(args);}}),cards=normalizeCatalog039(m.state);
  const found=text=>sortCards091(cards.filter(card=>cardFiltersMatch091(card,{query:text},cardQueryTokens091(text))),'relevance',text).slice(0,size).map(card=>card.source_id);
  const checks=()=>m.root.querySelectorAll('input').filter(node=>node.classList.contains('au-bulk-check170')),count=()=>Number(/^(\d+)장/.exec(m.root.querySelector('.s307-bulk').textContent)[1]);
  const press=text=>named041(m.root,text).click(),clear=()=>press('고른 카드 모두 해제');
  press('여러 장 고르기');
  for(const [text,composing] of [['푸른 눈의 백룡',false],['드래곤',true]])for(const delay of [0,80,119,120]){
    m.type('전사');m.advance(120);clear();assert.equal(count(),0);
    m.type(text,'input',composing);if(composing)m.type(text,'compositionend');
    m.advance(delay);press(label);
    const expected=found(text);assert.ok(expected.length>6&&expected.length<200);
    assert.equal(count(),expected.length,`${text} after ${delay} ms`);
    // Everything selected on this page is ticked, and the page is the first one of the new search.
    assert.deepEqual(checks().map(node=>Number(node.getAttribute('data-bulk-id'))),expected.slice(0,24));assert.ok(checks().every(node=>node.checked));
    assert.equal(m.timers.size,0);
    // Only those cards are changed.
    writes.length=0;const rarity=field041(m.root,'고른 카드 등급');rarity.value='N';rarity.fire('change');
    assert.deepEqual(writes.map(args=>Number(args[1])).sort((a,b)=>a-b),expected.filter(id=>cards.find(card=>card.source_id===id).rarity!=='N').sort((a,b)=>a-b));assert.ok(writes.length);
  }
});

test('307 card tiles keep category names, ids and unknown tags exactly as before',t=>{
  const state=fixture041(),document=new Document041(),root=document.createElement('main');document.body.append(root);
  const card=state.bootstrap.catalog.cards.find(c=>c.source_id===81);state.bootstrap.catalog.cards=[card];
  state.entities=[...state.entities.filter(e=>!['category','card_annotation'].includes(e.entity_type)),row('category','warrior',{name:'전사 지원',archived:false}),row('category','second',{id:'legacy',name:'옛 분류',archived:false}),row('category','third',{id:'legacy',name:'뒤에 온 분류',archived:false})];
  state.entities.push(row('card_annotation','81',{tags:['warrior','전사 지원','legacy','없는 분류',' '],links:[]}));
  const panels=createAuthoringPanels039({document,onChange(){},onError:error=>{throw error;}});t.after(()=>panels.destroy());
  const labels=()=>root.querySelector('.au-card-tile').querySelector('.au-card-categories').children.map(node=>node.textContent);
  panels.render('cards',root,state);assert.deepEqual(labels(),['전사 지원','옛 분류','없는 분류']);
  const renamed={...state,entities:state.entities.map(e=>e.entity_id==='warrior'?row('category','warrior',{name:'전사족 지원',archived:false}):e)};
  panels.render('cards',root,renamed,{force:true});assert.deepEqual(labels(),['전사족 지원','전사 지원','옛 분류','없는 분류'],'The next state builds its own lookup.');
});

test('307 this site\'s full card address uses the generated thumbnail, other addresses do not',()=>{
  assert.equal(thumbnailUrl170(SITE_URL307+'assets/native035/cards/1205.jpg'),'assets/native035/thumbs/1205.jpg');
  for(const path of ['https://example.com/yugioh-poc-card-catalog/assets/native035/cards/1205.jpg',SITE_URL307+SITE_URL307+'assets/native035/cards/1205.jpg',
    SITE_URL307.replace('https:','http:')+'assets/native035/cards/1205.jpg',SITE_URL307+'assets/native035/cards/1205.jpg?x=1',SITE_URL307+'assets/cards/0001.webp',SITE_URL307+'../assets/native035/cards/1.jpg',SITE_URL307])assert.equal(thumbnailUrl170(path),null,path);
});

test('307 every native card front has a thumbnail',()=>{
  const packs=readdirSync(new URL('assets/',repo)).filter(name=>/^native\d{3}$/.test(name)&&existsSync(new URL(`assets/${name}/cards/`,repo)));
  assert.ok(packs.includes('native268'));
  for(const pack of packs){
    const files=folder=>existsSync(new URL(`assets/${pack}/${folder}/`,repo))?readdirSync(new URL(`assets/${pack}/${folder}/`,repo)).filter(name=>name.endsWith('.jpg')).sort():[];
    assert.deepEqual(files('thumbs'),files('cards'),pack);
  }
});

test('307 one stylesheet holds its thirteen sources in cascade order under a key made from its content',()=>{
  const read=file=>readFileSync(new URL(file,repo),'utf8'),page=read('index.html'),css=readFileSync(new URL('assets/authoring/app.css',repo));
  const links=[...page.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(match=>match[1]);
  assert.deepEqual(links,['assets/authoring/app.css?v='+createHash('sha256').update(css).digest('hex').slice(0,12)]);
  assert.ok(page.indexOf(links[0])<page.indexOf('<script type="module"'));
  assert.deepEqual(STUDIO_STYLES,['039','066','067','068','071','083','091','170','203','276','276-encounter','276-compare'].map(name=>`authoring${name}.css`).concat('studio307.css'));
  // A new studio stylesheet has to join the list: the build stops at one that is only a file.
  const files=readdirSync(repo);assert.deepEqual(unlistedStudioStyles(files),[]);
  assert.deepEqual(unlistedStudioStyles([...files,'studio999.css','authoring999-new.css','campaign999.css','studio999.js']),['authoring999-new.css','studio999.css']);
  // The old addresses only forward, and still load the first source by itself.
  for(const file of ['ai-decks','campaign164','card-packs','characters','expedition-content','native035','starters026'])assert.match(read(file+'.html'),/href="authoring039\.css/,file);
  execFileSync(process.execPath,[fileURLToPath(new URL('scripts/build-authoring.mjs',repo)),'--check'],{stdio:'pipe'});
});

test('307 a change to any source, script or test starts the automatic check, on main and in a pull request',()=>{
  const workflow=readFileSync(new URL('.github/workflows/content-check.yml',repo),'utf8'),lists=[...workflow.matchAll(/^ +paths: \[(.+)\]$/gm)].map(match=>[...match[1].matchAll(/'([^']+)'/g)].map(item=>item[1]));
  assert.equal(lists.length,2);assert.deepEqual(lists[0],lists[1]);
  const patterns=lists[0].map(glob=>new RegExp('^'+glob.split('**').map(part=>part.split('*').map(text=>text.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('[^/]*')).join('.*')+'$'));
  const files=[...readdirSync(repo).filter(name=>/\.(?:js|css|html|json)$/.test(name)),...['scripts','tests','data','assets/authoring'].flatMap(folder=>readdirSync(new URL(folder+'/',repo),{withFileTypes:true}).filter(entry=>entry.isFile()).map(entry=>`${folder}/${entry.name}`))];
  for(const file of ['packs.js','registry.js','data/card-packs.json','scripts/build-packs.mjs','scripts/trait-definitions.mjs'])assert.ok(files.includes(file),file);
  assert.deepEqual(files.filter(file=>!patterns.some(pattern=>pattern.test(file))),[]);
});
