import test from 'node:test';
import assert from 'node:assert/strict';
import {COUNTER_GAIN253,COUNTER_DOUBLE253,COUNTER_TYPES253,counterTypeValid253} from '../authoring253-counter-traits.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {fixture041,field041} from './authoring041-test-dom.js';
import {traitPlace307,addTrait307,traits307,trait307,help307,tick307} from './studio307-kit.js';

const spec={compiled:true,shared:true,starter:true},gainKind={...spec,kind:COUNTER_GAIN253,label:'카운터 축적',fields:{value:{type:'counter-id'},threshold:{type:'integer',min:1,max:12}}};
test('counter selection retains the numeric ID and shows the standby interval in character traits',async t=>{
  const state=fixture041();state.bootstrap.capabilities.trait_form.kinds.push(gainKind,{...spec,kind:COUNTER_DOUBLE253,label:'카운터 배증',fields:{value:{type:'counter-id'}}});
  const ui=traitPlace307(t,state,'character');
  for(const kind of [COUNTER_GAIN253,COUNTER_DOUBLE253])await addTrait307(ui,kind,ui.box());
  const select=field041(traits307(ui.box())[0],'카운터 종류');
  assert.deepEqual(select.options.map(option=>option.textContent),Object.values(COUNTER_TYPES253));
  select.value='4105';select.fire('change');await tick307();
  const turns=field041(ui.box(),'축적 주기 (내 턴)');turns.value='3';turns.fire('input');await tick307();
  assert.deepEqual(ui.skills(),[{kind:COUNTER_GAIN253,value:4105,threshold:3},{kind:COUNTER_DOUBLE253,value:1}]);
  const gain=trait307(ui.box(),'카운터 축적');
  assert.equal(gain.querySelector('span').textContent,'베놈 카운터, 내 3턴마다 축적 선택');
  assert(help307(gain).includes('카드 1장을 골라 카운터를 놓거나 건너뛸 수 있습니다.'));
  assert.deepEqual(ui.errors,[]);
  assert(!counterTypeValid253(17));
  assert.throws(()=>validateAuthoringChange066(state,'character','trait-place307',{skills:[{kind:COUNTER_GAIN253,value:4105,threshold:13}]}));
});

test('a named character trait group can repair an older draft with an unset counter type',async t=>{
  const state=fixture041();state.bootstrap.capabilities.trait_form.kinds.push(gainKind);
  const ui=traitPlace307(t,state,'profile',{skills:[{kind:COUNTER_GAIN253,threshold:1}]}),select=field041(ui.box(),'카운터 종류');
  assert.equal(select.value,'');
  assert.equal(select.options[0].disabled,true);
  assert.equal(field041(ui.box(),'축적 주기 (내 턴)').value,'1');
  assert(!ui.box().textContent.includes('발동 LP'));
  assert(!ui.box().textContent.includes('LP 1 이하'));
  assert.deepEqual(ui.writes,[]);
  select.value='4105';select.fire('change');await tick307();
  assert.deepEqual(ui.writes.map(([,,fields])=>fields),[{skill_profiles:[{profile_id:'set307',name:'확인 묶음',skills:[{kind:COUNTER_GAIN253,threshold:1,value:4105}]}]}]);
});
