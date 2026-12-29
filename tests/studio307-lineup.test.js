import test from 'node:test';
import assert from 'node:assert/strict';
import {addLineups307,deckCards307,deckLineups307,emptiedZones307,encounterOf307,enterZone307,leaveZones307,lineupOf307,lineups307,planRows307,setLineup307,unifyLineup307,weighLineup307,zoneFilter307,zoneFilterText307,zones307} from '../studio307-lineup.js';
import {personalSkills276} from '../authoring276-studio.js';

// 편성: one character with one deck and one set of settings in any number of zones; the DB keeps a row per zone.
const copy=structuredClone;
const characters=[{id:'c-yugi',profile_id:'yugi',art_key:'art-yugi',profile:{name:'유희',skills:[],skill_profiles:[{profile_id:'boss',name:'왕의 특성',skills:[{kind:'lp_bonus',value:800},{kind:'heal_once',value:1000}]}]}},{id:'c-kaiba',profile_id:'kaiba',art_key:'art-kaiba',profile:{name:'카이바',skills:[],skill_profiles:[]}}];
const cards=(...ids)=>ids.map(source_id=>({source_id,identity_key:`k${source_id}`,count:2}));
const deck=(id,name,main,extra=[])=>({entity_type:'deck',entity_id:id,version:1,content:{name,deck_name:name,main,extra}});
const encounter=(over={})=>({name:'유희',deck_name:'용 덱',profile_id:'yugi',art_key:'art-yugi',banlist_enabled:false,lp_bonus:500,opening_draw_bonus:1,skills:[{kind:'heal_once',value:500}],shared_character_id:'c-yugi',shared_skill_profile_id:'boss',use_shared_skills:true,unknownEncounter:{keep:true},...over});
const entry=(entry_id,deck_id='dragon',over={},rest={})=>({entry_id,deck_id,weight:1,unknownEntry:['유지'],...rest,encounter:encounter(over)});
const zone=(id,entries=[],over={})=>({entity_type:'chapter_role',entity_id:id,version:Number(id[0])*10,content:{chapter:Number(id[0]),role:id.slice(2),lp_bonus:200,unknownRole:{keep:true},entries},...over});
const source=()=>[deck('dragon','용 덱',cards(1,2,3)),deck('dragon-copy','용 덱',cards(3,1,2)),deck('beast','짐승 덱',cards(4,5)),deck('empty-a','새 덱',[]),deck('empty-b','새 덱',[]),
  zone('2:boss',[entry('b1')]),zone('1:battle',[entry('a1'),entry('x','beast',{name:'카이바',profile_id:'kaiba',art_key:'art-kaiba',shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false,skills:[]})]),zone('1:elite',[entry('c1','dragon-copy')]),zone('3:battle',[])];
function deepFreeze(value){if(value&&typeof value==='object'){Object.freeze(value);Object.values(value).forEach(deepFreeze);}return value;}
const land=(rows,changes)=>rows.map(row=>{const change=changes.find(item=>item.type===row.entity_type&&item.id===row.entity_id);return change?{...row,content:{...row.content,...copy(change.fields)}}:row;});
const yugi=rows=>lineups307(rows,characters).find(row=>row.characterId==='c-yugi');

test('307 one character with one deck is one 편성, whatever the zone and even through an identical deck',()=>{
  const rows=deepFreeze(source()),all=lineups307(rows,characters);
  assert.equal(all.length,2);const mine=all.find(row=>row.characterId==='c-yugi');
  assert.deepEqual(mine.zones,['1:battle','1:elite','2:boss'],'in the order of the map');
  assert.deepEqual(mine.rows.map(row=>[row.zone,row.entryId,row.deckId]),[['1:battle','a1','dragon'],['1:elite','c1','dragon-copy'],['2:boss','b1','dragon']]);
  assert.equal(mine.deckId,'dragon','the deck most zones use');assert.equal(mine.name,'유희');assert.deepEqual(mine.differs,[]);assert.equal(mine.missing,'');
  for(const id of ['a1','c1','b1'])assert.equal(lineupOf307(all,id),mine);assert.equal(lineupOf307(all,'gone'),null);
  assert.equal(deckCards307(rows[3].content),null,'empty decks are not the same deck');
  assert.deepEqual(deckLineups307(all,rows[1]),[mine],'the copy of a deck shows the 편성 of its twin');
});

