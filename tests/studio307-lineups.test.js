// The 장별 편성 screen: the one list, the one form, adding and changing many at once. Only synthetic rows; nothing is sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture041,field041,button041,named041} from './authoring041-test-dom.js';
import {addTrait307,character307,encounter307,panels307,placements307,tick307,trait307,traitName307,traits307,typed307} from './studio307-kit.js';
const copy=structuredClone,settle=async()=>{await tick307();await tick307();};
const KAIBA={name:'테스트 카이바',profile_id:'kaiba',art_key:'CharacterPresentation012/images/kaiba/start'},MAI={name:'테스트 메이',profile_id:'mai',art_key:'CharacterPresentation012/images/mai/start'};
const ZONES=['1:battle','1:elite','1:boss','2:battle','2:elite','2:boss','3:battle','3:elite','3:boss'];
const zone=(ui,id)=>ui.state.entities.find(row=>row.entity_id===id),items=root=>root.querySelectorAll('.s307-item'),titles=root=>items(root).map(row=>row.querySelector('.s307-item-sub').textContent.split(', ')[0]),openers=root=>root.querySelectorAll('.s307-item-open');
const uses=row=>row.querySelector('.s307-uses')?.querySelectorAll('i').map(node=>node.textContent)??[],cell=(root,id)=>root.querySelectorAll('.s307-zone').find(node=>node.dataset.zone===id),pressed=root=>root.querySelectorAll('.s307-zone').filter(node=>node.getAttribute('aria-pressed')==='true').map(node=>node.dataset.zone);
const type=(root,label,value,event='input')=>{const control=field041(root,label);assert.ok(control,`Missing field ${label}`);control.focus();control.value=String(value);control.fire(event);return control;};
const choose=(root,label,text)=>{const control=field041(root,label),option=control.options.find(row=>row.textContent.includes(text));assert.ok(option,`${label} has ${text}`);control.value=option.value;control.fire('change');return control;};
const bulk=ui=>ui.root.querySelector('.s307-list-bulk'),pick=(ui,...rows)=>{for(const at of rows){const box=ui.root.querySelectorAll('.au-bulk-check170')[at];box.checked=true;box.fire('change');}};
const only=(zones,rest=[])=>Object.fromEntries(ZONES.map(id=>[id,zones[id]??rest]));
// Three people with two decks: 유희 stands in three zones with deck 0, 카이바 in one, 메이 with deck 1.
function three(t,{place={},options={apply:true},change=()=>{}}={}){
  const state=fixture041(),decks=placements307(state,only({'1:battle':[{entry_id:'yugi-1',deck:0,weight:4},{entry_id:'kaiba-1',deck:0,encounter:KAIBA}],'2:boss':[{entry_id:'yugi-2',deck:0},{entry_id:'mai-1',deck:1,encounter:MAI}],'3:elite':[{entry_id:'yugi-3',deck:0}]}),{lp:{'1:battle':700}});
  decks[0].content.management_title='관리 첫째';change(state,decks);return Object.assign(panels307(t,state,'chapters',place,options),{decks});
}

test('307 the list shows each 편성 once with its zones, and only the opened one has a form',t=>{
  const ui=three(t);assert.deepEqual(titles(ui.root),['테스트 메이','테스트 유희','테스트 카이바']);assert.equal(ui.root.querySelector('.s307-place'),null);
  assert.deepEqual(uses(items(ui.root)[1]),['1장 일반','2장 보스','3장 엘리트']);assert.equal(items(ui.root)[1].querySelector('strong').textContent,'관리 첫째','the deck names the row, its character stands below and is said once');assert.equal(items(ui.root)[1].textContent.split('테스트 유희').length,2);
  openers(ui.root)[1].click();ui.panels.openPlace307('chapters',{entry:'yugi-1'},ui.state);ui.draw();assert.equal(ui.root.querySelectorAll('.s307-place').length,1);assert.deepEqual(pressed(ui.root.querySelector('.s307-place')),['1:battle','2:boss','3:elite']);
  assert.equal(openers(ui.root).filter(row=>row.getAttribute('aria-current')==='true').length,1);assert.equal(ui.writes.length,0);
});

