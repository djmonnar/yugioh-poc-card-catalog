// From the screen to one request: what a save takes, what stays when it fails, and what never leaves the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import {field041,button041,named041} from './authoring041-test-dom.js';
import {copy,deck307,entry307,flush307,people307,studio307} from './studio307-save-kit.js';
const KAIBA='character-kaiba',ALT='character-yugi-alt',ids=changes=>changes.map(row=>[row.entity_type,row.entity_id]),trio=(over={})=>({'1:battle':[entry307('t1',{weight:4,...over})],'2:boss':[entry307('t2',over)],'3:elite':[entry307('t3',over)]});
const bump=(m,type,id,change)=>{const row=m.canonical(type,id);change(row.content);row.version=++m.remote.revision;};
const badTrait=[{kind:'draw_once',value:4,threshold:100,sourceId:-1,position:0,entries:[]}];
async function openAdd(m,{deck=null,who,zones=[]}){
  named041(m.root,'편성 추가').click();await flush307();const sheet=m.sheet();
  if(deck){const box=sheet.querySelectorAll('.s307-pick-row').map(row=>row.querySelector('input')).find(input=>input.getAttribute('aria-label')===`${deck} 고르기`);assert.ok(box,deck);box.checked=true;box.fire('change');}
  if(who)await m.choose('캐릭터',who,sheet);for(const id of zones)await m.zone(id,sheet);return sheet;
}

test('307 one save writes a 편성 to all of its zones in one request, each with the version it was read with',async t=>{
  const m=await studio307(t,{zones:{...trio(),'1:elite':[entry307('other',{deck:'deck-b',who:KAIBA})]},search:'?section=chapters&entry=t1'});bump(m,'chapter_role','2:boss',value=>{value.lp_bonus=300;});await m.refresh();
  const versions=Object.fromEntries(m.remote.rows.map(row=>[row.entity_id,row.version]));await m.type('추가 LP',1600,{root:m.form()});assert.equal(m.writes.length,0);assert.equal(m.drafts().dirtyCount,3);
  await m.save();await m.send();assert.equal(m.remote.commits,1);const [request]=m.writes;assert.deepEqual(ids(request.changes).sort(),[['chapter_role','1:battle'],['chapter_role','2:boss'],['chapter_role','3:elite']]);
  for(const change of request.changes){assert.equal(change.expected_entity_version,versions[change.entity_id]);assert.deepEqual(Object.keys(change.fields),['entries']);assert.equal(m.entries(change.entity_id)[0].encounter.lp_bonus,1600);}
  assert.equal(m.entries('1:battle')[0].weight,4);assert.equal(m.canonical('chapter_role','2:boss').content.lp_bonus,300);assert.equal(m.canonical('chapter_role','1:elite').version,1,'nothing is written for a 편성 nobody touched');assert.equal(m.drafts().dirtyCount,0);assert.equal(m.bar().hidden,true);
});

test('307 settings that differ between zones stay as they are until one of them is chosen for all',async t=>{
  const zones=trio();zones['2:boss'][0].encounter.lp_bonus=900;zones['3:elite'][0].encounter.lp_bonus=900;const m=await studio307(t,{zones,search:'?section=chapters&entry=t1'});
  const box=m.root.querySelector('.s307-differs');assert.match(box.querySelector('h3').textContent,/구역마다 설정이 다릅니다/);assert.deepEqual(box.querySelectorAll('.s307-variant').map(row=>[row.querySelectorAll('i').map(node=>node.textContent),row.querySelector('dd').textContent]),[[['2장 보스','3장 엘리트'],'+900'],[['1장 일반'],'없음']]);assert.equal(m.drafts().dirtyCount,0);
  await m.press('이 설정으로 맞추기',box.querySelectorAll('.s307-variant')[0]);assert.equal(m.drafts().dirtyCount,1);await m.save();await m.send();assert.deepEqual(ids(m.writes[0].changes),[['chapter_role','1:battle']]);assert.equal(m.entries('1:battle')[0].encounter.lp_bonus,900);assert.equal(m.entries('1:battle')[0].weight,4);assert.equal(m.root.querySelector('.s307-differs'),null);
});

