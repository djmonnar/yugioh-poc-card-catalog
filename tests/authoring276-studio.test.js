import {test} from 'node:test';
import assert from 'node:assert/strict';
import {studioIndex276,duplicateRoutes276,personalSkills276,preferences276,traitGroup276} from '../authoring276-studio.js';
import {effectiveEncounter276} from '../authoring276-encounter.js';
import {lineups307,planRows307} from '../studio307-lineup.js';
const chars=[{id:'a',profile_id:'a',profile:{name:'공유',skills:[{kind:'lp_bonus',value:500},{kind:'opening_draw',value:1},
  {kind:'start_field',card:{internal_id:42},position:'defense'},{kind:'heal_once',value:500},
  {kind:'start_grave',entries:[{card:{internal_id:5},count:2}]}]}}];
const form={compiled:{defaults:{threshold:0,value:0,sourceId:-1,position:0,entries:[]}},kinds:[
  {kind:'start_field',fields:{sourceId:{type:'source-card'},position:{type:'enum',values:[1,2,3]}}},
  {kind:'start_grave',fields:{entries:{type:'counted-source-cards'}}}]};
const enc={name:'전사',deck_name:'구성',profile_id:'a',art_key:'k',skills:[{kind:'heal_once',value:800}],use_shared_skills:true,shared_character_id:'a',lp_bonus:0};
const deck=entity_id=>({entity_type:'deck',entity_id,content:{deck_name:'구성',main:[],extra:[]}});
const entry=(id,key)=>({entry_id:key,deck_id:id,encounter:structuredClone(enc),weight:7});
const roles=['battle','elite'].map((role,i)=>({entity_type:'chapter_role',entity_id:role,content:{role,chapter:1,lp_bonus:200,entries:[entry('1','a'+i),entry('2','b'+i)]}}));
const rows=[deck('1'),deck('2'),deck('3'),...roles,{entity_type:'starter_list',content:{entries:[{deck_id:'1'}]}}];
test('276 indexes multiple placements without treating a starter as a battle',()=>{
  const x=studioIndex276(rows,chars);
  assert.equal(x.links('a').length,4);assert.equal(x.usage.get('1').length,2);assert.ok(x.starters.has('1'));
  assert.equal(x.missing.length,0);
  const orphaned=studioIndex276(rows.filter(r=>r.entity_id!=='1'),chars);
  assert.equal(orphaned.missing.length,3);
});
test('276 detaching a profile converts card/position references and preserves effective LP, opening draw and overrides',()=>{
  const before=structuredClone(enc),delta=personalSkills276(enc,chars,form),after=effectiveEncounter276({...enc,...delta},roles[0],chars);
  assert.deepEqual(enc,before);assert.equal(after.lp,4700);assert.equal(after.hand,5);
  assert.equal(delta.use_shared_skills,false);assert.equal(after.skills.length,3);
  const field=after.skills.find(x=>x.kind==='start_field');
  assert.equal(field.sourceId,42);assert.equal(field.position,2);
  assert.deepEqual(after.skills.find(x=>x.kind==='start_grave').entries,[{sourceId:5,count:2}]);
  assert.equal(after.skills.find(x=>x.kind==='heal_once').value,800);
  assert.throws(()=>personalSkills276(enc,[],form));
});
test('276 copying a deck makes new independent enemy IDs without touching starter slots, weight, old placements or shared characters',()=>{
  const copy=structuredClone(rows),x=studioIndex276(rows,chars);let next=0;
  for(const include of [true,false]){
    const plan=duplicateRoutes276(x,'1','new','복사본',include,()=>String(++next));
    assert.equal(plan.length,2);
    for(const p of plan){
      const added=p.fields.entries.at(-1);
      assert.equal(added.deck_id,'new');assert.equal(added.weight,7);
      assert.equal(added.encounter.use_shared_skills,include);
      assert.equal(added.encounter.skills.length,include?1:0);
      added.encounter.name='바꾸기';
    }
  }
  assert.equal(next,4);assert.deepEqual(rows,copy);
});
test('276 bulk editing modifies only requested fields of the chosen 편성, validates before staging and keeps originals',()=>{
  const real=structuredClone(rows);real[1].content.main=[{source_id:1,count:1}];real[0].content.main=[{source_id:2,count:1}];const copy=structuredClone(real),[first]=lineups307(real,chars),edits=set=>first.rows.map(row=>({zone:row.zone,entry:row.entryId,deck:row.deckId,set}));
  assert.deepEqual(first.rows.map(row=>row.entryId),['a0','a1']);const changes=planRows307(real,edits({lp_bonus:800}));assert.equal(changes.length,2);
  const items=changes[1].fields.entries;assert.equal(items[0].encounter.lp_bonus,800);assert.equal(items[0].entry_id,'a1');assert.equal(items[0].weight,7);
  assert.deepEqual({...items[0].encounter,lp_bonus:0},enc);assert.deepEqual(items[1],real[4].content.entries[1]);
  assert.throws(()=>planRows307(real,edits({lp_bonus:40})),/추가 LP/);assert.deepEqual(real,copy);
});
test('276 local recent/favorite decks are account scoped and trait groups remain searchable',()=>{
  const store=new Map(),doc={defaultView:{localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}}};
  const first=preferences276(doc,'first');first.visit('1');first.visit('2');first.visit('1');first.toggle('1');
  assert.deepEqual(preferences276(doc,'first').recent,['1','2']);assert.equal(preferences276(doc,'first').favorites.size,1);
  assert.equal(preferences276(doc,'other').favorites.size,0);
  assert.equal(traitGroup276({kind:'counter_gain'}),'카운터');assert.equal(traitGroup276({kind:'grave_recover'}),'묘지');
});
