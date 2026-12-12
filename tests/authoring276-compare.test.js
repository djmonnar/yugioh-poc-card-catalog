import test from 'node:test';
import assert from 'node:assert/strict';
import {Document041,button041} from './authoring041-test-dom.js';
import {compareRows276,renderCompare276} from '../authoring276-compare.js';

const row=(entity_type,entity_id,content)=>({entity_type,entity_id,content});
const draft=(r,fields)=>({type:r.entity_type,id:r.entity_id,dirty:true,operation:'patch',fields,content:{...r.content,...fields}});
function fixture(){
  const player=row('character','joey',{name:'조이',skills:[{kind:'lp_bonus',value:300}],skill_profiles:[
    {name:'주사위',profile_id:'dice',skills:[{kind:'opening_draw',value:1}]}]});
  const deck=row('deck','j1',{deck_name:'조이 전사덱',main:[{source_id:1,count:2},{source_id:2,count:1}]});
  const encounter={profile_id:'joey',name:'조이',skills:[],shared_character_id:'joey',use_shared_skills:true};
  const entry={entry_id:'opp1',deck_id:'j1',weight:3,encounter};
  const role=row('chapter_role','1:elite',{chapter:1,role:'elite',lp_bonus:200,entries:[entry]});
  const role2=row('chapter_role','2:boss',{chapter:2,role:'boss',lp_bonus:0,
    entries:[{...entry,entry_id:'opp2',encounter:{...encounter,shared_skill_profile_id:'dice'}}]});
  const items=[draft(deck,{main:[{source_id:1,count:1},{source_id:2,count:1},{source_id:3,count:2}]}),
    draft(player,{skills:[{kind:'lp_bonus',value:600}]}),
    draft(role,{entries:[{...entry,encounter:{...encounter,opening_draw_bonus:2}}]})];
  return {base:[deck,player,role,role2],state:{canEdit:true,user:{id:'account'},bootstrap:{characters:[{id:'joey',profile_id:'joey',profile:player.content}]}},
    summary:{items},cards:()=>['선봉 대장','불꽃의 검사','마도사의 힘'].map((name_ko,i)=>({source_id:i+1,name_ko}))};
}

test('comparison shows only changed deck counts, the relevant shared placements and effective LP/hand before and after',()=>{
  const options=fixture(),before=structuredClone(options.base);
  const [deck,character,role]=compareRows276(options);
  assert.equal(deck.heading,'덱 · 조이 전사덱');
  assert.deepEqual(deck.changes,[{label:'메인 덱 · 선봉 대장',previous:'2장',current:'1장'},
    {label:'메인 덱 · 마도사의 힘',previous:'0장',current:'2장'}]);
  assert.match(deck.related,/2곳/);
  assert.match(character.related,/1곳/);
  assert.doesNotMatch(character.related,/보스/);
  assert.match(character.changes[0].current,/600 LP/);
  assert.match(role.heading,/1장 · 엘리트/);
  assert.match(role.changes[0].previous,/LP 4,500 · 첫패 4장/);
  assert.match(role.changes[0].current,/LP 4,800 · 첫패 6장/);
  assert.deepEqual(options.base,before);
});

test('adding and removing placements or starting decks displays the right side and highlights conflicting fields',()=>{
  const options=fixture(),starter=row('starter_list','main',{entries:[]});
  options.base.push(starter,row('relic','life',{name:'생명의 이슬'}));
  options.summary.items=[{...draft(options.base[2],{entries:[]}),conflicts:['entries']},
    draft(starter,{entries:[{starter_id:'start',name:'첫 전사',deck_id:'j1',start_loadout:{lp:5000,gold:200,relic_ids:['life']}}]})];
  const [role,loadout]=compareRows276(options);
  assert.equal(role.conflict,true);assert.equal(role.changes[0].current,'미배치');
  assert.match(role.changes[0].previous,/조이 전사덱/);
  assert.match(loadout.changes[0].current,/생명의 이슬/);
  assert.match(loadout.changes[0].current,/시작 LP 5,000/);
});

test('dialog is lazy, returns focus on close, protects against accidental shortcuts and clears on authorization loss',()=>{
  const doc=new Document041(),host=doc.createElement('div');
  doc.body.append(host);
  const el=(tag,value,cls)=>{const n=doc.createElement(tag);n.className=cls??'';if(value)n.textContent=value;return n;};
  const button=(label,fn,cls)=>{const n=el('button',label,cls);n.onclick=fn;return n;};
  const options=fixture();let calls=0;
  const model={...options,host,button,el,cards:()=>{calls++;return options.cards();}};
  renderCompare276({...model,summary:{items:[]}});assert.equal(host.hidden,true);
  renderCompare276(model);renderCompare276(model);
  assert.equal(calls,0);assert.equal(host.querySelectorAll('button').length,1);
  const trigger=button041(host,'변경 비교');
  trigger.click();assert.equal(calls,1);
  assert.equal(host.querySelector('dialog').open,true);
  assert.equal(host.querySelector('dialog').fire('keydown',{key:'s',ctrlKey:true}).defaultPrevented,true);
  assert.match(host.textContent,/마도사의 힘/);
  button041(host,'닫기').click();assert.equal(doc.activeElement,trigger);
  assert.equal(host.querySelector('dialog'),null);
  trigger.click();renderCompare276({...model,state:{canEdit:false}});
  assert.equal(host.textContent,'');assert.equal(host.hidden,true);
  trigger.click();assert.equal(host.textContent,'');
});
