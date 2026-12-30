import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyStory,newBattle,parseStory,cardRef} from '../story-core.js';
import {parseCharacters,attachCharacter,resolveCharacters,rebaseCharacters} from '../character-library.js';

const card={slot:20,internal_id:200,name_ko:'해피의 사냥터',identity_key:'b'.repeat(64),previous_identity_keys:['a'.repeat(64)],type:'마법',special:false};
const profile={name:'메이',portrait:'assets/actors/shared-mai.png',skills:[{kind:'start_hand',card:cardRef(card)}],skill_profiles:[{profile_id:'hard',name:'상급',skills:[{kind:'opening_draw',value:2}]}]};
const row={id:'mai',version:2,profile};
function story(count=2,id='mai'){const d=emptyStory();d.title=id;d.actors=[attachCharacter(row,'actor')];d.battles=Array.from({length:count},(_,i)=>({...newBattle(`battle-${i}`),actor_id:'actor',recipe:'DLR_000.ydc'}));return d;}

test('modern character references share all traits while legacy Hunting Ground drafts keep their overrides',()=>{
  const modern=story(),legacy=story();delete legacy.actors[0].use_shared_skills;legacy.actors[0].skills=[{kind:'start_hand',card:cardRef(card)}];
  const updated={...row,version:3,profile:{...profile,skills:[{kind:'opening_draw',value:3}]}};
  assert.deepEqual(resolveCharacters(modern,[updated]).actors[0].skills,updated.profile.skills);
  assert.deepEqual(resolveCharacters(legacy,[updated]).actors[0].skills,legacy.actors[0].skills);
  assert.equal(parseStory(modern).actors[0].use_shared_skills,true);
  assert.throws(()=>parseStory({...modern,actors:[{...modern.actors[0],use_shared_skills:'yes'}]}));
  assert.deepEqual(rebaseCharacters(legacy,[row],[updated]).document.actors[0].skills,legacy.actors[0].skills);
});
test('old shared rows retain absence of traits; new attachment explicitly selects shared empty defaults',()=>{
  const old={id:'old',version:1,profile:{name:'캐릭터',portrait:''}};
  assert.equal(Object.hasOwn(parseCharacters([old])[0].profile,'skills'),false);
  const attached=attachCharacter(old,'actor');assert.equal(attached.use_shared_skills,true);assert.deepEqual(attached.skills,[]);assert.deepEqual(attached.skill_profiles,[]);
  assert.throws(()=>parseCharacters([{...old,profile:{...old.profile,skills:[]}}]));
});
