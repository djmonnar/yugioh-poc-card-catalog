import test from 'node:test';
import assert from 'node:assert/strict';
import {COUNTER_GAIN253,COUNTER_DOUBLE253,COUNTER_TYPES253,counterTypeValid253} from '../authoring253-counter-traits.js';
import {createAuthoringPanels039} from '../authoring039-panels.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {Document041,fixture041,field041,button041,openCharacterTraits041} from './authoring041-test-dom.js';

test('counter selection retains the numeric ID and shows the standby interval in character traits',async t=>{
  const state=fixture041(),kinds=state.bootstrap.capabilities.trait_form.kinds;
  const counter={type:'counter-id'},spec={compiled:true,shared:true,starter:true};
  kinds.push({...spec,kind:COUNTER_GAIN253,label:'카운터 축적',fields:{value:counter,threshold:{type:'integer',min:1,max:12}}},
    {...spec,kind:COUNTER_DOUBLE253,label:'카운터 배증',fields:{value:counter}});
  const id='counter-check';
  const entity={entity_type:'character',entity_id:id,version:1,state:'saved',issues:[],content:{name:'카운터 검사',portrait:'',skills:[],skill_profiles:[]}};
  state.entities.push(entity);
  const doc=new Document041(),root=doc.createElement('main'),errors=[];doc.body.append(root);
  const panels=createAuthoringPanels039({document:doc,onChange:(type,key,fields)=>{
    validateAuthoringChange066(state,type,key,fields);
    Object.assign(entity.content,structuredClone(fields));
  },onError:error=>errors.push(error)});
  t.after(()=>panels.destroy());panels.selectEntity065('characters',id);
  function render(){panels.render('characters',root,state);openCharacterTraits041(root);return root.querySelector('.au-character-traits');}
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  for(const kind of [COUNTER_GAIN253,COUNTER_DOUBLE253]){
    const form=render();field041(form,'추가할 특성').value=kind;button041(form,'특성 추가').click();await settle();
  }
  const gain=render().querySelectorAll('.au-trait-row203')[0];
  const select=field041(gain,'카운터 종류');
  assert.deepEqual(select.options.map(option=>option.textContent),Object.values(COUNTER_TYPES253));
  select.value='4105';select.fire('change');await settle();
  const turns=field041(render(),'축적 주기 (내 턴)');turns.value='3';turns.fire('input');await settle();
  assert.deepEqual(entity.content.skills,[{kind:COUNTER_GAIN253,value:4105,threshold:3},{kind:COUNTER_DOUBLE253,value:1}]);
  assert(render().textContent.includes('베놈 카운터 · 내 3턴마다 축적 선택'));
  assert(render().textContent.includes('카드 1장을 골라 카운터를 놓거나 건너뛸 수 있습니다.'));
  assert.deepEqual(errors,[]);
  assert(!counterTypeValid253(17));
  assert.throws(()=>validateAuthoringChange066(state,'character',id,{skills:[{kind:COUNTER_GAIN253,value:4105,threshold:13}]}));
});

test('a named character trait group can repair an older draft with an unset counter type',async t=>{
  const state=fixture041(),id='counter-profile-check',profile='profile-counter-check';
  state.bootstrap.capabilities.trait_form.kinds.push({
    kind:COUNTER_GAIN253,label:'카운터 축적',compiled:true,shared:true,starter:true,
    fields:{value:{type:'counter-id'},threshold:{type:'integer',min:1,max:12}},
  });
  const entity={entity_type:'character',entity_id:id,version:1,state:'saved',issues:[],content:{
    name:'코브라',portrait:'',skills:[],
    skill_profiles:[{profile_id:profile,name:'베놈',skills:[{kind:COUNTER_GAIN253,threshold:1}]}],
  }};
  state.entities.push(entity);
  const doc=new Document041(),root=doc.createElement('main'),changes=[];doc.body.append(root);
  const panels=createAuthoringPanels039({document:doc,onChange:(type,key,fields)=>{
    validateAuthoringChange066(state,type,key,fields);
    changes.push(structuredClone(fields));
    Object.assign(entity.content,structuredClone(fields));
  }});
  t.after(()=>panels.destroy());panels.selectEntity065('characters',id);
  panels.render('characters',root,state);
  openCharacterTraits041(root);
  const group=root.querySelector('.au-character-trait-profile');
  const select=field041(group,'카운터 종류');
  assert.equal(select.value,'');
  assert.equal(select.options[0].disabled,true);
  assert.equal(field041(group,'축적 주기 (내 턴)').value,'1');
  assert(!group.textContent.includes('발동 LP'));
  assert(!group.textContent.includes('LP 1 이하'));
  assert.deepEqual(changes,[]);
  select.value='4105';select.fire('change');
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(changes,[{skill_profiles:[{profile_id:profile,name:'베놈',skills:[
    {kind:COUNTER_GAIN253,threshold:1,value:4105},
  ]}]}]);
});