test('307 zones switched on and off: the new row keeps the settings, off again leaves nothing to save',async t=>{
  const m=await studio307(t,{zones:trio({shared_skill_profile_id:null,lp_bonus:700}),search:'?section=chapters&entry=t1'});
  await m.zone('1:boss');assert.equal(m.drafts().dirtyCount,1);await m.zone('1:boss');assert.equal(m.drafts().dirtyCount,0);await m.zone('3:elite');await m.press('빼기',m.sheet());assert.equal(m.drafts().dirtyCount,1);await m.zone('3:elite');assert.equal(m.drafts().dirtyCount,0,'the row that was saved comes back, number included');
  await m.zone('1:boss');await m.zone('2:boss');await m.press('빼기',m.sheet());await m.save();await m.send();assert.deepEqual(ids(m.writes[0].changes).sort(),[['chapter_role','1:boss'],['chapter_role','2:boss']]);assert.deepEqual(m.entries('2:boss'),[]);assert.equal(m.entries('1:boss')[0].encounter.lp_bonus,700);assert.equal(m.entries('1:boss')[0].weight,1);assert.notEqual(m.entries('1:boss')[0].entry_id,'t1');
});

test('307 a new 편성, its linked trait set and a renamed deck go out together',async t=>{
  const m=await studio307(t,{search:'?section=decks&deck=deck-a&part=place'}),sheet=await openAdd(m,{who:'카이바',zones:['2:boss','3:boss']});assert.equal(m.drafts().dirtyCount,0);assert.equal(m.writes.length,0);await m.press('편성 추가',sheet);
  const shared=field041(m.form(),'공용 특성'),labels=shared.options.map(option=>option.textContent).filter(text=>text.includes('같은 이름 특성'));assert.equal(labels.length,2);assert.notEqual(labels[0],labels[1],'two sets of one name can be told apart');
  await m.type('공용 특성',JSON.stringify([KAIBA,'kaiba-two']),{root:m.form(),event:'change'});await m.type('추가 LP',800,{root:m.form()});await m.type('시작 패 추가 장수',2,{root:m.form()});await m.go('decks',{deck:'deck-a',part:'name'});await m.type('덱 이름','새 이름으로 함께 저장');
  await m.save();await m.send();assert.equal(m.remote.commits,1);assert.deepEqual(ids(m.writes[0].changes),[['deck','deck-a'],['chapter_role','2:boss'],['chapter_role','3:boss']]);
  for(const id of ['2:boss','3:boss']){const [row]=m.entries(id);assert.equal(row.deck_id,'deck-a');assert.equal(row.encounter.profile_id,'kaiba');assert.equal(row.encounter.shared_character_id,KAIBA);assert.equal(row.encounter.shared_skill_profile_id,'kaiba-two');assert.equal(row.encounter.use_shared_skills,true);assert.equal(row.encounter.lp_bonus,800);assert.equal(row.encounter.opening_draw_bonus,2);}
  const deck=m.canonical('deck','deck-a').content;assert.equal(deck.deck_name,'새 이름으로 함께 저장');assert.equal(deck.profile_id,'yugi','the deck itself keeps its old fields');assert.deepEqual(deck.skills,[]);
});

test('307 pressing add and save at once still saves the 편성 once',async t=>{
  const m=await studio307(t,{search:'?section=decks&deck=deck-a&part=place'}),sheet=await openAdd(m,{who:'카이바',zones:['1:battle']});button041(sheet,'편성 추가').click();button041(m.bar(),'변경 사항 저장').click();await flush307();if(!m.store.queue.length)await m.save();await m.send();
  assert.equal(m.writes.length,1);assert.equal(m.entries('1:battle').length,1);assert.equal(m.drafts().dirtyCount,0);
});

test('307 a choice that is closed or a change that is cancelled leaves the DB and the screen as they were',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters'}),before=copy(m.remote.rows);let sheet=await openAdd(m,{deck:'deck-b',who:'카이바',zones:['1:elite']});named041(sheet,'닫기').click();await flush307();assert.equal(m.drafts().dirtyCount,0);assert.equal(m.bar().hidden,true);
  sheet=await openAdd(m,{});assert.equal(field041(sheet,'캐릭터').selectedOptions[0].textContent,'합성 카이바','an unfinished choice is still there');await m.press('편성 추가',sheet);assert.equal(m.drafts().dirtyCount,1);assert.equal(m.root.querySelectorAll('.s307-item').length,2);
  await m.go('cards');await m.press('변경 비교',m.bar());await m.press('모두 취소',m.bar());assert.equal(m.drafts().dirtyCount,0);await m.go('chapters');assert.equal(m.root.querySelectorAll('.s307-item').length,1);assert.deepEqual(m.remote.rows,before);assert.equal(m.writes.length,0);assert.equal(m.store.queue.length,0);
});