test('307 the zone switches filter the same 편성, and one zone also shows its own LP',async t=>{
  const ui=three(t),press=text=>button041(ui.root.querySelector('.s307-where'),text).click();
  assert.equal(ui.root.querySelector('.s307-zone-lp'),null);press('2장');assert.deepEqual(titles(ui.root),['테스트 메이','테스트 유희']);press('일반');assert.equal(items(ui.root).length,0);press('2장');assert.deepEqual(titles(ui.root),['테스트 유희','테스트 카이바']);press('1장');
  const lp=ui.root.querySelector('.s307-zone-lp').querySelector('input');assert.equal(lp.getAttribute('aria-label'),'1장 일반 추가 LP');assert.equal(lp.value,'700');
  lp.focus();lp.value='1500';lp.fire('input');await settle();assert.deepEqual(ui.writes,[['chapter_role','1:battle',{lp_bonus:1500},{operation:'patch'}]]);assert.equal(zone(ui,'1:battle').content.entries.every(row=>row.encounter.lp_bonus===0),true,'the LP of a zone is not the LP of an opponent');
});

test('307 a long list is searched and drawn in pages, never as hidden forms',async t=>{
  const state=fixture041();placements307(state,only({'1:battle':Array.from({length:55},(_,i)=>({entry_id:`many-${i}`,deck:0,encounter:{...encounter307(),name:`상대 ${String(i).padStart(2,'0')}`,profile_id:`synthetic-${i}`}}))}));
  const ui=panels307(t,state,'chapters');assert.equal(items(ui.root).length,40);assert.equal(ui.root.querySelectorAll('.s307-place').length,0);ui.root.querySelector('.s307-more').click();assert.equal(items(ui.root).length,55);
  type(ui.root,'편성 검색','상대 54');assert.deepEqual(titles(ui.root),['상대 54']);type(ui.root,'편성 검색','없는 이름');assert.equal(items(ui.root).length,0);assert.equal(ui.writes.length,0);
});

test('307 the list and the add sheet find a deck by its management title, which never becomes an opponent name',async t=>{
  const ui=three(t,{change:(state,decks)=>{decks[2].content.management_title='관리 셋째 전용';}});type(ui.root,'편성 검색','관리첫째');assert.deepEqual(titles(ui.root),['테스트 유희','테스트 카이바']);
  named041(ui.root,'편성 추가').click();const sheet=ui.sheet();type(sheet,'편성할 덱 찾기','셋째 전용');const found=sheet.querySelectorAll('.s307-pick-row');assert.equal(found.length,1);
  const check=found[0].querySelector('input');check.checked=true;check.fire('change');choose(sheet,'캐릭터','카이바');cell(sheet,'3:boss').click();button041(sheet,'편성 추가').click();await settle();
  const added=zone(ui,'3:boss').content.entries.at(-1);assert.equal(added.deck_id,ui.decks[2].entity_id);assert.equal(added.encounter.name,'테스트 카이바');assert.equal(added.encounter.deck_name,ui.decks[2].content.deck_name);assert.ok(!JSON.stringify(added).includes('셋째 전용'));
});

test('307 adding asks for deck, character and zones, writes once for a double press and leaves the deck alone',async t=>{
  const ui=three(t),before=copy(ui.state.entities.filter(row=>row.entity_type==='deck'));named041(ui.root,'편성 추가').click();const sheet=ui.sheet(),go=button041(sheet,'편성 추가');assert.equal(go.disabled,true);
  type(sheet,'편성할 덱 찾기',ui.decks[1].content.deck_name);const box=sheet.querySelectorAll('.s307-pick-row').map(row=>row.querySelector('input')).find(input=>input.getAttribute('aria-label').includes(ui.decks[1].content.deck_name));box.checked=true;box.fire('change');assert.equal(go.disabled,true);
  choose(sheet,'캐릭터','카이바');assert.equal(go.disabled,true);cell(sheet,'1:elite').click();cell(sheet,'2:elite').click();assert.equal(ui.writes.length,0);
  const press=button041(sheet,'편성 추가');press.click();press.click();await settle();
  assert.deepEqual(ui.writes.map(row=>row[1]),['1:elite','2:elite']);assert.deepEqual(ui.errors,[]);assert.equal(ui.sheet(),null);
  for(const id of ['1:elite','2:elite']){const rows=zone(ui,id).content.entries;assert.equal(rows.length,1);assert.equal(rows[0].encounter.profile_id,'kaiba');assert.equal(rows[0].weight,1);}
  assert.notEqual(zone(ui,'1:elite').content.entries[0].entry_id,zone(ui,'2:elite').content.entries[0].entry_id);assert.deepEqual(ui.state.entities.filter(row=>row.entity_type==='deck'),before);
});

