import {sharedTraitSource203} from './authoring203-trait-summary.js';
import {characterChoice068} from './authoring068-character.js?v=20261102-068';

// Mirrors unified039_compile_traits. A direct skill of the same kind replaces
// its shared counterpart. Shared LP and opening draw are defaults, not stacks.
export function effectiveEncounter276(encounter={},role,characters=[]){
  const shared=sharedTraitSource203(encounter,characters);
  const character=characters.find(c=>c.id===characterChoice068(encounter,characters))??null;
  const rows=shared?.rows??[],skillsByKind=new Map();
  for(const row of rows)if(!['lp_bonus','opening_draw'].includes(row.kind))skillsByKind.set(row.kind,row);
  for(const row of encounter.skills??[])skillsByKind.set(row.kind,row);
  const fallback=kind=>shared?.missing?null:rows.find(s=>s.kind===kind)?.value??0;
  const bonus=encounter.lp_bonus||fallback('lp_bonus');
  const opening=encounter.opening_draw_bonus||fallback('opening_draw');
  const missing=shared?.missing??(!character&&characters.length?'캐릭터 연결 확인 필요':null);
  return {skills:[...skillsByKind.values()],character,shared,missing,bonus,opening,
    lp:bonus==null?null:4000+bonus+(role?.content?.lp_bonus??0),hand:opening==null?null:4+opening};
}

export function encounterPreview276(value,role,characters){
  const effective=effectiveEncounter276(value,role,characters);
  const {lp,hand,skills,character}=effective;
  const stats=[lp==null?'LP 미확인':'LP '+lp.toLocaleString('ko-KR'),
    hand==null?'첫패 미확인':'첫패 '+hand+'장','특성 '+skills.length+'개'].join(', ');
  const label=character?.profile?.name??value.name??'캐릭터 미확인';
  return {label,stats,effective};
}
