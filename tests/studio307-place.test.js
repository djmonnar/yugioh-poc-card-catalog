import test from 'node:test';
import assert from 'node:assert/strict';
import {readPlace307,writePlace307,targetPlace307,samePlace307} from '../studio307-place.js';
import {navGroup307} from '../studio307-nav.js';
import {studio307,seed307,flush307,until307,rowOf307} from './studio307-harness.js';
import {button041,field041} from './authoring041-test-dom.js';

const place=m=>Object.fromEntries(new URL(m.window.location.href).searchParams);
const menu=(m,section)=>{const nav=m.root.querySelector('.au-navigation'),sub=nav.querySelectorAll('button').find(node=>node.dataset.section===section);return sub??nav.querySelectorAll('button').find(node=>node.dataset.group===navGroup307(section).key);};
async function go(m,section){menu(m,section).click();await flush307();}
async function choose(m,label,value){const select=field041(m.root,label);select.value=value;select.fire('change');await flush307();}
const ids=(seed,type)=>seed.rows.filter(row=>row.entity_type===type).map(row=>row.entity_id);

test('307 an address keeps only the keys of its own section, and foreign parameters are left alone',()=>{
  const url=new URL('https://example.test/index.html?section=chapters&zone=2:elite&entry=e1&item=x&deck=d&preview=local#card-3');
  assert.deepEqual(readPlace307(url,'chapters'),{zone:'2:elite',entry:'e1'});assert.deepEqual(readPlace307(url,'relics'),{item:'x'});assert.deepEqual(readPlace307(url,'cards'),{});
  writePlace307(url,'relics',{item:'golden_scarab',zone:'1:boss'});assert.equal(url.search,'?section=chapters&item=golden_scarab&preview=local');assert.equal(url.hash,'#card-3');
  assert.deepEqual(targetPlace307('decks','deck-a'),{deck:'deck-a'});assert.deepEqual(targetPlace307('relics','r'),{item:'r'});assert.deepEqual(targetPlace307('chapters',{zone:'1:boss'}),{zone:'1:boss'});assert.equal(targetPlace307('relics',null),null);
  assert.equal(samePlace307('chapters',{zone:'1:boss'},{zone:'1:boss',item:'ignored'}),true);
});

test('307 the chosen relic, event, character and pack are in the address and open again after a reload',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed});
  for(const [section,type,label] of [['relics','relic','유물 선택'],['events','event','이벤트 선택'],['characters','character','캐릭터 선택'],['packs','meta_pack','카드팩 선택']]){
    const all=ids(seed,type),target=all.at(-1);assert.ok(all.length>1,section);
    await go(m,section);await choose(m,label,target);assert.deepEqual(place(m),{section,item:target});
    await m.reload();assert.equal(field041(m.root,label).value,target);assert.deepEqual(place(m),{section,item:target});
  }
  const pushed=m.window.pushed;await choose(m,'카드팩 선택',ids(seed,'meta_pack')[0]);assert.equal(m.window.pushed,pushed,'choosing inside a section does not fill the back history');
});

test('307 the chapter, the zone and the opened opponent are in the address and survive a reload and the back button',async t=>{
  const seed=await seed307(),zone=ids(seed,'chapter_role').find(id=>id.startsWith('2:')),other=ids(seed,'chapter_role').find(id=>id.startsWith('1:'));
  const entry=rowOf307(seed,'chapter_role',zone).content.entries[0],m=await studio307(t,{seed,search:'?section=chapters&zone='+zone});
  assert.equal(place(m).zone,zone);assert.equal(button041(m.root.querySelector('.au-chapter-tabs'),'2장').getAttribute('aria-pressed'),'true');
  m.root.querySelectorAll('.au-entry066').find(row=>row.dataset.entryId===(entry.entry_id??entry.deck_id)).querySelector('.au-entry-pick066').click();await flush307();
  assert.equal(place(m).entry,entry.entry_id??entry.deck_id);
  await m.reload();assert.equal(m.root.querySelector('.au-chapter-workspace066').dataset.mode,'editor');assert.equal(m.root.querySelector('.au-encounter-editor066').dataset.entryId,place(m).entry);
  await go(m,'relics');assert.equal(place(m).zone,undefined);m.window.back();await flush307();
  assert.equal(place(m).zone,zone);assert.equal(m.root.querySelector('.au-chapter-workspace066').dataset.mode,'editor');
  button041(m.root,'편성 목록으로').click();await flush307();assert.deepEqual(place(m),{section:'chapters',zone});
  await m.shell.navigate('chapters',{zone:other});await flush307();assert.equal(place(m).zone,other);assert.equal(button041(m.root.querySelector('.au-chapter-tabs'),'1장').getAttribute('aria-pressed'),'true');
});

test('307 an address naming something that no longer exists opens the section and corrects itself',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed,search:'?section=relics&item=gone-relic'});
  assert.equal(place(m).item,field041(m.root,'유물 선택').value);assert.notEqual(place(m).item,'gone-relic');
  const chapters=await studio307(t,{seed,search:'?section=chapters&zone=9:boss&entry=x'});
  assert.ok(ids(seed,'chapter_role').includes(place(chapters).zone));assert.equal(place(chapters).entry,undefined);
});