test('307 a deck with the same name but other cards, and another character, stay separate',()=>{
  const rows=source();rows.push(deck('dragon-2','용 덱',cards(1,2,9)));rows.find(row=>row.entity_id==='3:battle').content.entries=[entry('d1','dragon-2'),entry('e1','dragon',{name:'카이바',profile_id:'kaiba',art_key:'art-kaiba',shared_character_id:'c-kaiba',shared_skill_profile_id:null})];
  assert.equal(lineups307(rows,characters).length,4);
});

test('307 every zone keeps its own differences visible and says which settings differ',()=>{
  const rows=source();rows.find(row=>row.entity_id==='2:boss').content.entries[0].encounter.lp_bonus=2000;rows.find(row=>row.entity_id==='1:elite').content.entries[0].weight=4;
  const mine=yugi(rows);assert.deepEqual(mine.differs,['lp']);assert.equal(mine.variants.length,2);assert.deepEqual(mine.variants.map(row=>row.rows.map(item=>item.zone)),[['1:battle','1:elite'],['2:boss']]);
  assert.equal(mine.encounter.lp_bonus,500,'the values most zones have come first');
  // The order of traits and a character link that is switched off do not change a fight.
  const same=source();same.find(row=>row.entity_id==='2:boss').content.entries[0].encounter.shared_character_id='c-yugi';
  for(const id of ['1:battle','2:boss']){const value=same.find(row=>row.entity_id===id).content.entries[0].encounter;value.skills=[{kind:'heal_once',value:500},{value:900,kind:'draw_once'}];}
  same.find(row=>row.entity_id==='2:boss').content.entries[0].encounter.skills.reverse();same.find(row=>row.entity_id==='1:elite').content.entries[0].encounter.skills=[{kind:'draw_once',value:900},{kind:'heal_once',value:500}];
  assert.deepEqual(yugi(same).differs,[]);
});

test('307 one change writes the same value to every zone and touches nothing else',()=>{
  const rows=deepFreeze(source()),before=copy(rows),changes=setLineup307(rows,yugi(rows),{lp_bonus:1700});
  assert.deepEqual(changes.map(row=>[row.type,row.id,Object.keys(row.fields)]),[['chapter_role','1:battle',['entries']],['chapter_role','1:elite',['entries']],['chapter_role','2:boss',['entries']]]);
  const next=land(rows,changes),mine=yugi(next);assert.ok(mine.rows.every(row=>row.encounter.lp_bonus===1700&&row.encounter.opening_draw_bonus===1&&row.encounter.shared_skill_profile_id==='boss'&&row.encounter.use_shared_skills===true));
  assert.deepEqual(mine.rows[0].entry.unknownEntry,['유지']);assert.deepEqual(mine.rows[0].encounter.unknownEncounter,{keep:true});
  assert.deepEqual(next.find(row=>row.entity_id==='1:battle').content.entries[1],before.find(row=>row.entity_id==='1:battle').content.entries[1],'the other opponent of the zone');
  assert.equal(next.find(row=>row.entity_id==='1:battle').content.lp_bonus,200);assert.deepEqual(next.find(row=>row.entity_id==='1:battle').content.unknownRole,{keep:true});
  assert.deepEqual(setLineup307(rows,yugi(rows),{lp_bonus:500}),[],'the value it already has writes nothing');assert.deepEqual(rows,before);
});

test('307 differing zones change only by the value that was typed, or all at once by choice',()=>{
  const rows=source();rows.find(row=>row.entity_id==='2:boss').content.entries[0].encounter.lp_bonus=2000;rows.find(row=>row.entity_id==='2:boss').content.entries[0].encounter.skills=[];
  const typed=yugi(land(rows,setLineup307(rows,yugi(rows),{opening_draw_bonus:3})));assert.deepEqual(typed.rows.map(row=>[row.encounter.lp_bonus,row.encounter.opening_draw_bonus]),[[500,3],[500,3],[2000,3]]);assert.deepEqual(typed.differs,['traits','lp']);
  const mine=yugi(rows),changes=unifyLineup307(rows,mine,mine.variants[1].encounter);assert.deepEqual(changes.map(row=>row.id),['1:battle','1:elite'],'the zone that already has them is not written');
  const one=yugi(land(rows,changes));assert.deepEqual(one.differs,[]);assert.ok(one.rows.every(row=>row.encounter.lp_bonus===2000&&!row.encounter.skills.length&&row.encounter.shared_skill_profile_id==='boss'));
});

