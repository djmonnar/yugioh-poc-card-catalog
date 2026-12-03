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
  const turns=field041(render(),'내 스탠바이 페이즈 간격');turns.value='3';turns.fire('input');await settle();
  assert.deepEqual(entity.content.skills,[{kind:COUNTER_GAIN253,value:4105,threshold:3},{kind:COUNTER_DOUBLE253,value:1}]);
  assert(render().textContent.includes('베놈 카운터 · 내 스탠바이 페이즈 3번마다'));
  assert.deepEqual(errors,[]);
  assert(!counterTypeValid253(17));
  assert.throws(()=>validateAuthoringChange066(state,'character',id,{skills:[{kind:COUNTER_GAIN253,value:4105,threshold:13}]}));
});