test('307 a signed-out visitor keeps the address until signing in makes the item available',async t=>{
  const seed=await seed307(),pack=ids(seed,'meta_pack').at(-1),m=await studio307(t,{seed,search:'?section=packs&item='+pack});
  assert.equal(field041(m.root,'카드팩 선택').value,pack);
  const canonical=m.store.snapshot(),out={...canonical,user:null,canEdit:false,entities:canonical.entities.filter(row=>row.entity_type!=='meta_pack'),bootstrap:canonical.bootstrap};
  // A fresh page that has only public rows so far.
  m.shell.destroy();const {mountAuthoringShell039}=await import('../authoring039-shell.js');let listener;const states=[out,canonical];let at=0;
  const store={snapshot:()=>states[at],subscribe(fn){listener=fn;fn(states[at]);return ()=>{};}};
  const shell=mountAuthoringShell039({root:m.root,store,document:m.document,window:m.window});await flush307();assert.equal(place(m).item,pack);
  at=1;listener(states[1]);await flush307();assert.equal(field041(m.root,'카드팩 선택').value,pack);assert.equal(place(m).item,pack);shell.destroy();
});

test('307 each section is found again where it was left; a link or a second press goes to the top',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed});m.window.scrollY=900;
  await go(m,'relics');assert.equal(m.window.scrollY,0,'a section opened for the first time starts at the top');m.window.scrollY=240;
  await go(m,'cards');assert.equal(m.window.scrollY,900);await go(m,'relics');assert.equal(m.window.scrollY,240);
  await go(m,'relics');assert.equal(m.window.scrollY,0,'pressing the current section goes up');m.window.scrollY=240;
  m.window.back();await flush307();assert.equal(place(m).section,'cards');assert.equal(m.window.scrollY,900);
  await m.shell.navigate('decks','preview-deck-003');await flush307();assert.equal(m.window.scrollY,0);m.window.scrollY=500;
  await m.shell.navigate('decks','preview-deck-001');await flush307();assert.equal(m.window.scrollY,0);
  m.window.back();await flush307();assert.equal(place(m).deck,'preview-deck-003');assert.equal(m.window.scrollY,500);
  await go(m,'cards');await go(m,'decks');assert.equal(place(m).deck,'preview-deck-003','the menu returns to the deck that was open');assert.equal(m.window.scrollY,500);
});

test('307 the shop links open the card list and the relic list with only the sale filter on',async t=>{
  const seed=await seed307(seed=>{let n=0;for(const row of seed.rows)if(row.entity_type==='relic')row.content.shopEnabled=n++%3===0;}),m=await studio307(t,{seed});
  // Filters left over from earlier would hide cards for sale.
  const search=m.root.querySelectorAll('input').find(node=>node.type==='search');search.value='없는 카드';search.fire('input');await flush307();
  await go(m,'shop');button041(m.root,'판매 카드 관리').click();await flush307();
  let url=new URL(m.window.location.href);assert.equal(url.searchParams.get('section'),'cards');assert.deepEqual(url.searchParams.getAll('st'),['stock']);assert.equal(url.searchParams.get('q'),null);
  assert.ok(m.root.querySelectorAll('.au-card-tile').length>0);
  await go(m,'shop');button041(m.root,'판매 유물 관리').click();await flush307();
  const sale=ids(seed,'relic').filter(id=>rowOf307(seed,'relic',id).content.shopEnabled),options=()=>[...field041(m.root,'유물 선택').children].map(option=>option.value);
  assert.deepEqual(options(),sale);const scope=m.root.querySelectorAll('.s307-segment').find(node=>/상점 판매/.test(node.textContent));assert.equal(scope.children[1].getAttribute('aria-pressed'),'true');assert.match(scope.children[1].textContent,new RegExp(`상점 판매${sale.length}`));
  // Taking the open relic off sale keeps it open until another one is chosen.
  m.shell.drafts060.stage('relic',sale[0],{shopEnabled:false});await flush307();assert.equal(field041(m.root,'유물 선택').value,sale[0]);
  scope.children[0].click();await flush307();assert.equal(options().length,ids(seed,'relic').length);
  assert.equal(m.writes.length,0);assert.equal(m.shell.drafts060.summary().dirtyCount,1);
});

test('307 덱 삭제 starts with the open deck ticked and still asks before deleting it',async t=>{
  const seed=await seed307(),used=new Set(seed.rows.filter(row=>['chapter_role','starter_list'].includes(row.entity_type)).flatMap(row=>row.content.entries.map(entry=>entry.deck_id))),free=ids(seed,'deck').find(id=>!used.has(id)),starter=rowOf307(seed,'starter_list','main').content.entries[0].deck_id;
  assert.ok(free&&starter);
  const m=await studio307(t,{seed,search:'?section=decks&deck='+free}),open=()=>m.document.querySelector('.au-deck-delete153');
  button041(m.root,'덱 삭제').click();const first=open().querySelectorAll('.au-deck-delete-row153')[0];
  assert.match(first.textContent,/편집 중인 덱/);assert.equal(first.querySelector('input').checked,true);assert.equal(open().querySelectorAll('input:checked').length,1);
  button041(open(),'선택 확인').click();await flush307();assert.equal(m.writes.length,0);assert.match(open().querySelector('h2').textContent,/삭제할까요/);
  button041(open(),'1개 삭제').click();await until307(()=>m.writes.length===1,'the deletion is sent');await flush307();
  assert.deepEqual(m.writes[0].changes.map(row=>[row.entity_id,row.operation]),[[free,'delete']]);
  await m.shell.navigate('decks',starter);await flush307();button041(m.root,'덱 삭제').click();
  const blocked=open().querySelectorAll('.au-deck-delete-row153')[0];assert.match(blocked.textContent,/편집 중인 덱.*삭제할 수 없음.*시작 덱 목록/);
  assert.equal(blocked.querySelector('input').checked,false);assert.equal(button041(open(),'선택 확인').disabled,true);assert.equal(m.writes.length,1);
});