test('307 the weight belongs to one zone, or to all of them when asked',()=>{
  const rows=source(),one=weighLineup307(rows,yugi(rows),7,'1:elite');assert.deepEqual(one.map(row=>row.id),['1:elite']);assert.equal(one[0].fields.entries[0].weight,7);
  assert.equal(weighLineup307(rows,yugi(rows),7).length,3);assert.throws(()=>weighLineup307(rows,yugi(rows),0),/가중치/);assert.throws(()=>weighLineup307(rows,yugi(rows),1.5),/가중치/);
});

test('307 switching a zone on copies the settings under a new number; off and on again leaves nothing to save',()=>{
  const rows=deepFreeze(source()),mine=yugi(rows),[on]=enterZone307(rows,mine,'3:battle',{characters,canonical:rows,makeId:()=>'fresh'});
  assert.equal(on.id,'3:battle');assert.equal(on.fields.entries[0].entry_id,'fresh');assert.equal(on.fields.entries[0].weight,1);assert.deepEqual(on.fields.entries[0].encounter,mine.encounter);assert.deepEqual(on.fields.entries[0].unknownEntry,['유지']);
  assert.deepEqual(enterZone307(rows,mine,'1:battle',{characters,canonical:rows}),[],'already there');
  const off=leaveZones307(rows,[mine],['1:battle']);assert.deepEqual(off.map(row=>row.id),['1:battle']);assert.deepEqual(off[0].fields.entries.map(row=>row.entry_id),['x']);
  const gone=land(rows,off),back=enterZone307(gone,yugi(gone),'1:battle',{characters,canonical:rows,makeId:()=>'never'});assert.deepEqual(land(gone,back),rows,'the saved row returns to its place with its number and weight');
  // Settings changed in between go with it.
  const changed=land(gone,setLineup307(gone,yugi(gone),{lp_bonus:900})),again=land(changed,enterZone307(changed,yugi(changed),'1:battle',{characters,canonical:rows}));assert.equal(again.find(row=>row.entity_id==='1:battle').content.entries[0].entry_id,'a1');assert.equal(again.find(row=>row.entity_id==='1:battle').content.entries[0].encounter.lp_bonus,900);
});

test('307 off and on again gives a zone its own values back, and only what was changed in between comes along',()=>{
  const rows=source();Object.assign(rows.find(row=>row.entity_id==='2:boss').content.entries[0].encounter,{lp_bonus:2000,skills:[{kind:'draw_once',value:900}]});deepFreeze(rows);
  const gone=land(rows,leaveZones307(rows,[yugi(rows)],['2:boss']));assert.deepEqual(land(gone,enterZone307(gone,yugi(gone),'2:boss',{characters,canonical:rows})),rows,'a zone that differed is not made like the others');
  const changed=land(gone,setLineup307(gone,yugi(gone),{opening_draw_bonus:3})),back=land(changed,enterZone307(changed,yugi(changed),'2:boss',{characters,canonical:rows})).find(row=>row.entity_id==='2:boss').content.entries[0].encounter;assert.deepEqual([back.lp_bonus,back.opening_draw_bonus,back.skills[0].kind],[2000,3,'draw_once']);
});

test('307 leaving zones removes exactly these rows and names the zones that would be empty',()=>{
  const rows=deepFreeze(source()),mine=yugi(rows),all=leaveZones307(rows,[mine]);assert.deepEqual(all.map(row=>[row.id,row.fields.entries.map(item=>item.entry_id)]),[['1:battle',['x']],['1:elite',[]],['2:boss',[]]]);
  assert.deepEqual(emptiedZones307(rows,all),['1장 엘리트','2장 보스']);assert.equal(rows.filter(row=>row.entity_type==='deck').length,5,'decks and their cards stay');
  assert.deepEqual(leaveZones307(rows,[mine],['2:boss']).map(row=>row.id),['2:boss']);
});

