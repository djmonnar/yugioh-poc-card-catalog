import test from 'node:test';
import assert from 'node:assert/strict';
import {GRAVE_RECOVER259,GRAVE_RECOVER_TYPES259} from '../authoring259-grave-recover.js';
import {createAuthoringPanels039} from '../authoring039-panels.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {Document041,fixture041,field041,button041,openCharacterTraits041} from './authoring041-test-dom.js';

const trait={kind:GRAVE_RECOVER259.kind,threshold:2,card_type:'all'};

for (const [section,type,grouped] of [
  ['decks','deck'],['starters','starter_list'],['characters','character',false],['characters','character',true],
]) {
  test(`묘지 회수 저장값과 표시 — ${section}${grouped?' 특성 묶음':''}`,async t=>{
    const state=fixture041(),doc=new Document041(),root=doc.createElement('main'),errors=[];
    state.bootstrap.capabilities.trait_form.kinds.push(GRAVE_RECOVER259);
    state.bootstrap.capabilities.starter_loadout={lp_max:1000000,gold_max:1000000,relics_max:70};
    if(type==='character')state.entities.push({entity_type:'character',entity_id:'grave-recovery-character',
      version:1,state:'saved',issues:[],content:{name:'묘지 회수 검사',portrait:'',skills:[],
        skill_profiles:[{profile_id:'grave-check',name:'회수 검증 묶음',skills:[]}]}});
    const entity=state.entities.find(row=>row.entity_type===type);
    if(type==='deck')entity.content.skills=[];
    const panels=createAuthoringPanels039({document:doc,onError:error=>errors.push(error),onChange:(writtenType,id,changes)=>{
      assert.equal(writtenType,type);assert.equal(id,entity.entity_id);
      validateAuthoringChange066(state,type,id,changes);
      Object.assign(entity.content,structuredClone(changes));
    }});
    t.after(()=>panels.destroy());doc.body.append(root);
    panels.selectEntity065(section,entity.entity_id);
    if(type==='deck')panels.selectDeck(entity.entity_id);
    function render(){
      panels.render(section,root,state);
      if(section==='characters'){
        openCharacterTraits041(root);
        return root.querySelector(grouped?'.au-character-trait-profile':'.au-character-traits');
      }
      if(section==='starters'){
        const group=root.querySelector('.au-starter-loadout');
        group.open=true;group.fire('toggle',{bubbles:false});return group;
      }
      return root;
    }
    const form=render(),add=field041(form,'추가할 특성');
    add.value=trait.kind;add.fire('change');button041(form,'특성 추가').click();
    const settle=()=>new Promise(resolve=>setImmediate(resolve));
    await settle();
    const rows=()=>section==='starters'?entity.content.entries[0].start_loadout.traits:
      grouped?entity.content.skill_profiles[0].skills:entity.content.skills;
    const expected=type==='deck'?{...state.bootstrap.capabilities.trait_form.compiled.defaults,...trait}:trait;
    assert.deepEqual(rows(),[expected]);
    const cardType=field041(render(),'회수할 카드 종류');
    assert.deepEqual(cardType.options.map(option=>[option.value,option.textContent]),Object.entries(GRAVE_RECOVER_TYPES259));
    cardType.value='trap';cardType.fire('change');await settle();
    const interval=field041(render(),'회수 주기 (내 턴)');
    interval.value='3';interval.fire('input');await settle();
    assert.deepEqual(rows(),[{...expected,threshold:3,card_type:'trap'}]);
    assert(render().textContent.includes('내 3턴마다 1장 · 함정'));
    assert.deepEqual(errors,[]);
  });
}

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