test('307 another character drops the linked set of the former one; two characters of one face stay two',async t=>{
  const m=await studio307(t,{zones:{'1:battle':[entry307('one',{who:KAIBA,shared_skill_profile_id:'kaiba-one',use_shared_skills:true})]},search:'?section=chapters&entry=one'});
  await m.choose('캐릭터','합성 다른 유희',m.form());const shared=field041(m.form(),'공용 특성');assert.equal(shared.value,'');assert.ok(!shared.options.some(option=>option.value.includes('kaiba-one')));await m.type('공용 특성',JSON.stringify([ALT,'alt-profile']),{root:m.form(),event:'change'});await m.type('공용 특성','',{root:m.form(),event:'change'});
  await m.save();await m.send();const value=m.entries('1:battle')[0].encounter;assert.equal(value.profile_id,'yugi');assert.equal(value.shared_character_id,ALT);assert.equal(value.shared_skill_profile_id,null);assert.equal(value.use_shared_skills,false);assert.deepEqual(value.skills,[]);
  await m.go('cards');await m.go('chapters',{entry:'one'});assert.equal(field041(m.form(),'캐릭터').value,ALT);assert.equal(field041(m.form(),'공용 특성').value,'');assert.equal(m.writes.length,1);
});

test('307 drafts survive another section and a reload, and are saved from anywhere',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',900,{root:m.form()});await m.go('cards');assert.equal(m.writes.length,0);assert.equal(m.drafts().dirtyCount,3);await m.go('decks',{deck:'deck-b',part:'name'});await m.type('덱 이름','다른 덱 변경도 함께');
  await m.reload();assert.equal(m.drafts().dirtyCount,4);assert.equal(m.writes.length,0);assert.equal(m.view('chapter_role','3:elite').content.entries[0].encounter.lp_bonus,900);assert.equal(field041(m.root,'덱 이름').value,'다른 덱 변경도 함께');
  await m.go('cards');await m.save();await m.send();assert.equal(m.remote.commits,1);assert.deepEqual(ids(m.writes[0].changes)[0],['deck','deck-b']);assert.equal(m.writes[0].changes.length,4);assert.equal(m.entries('3:elite')[0].encounter.lp_bonus,900);assert.equal(m.canonical('deck','deck-b').content.deck_name,'다른 덱 변경도 함께');
});

test('307 a rejected request gives every part back as a draft and goes out again as a whole',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',900,{root:m.form()});await m.go('decks',{deck:'deck-a',part:'name'});await m.type('덱 이름','거절 전 이름');m.remote.rejectOnce={code:'P0001',message:'unified039_validation',details:JSON.stringify({reason:'unified039_unknown_validation'})};
  await m.save();await m.send();assert.equal(m.store.phase,'invalid');assert.equal(m.remote.commits,0);assert.equal(m.drafts().submittedCount,4);assert.equal(m.canonical('deck','deck-a').content.deck_name,'deck-a');await m.type('덱 이름','거절 뒤 이름');await m.press('초안으로 돌려 수정',m.notice());assert.equal(m.store.queue.length,0);assert.equal(m.drafts().submittedCount,0);assert.equal(m.drafts().dirtyCount,4);
  const bank=JSON.parse(m.shell.drafts060.storage.getItem(m.shell.drafts060.storageKey()));assert.ok(bank.items.every(row=>row.submitted===null));assert.equal(bank.items.find(row=>row.type==='deck').fields.deck_name,'거절 뒤 이름');
  await m.save();await m.send();assert.equal(m.remote.commits,1);assert.notEqual(m.writes[0].request_id,m.writes[1].request_id);assert.equal(m.writes[1].changes.length,4);assert.equal(m.canonical('deck','deck-a').content.deck_name,'거절 뒤 이름');assert.equal(m.entries('2:boss')[0].encounter.lp_bonus,900);assert.equal(m.drafts().dirtyCount,0);
});

test('307 a zone changed by someone else stops the whole request and loses neither side',async t=>{
  const m=await studio307(t,{zones:{...trio(),'1:battle':[entry307('t1'),entry307('x1',{deck:'deck-b',who:KAIBA})]}});named041(m.root,'편성 고르기').click();for(const box of m.root.querySelectorAll('.au-bulk-check170').slice(0,1)){box.checked=true;box.fire('change');}
  await m.press('편성에서 빼기',m.root.querySelector('.s307-list-bulk'));if(m.sheet())await m.press('빼기',m.sheet());const wanted=m.drafts().items.map(row=>row.id).sort();assert.equal(wanted.length,3);await m.save();bump(m,'chapter_role','1:battle',value=>{value.entries.push(entry307('late',{deck:'deck-b',who:ALT}));});await m.send();
  assert.equal(m.remote.commits,0);assert.equal(m.store.phase,'conflict');assert.deepEqual(m.store.queue[0].changes.map(row=>row.id).sort(),wanted);assert.deepEqual(m.entries('1:battle').map(row=>row.entry_id),['t1','x1','late']);assert.equal(m.entries('2:boss').length,1);assert.equal(m.drafts().submittedCount,3);
});

