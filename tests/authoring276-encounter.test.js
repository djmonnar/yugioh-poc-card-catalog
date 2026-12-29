import test from 'node:test';
import assert from 'node:assert/strict';
import {effectiveEncounter276,encounterPreview276} from '../authoring276-encounter.js';
import {traitLines203} from '../authoring203-trait-summary.js';

const characters=[{id:'c',profile_id:'yugi',profile:{name:'유희',skills:[],skill_profiles:[{name:'왕의 특성',profile_id:'boss',skills:[
  {kind:'lp_bonus',value:800},{kind:'opening_draw',value:1},{kind:'heal_once',value:1000},{kind:'opening_reload'}]}]}}];
const settings={name:'유희',deck_name:'덱 이름',profile_id:'yugi',art_key:'art',shared_character_id:'c',shared_skill_profile_id:'boss',use_shared_skills:true,lp_bonus:0,opening_draw_bonus:0,skills:[{kind:'heal_once',value:500}]};
const chapterRole=()=>({entity_type:'chapter_role',entity_id:'r',content:{chapter:1,role:'battle',lp_bonus:100,entries:[]}});

test('issued LP and opening bonuses respect shared defaults and own overrides, with matching skill kinds counted once',()=>{
  const role=chapterRole(),before=structuredClone(role);
  const view=encounterPreview276(settings,role,characters);
  assert.equal(view.effective.lp,4900);assert.equal(view.effective.hand,5);
  assert.equal(view.effective.skills.length,2);assert.equal(view.effective.skills[0].value,500);
  assert.equal(view.stats,'LP 4,900, 첫패 5장, 특성 2개');assert.equal(view.label,'유희');assert.equal(view.effective.shared.profileName,'왕의 특성');
  const lines=traitLines203(view.effective.skills).join('\n');assert.match(lines,/500 LP/);assert.doesNotMatch(lines,/1,000 LP/);
  const overridden=effectiveEncounter276({...settings,lp_bonus:1200,opening_draw_bonus:3},role,characters);
  assert.equal(overridden.lp,5300);assert.equal(overridden.hand,7);
  const missing=effectiveEncounter276({...settings,shared_skill_profile_id:'gone'},role,characters);
  assert.equal(missing.lp,null);assert.equal(missing.hand,null);assert.match(missing.missing,/찾을 수 없음/);
  assert.deepEqual(role,before);
});
