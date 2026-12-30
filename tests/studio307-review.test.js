// What the review of the edit branch found, each as the thing a person does.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {studio307,flush307,until307} from './studio307-harness.js';
import {studio307 as saved307,row307,deck307,entry307,cards307} from './studio307-save-kit.js';
import {panels307,tick307} from './studio307-kit.js';
import {createList307} from '../studio307-list.js';
import {Document041,button041,field041,named041,fixture041} from './authoring041-test-dom.js';

const css=(await readFile(new URL('../studio307.css',import.meta.url),'utf8')).replace(/\/\*[\s\S]*?\*\//g,'');
const place=m=>Object.fromEntries(new URL(m.window.location.href).searchParams),openSheets=m=>m.document.querySelectorAll('.s307-sheet').filter(node=>node.open).map(node=>node.dataset.sheet);
const starters=(rows,...ids)=>rows.push(row307('starter_list','starters',{entries:ids.map(id=>({starter_id:'starter-'+id,name:'시작 '+id,deck_id:id})),history:[]}));

test('307 the arrow of every opened item leads back to the place in its list; the menu leads to the top',async t=>{
  const m=await studio307(t);
  for(const section of ['decks','starters','chapters','characters','relics','events','packs']){
    m.shell.navigate(section,{});await flush307();m.window.scrollY=640;const rows=m.root.querySelectorAll('.s307-item-open'),row=rows[Math.min(3,rows.length-1)];assert.ok(row,'nothing listed in '+section);
    row.click();await flush307();assert.equal(m.window.scrollY,0,section+' opens at the top');const back=m.root.querySelector('.s307-back');assert.ok(back,section);back.click();await flush307();
    assert.equal(place(m).section,section);assert.equal(m.window.scrollY,640,section+' is found where it was left');assert.ok(!m.root.querySelector('.s307-back')||m.root.querySelector('.s307-split')?.dataset.open==='false');
  }
  const last=place(m).section,menu=m.root.querySelector('.au-navigation').querySelectorAll('button').find(node=>node.dataset.section===last);menu.click();await flush307();assert.equal(m.window.scrollY,0);
});
test('307 for a moment after an item opened a second tap finds nothing to press',async t=>{
  const m=await studio307(t,{search:'?section=relics'}),content=m.root.querySelector('.au-content');assert.equal(content.dataset.settling,undefined);
  m.root.querySelector('.s307-item-open').click();await flush307();assert.equal(content.dataset.settling,'true');await until307(()=>content.dataset.settling===undefined,'the page stays locked');
  assert.match(css,/\.au-content\[data-settling=true\]\{pointer-events:none\}/);m.root.querySelector('.s307-back').click();await flush307();assert.equal(content.dataset.settling,undefined,'going back locks nothing');
});
test('307 signing out closes every open sheet and window of the editor',async t=>{
  const m=await studio307(t,{search:'?section=chapters'});m.root.querySelector('.s307-item-open').click();await flush307();button041(m.root,'특성 추가').click();await flush307();assert.equal(openSheets(m).length,1);
  await m.client.auth.signOut();await flush307();assert.deepEqual(openSheets(m),[]);assert.equal(button041(m.root,'특성 추가'),undefined);
  const n=await studio307(t,{search:'?section=decks'});named041(n.root,'덱 고르기').click();const box=n.root.querySelectorAll('.au-bulk-check170').at(-1);box.checked=true;box.fire('change');button041(n.root.querySelector('.s307-list-bulk'),'삭제').click();await flush307();assert.deepEqual(openSheets(n),['deck-delete']);
  await n.client.auth.signOut();await flush307();assert.deepEqual(openSheets(n),[]);
});

test('307 a starter deck switched off and on again keeps its unsaved start settings; a newer save is not overwritten',async t=>{
  for(const newer of [false,true]){
    const m=await saved307(t,{change:rows=>{rows.find(row=>row.entity_id==='deck-a').content.banlist_enabled=true;rows.find(row=>row.entity_id==='deck-b').content.banlist_enabled=true;starters(rows,'deck-a','deck-b');},able:can=>{can.starter_loadout={lp_max:1000000,gold_max:1000000,relics_max:70};},search:'?section=decks&deck=deck-a&part=starter'});
    const now=()=>m.view('starter_list','starters').content.entries,turn=async on=>{const box=field041(m.root,'시작 덱으로 쓰기');box.checked=on;box.fire('change');await flush307();};
    await m.type('시작 LP',6500);assert.equal(now()[0].start_loadout.lp,6500);await turn(false);assert.deepEqual(now().map(row=>row.deck_id),['deck-b']);
    if(newer){const row=m.canonical('starter_list','starters');row.version=9;m.remote.revision=9;row.content.entries[0]={...row.content.entries[0],start_loadout:{lp:7200,gold:0,relic_ids:[],traits:[]}};await m.refresh();}
    await turn(true);assert.deepEqual(now().map(row=>row.deck_id),['deck-a','deck-b'],'it stands where it stood');assert.equal(now()[0].start_loadout.lp,newer?7200:6500);assert.equal(m.writes.length,0);
  }
});
test('307 the sheet of 시작 덱 추가 turns the limit on and adds the deck with one tap; a deck that is not ready says why',async t=>{
  const m=await saved307(t,{decks:[deck307(),deck307('deck-b',2),deck307('deck-short',0,{main:[{source_id:1,identity_key:cards307[0].identity_key,count:3}]})],change:rows=>{rows.find(row=>row.entity_id==='deck-a').content.banlist_enabled=true;starters(rows,'deck-a');},search:'?section=starters'});
  await m.go('starters');named041(m.root,'시작 덱 추가').click();await flush307();const row=id=>m.sheet().querySelectorAll('.s307-pick-row').find(node=>node.dataset.id===id);
  assert.equal(row('deck-a'),undefined);assert.match(row('deck-b').textContent,/메인 20/);assert.equal(row('deck-short').disabled,true);assert.ok(row('deck-short').querySelector('.s307-warn').textContent);
  row('deck-b').click();await flush307();await flush307();assert.equal(m.view('deck','deck-b').content.banlist_enabled,true);assert.deepEqual(m.view('starter_list','starters').content.entries.map(entry=>entry.deck_id),['deck-a','deck-b']);assert.equal(m.param('deck'),'deck-b');assert.equal(m.writes.length,0);
  await m.save();await m.send();await m.send();assert.deepEqual(m.writes.flatMap(write=>write.changes.map(change=>change.entity_type)),['deck','starter_list'],'the limit first, then the list that needs it');
});
test('307 a deck cannot lose its name: an empty one stays marked and is not saved',async t=>{
  const m=await saved307(t,{search:'?section=decks&deck=deck-a&part=name'});
  for(const text of ['','   ']){await m.type('덱 이름',text);const field=field041(m.root,'덱 이름');assert.equal(field.getAttribute('aria-invalid'),'true');assert.match(field.closest('.au-field').textContent,/입력해 주세요/);assert.equal(m.view('deck','deck-a').content.deck_name,'deck-a');}
  await m.type('덱 이름','새 이름');assert.notEqual(field041(m.root,'덱 이름').getAttribute('aria-invalid'),'true');assert.equal(m.view('deck','deck-a').content.deck_name,'새 이름');
});
test('307 확인 필요 leads to the wrong cell in the list one is looking at, not to another page',async t=>{
  const m=await studio307(t,{search:'?section=relics'}),first=m.root.querySelector('.s307-item').dataset.id,row=()=>m.root.querySelectorAll('.s307-item').find(node=>node.dataset.id===first),price=()=>row().querySelector('input');
  const at=m.window.location.href;price().focus();price().value='';price().fire('input');price().blur();await flush307();const link=m.root.querySelector('.s307-save-link');assert.match(link.textContent,/확인 필요 1개/);
  link.click();await flush307();assert.equal(m.window.location.href,at,'the list stays');assert.equal(m.document.activeElement,price());assert.equal(place(m).item,undefined);
});

// ---- a long list on arrival ----
test('307 arriving at a long list draws a first screen at once and the rest right after; a way back finds all of it',()=>{
  for(const back of [false,true]){
    const doc=new Document041(),host=doc.createElement('main'),frames=[];doc.body.append(host);doc.defaultView={requestAnimationFrame:fn=>frames.push(fn),setTimeout:fn=>fn()};let rests=0;
    const el=(tag,text,cls)=>{const node=doc.createElement(tag);if(text!=null)node.textContent=String(text);if(cls)node.className=cls;return node;},button=(text,run,cls)=>{const node=el('button',text,cls);node.onclick=run;node.addEventListener('click',run);return node;};
    const list=createList307({document:doc,el,button,memory:new Map(),onRest:()=>rests++}),spec={key:'x',label:'시험',rows:Array.from({length:60},(_,i)=>({id:'r'+i,title:'항목 '+i})),open(){}},count=()=>host.querySelectorAll('.s307-item').length;
    list.arrive(()=>list.render(host,spec));assert.ok(count()<20&&count()>8,String(count()));if(back)list.finish();else for(const frame of frames.splice(0))frame();assert.equal(count(),40);assert.equal(rests,1);for(const frame of frames.splice(0))frame();assert.equal(count(),40,'nothing twice');
    assert.deepEqual(host.querySelectorAll('.s307-item').map(node=>node.dataset.id),spec.rows.slice(0,40).map(row=>row.id));host.replaceChildren();list.render(host,spec);assert.equal(count(),40,'a redraw in place is complete at once');
  }
});

// ---- what the styles must keep ----
test('307 one switch, one box to choose rows, one width for lists and one for forms',()=>{
  const drawn=css.match(/[^{}]+\{[^}]*radial-gradient[^}]*\}/g).filter(rule=>/checkbox|switch/.test(rule));assert.equal(drawn.length,1,'the switch is drawn once');
  const ticks=css.match(/[^{}]+\{[^}]*border:2px solid #5d8096[^}]*\}/g);assert.equal(ticks.length,1,'the box is drawn once');for(const name of ['.au-bulk-check170','.s307-pick-row','.level-choice'])assert.ok(ticks[0].includes(name),name);
  assert.match(css,/--s307-wide:1120px/);assert.match(css,/--s307-form:640px/);for(const old of [860,880,560])assert.doesNotMatch(css,new RegExp(`max-width:${old}px`));
});
test('307 what waits but cannot be saved: the link is the gold way on and 저장 steps back',()=>{
  assert.match(css,/\.s307-save\[data-stuck=true\]>\.au-primary\{[^}]*color:var\(--au-muted\)/);assert.match(css,/\.s307-save\[data-stuck=true\]>\.s307-save-link\{[^}]*background:var\(--au-gold\)/);
  assert.match(css,/:has\(\.s307-save:not\(\[hidden\]\)\) \.au-top \.au-save-status\{visibility:hidden\}/);
});
test('307 the card table of a phone names its values once above the rows, and a screen reader still hears them in each cell',async t=>{
  const state=fixture041(),ui=panels307(t,state,'cards');named041(ui.root,'표로 보고 고치기').click();const head=ui.root.querySelector('.s307-rows-head');assert.deepEqual(head.children.map(node=>node.dataset.short).filter(Boolean),['등급','일반','스피드','판매','보상']);
  const cells=ui.root.querySelector('.s307-row').querySelectorAll('.s307-cell');assert.equal(cells.length,5);for(const cell of cells)assert.ok(cell.querySelector('span').textContent);
  assert.match(css,/\.s307-row \.s307-cell>span\{position:absolute;[^}]*clip-path/);assert.match(css,/\.s307-row \.s307-cell\{background:none\}/);await tick307();
});
test('307 a Korean word is never broken in the middle, in the page or in any window',()=>{
  const rule=css.match(/[^{}]+\{word-break:keep-all[^}]*\}/)?.[0]??'';for(const name of ['.au-app','.s307-sheet','.s307-search','.au-card-dialog','.au-login'])assert.ok(rule.includes(name),name);assert.doesNotMatch(css,/word-break:break-all/);
});
test('307 the name of a deck and what it is used for stand on two lines in the card window',()=>{assert.match(css,/\.au-card-deck-link172 span>small\{display:block/);});