test('307 without an answer the same request waits with its number and is applied once',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'}),decks=copy(m.remote.rows.filter(row=>row.entity_type==='deck'));await m.press('편성에서 빼기',m.form());await m.press('빼기',m.sheet());m.remote.offlineOnce=true;await m.save();await m.send();
  assert.equal(m.store.phase,'error');assert.equal(m.remote.commits,0);assert.equal(m.drafts().submittedCount,3);assert.equal(m.entries('1:battle').length,1);const frozen=copy(m.store.queue[0].body);await m.store.drain();await flush307();
  assert.equal(m.remote.commits,1);assert.deepEqual(m.writes[0],m.writes[1]);assert.deepEqual(m.writes[1],frozen);assert.deepEqual(m.entries('1:battle'),[]);assert.equal(m.drafts().dirtyCount,0);assert.deepEqual(m.remote.rows.filter(row=>row.entity_type==='deck'),decks);
});

test('307 one wrong zone waits by itself: the rest is saved, the zone stays a draft and the bar leads to it',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=decks&deck=deck-a&part=name'}),bad=entry307('invalid-encounter',{who:KAIBA,name:'잘못된 상대'});bad.encounter.skills=badTrait;m.shell.drafts060.stage('chapter_role','1:boss',{entries:[bad]});await m.type('덱 이름','고친 덱 이름');
  assert.equal(m.link(),'확인 필요 1개');await m.save();assert.deepEqual(m.store.queue[0].changes.map(row=>[row.type,row.id]),[['deck','deck-a']]);await m.send();
  assert.equal(m.canonical('deck','deck-a').content.deck_name,'고친 덱 이름');assert.deepEqual(m.entries('1:boss'),[]);assert.equal(m.drafts().submittedCount,0);assert.deepEqual(m.drafts().items.map(row=>row.id),['1:boss']);
  await m.save();assert.equal(m.writes.length,1,'nothing that can be sent is left');assert.equal(m.param('entry'),'invalid-encounter','the press leads to what is wrong');assert.match(m.form().querySelector('.s307-issue').textContent,/잘못된 상대: /);
  m.shell.drafts060.stage('chapter_role','1:boss',{entries:[entry307('dup'),entry307('dup')]});await flush307();await m.save();assert.equal(m.writes.length,1);assert.equal(m.drafts().dirtyCount,1);await m.go('chapters');assert.ok(m.root.querySelectorAll('.s307-item').length,'the screen still opens');
});

test('307 what leans on a wrong item waits with it: a zone does not arrive before its new deck',async t=>{
  const m=await studio307(t,{zones:trio()}),made=deck307('deck-new',1);m.shell.drafts060.stage('deck','deck-new',{...made.content,representative_source_id:999},{operation:'create'});m.shell.drafts060.stage('chapter_role','1:boss',{entries:[entry307('new-1',{deck:'deck-new'})]});m.shell.drafts060.stage('deck','deck-b',{deck_name:'따로 고친 덱'});await flush307();
  await m.save();assert.deepEqual(m.store.queue[0].changes.map(row=>row.id),['deck-b']);await m.send();assert.deepEqual(m.drafts().items.map(row=>row.id).sort(),['1:boss','deck-new']);
  m.shell.drafts060.stage('deck','deck-new',{representative_source_id:null});await flush307();assert.equal(m.link(),'');await m.save();await m.send();assert.deepEqual(m.writes.at(-1).changes.map(row=>row.entity_id),['deck-new','1:boss']);assert.equal(m.drafts().dirtyCount,0);
});

test('307 a value that cannot be saved stays in its field, is marked while typing and is not in the request',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',50,{root:m.form()});assert.equal(field041(m.form(),'추가 LP').getAttribute('aria-invalid'),'true');assert.equal(m.drafts().dirtyCount,0);assert.equal(m.bar().hidden,false);assert.equal(m.link(),'확인 필요 1개');
  await m.go('decks',{deck:'deck-b',part:'name'});await m.type('덱 이름','함께 고친 덱');await m.save();assert.deepEqual(m.store.queue[0].changes.map(row=>row.id),['deck-b'],'the wrong field holds nothing else back');await m.send();assert.equal(m.drafts().dirtyCount,0);
  await m.press('확인 필요 1개',m.bar());assert.equal(m.param('entry'),'t1');const field=field041(m.form(),'추가 LP');assert.equal(m.document.activeElement,field);assert.equal(field.value,'50');assert.equal(field.getAttribute('aria-invalid'),'true');
  await m.type('추가 LP',500,{root:m.form()});assert.equal(m.link(),'');await m.save();await m.send();assert.equal(m.entries('1:battle')[0].encounter.lp_bonus,500);
});