test('307 adding what is already there opens it: the sheet says so and only new zones are written with the old settings',async t=>{
  const ui=three(t,{change:state=>{for(const row of state.entities.filter(item=>item.entity_type==='chapter_role'))for(const entry of row.content.entries)if(entry.entry_id.startsWith('yugi'))entry.encounter.lp_bonus=1200;}});
  named041(ui.root,'편성 추가').click();const sheet=ui.sheet();type(sheet,'편성할 덱 찾기','관리 첫째');const box=sheet.querySelector('.s307-pick-row').querySelector('input');box.checked=true;box.fire('change');choose(sheet,'캐릭터','유희');
  assert.match(sheet.querySelector('.s307-sheet-note').textContent,/이미 있습니다/);assert.deepEqual(pressed(sheet),['1:battle','2:boss','3:elite']);assert.equal(cell(sheet,'1:battle').disabled,true);assert.ok(button041(sheet,'편성 열기'));
  cell(sheet,'2:battle').click();button041(sheet,'편성 추가').click();await settle();assert.deepEqual(ui.writes.map(row=>row[1]),['2:battle']);const added=zone(ui,'2:battle').content.entries[0];assert.equal(added.encounter.lp_bonus,1200);assert.equal(added.encounter.name,'테스트 유희');
});

test('307 rows that arrive while the sheet or the form is open are kept',async t=>{
  const ui=three(t,{place:{entry:'yugi-1'},options:{apply:true}}),late={entry_id:'late',deck_id:ui.decks[1].entity_id,weight:3,encounter:encounter307(MAI)};
  const lp=field041(ui.root.querySelector('.s307-place'),'추가 LP');lp.focus();zone(ui,'2:boss').content.entries.push(copy(late));zone(ui,'1:battle').content.entries[0].encounter.opening_draw_bonus=2;zone(ui,'2:boss').content.entries[0].encounter.opening_draw_bonus=2;zone(ui,'3:elite').content.entries[0].encounter.opening_draw_bonus=2;
  lp.value='1800';lp.fire('input');await settle();assert.equal(ui.errors.length,0);assert.deepEqual(zone(ui,'2:boss').content.entries.at(-1),late);
  for(const id of ['1:battle','2:boss','3:elite']){const row=zone(ui,id).content.entries[0];assert.equal(row.encounter.lp_bonus,1800);assert.equal(row.encounter.opening_draw_bonus,2);}assert.equal(zone(ui,'1:battle').content.entries[0].weight,4);assert.equal(zone(ui,'1:battle').content.lp_bonus,700);
});

test('307 a value outside the limits stays in its field and is not written',async t=>{
  const ui=three(t,{place:{entry:'yugi-1'}}),form=ui.root.querySelector('.s307-place'),lp=type(form,'추가 LP',50);await settle();assert.equal(lp.getAttribute('aria-invalid'),'true');assert.match(form.textContent,/0 또는 100/);assert.equal(ui.writes.length,0);
  ui.draw();const again=field041(ui.root.querySelector('.s307-place'),'추가 LP');assert.equal(again.value,'50');again.focus();again.value='100';again.fire('input');await settle();assert.deepEqual(ui.writes.map(row=>row[1]),['1:battle','2:boss','3:elite']);
});