test('307 adding an existing character and deck gives it the missing zones and never a second 편성',()=>{
  const rows=deepFreeze(source());let n=0;const plain=who=>target=>({name:who.profile.name,deck_name:target.content.deck_name,profile_id:who.profile_id,art_key:who.art_key,shared_character_id:who.id,shared_skill_profile_id:null,use_shared_skills:false,banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[]});
  const more=addLineups307(rows,characters,{decks:['dragon-copy','beast'],encounterFor:plain(characters[0]),zones:['1:battle','3:battle'],makeId:()=>`n${++n}`});
  assert.equal(more.kept,1);assert.equal(more.created,1);const next=land(rows,more.changes),mine=yugi(next);assert.deepEqual(mine.zones,['1:battle','1:elite','2:boss','3:battle']);assert.deepEqual(mine.differs,[],'the new zone has the settings of the 편성, not empty ones');
  assert.deepEqual(next.find(row=>row.entity_id==='3:battle').content.entries.map(row=>row.deck_id),['dragon','beast']);assert.equal(lineups307(next,characters).length,3);
  assert.deepEqual(addLineups307(rows,characters,{decks:['dragon'],encounterFor:plain(characters[0]),zones:['1:battle']}).changes,[]);
  assert.throws(()=>addLineups307(rows,characters,{decks:[],encounterFor:()=>({}),zones:['1:battle']}),/덱을 골라/);assert.throws(()=>addLineups307(rows,characters,{decks:['dragon'],encounterFor:()=>({}),zones:[]}),/구역을 하나 이상/);
});

test('307 a change is planned on the newest rows: other edits stay, and a moved row stops all of it',()=>{
  const rows=source(),mine=yugi(rows);rows.find(row=>row.entity_id==='1:battle').content.entries[0].encounter.opening_draw_bonus=3;rows.find(row=>row.entity_id==='1:battle').content.entries.push(entry('late','beast'));
  const changes=setLineup307(rows,mine,{lp_bonus:1000});assert.equal(changes[0].fields.entries[0].encounter.opening_draw_bonus,3);assert.equal(changes[0].fields.entries.at(-1).entry_id,'late');
  for(const spoil of [rows=>rows.find(row=>row.entity_id==='2:boss').content.entries.pop(),rows=>{rows.find(row=>row.entity_id==='2:boss').content.entries[0].deck_id='beast';},rows=>{rows.find(row=>row.entity_id==='2:boss').deleted=true;}]){
    const next=source(),plan=yugi(next);spoil(next);const before=copy(next);assert.throws(()=>setLineup307(next,plan,{lp_bonus:1000}),/바뀌/);assert.throws(()=>leaveZones307(next,[plan]),/바뀌/);assert.deepEqual(next,before);
  }
});

test('307 row numbers: the same number in two zones is fine, twice in one zone or from the history is refused',()=>{
  const rows=source();rows.find(row=>row.entity_id==='2:boss').content.entries[0].entry_id='a1';const [first]=leaveZones307(rows,[yugi(rows)],['1:battle']);assert.equal(first.id,'1:battle');
  rows.find(row=>row.entity_id==='1:battle').content.entries.push(entry('a1'));assert.throws(()=>planRows307(rows,[{zone:'1:battle',entry:'a1',deck:'dragon',remove:true}]),/같은 번호의 배치가 여러 개/);
  // Another deck under the same number is not touched.
  const mixed=source();mixed.find(row=>row.entity_id==='1:battle').content.entries.unshift(entry('a1','beast'));const [only]=planRows307(mixed,[{zone:'1:battle',entry:'a1',deck:'dragon',remove:true}]);assert.deepEqual(only.fields.entries.map(row=>[row.entry_id,row.deck_id]),[['a1','beast'],['x','beast']]);
  const past=source();past.find(row=>row.entity_id==='1:elite').ready_content={entries:[entry('history')]};assert.throws(()=>planRows307(past,[{zone:'3:battle',entry:'history',deck:'dragon',create:true,encounter:encounter()}]),/번호/);
  const once={zone:'3:battle',entry:'new',deck:'dragon',create:true,encounter:encounter()},made=land(past,planRows307(past,[once]));assert.deepEqual(planRows307(made,[once]),[],'a repeated press adds nothing');
});