test('307 the last good number on the way to a wrong one is not saved in its place',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',800,{root:m.form()});await m.type('추가 LP',80000,{root:m.form()});assert.ok(m.drafts().dirtyCount,'800 is still in the draft');await m.save();assert.equal(m.store.queue.length,0);assert.equal(m.writes.length,0);
  await m.press('되돌리기',m.bar());assert.equal(field041(m.form(),'추가 LP').value,'800','one step back is the last number that was fine');assert.equal(m.link(),'');await m.save();await m.send();assert.equal(m.entries('1:battle')[0].encounter.lp_bonus,800);
});

test('307 a new deck joins what is already changed; a zone never arrives before the deck it uses',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',900,{root:m.form()});await m.go('decks');named041(m.root,'새 덱').click();await flush307();const created=m.drafts().items.filter(row=>row.operation==='create');assert.equal(created.length,1);assert.equal(m.param('deck'),created[0].id);assert.equal(m.writes.length,0);
  await m.go('decks',{deck:created[0].id,part:'place'});await m.press('편성 추가',await openAdd(m,{who:'카이바',zones:['1:elite']}));assert.match(m.form().querySelector('.s307-warn').textContent,/메인 덱 0장.*마지막으로 완성된 편성/,'an unfinished deck says what the game does');
  await m.save();await m.send();assert.equal(m.remote.commits,1);const [first]=m.writes[0].changes;assert.deepEqual([first.entity_type,first.entity_id,first.operation,first.expected_entity_version],['deck',created[0].id,'create',0]);assert.equal(m.entries('1:elite')[0].deck_id,created[0].id);assert.equal(m.entries('2:boss')[0].encounter.lp_bonus,900);
});

test('307 each account keeps its own drafts and choices',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('상대 이름','계정 A의 이름',{root:m.form()});const sheet=await openAdd(m,{deck:'deck-b',who:'카이바',zones:['1:elite']}),stale=button041(sheet,'편성 추가');
  await m.store.acceptSession({user:{id:'studio307-other'}});await flush307();assert.equal(m.drafts().dirtyCount,0);assert.equal(m.sheet(),null);assert.equal(stale.isConnected,false);assert.equal(m.drafts().items.some(row=>row.id==='1:elite'),false);assert.doesNotMatch(m.root.textContent,/계정 A의 이름/);
  const other=await openAdd(m,{});assert.equal(field041(other,'캐릭터').value,'');named041(other,'닫기').click();await m.store.acceptSession({user:{id:'studio307-editor'}});await flush307();assert.equal(m.drafts().dirtyCount,3);assert.equal(m.view('chapter_role','2:boss').content.entries[0].encounter.name,'계정 A의 이름');assert.equal(m.writes.length,0);
});

// The server refuses a link to a trait set it does not know, unless the same request brings that set first.
const onlyKnownSets=m=>{m.remote.check=intent=>{
  const known=new Map(m.remote.rows.filter(row=>row.entity_type==='character').map(row=>[row.entity_id,row.content.skill_profiles??[]]));
  for(const change of intent.changes){
    if(change.entity_type==='character'&&change.fields.skill_profiles)known.set(change.entity_id,change.fields.skill_profiles);
    for(const value of change.entity_type==='deck'?[change.fields]:(change.fields.entries??[]).map(row=>row.encounter))if(value?.use_shared_skills&&value.shared_skill_profile_id&&!known.get(value.shared_character_id)?.some(row=>row.profile_id===value.shared_skill_profile_id))return {code:'P0001',message:'unified039_validation',details:'{"reason": "unified039_invalid_shared_profile"}'};
  }return null;};};