test('307 the only zone asks before the 편성 goes, and an empty zone says what the game does then',async t=>{
  const ui=three(t,{place:{entry:'yugi-3'}});cell(ui.root.querySelector('.s307-place'),'3:elite').click();assert.equal(ui.writes.length,0);let sheet=ui.sheet();assert.match(sheet.textContent,/3장 엘리트에 상대가 한 명도 남지 않습니다.*마지막으로 완성된 편성/);button041(sheet,'그대로 두기').click();await settle();assert.equal(ui.writes.length,0);
  cell(ui.root.querySelector('.s307-place'),'3:elite').click();button041(ui.sheet(),'빼기').click();await settle();assert.deepEqual(ui.writes,[['chapter_role','3:elite',{entries:[]},{operation:'patch'}]]);assert.equal(ui.root.querySelectorAll('.s307-place').length,1,'the 편성 stays open in its other zones');
  ui.panels.openPlace307('chapters',{entry:'mai-1'},ui.state);ui.draw();cell(ui.root.querySelector('.s307-place'),'2:boss').click();sheet=ui.sheet();assert.match(sheet.textContent,/편성이 사라집니다/);assert.equal(ui.writes.length,1);button041(sheet,'편성에서 빼기').click();await settle();
  assert.deepEqual(zone(ui,'2:boss').content.entries.map(row=>row.entry_id),['yugi-2']);assert.equal(ui.root.querySelector('.s307-place'),null);
});

test('307 one opponent leaves without touching others that use the same deck',async t=>{
  const ui=three(t,{place:{entry:'kaiba-1'}});button041(ui.root.querySelector('.s307-place'),'편성에서 빼기').click();await settle();assert.deepEqual(ui.writes.map(row=>row[1]),['1:battle']);assert.deepEqual(zone(ui,'1:battle').content.entries.map(row=>row.entry_id),['yugi-1']);assert.equal(ui.state.entities.filter(row=>row.entity_type==='deck').length,3);
});

test('307 picking is not opening: picks survive searching and paging, and "결과 모두" takes only what the search shows',t=>{
  const ui=three(t);named041(ui.root,'편성 고르기').click();openers(ui.root)[0].click();assert.equal(ui.root.querySelector('.s307-place'),null);assert.equal(bulk(ui).querySelector('strong').textContent,'1개');
  type(ui.root,'편성 검색','카이바');button041(bulk(ui),'결과 모두').click();assert.equal(bulk(ui).querySelector('strong').textContent,'2개');type(ui.root,'편성 검색','');assert.deepEqual(ui.root.querySelectorAll('.au-bulk-check170').map(box=>box.checked),[true,false,true]);
  button041(bulk(ui),'해제').click();assert.equal(bulk(ui).querySelector('strong').textContent,'0개');for(const label of ['구역 넣기','설정 바꾸기','편성에서 빼기'])assert.equal(button041(bulk(ui),label).disabled,true);assert.equal(ui.writes.length,0);
});

test('307 leaving several 편성 at once is one change per zone and keeps every other row as it is now',async t=>{
  const ui=three(t,{options:{apply:true}}),batches=[];named041(ui.root,'편성 고르기').click();pick(ui,0,2);
  zone(ui,'1:battle').content.entries[0].encounter.name='새로 확인된 이름';button041(bulk(ui),'편성에서 빼기').click();await settle();batches.push(...ui.writes);
  assert.deepEqual(batches.map(row=>row[1]).sort(),['1:battle','2:boss']);assert.deepEqual(zone(ui,'1:battle').content.entries.map(row=>[row.entry_id,row.encounter.name,row.weight]),[['yugi-1','새로 확인된 이름',4]]);assert.deepEqual(zone(ui,'2:boss').content.entries.map(row=>row.entry_id),['yugi-2']);assert.equal(zone(ui,'1:battle').content.lp_bonus,700);assert.equal(bulk(ui).querySelector('strong').textContent,'0개');
});

test('307 inside one zone the same action takes the 편성 out of that zone only',async t=>{
  const ui=three(t,{place:{zone:'2:boss'}});named041(ui.root,'편성 고르기').click();pick(ui,1);assert.equal(button041(bulk(ui),'편성에서 빼기'),undefined);button041(bulk(ui),'2장 보스에서 빼기').click();await settle();assert.deepEqual(ui.writes.map(row=>row[1]),['2:boss']);assert.deepEqual(zone(ui,'1:battle').content.entries.length,2);assert.deepEqual(zone(ui,'3:elite').content.entries.length,1);
});

