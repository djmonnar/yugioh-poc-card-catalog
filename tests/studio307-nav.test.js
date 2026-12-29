import test from 'node:test';
import assert from 'node:assert/strict';
import {NAV307,navGroup307} from '../studio307-nav.js';
import {findStudio307,deckPlaces307,zoneRows307} from '../studio307-search.js';
import {AUTHORING_SECTIONS039,normalizeCatalog039} from '../authoring039-panels.js';
import {route039} from '../authoring039-shell.js';
import {studio307,seed307,flush307,bar307} from './studio307-harness.js';
import {button041,field041} from './authoring041-test-dom.js';

const nav=m=>m.root.querySelector('.s307-nav'),place=m=>new URL(m.window.location.href).searchParams;
const main=(m,key)=>nav(m).querySelectorAll('button').find(node=>node.dataset.group===key);
const tabs=m=>[...m.root.querySelector('.s307-tabs').children].map(node=>node.textContent);
const OLD=['cards','decks','chapters','map','starters','characters','relics','events','shop','packs','balance','recovery','history'];

test('307 six places hold every screen once, and all thirteen earlier addresses still open their own screen',async t=>{
  assert.deepEqual(NAV307.map(group=>group.label),['카드','덱','장별 편성','캐릭터','유물·이벤트','기록']);
  const inside=NAV307.flatMap(group=>group.items.map(([key])=>key));
  assert.equal(new Set(inside).size,inside.length);assert.deepEqual([...inside].sort(),AUTHORING_SECTIONS039.map(([key])=>key).sort());
  for(const key of OLD)assert.equal(route039(`https://example.test/index.html?section=${key}`).section,key);
  assert.equal(route039('https://example.test/index.html?section=unknown').section,'cards');
  const m=await studio307(t,{search:'?section=shop'});
  for(const key of OLD){
    await m.shell.navigate(key);await flush307();assert.equal(place(m).get('section'),key);assert.ok(m.root.querySelector('h1')||m.root.querySelector('h2'),key);
    const open=navGroup307(key);assert.equal(main(m,open.key).getAttribute('aria-current'),open.items.length>1?'true':'page');
    assert.deepEqual(tabs(m),open.items.length>1?open.items.map(([,label])=>label):[]);
  }
});

test('307 a place reopens on the tab it was left on, and pressing it again goes to the top',async t=>{
  const m=await studio307(t,{search:'?section=cards'});
  main(m,'content').click();await flush307();assert.equal(place(m).get('section'),'relics');
  button041(m.root.querySelector('.s307-tabs'),'상점').click();await flush307();assert.equal(place(m).get('section'),'shop');
  main(m,'deck').click();await flush307();assert.equal(place(m).get('section'),'decks');
  main(m,'content').click();await flush307();assert.equal(place(m).get('section'),'shop');
  m.window.scrollY=640;main(m,'content').click();await flush307();assert.equal(place(m).get('section'),'shop');assert.equal(m.window.scrollY,0);
});

test('307 the header menu opens the records and closes again; leaving by the menu keeps drafts',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed,search:'?section=characters&item='+seed.rows.find(row=>row.entity_type==='character').entity_id}),menu=m.root.querySelector('.s307-menu'),toggle=m.root.querySelector('.s307-menu-toggle');
  const name=field041(m.root,'이름');name.value='이름 초안';name.fire('input');await flush307();assert.equal(bar307(m).hidden,false);
  toggle.click();assert.equal(menu.dataset.open,'true');assert.equal(toggle.getAttribute('aria-expanded'),'true');
  m.document.body.fire('pointerdown');assert.equal(menu.dataset.open,'false');
  toggle.click();button041(menu,'변경 이력').click();await flush307();
  assert.equal(place(m).get('section'),'history');assert.equal(menu.dataset.open,'false');assert.equal(m.writes.length,0);assert.equal(m.shell.drafts060.summary().dirtyCount,1);
});

test('307 one search finds cards, decks with where they are used, characters, relics, events and zones',async()=>{
  const seed=await seed307(),entities=seed.rows,deck=entities.find(row=>row.entity_type==='deck'&&deckPlaces307(entities)(row.entity_id)!=='쓰는 곳 없음');
  const cards=[{source_id:1,name_ko:'푸른 눈의 백룡',description_ko:'',type:'일반 몬스터',rarity:'UR',image:'',tags:[]},{source_id:2,name_ko:'전설의 백석',description_ko:'푸른 눈의 백룡을 넣는다.',type:'튜너 몬스터',rarity:'SR',image:'',tags:[]}];
  const found=findStudio307('푸른 눈',{entities:[],cards});assert.deepEqual(found[0].rows.map(row=>row.id),[1,2]);assert.equal(found[0].total,2);
  const own=findStudio307(deck.content.deck_name,{entities,cards:[]}).find(group=>group.kind==='deck');
  const row=own.rows.find(item=>item.id===deck.entity_id)??own.rows[0];assert.match(row.note,/장 (일반 전투|엘리트|보스)|시작 덱|쓰는 곳 없음/);
  assert.deepEqual(zoneRows307(entities).map(zone=>zone.name).slice(0,3),['1장 일반 전투','1장 엘리트','1장 보스']);assert.equal(zoneRows307(entities).length,9);
  assert.deepEqual(findStudio307('2장 보스',{entities}).map(group=>[group.kind,group.rows[0].id]),[['zone','2:boss']]);
  for(const type of ['character','relic','event']){const one=entities.find(item=>item.entity_type===type),name=one.content.title??one.content.name;assert.ok(findStudio307(name,{entities}).find(group=>group.kind===type).rows.some(item=>item.id===one.entity_id),name);}
  assert.deepEqual(findStudio307('   ',{entities,cards}),[]);
});

test('307 choosing a result opens that very item, and the card list takes over a long list of cards',async t=>{
  const m=await studio307(t,{search:'?section=history'}),open=async text=>{button041(m.root,'카드, 덱, 캐릭터 찾기').click();const box=m.document.querySelector('.s307-search'),input=field041(box,'전체 검색어');assert.equal(m.document.activeElement,input);input.value=text;input.fire('input');return box;};
  const relic=m.store.snapshot().entities.find(row=>row.entity_type==='relic');
  let box=await open(relic.content.name);box.querySelectorAll('button').find(node=>node.dataset.kind==='relic').click();await flush307();
  assert.equal(place(m).get('section'),'relics');assert.equal(place(m).get('item'),relic.entity_id);assert.equal(box.open,false);
  box=await open('3장 엘리트');box.querySelectorAll('button').find(node=>node.dataset.kind==='zone').click();await flush307();assert.equal(place(m).get('zone'),'3:elite');
  const card=normalizeCatalog039(m.store.snapshot())[0];box=await open(card.name_ko);box.querySelectorAll('button').find(node=>node.dataset.kind==='card').click();await flush307();
  assert.equal(place(m).get('section'),'chapters','a card opens over the screen being worked on');assert.equal(m.document.querySelector('.au-card-dialog').dataset.source,String(card.source_id));
  box=await open('몬스터');button041(box,box.querySelector('.s307-hit-all').textContent).click();await flush307();assert.equal(place(m).get('section'),'cards');assert.equal(place(m).get('q'),'몬스터');assert.equal(m.writes.length,0);
});