async function newSet(m){
  const own=people307.find(row=>row.id===KAIBA).profile.skill_profiles,linked={shared_skill_profile_id:'kaiba-new',use_shared_skills:true},use=entry307('trait-use',{deck:'trait-deck',who:KAIBA,...linked});
  m.shell.drafts060.stage('character',KAIBA,{skill_profiles:[...own,{profile_id:'kaiba-new',name:'새 특성',skills:[{kind:'lp_bonus',value:900}]}]});m.shell.drafts060.stage('deck','trait-deck',deck307('trait-deck',1).content,{operation:'create'});for(const id of ['1:elite','2:battle'])m.shell.drafts060.stage('chapter_role',id,{entries:[{...use,entry_id:`trait-${id}`}]});await flush307();
}
test('307 a new trait set, a new deck and the zones that use both go out in that order, also after a rejection',async t=>{
  const m=await studio307(t);onlyKnownSets(m);await newSet(m);m.remote.rejectOnce={code:'P0001',message:'unified039_validation',details:JSON.stringify({reason:'unified039_invalid_shared_profile'})};await m.save();await m.send();
  assert.equal(m.remote.commits,0);assert.equal(m.store.phase,'invalid');assert.equal(m.drafts().submittedCount,4);assert.equal(m.canonical('character',KAIBA).content.skill_profiles.length,2);await m.press('초안으로 돌려 수정',m.notice());assert.equal(m.drafts().dirtyCount,4);
  await m.save();await m.send();assert.equal(m.remote.commits,1);assert.deepEqual(ids(m.writes[1].changes),[['character',KAIBA],['deck','trait-deck'],['chapter_role','1:elite'],['chapter_role','2:battle']]);assert.deepEqual(m.writes[0].changes,m.writes[1].changes);assert.equal(m.entries('2:battle')[0].encounter.shared_skill_profile_id,'kaiba-new');assert.equal(m.drafts().dirtyCount,0);
});

test('307 the shared traits opened from a 편성 change the character only, for everyone who is linked to them',async t=>{
  const m=await studio307(t,{zones:{'1:battle':[entry307('one',{who:KAIBA,shared_skill_profile_id:'kaiba-one',use_shared_skills:true})]},search:'?section=chapters&entry=one'});named041(m.form(),'특성 더 보기').click();await flush307();await m.press('공용 특성 편집',m.sheet());const sheet=m.sheet();assert.match(sheet.textContent,/같은 이름 특성/);
  const lp=sheet.querySelectorAll('input').find(node=>node.value==='1200');assert.ok(lp);lp.focus();lp.value='1500';lp.fire('input');lp.blur();await flush307();assert.equal(m.drafts().dirtyCount,1);await m.save();await m.send();assert.deepEqual(ids(m.writes[0].changes),[['character',KAIBA]]);
  const sets=m.canonical('character',KAIBA).content.skill_profiles;assert.equal(sets[0].skills[0].value,1500);assert.equal(sets[1].skills[0].value,2400);assert.equal(m.entries('1:battle')[0].encounter.shared_skill_profile_id,'kaiba-one');
});

test('307 deleting goes to the DB at once and takes only the ticked deck; other drafts stay',async t=>{
  const m=await studio307(t,{search:'?section=decks&deck=deck-a&part=name'});await m.type('덱 이름','편집 중 이름');await m.go('decks',{});named041(m.root,'덱 고르기').click();
  for(const id of ['deck-a','deck-b']){const box=m.root.querySelectorAll('.s307-item').find(row=>row.dataset.id===id).querySelector('input');box.checked=true;box.fire('change');}
  await m.press('삭제',m.root.querySelector('.s307-list-bulk'));const row=id=>m.sheet().querySelectorAll('li').find(node=>node.dataset.id===id),tick=()=>row('deck-a').querySelector('input');
  assert.equal(m.sheet().querySelectorAll('.s307-pick-row').length,2,'only what was chosen is asked for');assert.equal(tick().checked,true);assert.match(row('deck-a').textContent,/편집 중 이름.*저장 전 변경은 취소됩니다/);assert.equal(button041(m.sheet(),'2개 삭제').disabled,false);assert.equal(m.writes.length,0);
  tick().checked=false;tick().fire('change');await m.press('삭제',m.sheet());await m.send();assert.deepEqual(m.writes[0].changes.map(row=>[row.entity_id,row.operation]),[['deck-b','delete']]);assert.equal(m.canonical('deck','deck-a').content.deck_name,'deck-a');assert.equal(m.drafts().dirtyCount,1);
  await m.save();await m.send();assert.equal(m.canonical('deck','deck-a').content.deck_name,'편집 중 이름');
});
test('307 deleting a deck that has a draft cancels that draft',async t=>{
  const m=await studio307(t,{search:'?section=decks&deck=deck-a&part=name'});await m.type('덱 이름','편집 중 이름');named041(m.root,'덱 관리').click();await flush307();await m.press('덱 삭제',m.sheet());assert.equal(m.sheet().dataset.sheet,'deck-delete');assert.match(m.sheet().textContent,/저장 전 변경은 취소됩니다/);assert.equal(m.writes.length,0);await m.press('삭제',m.sheet());await m.send();
  assert.deepEqual(m.writes.at(-1).changes.map(row=>[row.entity_id,row.operation]),[['deck-a','delete']]);assert.equal(m.canonical('deck','deck-a'),undefined);assert.equal(m.drafts().dirtyCount,0);
});