test('307 zones for several 편성: each keeps its own settings and none gets a zone twice',async t=>{
  const ui=three(t);named041(ui.root,'편성 고르기').click();pick(ui,1,2);button041(bulk(ui),'구역 넣기').click();const sheet=ui.sheet();assert.equal(button041(sheet,'구역 넣기').disabled,true);cell(sheet,'2:boss').click();cell(sheet,'3:boss').click();assert.equal(ui.writes.length,0);button041(sheet,'구역 넣기').click();await settle();
  assert.deepEqual(ui.writes.map(row=>row[1]).sort(),['2:boss','3:boss']);assert.deepEqual(zone(ui,'2:boss').content.entries.map(row=>row.encounter.profile_id),['yugi','mai','kaiba']);assert.deepEqual(zone(ui,'3:boss').content.entries.map(row=>row.encounter.profile_id),['yugi','kaiba']);
});

test('307 settings for several 편성 change only what was filled in',async t=>{
  const ui=three(t,{change:state=>{const row=state.entities.find(item=>item.entity_id==='1:battle').content.entries[1];row.encounter.opening_draw_bonus=1;row.encounter.lp_bonus=300;}}),mai=copy(zone(ui,'2:boss').content.entries[1]);named041(ui.root,'편성 고르기').click();pick(ui,1,2);button041(bulk(ui),'설정 바꾸기').click();
  const sheet=ui.sheet(),go=()=>button041(sheet,'바꾸기');assert.equal(go().disabled,true);type(sheet,'추가 LP','50');assert.equal(go().disabled,true);assert.match(sheet.textContent,/0 또는 100/);type(sheet,'추가 LP','2200');assert.equal(go().disabled,false);assert.equal(ui.writes.length,0);go().click();await settle();
  assert.deepEqual(zone(ui,'1:battle').content.entries.map(row=>[row.encounter.lp_bonus,row.encounter.opening_draw_bonus,row.weight]),[[2200,0,4],[2200,1,1]]);assert.equal(zone(ui,'2:boss').content.entries[0].encounter.lp_bonus,2200);assert.deepEqual(zone(ui,'2:boss').content.entries[1],mai);
});

test('307 a change that fails keeps the picks and the rows; one that is still running blocks another press',async t=>{
  let failing=true,release;const calls=[],ui=three(t,{options:{onStageMany071:changes=>{calls.push(copy(changes));if(failing)return Promise.reject(Error('초안을 보관하지 못했습니다.'));return new Promise(resolve=>release=resolve);}}}),before=copy(ui.state.entities);
  named041(ui.root,'편성 고르기').click();pick(ui,0,2);button041(bulk(ui),'편성에서 빼기').click();await settle();assert.equal(calls.length,1);assert.deepEqual(ui.errors.map(error=>error.message),['초안을 보관하지 못했습니다.']);assert.equal(bulk(ui).querySelector('strong').textContent,'2개');assert.deepEqual(ui.state.entities,before);
  failing=false;const again=button041(bulk(ui),'편성에서 빼기');again.click();again.click();button041(bulk(ui),'편성에서 빼기').click();ui.draw();assert.equal(button041(bulk(ui),'편성에서 빼기').disabled,true,'also after the screen was drawn again');await settle();assert.equal(calls.length,2);
  release();await settle();assert.equal(bulk(ui).querySelector('strong').textContent,'0개');assert.equal(ui.root.querySelectorAll('.au-bulk-check170').some(box=>box.checked),false);
});

test('307 a row that moved to another deck stops the whole change',async t=>{
  const ui=three(t,{place:{entry:'yugi-1'},options:{apply:false}}),lp=field041(ui.root.querySelector('.s307-place'),'추가 LP');const state=ui.state;
  // The form still shows the rows it was drawn with; the newest rows no longer have this 편성 under its number.
  zone(ui,'1:battle').content.entries=zone(ui,'1:battle').content.entries.slice(1);state.entities=[...state.entities];lp.focus();lp.value='900';lp.fire('input');await settle();assert.equal(ui.writes.length,0);assert.match([...ui.errors.map(error=>error.message),lp.parentElement.textContent].join(' '),/바뀌거나 빠졌습니다/);
});

