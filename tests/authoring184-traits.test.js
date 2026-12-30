import test from 'node:test';
import assert from 'node:assert/strict';
import {CONTENT_PROFILE184,TRAIT_KINDS184,TRAIT_KIND_IDS184,NECROFEAR_CODE184,traitHelp184,ouijaWithoutNecrofear184} from '../authoring184-traits.js';
import {normalizeCatalog039} from '../authoring039-panels.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {fixture041} from './authoring041-test-dom.js';
import {opponent307,panels307,offers307,addTrait307,adders307,traits307,traitName307,help307} from './studio307-kit.js';
import {traitsAt} from './traits307.js';
const {traitKindOffered: traitKindOffered184} = traitsAt(184);

// (184) Opponent traits 184 in the studio: the database adds four parameter-free definitions to
// capabilities.trait_form.kinds (shared:false, with Korean help). Decks and chapter encounters offer them;
// character shared traits and starter-deck traits do not (the database rejects them there).
const CHAR='traits184-character';
const typed=kind=>({kind,value:0,threshold:0,sourceId:-1,position:0,entries:[]});
function withTraits184(state){state.bootstrap.capabilities.trait_form.kinds.push(...structuredClone(TRAIT_KINDS184));return state;}
function character(state,skills=[],skill_profiles=[]){
  state.entities.push({entity_type:'character',entity_id:CHAR,version:3,state:'saved',issues:[],content:{name:'특성 확인 캐릭터',portrait:'',skills,skill_profiles}});
}
test('184 module: four parameter-free direct traits with Korean labels, help and the route marker',()=>{
  assert.deepEqual(CONTENT_PROFILE184,{schema:1,trait_set:'damage-ouija184'});
  assert.deepEqual(TRAIT_KIND_IDS184,['effect_damage_null','reflect_damage_null','first_damage_null','ouija_board']);
  assert.deepEqual(TRAIT_KINDS184.map(row=>row.label),['효과 데미지 무효','반사 데미지 무효','첫 데미지 무효','위저보드 (다크 네크로피어)']);
  for(const row of TRAIT_KINDS184){
    assert.deepEqual(Object.keys(row),['kind','label','fields','compiled','shared','help']);
    assert.deepEqual([row.fields,row.compiled,row.shared],[{},true,false]);
    assert.match(row.help,/[가-힣]/);assert(row.help.length>=20&&row.help.length<=240,row.kind);
  }
  const ouija=TRAIT_KINDS184.find(row=>row.kind==='ouija_board').help;
  for(const word of ['다크 네크로피어','스탠바이 페이즈','F·I·N·A·L','다섯 번째','승리','멈추'])assert(ouija.includes(word),word);
  assert.equal(NECROFEAR_CODE184,31829185);
});

test('184 offers: shared editors skip shared:false kinds, direct editors keep compiled kinds; old kinds are unchanged',()=>{
  const kinds=withTraits184(fixture041()).bootstrap.capabilities.trait_form.kinds;
  const before=kinds.filter(kind=>!TRAIT_KIND_IDS184.includes(kind.kind));
  // Same result as the old filter (shared||compiled) for every definition the database had before 184.
  for(const shared of [false,true])assert.deepEqual(before.filter(kind=>traitKindOffered184(kind,shared)),before.filter(kind=>shared||kind.compiled));
  assert.deepEqual(kinds.filter(kind=>traitKindOffered184(kind,false)).map(kind=>kind.kind).slice(-4),TRAIT_KIND_IDS184);
  assert(!kinds.filter(kind=>traitKindOffered184(kind,true)).some(kind=>TRAIT_KIND_IDS184.includes(kind.kind)));
  assert.equal(traitKindOffered184(null,false),false);
  assert.equal(traitHelp184({kind:'ouija_board'}),TRAIT_KINDS184[3].help,'built-in help when the database row has none');
  assert.equal(traitHelp184({kind:'ouija_board',help:'DB 도움말'}),'DB 도움말');
  assert.equal(traitHelp184({kind:'heal_once'}),'');
});