test('307 a link to a deck survives being signed out, and a failed read is not called a failed save',async t=>{
  const m=await studio307(t,{guest:true,search:'?section=decks&deck=deck-a'});assert.match(m.root.textContent,/로그인하면/);assert.equal(named041(m.root,'새 덱'),undefined);assert.equal(m.param('deck'),'deck-a');m.store.setError(new Error('network unavailable'));await flush307();
  assert.match(m.root.textContent,/자료를 불러오지 못했습니다/);assert.doesNotMatch(m.root.textContent,/DB에 저장하지 못했습니다/);assert.equal(m.writes.length,0);
});

test('307 the tap on 저장 that ends typing is not lost: leaving the field does not replace the button',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',1600,{root:m.form()});
  const save=m.bar().querySelector('.au-primary'),words=[...save.children],field=field041(m.form(),'추가 LP');assert.equal(save.textContent,'변경 사항 저장');assert.equal(words.length,2);
  field.focus();await flush307();field.value='1700';field.fire('input');field.blur();await flush307();
  assert.equal(m.bar().querySelector('.au-primary'),save);assert.deepEqual([...save.children].map((node,i)=>node===words[i]),[true,true]);
  await m.save();await m.send();assert.equal(m.entries('1:battle')[0].encounter.lp_bonus,1700);assert.equal(save.textContent,'변경 사항 저장');
});

const barText=m=>m.bar().querySelector('.s307-save-text').textContent;
test('307 a 편성 can be edited while a save is on its way or waits for the connection; the request keeps what it took',async t=>{
  for(const offline of [false,true]){
    const m=await studio307(t,{zones:{...trio(),'1:elite':[entry307('other',{deck:'deck-b',who:KAIBA})]},search:'?section=chapters&entry=t1'});await m.type('추가 LP',900,{root:m.form()});m.remote.offlineOnce=offline;await m.save();if(offline)await m.send();
    assert.equal(m.drafts().submittedCount,3);const sent=copy(m.store.queue[0].changes);
    // The same 편성 again, and one that has nothing to do with the request.
    await m.type('시작 패 추가 장수',2,{root:m.form()});await m.zone('1:boss');await m.go('chapters',{entry:'other'});await m.type('추가 LP',1500,{root:m.form()});
    assert.notEqual(field041(m.form(),'추가 LP').getAttribute('aria-invalid'),'true');assert.doesNotMatch(m.link(),/확인 필요 \d/);assert.deepEqual(m.store.queue[0].changes,sent);
    await m.store.drain();await flush307();assert.equal(m.remote.commits,1);for(const id of ['1:battle','2:boss','3:elite'])assert.deepEqual([m.entries(id)[0].encounter.lp_bonus,m.entries(id)[0].encounter.opening_draw_bonus],[900,0]);assert.deepEqual(m.entries('1:boss'),[]);
    assert.deepEqual(m.drafts().items.filter(row=>row.dirty).map(row=>row.id).sort(),['1:battle','1:boss','1:elite','2:boss','3:elite']);await m.save();await m.send();
    for(const id of ['1:battle','1:boss','2:boss','3:elite'])assert.deepEqual([m.entries(id)[0].encounter.lp_bonus,m.entries(id)[0].encounter.opening_draw_bonus],[900,2]);assert.equal(m.entries('1:elite')[0].encounter.lp_bonus,1500);assert.equal(m.drafts().dirtyCount,0);
  }
});

test('307 a step that fails while a request is out leaves that request and its records alone',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',900,{root:m.form()});await m.save();const drafts=m.shell.drafts060,before=copy(drafts.summary().items);
  assert.throws(()=>drafts.stageTogether071([{type:'chapter_role',id:'1:battle',fields:{lp_bonus:100}},{type:'chapter_role',id:'9:gone',fields:{entries:[]}}]),/DB/);assert.deepEqual(drafts.summary().items,before);
  await m.send();assert.equal(m.drafts().submittedCount,0);assert.equal(m.drafts().dirtyCount,0,'the answer still finds its records');assert.equal(m.entries('1:battle')[0].encounter.lp_bonus,900);
});

