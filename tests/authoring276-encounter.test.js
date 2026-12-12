import test from 'node:test';
import assert from 'node:assert/strict';
import {Document041,button041} from './authoring041-test-dom.js';
import {copyPlan276,effectiveEncounter276,encounterPreview276,paintSnapshot276} from '../authoring276-encounter.js';
import {deckPlacements068,renderDeckSetup068} from '../authoring068-deck-setup.js';
import {encounterTraitText203} from '../authoring203-trait-summary.js';

const characters=[{id:'c',profile_id:'yugi',profile:{name:'유희',skills:[],skill_profiles:[{name:'왕의 특성',profile_id:'boss',skills:[
  {kind:'lp_bonus',value:800},{kind:'opening_draw',value:1},{kind:'heal_once',value:1000},{kind:'opening_reload'}]}]}}];
const settings={name:'유희',deck_name:'덱 이름',profile_id:'yugi',art_key:'art',shared_character_id:'c',shared_skill_profile_id:'boss',use_shared_skills:true,lp_bonus:0,opening_draw_bonus:0,skills:[{kind:'heal_once',value:500}]};
function fixture(){
  const entry=(id,delta={})=>({entry_id:id,deck_id:'d',weight:3,encounter:structuredClone({...settings,...delta})});
  return [
    {entity_type:'deck',entity_id:'d',content:{deck_name:'덱'}},
    {entity_type:'chapter_role',entity_id:'r',content:{chapter:1,role:'battle',lp_bonus:100,entries:[entry('a'),entry('b',{lp_bonus:1200,opening_draw_bonus:3,use_shared_skills:false,skills:[]})]}},
    {entity_type:'chapter_role',entity_id:'s',content:{chapter:3,role:'boss',lp_bonus:200,entries:[entry('c',{name:'다른 이름',lp_bonus:500,opening_draw_bonus:2,deck_name:'고유 표시',banlist_enabled:true}),{...entry('outside'),deck_id:'other'}]}}
  ];
}

test('issued LP and opening bonuses respect shared defaults and own overrides, with matching skill kinds counted once',()=>{
  const role=fixture()[1],before=structuredClone(role);
  const view=encounterPreview276(settings,role,characters,(value,people)=>encounterTraitText203(value,{characters:people}));
  assert.equal(view.effective.lp,4900);assert.equal(view.effective.hand,5);
  assert.equal(view.effective.skills.length,2);assert.equal(view.effective.skills[0].value,500);
  assert.match(view.stats,/특성 2개/);assert.match(view.detail,/왕의 특성/);assert.match(view.detail,/500 LP/);assert.doesNotMatch(view.detail,/1,000 LP/);
  const overridden=effectiveEncounter276({...settings,lp_bonus:1200,opening_draw_bonus:3},role,characters);
  assert.equal(overridden.lp,5300);assert.equal(overridden.hand,7);
  const missing=effectiveEncounter276({...settings,shared_skill_profile_id:'gone'},role,characters);
  assert.equal(missing.lp,null);assert.equal(missing.hand,null);assert.match(missing.missing,/찾을 수 없음/);
  assert.deepEqual(role,before);
});

test('copy one or more fields across roles preserves identities, aliases, unrelated drafts, bans and composition',()=>{
  const entities=fixture(),[source,...rows]=deckPlacements068(entities,'d');
  entities[2].content.entries[1].weight=77;
  const before=structuredClone(entities),plan=copyPlan276({entities,deckId:'d',source,rows,groups:['lp','skills']});
  assert.equal(plan.roleCount,2);assert.deepEqual(entities,before);
  for(const change of plan.changes){
    const prior=entities.find(row=>row.entity_id===change.id).content.entries;
    assert.deepEqual(change.fields.entries,prior.map(entry=>['b','c'].includes(entry.entry_id)?{...entry,encounter:{...entry.encounter,lp_bonus:0,skills:settings.skills}}:entry));
  }
  assert.throws(()=>copyPlan276({entities,deckId:'d',source,rows:[source]}),/다른 배치/);
  assert.throws(()=>copyPlan276({entities,deckId:'d',source,rows,groups:[]}),/항목/);
  const changed=structuredClone(entities);changed[2].content.entries[0].encounter.lp_bonus=700;
  assert.throws(()=>copyPlan276({entities:changed,deckId:'d',source,rows}),/변경/);
});

