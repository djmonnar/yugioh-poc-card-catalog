import test from 'node:test';
import assert from 'node:assert/strict';
import {GRAVE_RECOVER259,GRAVE_RECOVER_TYPES259} from '../authoring259-grave-recover.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {fixture041,field041} from './authoring041-test-dom.js';
import {TRAIT_PLACES307,traitPlace307,addTrait307,traits307,tick307} from './studio307-kit.js';

const trait={kind:GRAVE_RECOVER259.kind,threshold:2,card_type:'all'};

for(const where of TRAIT_PLACES307)test(`묘지 회수 저장값과 표시 (${where})`,async t=>{
  const state=fixture041();state.bootstrap.capabilities.trait_form.kinds.push(GRAVE_RECOVER259);
  const ui=traitPlace307(t,state,where);await addTrait307(ui,trait.kind,ui.box());
  const expected=where==='opponent'?{...state.bootstrap.capabilities.trait_form.compiled.defaults,...trait}:trait;
  assert.deepEqual(ui.skills(),[expected]);
  const cardType=field041(ui.box(),'회수할 카드 종류');
  assert.deepEqual(cardType.options.map(option=>[option.value,option.textContent]),Object.entries(GRAVE_RECOVER_TYPES259));
  cardType.value='trap';cardType.fire('change');await tick307();
  const interval=field041(ui.box(),'회수 주기 (내 턴)');
  interval.value='3';interval.fire('input');await tick307();
  assert.deepEqual(ui.skills(),[{...expected,threshold:3,card_type:'trap'}]);
  assert.equal(traits307(ui.box())[0].querySelector('span').textContent,'내 3턴마다 1장, 함정');
  assert.deepEqual(ui.errors,[]);
});

test('묘지 회수 허용 범위와 카드 종류 검증',()=>{
  const state=fixture041(),id='grave-check-validation';
  state.bootstrap.capabilities.trait_form.kinds.push(GRAVE_RECOVER259);
  state.entities.push({entity_type:'character',entity_id:id,version:1,state:'saved',issues:[],content:{name:'회수 검증',portrait:'',skills:[],skill_profiles:[]}});
  const check=row=>validateAuthoringChange066(state,'character',id,{skills:[row]});
  for(const card_type of Object.keys(GRAVE_RECOVER_TYPES259))for(const threshold of [1,12])
    assert.doesNotThrow(()=>check({...trait,threshold,card_type}));
  for(const invalid of [{threshold:0},{threshold:13},{threshold:'2'},{card_type:'token'},{card_type:undefined},{card_type:'__proto__'},{card_type:['all']}])
    assert.throws(()=>check({...trait,...invalid}));
});