test('307 more than 32 decks go out in several requests, a deck never without its zones, and other kinds are not held up',async t=>{
  const many=Array.from({length:40},(_,i)=>deck307(`many-${String(i).padStart(2,'0')}`,i%2,{main:[...deck307('x',i%2).content.main.slice(0,6),{...deck307('x',i%2).content.main[6],count:1+i%2}]})),relic=content=>({entity_type:'relic',entity_id:'relic-a',version:1,state:'saved',issues:[],content});
  const m=await studio307(t,{decks:many,zones:{'1:battle':[entry307('t1',{deck:'many-39'})]},change:rows=>rows.push(relic({name:'합성 유물',description:'효과',price:100}))}),drafts=m.shell.drafts060;
  for(const row of many)drafts.stage('deck',row.entity_id,{deck_name:`새 ${row.entity_id}`});drafts.stage('chapter_role','1:battle',{entries:[{...entry307('t1',{deck:'many-39'}),weight:7}]});drafts.stage('relic','relic-a',{price:150});await flush307();
  assert.match(barText(m),/42개/);await m.save();await m.send();assert.match(barText(m),/^저장하는 중 \d+\/42$/);assert.equal(m.writes[0].changes.length,32);await m.send();assert.equal(m.writes[1].changes.length,9);
  const request=m.writes.find(row=>row.changes.some(item=>item.entity_id==='many-39'));assert.ok(request.changes.some(item=>item.entity_id==='1:battle'),'the deck and its zone travel together');
  await m.send();assert.deepEqual(ids(m.writes[2].changes),[['relic','relic-a']]);assert.equal(m.drafts().dirtyCount,0);assert.equal(m.canonical('deck','many-33').content.deck_name,'새 many-33');assert.equal(m.entries('1:battle')[0].weight,7);
});

test('307 a group that cannot go keeps its drafts; the other groups and the other kinds are saved',async t=>{
  const m=await studio307(t,{zones:trio(),change:rows=>rows.push({entity_type:'relic',entity_id:'relic-a',version:1,state:'saved',issues:[],content:{name:'합성 유물',description:'효과',price:100}})}),drafts=m.shell.drafts060,send=m.store.patchTogether068.bind(m.store);
  m.store.patchTogether068=changes=>{if(changes.some(row=>row.id==='deck-a'))throw Error('합성 거절');return send(changes);};
  drafts.stage('deck','deck-a',{deck_name:'가지 못할 이름'});drafts.stage('relic','relic-a',{price:150});await flush307();await m.save();await m.send();
  assert.deepEqual(m.writes.map(row=>ids(row.changes)),[[['relic','relic-a']]]);assert.deepEqual(m.drafts().items.map(row=>row.id),['deck-a']);assert.match(m.root.querySelector('.au-toast').textContent,/합성 거절/);
});

test('307 the bar counts a 편성 once, says what a save took, and points at the wrong field when nothing else can go',async t=>{
  const m=await studio307(t,{zones:trio(),search:'?section=chapters&entry=t1'});await m.type('추가 LP',900,{root:m.form()});assert.match(barText(m),/변경 1개$/,'three zones are one 편성');assert.match(m.root.querySelector('.au-save-status').textContent,/변경 1개/);await m.type('1장 일반',9,{root:m.form()});assert.match(barText(m),/변경 1개$/);
  await m.go('decks',{deck:'deck-b',part:'name'});await m.type('덱 이름','함께 고친 덱');assert.match(barText(m),/변경 2개$/);const bad=entry307('invalid',{who:KAIBA});bad.encounter.skills=badTrait;m.shell.drafts060.stage('chapter_role','1:boss',{entries:[bad]});await flush307();
  const save=()=>m.bar().querySelector('.au-primary');assert.match(barText(m),/변경 3개$/);assert.equal(m.bar().dataset.stuck,'false');await m.save();await m.send();
  assert.equal(barText(m),'2개 저장했습니다');assert.equal(m.link(),'확인 필요 1개');assert.equal(m.bar().dataset.stuck,'true');assert.equal(save().getAttribute('aria-disabled'),'true');
  await m.save();assert.equal(m.writes.length,1);assert.equal(m.param('entry'),'invalid');m.shell.drafts060.stage('chapter_role','1:boss',{entries:[entry307('invalid',{who:KAIBA})]});await flush307();assert.match(barText(m),/변경 1개$/);assert.equal(m.bar().dataset.stuck,'false');
});