test('307 people who only look can open everything and change nothing; another account cannot use an open choice',async t=>{
  const ui=three(t,{place:{entry:'yugi-1'},change:state=>{state.canEdit=false;}});assert.equal(named041(ui.root,'편성 추가'),undefined);assert.equal(named041(ui.root,'편성 고르기'),undefined);
  const form=ui.root.querySelector('.s307-place');assert.ok(form.querySelectorAll('input').every(input=>input.disabled));assert.ok(form.querySelectorAll('select').every(input=>input.disabled));assert.ok(form.querySelectorAll('.s307-zone').every(input=>input.disabled));assert.equal(button041(form,'편성에서 빼기').disabled,true);assert.equal(ui.writes.length,0);
  let live;const other=three(t,{options:{apply:true,getLatestState068:()=>live}});live=other.state;named041(other.root,'편성 고르기').click();pick(other,0);const stale=button041(bulk(other),'편성에서 빼기');live={...other.state,user:{id:'someone-else'}};stale.click();await settle();assert.equal(other.writes.length,0);assert.match(other.errors.at(-1).message,/계정이 바뀌/);
  named041(other.root,'편성 추가').click();assert.ok(other.sheet());other.panels.render('chapters',other.root,live);assert.equal(other.sheet(),null,'a sheet of the former account closes');
});

test('307 a character with linked traits stays linked through every change of the form',async t=>{
  const ui=three(t,{place:{entry:'yugi-1'},change:state=>{const row=character307(state,{id:'fixture-character-yugi',skill_profiles:[{profile_id:'royal',name:'왕의 묶음',skills:[{kind:'lp_bonus',value:1800,threshold:0,sourceId:-1,position:0,entries:[]}]}]});for(const item of state.entities.filter(entry=>entry.entity_type==='chapter_role'))for(const entry of item.content.entries)if(entry.entry_id.startsWith('yugi'))Object.assign(entry.encounter,{shared_character_id:row.entity_id,shared_skill_profile_id:'royal',use_shared_skills:true});}});
  type(ui.root.querySelector('.s307-place'),'추가 LP',900);await settle();cell(ui.root.querySelector('.s307-place'),'1:boss').click();await settle();
  for(const id of ['1:battle','2:boss','3:elite','1:boss']){const row=zone(ui,id).content.entries.find(entry=>entry.encounter.name==='테스트 유희').encounter;assert.equal(row.lp_bonus,900);assert.equal(row.shared_skill_profile_id,'royal');assert.equal(row.use_shared_skills,true);assert.deepEqual(row.skills,[]);}
});

// Zones that differ: each has traits the others do not. Only the trait that was touched may change anywhere.
function differing(t,options){
  const skills={'yugi-1':[{...typed307('heal_once',500)},{...typed307('parasite_deck')}],'yugi-2':[{...typed307('heal_once',900)},{...typed307('draw_once',1),threshold:1000}],'yugi-3':[{...typed307('draw_once',1),threshold:1000}]};
  return three(t,{place:{entry:'yugi-1'},options:{apply:true,...options},change:state=>{for(const row of state.entities.filter(item=>item.entity_type==='chapter_role'))for(const entry of row.content.entries)if(skills[entry.entry_id])entry.encounter.skills=copy(skills[entry.entry_id]);}});
}
const own=ui=>Object.fromEntries([['1:battle','yugi-1'],['2:boss','yugi-2'],['3:elite','yugi-3']].map(([id,entry])=>[id,zone(ui,id).content.entries.find(row=>row.entry_id===entry).encounter.skills.map(row=>[row.kind,row.value])]));