test('307 a full zone refuses the whole plan, and values outside the DB limits never leave the form',()=>{
  const rows=source();rows.find(row=>row.entity_id==='3:battle').content.entries=Array.from({length:100},(_,i)=>entry(`f${i}`,'beast'));const before=copy(rows);
  assert.throws(()=>planRows307(rows,[{zone:'1:elite',entry:'first',deck:'dragon',create:true,encounter:encounter()},{zone:'3:battle',entry:'over',deck:'dragon',create:true,encounter:encounter()}]),/100명/);assert.deepEqual(rows,before);
  for(const value of [50,8100,1.5])assert.throws(()=>setLineup307(rows,yugi(rows),{lp_bonus:value}),/추가 LP/);
  assert.throws(()=>setLineup307(rows,yugi(rows),{name:' '}),/상대 이름/);assert.throws(()=>setLineup307(rows,yugi(rows),{skills:Array.from({length:9},()=>({kind:'heal_once'}))}),/8개/);
});

test('307 own traits made from a linked set go to every zone, and the source stays linked',()=>{
  const form={compiled:{defaults:{threshold:0,value:0,sourceId:-1,position:0,entries:[]}},kinds:[{kind:'heal_once',fields:{value:{type:'integer'}}}]},rows=deepFreeze(source()),delta=personalSkills276(yugi(rows).encounter,characters,form);
  const next=land(rows,setLineup307(rows,yugi(rows),delta));assert.ok(yugi(next).rows.every(row=>row.encounter.use_shared_skills===false&&row.encounter.skills.length===1&&row.encounter.skills[0].value===500));
  assert.equal(characters[0].profile.skill_profiles[0].skills.length,2);
});

test('307 rows from before zones had their own settings read them from the deck',()=>{
  const own={...deck('old','옛 덱',cards(1)),content:{name:'옛 상대',deck_name:'옛 덱',profile_id:'kaiba',art_key:'art-kaiba',lp_bonus:300,skills:[{kind:'heal_once',value:100}],main:cards(1),extra:[]}},value=encounterOf307({deck_id:'old'},own);
  assert.equal(value.name,'옛 상대');assert.equal(value.lp_bonus,300);assert.equal(value.use_shared_skills,false);value.skills[0].value=1;assert.equal(own.content.skills[0].value,100);
  const rows=[own,zone('1:battle',[{deck_id:'old',weight:2}])],[only]=lineups307(rows,characters);assert.equal(only.characterId,'c-kaiba');assert.equal(only.rows[0].entryId,'old');
});

test('307 a missing deck or a trait set that is gone is said instead of hidden',()=>{
  const rows=source().filter(row=>row.entity_id!=='beast');assert.match(lineups307(rows,characters).find(row=>row.characterId==='c-kaiba').missing,/연결된 덱이 없습니다/);
  const gone=source();gone.find(row=>row.entity_id==='2:boss').content.entries[0].encounter.shared_skill_profile_id='gone';assert.match(yugi(gone).missing,/찾을 수 없음/);
});

test('307 zones come in map order and a filter is a zone, a chapter, a kind or everything',()=>{
  const zones=zones307(source());assert.deepEqual(zones.map(row=>row.name),['1장 일반','1장 엘리트','2장 보스','3장 일반']);
  const ids=value=>zones.filter(zoneFilter307(value).fits).map(row=>row.id);assert.deepEqual(ids('1:battle'),['1:battle']);assert.deepEqual(ids('1'),['1:battle','1:elite']);assert.deepEqual(ids('battle'),['1:battle','3:battle']);assert.equal(ids('').length,4);assert.equal(ids('nonsense').length,4);
  assert.equal(zoneFilterText307({chapter:2,role:'boss'}),'2:boss');assert.equal(zoneFilterText307({role:'boss'}),'boss');assert.equal(zoneFilterText307({}),'');
});