test('one render snapshot, fresh action handlers and no writes before explicit copy',async()=>{
  const document=new Document041(),host=document.createElement('main');document.body.append(host);
  const state={canEdit:true,user:{id:'a'},entities:fixture()},before=structuredClone(state),filters=new Map(),stages=[];
  let reads=0,profiles=0;
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
  const button=(name,fn,cls)=>{const node=el('button',name,cls);node.onclick=fn;return node;};
  const render=()=>{host.replaceChildren();renderDeckSetup068({
    host,el,button,field:()=>el('input'),renderEncounter:()=>{},filters,deckId:'d',
    getState:()=>{reads++;return state;},entities:s=>s.entities,getCharacters:()=>{profiles++;return characters;},
    stageMany:changes=>stages.push(changes),rerender:render
  });};
  render();assert.equal(reads,1);assert.equal(profiles,1);assert.equal(host.querySelectorAll('.au-quick276').length,3);
  assert.match(host.querySelector('.au-quick276').textContent,/LP 4,900/);
  host.querySelector('.au-quick276').click();assert.deepEqual(before,state);
  const details=host.querySelector('.au-copy276');button041(details,'모두 선택').click();
  assert.equal(stages.length,0);const submit=button041(details,'선택한 2곳에 복사');
  state.user.id='b';await assert.rejects(submit.onclick(),/로그인 계정/);assert.equal(stages.length,0);
  state.user.id='a';await submit.onclick();
  assert.equal(stages.length,1);assert.equal(stages[0].length,2);assert.deepEqual(before,state);
  let get,account='a';paintSnapshot276({getState:()=>account},opts=>{get=opts.getState;assert.equal(get(),'a');});
  account='b';assert.equal(get(),'b');
});

test('new opponent can be added to several roles in one draft without overwriting existing placements',async()=>{
  const document=new Document041(),host=document.createElement('main');
  const state={canEdit:true,user:{id:'a'},entities:fixture()},before=structuredClone(state),filters=new Map(),stages=[];
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
  const button=(name,fn,cls)=>{const node=el('button',name,cls);node.onclick=fn;return node;};
  const render=()=>{host.replaceChildren();renderDeckSetup068({
    host,el,button,field:()=>el('input'),renderEncounter:()=>{},filters,deckId:'d',
    getState:()=>state,entities:s=>s.entities,getCharacters:()=>characters,
    stageMany:changes=>stages.push(changes),rerender:render
  });};
  render();host.querySelector('.au-start276').click();
  const [first,second]=host.querySelector('.au-dest276').querySelectorAll('input');
  assert.equal(first.checked,true);assert.equal(first.disabled,true);assert.equal(second.checked,false);
  second.checked=true;second.fire('change');assert.equal(stages.length,0);
  const submit=button041(host,'2곳에 배치 추가');
  await Promise.all([submit.onclick(),submit.onclick()]);
  assert.equal(stages.length,1);assert.deepEqual(before,state);
  const [a,b]=stages[0];assert.deepEqual(a.fields.entries.slice(0,-1),before.entities[1].content.entries);
  assert.deepEqual(b.fields.entries.slice(0,-1),before.entities[2].content.entries);
  assert.notEqual(a.fields.entries.at(-1).entry_id,b.fields.entries.at(-1).entry_id);
  assert.deepEqual(a.fields.entries.at(-1).encounter,b.fields.entries.at(-1).encounter);
});