test('307 one trait changes in every zone that has it, and no zone loses a trait only it had',async t=>{
  const ui=differing(t),before=own(ui),form=()=>ui.root.querySelector('.s307-place');assert.match(form().querySelector('.s307-differs').textContent,/다른 특성은 그대로 둡니다/);
  const heal=trait307(form(),'LP 회복 1회');assert.ok(heal,traits307(form()).map(traitName307).join(','));type(heal,'LP 수치',600);await settle();assert.deepEqual(ui.errors,[]);
  assert.deepEqual(own(ui),{'1:battle':[['heal_once',600],['parasite_deck',0]],'2:boss':[['heal_once',600],['draw_once',1]],'3:elite':before['3:elite']});
  // Adding gives it to the zones without it; taking away takes only this kind.
  await addTrait307(ui,'start_hand',form());assert.deepEqual(ui.errors,[]);let now=own(ui);for(const id of Object.keys(now))assert.equal(now[id].at(-1)[0],'start_hand');assert.equal(now['3:elite'].length,2);assert.equal(now['1:battle'].length,3);
  button041(trait307(form(),'LP 회복 1회'),'특성 제거').click();await settle();now=own(ui);assert.deepEqual(Object.values(now).map(rows=>rows.map(row=>row[0])),[['parasite_deck','start_hand'],['draw_once','start_hand'],['draw_once','start_hand']]);
});

test('307 "이 편성만 따로 편집" gives every zone the traits of its own link',async t=>{
  const profile=(profile_id,name,skills)=>({profile_id,name,skills}),links={'yugi-1':'one','yugi-2':'two','yugi-3':null};
  const ui=three(t,{place:{entry:'yugi-1'},change:state=>{
    character307(state,{id:'fixture-character-yugi',skill_profiles:[profile('one','첫 묶음',[{kind:'heal_once',value:700},{kind:'lp_bonus',value:300}]),profile('two','둘째 묶음',[{kind:'draw_once',value:1,threshold:1000},{kind:'lp_bonus',value:2000}])]});
    for(const row of state.entities.filter(item=>item.entity_type==='chapter_role'))for(const entry of row.content.entries)if(entry.entry_id in links)Object.assign(entry.encounter,{shared_character_id:'fixture-character-yugi',shared_skill_profile_id:links[entry.entry_id],use_shared_skills:links[entry.entry_id]!=null,skills:links[entry.entry_id]?[]:[typed307('heal_once',500)]});
  }}),third=copy(zone(ui,'3:elite').content.entries[0]);
  named041(ui.root,'특성 더 보기').click();button041(ui.sheet(),'이 편성만 따로 편집').click();await settle();assert.deepEqual(ui.errors,[]);
  const at=(id,entry)=>zone(ui,id).content.entries.find(row=>row.entry_id===entry).encounter,a=at('1:battle','yugi-1'),b=at('2:boss','yugi-2');
  assert.deepEqual([a.use_shared_skills,a.lp_bonus,a.skills.map(row=>[row.kind,row.value])],[false,300,[['heal_once',700]]]);assert.deepEqual([b.use_shared_skills,b.lp_bonus,b.skills.map(row=>row.kind)],[false,2000,['draw_once']]);
  assert.deepEqual(zone(ui,'3:elite').content.entries[0],third,'a zone that had no link is not written');
});

test('307 a 편성 that stands twice in a zone keeps both rows: off and on again, and one weight each',async t=>{
  const ui=three(t,{place:{entry:'yugi-1'},change:state=>{const row=state.entities.find(item=>item.entity_id==='1:battle');row.content.entries.push({...copy(row.content.entries[0]),entry_id:'yugi-1b',weight:9});},options:{apply:true}}),before=copy(zone(ui,'1:battle').content.entries),form=()=>ui.root.querySelector('.s307-place');
  ui.state.canonicalEntities068=copy(ui.state.entities);ui.panels.openPlace307('chapters',{entry:'yugi-2'},ui.state);ui.draw();
  type(form(),'1장 일반 2번째',30);await settle();assert.deepEqual(zone(ui,'1:battle').content.entries.map(row=>row.weight),[4,1,30]);type(form(),'1장 일반 2번째',9);await settle();
  cell(form(),'1:battle').click();await settle();assert.deepEqual(zone(ui,'1:battle').content.entries.map(row=>row.entry_id),['kaiba-1']);cell(form(),'1:battle').click();await settle();assert.deepEqual(zone(ui,'1:battle').content.entries,before);
});