test('184 validation: decks accept the four typed kinds once the database offers them; characters never do',()=>{
  const state=withTraits184(fixture041()),deck=state.entities.find(e=>e.entity_type==='deck');
  assert.doesNotThrow(()=>validateAuthoringChange066(state,'deck',deck.entity_id,{skills:TRAIT_KIND_IDS184.map(typed)}));
  assert.doesNotThrow(()=>validateAuthoringChange066(state,'deck',deck.entity_id,{skills:[...TRAIT_KIND_IDS184.map(typed),{...typed('heal_once'),value:600}]}));
  assert.throws(()=>validateAuthoringChange066(state,'deck',deck.entity_id,{skills:[typed('ouija_board'),typed('ouija_board')]}));
  const older=fixture041(),olderDeck=older.entities.find(e=>e.entity_type==='deck');
  assert.throws(()=>validateAuthoringChange066(older,'deck',olderDeck.entity_id,{skills:[typed('ouija_board')]}),/현재 지원하지 않는 특성/,'before the migration the database list has no 184 kind');
  character(state);
  assert.throws(()=>validateAuthoringChange066(state,'character',CHAR,{skills:[{kind:'ouija_board'}],skill_profiles:[]}),/현재 지원하지 않는 특성/);
  assert.throws(()=>validateAuthoringChange066(state,'character',CHAR,{skills:[],skill_profiles:[{profile_id:'p184',name:'묶음',skills:[{kind:'first_damage_null'}]}]}),/현재 지원하지 않는 특성/);
});

test('184 opponent editor: the add list shows the four kinds with help, and adding one writes the typed default to that opponent only',async t=>{
  const state=withTraits184(fixture041()),ui=opponent307(t,state),{kinds,close}=offers307(ui);
  assert.equal(adders307(ui.root).length,1);
  assert.deepEqual(kinds.slice(-4).map(row=>row.kind),TRAIT_KIND_IDS184);
  assert.deepEqual(kinds.slice(-4).map(row=>row.label),TRAIT_KINDS184.map(row=>row.label));
  assert.deepEqual(kinds.slice(-4).map(row=>row.help),TRAIT_KINDS184.map(row=>row.help),'every kind says what it does before it is chosen');
  close();await addTrait307(ui,'ouija_board');
  assert.equal(ui.writes.length,1);const [type,id,fields]=ui.writes[0];
  assert.deepEqual([type,id],['chapter_role','1:battle']);assert.deepEqual(ui.written().skills,[typed('ouija_board')]);
  assert.doesNotThrow(()=>validateAuthoringChange066(state,type,id,fields));
  assert.equal(JSON.stringify(state),ui.before);assert.deepEqual(ui.errors,[]);
});

test('184 opponent editor: a saved 184 trait shows its label and help, and the Ouija board warns without Dark Necrofear',t=>{
  const state=withTraits184(fixture041()),skills=[typed('effect_damage_null'),typed('ouija_board')],ui=opponent307(t,state,{encounter:{skills}});
  assert.deepEqual(traits307(ui.root).map(traitName307),['효과 데미지 무효','위저보드 (다크 네크로피어)']);
  assert.deepEqual(traits307(ui.root).map(help307),[TRAIT_KINDS184[0].help,TRAIT_KINDS184[3].help]);
  const cards=normalizeCatalog039(state),necrofear=cards.find(card=>card.code===NECROFEAR_CODE184),main=ui.decks[0].content.main,expected=ouijaWithoutNecrofear184(skills,cards,main);
  assert.equal(expected,!main.some(row=>row.source_id===necrofear?.source_id));
  assert.equal(ui.root.querySelectorAll('.s307-ouija').length>0,expected);
  assert.equal(ouijaWithoutNecrofear184([typed('effect_damage_null')],cards,[]),false);
  if(necrofear)assert.equal(ouijaWithoutNecrofear184([typed('ouija_board')],cards,[{source_id:necrofear.source_id,count:1}]),false);
});

test('184 character shared traits do not offer the four kinds',t=>{
  const state=withTraits184(fixture041());character(state,[{kind:'heal_once',value:800}],[{profile_id:'p184',name:'묶음',skills:[]}]);
  const ui=panels307(t,state,'characters',{item:CHAR});assert.equal(adders307(ui.root).length,2,'the basic set and the named set');
  for(const at of [0,1]){const {kinds,close}=offers307(ui,ui.root,at);assert(kinds.length);assert(!kinds.some(row=>TRAIT_KIND_IDS184.includes(row.kind)),'shared list offers a 184 kind');close();}
  assert.deepEqual(ui.errors,[]);
});
