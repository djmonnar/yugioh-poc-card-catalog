// One press of 저장: which rows share a request, which go first, and how many changes a person made.
import test from 'node:test';
import assert from 'node:assert/strict';
import {changeUnits307,savePlan307} from '../studio307-save-plan.js';

const encounter=(who,over={})=>({name:who,profile_id:who,art_key:who,shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false,skills:[],...over}),entry=(id,deck,who='yugi',over={})=>({entry_id:id,deck_id:deck,weight:1,encounter:encounter(who,over)});
const deck=(id,over={})=>({type:'deck',id,operation:'patch',fields:{name:id},content:{name:id,main:[],extra:[]},...over}),zone=(id,entries,over={})=>({type:'chapter_role',id,operation:'patch',fields:{entries},content:{lp_bonus:0,entries},...over}),person=id=>({type:'character',id,operation:'patch',fields:{skills:[]},content:{skills:[]}}),relic=id=>({type:'relic',id,operation:'patch',fields:{price:1},content:{price:1}});
const plan=(items,options)=>{const {groups,single}=savePlan307(items,items,options);return {groups:groups.map(group=>group.rows.map(row=>row.id)),needs:groups.map(group=>group.needs?groups.indexOf(group.needs):null),single:single.map(row=>row.id)};};

test('307 everything that fits is one request, the other kinds go one by one, and characters alone need no group',()=>{
  assert.deepEqual(plan([deck('a'),zone('1:boss',[entry('e','a')]),person('yugi'),relic('r')]),{groups:[['a','1:boss','yugi']],needs:[null],single:['r']});
  assert.deepEqual(plan([person('yugi'),relic('r')]),{groups:[],needs:[],single:['yugi','r']});assert.deepEqual(plan([]),{groups:[],needs:[],single:[]});
});

test('307 what does not fit is split between families, never inside one',()=>{
  const decks=Array.from({length:7},(_,i)=>deck(`d${i}`)),mine=zone('1:boss',[entry('e','d6','kaiba',{use_shared_skills:true,shared_character_id:'kaiba'})]),{groups}=plan([...decks,mine,person('kaiba')],{limit:4});
  assert.ok(groups.every(rows=>rows.length<=4));assert.equal(groups.flat().length,9);assert.deepEqual(groups.find(rows=>rows.includes('1:boss')).sort(),['1:boss','d6','kaiba'].sort());
  // A link that was just taken away still belongs to the zone: the trait set may be removed only together with it.
  const before=(type,id)=>type==='chapter_role'&&id==='1:boss'?{entries:[entry('e','x','kaiba',{use_shared_skills:true,shared_character_id:'kaiba'})]}:null,cut=plan([deck('a'),deck('b'),deck('c'),zone('1:boss',[entry('e','x','kaiba')]),person('kaiba')],{limit:3,before});
  assert.ok(cut.groups.some(rows=>rows.includes('1:boss')&&rows.includes('kaiba')));
});

test('307 a zone full of renamed decks lets them go separately, new decks always arrive before their zone',()=>{
  const renamed=Array.from({length:6},(_,i)=>deck(`d${i}`)),crowded=zone('1:boss',renamed.map((row,i)=>entry(`e${i}`,row.id))),loose=plan([...renamed,crowded],{limit:4});assert.equal(loose.groups.length,2);assert.deepEqual(loose.needs,[null,null]);assert.equal(loose.groups.flat().length,7);
  const made=Array.from({length:6},(_,i)=>deck(`n${i}`,{operation:'create'})),strict=plan([zone('1:boss',made.map((row,i)=>entry(`e${i}`,row.id))),...made],{limit:4});
  assert.deepEqual(strict.groups,[['n0','n1','n2','n3'],['n4','n5','1:boss']]);assert.deepEqual(strict.needs,[null,0],'the second waits for the first');
});

test('307 changes are counted as a person made them',()=>{
  const old={'1:battle':[entry('a','d'),entry('x','k','kaiba')],'2:boss':[entry('b','d')]},before=(type,id)=>type==='chapter_role'?{lp_bonus:0,entries:old[id]}:{},units=items=>changeUnits307(items,{before}).size,lp=(row,value)=>({...row,encounter:{...row.encounter,lp_bonus:value}});
  assert.equal(units([zone('1:battle',[lp(old['1:battle'][0],900),old['1:battle'][1]]),zone('2:boss',[lp(old['2:boss'][0],900)])]),1,'one 편성 in two zones');
  assert.equal(units([zone('1:battle',old['1:battle'].map(row=>lp(row,900)))]),2,'two 편성 in one zone');assert.equal(units([zone('1:battle',[old['1:battle'][1]])]),1,'taken out');assert.equal(units([zone('1:battle',[...old['1:battle']].reverse())]),1,'another order');
  assert.equal(units([zone('2:boss',old['2:boss'],{fields:{lp_bonus:500},content:{lp_bonus:500,entries:old['2:boss']}})]),1,'the LP of a zone');assert.equal(units([{type:'card_setting',id:'7'},{type:'card_limit',id:'7'},{type:'card_limit',id:'8'},relic('r'),{...relic('s'),dirty:false}]),3);
});
