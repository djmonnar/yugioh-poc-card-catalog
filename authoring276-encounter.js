import {sharedTraitSource203} from './authoring203-trait-summary.js';
import {characterChoice068} from './authoring068-character.js?v=20261102-068';
import {planEnemyRoutes071,routeLabel071} from './authoring071-route-model.js?v=20261103-071';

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

export function encounterPreview276(value,role,characters,traitText){
  const effective=effectiveEncounter276(value,role,characters);
  const {lp,hand,skills,character,shared,missing}=effective;
  const stats=[lp==null?'LP 미확인':'LP '+lp.toLocaleString('ko-KR'),
    hand==null?'첫패 미확인':'첫패 '+hand+'장','특성 '+skills.length+'개'].join(' · ');
  const label=character?.profile?.name??value.name??'캐릭터 미확인';
  const source=shared&&!shared.missing?[shared.character?.id!==character?.id?shared.character?.profile?.name:null,shared.profileName].filter(Boolean).join(' '):'';
  const detail=skills.length&&traitText?traitText({...value,use_shared_skills:false,skills},characters).replace(/^특성:\s*/,''):'';
  return {label,stats,detail:[missing,source,detail].filter(Boolean).join(' · '),effective};
}

// Only synchronous painting shares a snapshot. Event handlers, even an old
// handler called after a user switch, always read the current account and data.
export function paintSnapshot276(options,paint){
  let snapshot=options.renderState??options.getState(),people;
  const getState=()=>snapshot??options.getState();
  const getCharacters=()=>snapshot?(people??=options.getCharacters?.(snapshot)??[]):options.getCharacters?.(getState())??[];
  try{return paint({...options,getState,getCharacters});}
  finally{snapshot=null;people=null;}
}

const fieldGroups276=[
  ['character','캐릭터와 공용 특성',['name','profile_id','art_key','shared_character_id','shared_skill_profile_id','use_shared_skills']],
  ['skills','개별 특성',['skills']],['lp','추가 LP',['lp_bonus']],['hand','추가 첫패',['opening_draw_bonus']]
];

export function copyEncounter276(source,groups=fieldGroups276.map(([key])=>key)){
  const keys=fieldGroups276.filter(([key])=>groups.includes(key)).flatMap(([, ,keys])=>keys);
  if(!keys.length)throw Error('복사할 항목을 선택해 주세요.');
  return Object.fromEntries(keys.filter(key=>Object.hasOwn(source,key)).map(key=>[key,structuredClone(source[key])]));
}

export function copyPlan276({entities,deckId,source,rows,groups}){
  const role=id=>entities.find(r=>r.entity_type==='chapter_role'&&r.entity_id===id&&!r.deleted);
  const live=row=>{
    const entry=role(row.role.entity_id)?.content.entries?.find(e=>e.deck_id===deckId&&e.entry_id===row.entry.entry_id);
    if(!entry||JSON.stringify(entry.encounter)!==JSON.stringify(row.entry.encounter))
      throw Error('복사할 설정이 변경되었습니다. 배치를 다시 열어 확인해 주세요.');
    return entry;
  };
  const encounter=copyEncounter276(live(source).encounter,groups);
  const targets=rows.map(row=>{
    if(row.key===source.key)throw Error('현재 배치와 다른 배치를 선택해 주세요.');
    return {roleId:row.role.entity_id,entryId:live(row).entry_id,create:false,encounter};
  });
  return planEnemyRoutes071({entities,deckId,targets});
}

const label276=row=>routeLabel071(row.role)+' · '+(row.entry.encounter?.name||'상대');

// Copying never replaces destination IDs, deck titles, weights, banlists or
// unrelated edits. Store the changes through the same undoable draft graph.
export function placementCopies276({host,el,button,source,others,writable,all,deckId,stageMany,change,paint,disabled,invalid}){
  if(!others.length||disabled)return;
  const details=el('details',null,'au-copy276');
  details.append(el('summary',source?'배치 설정 가져오기·복사':'다른 배치에서 설정 가져오기'));
  const select=el('select');
  select.setAttribute('aria-label','설정을 가져올 배치');
  for(const [i,row] of others.entries()){
    const option=el('option',label276(row));option.value=String(i);select.append(option);
  }
  select.value='0';
  const groups=el('div',null,'au-copy-groups276');
  const check=(parent,title,checked=false)=>{
    const wrap=el('label'),input=el('input');input.type='checkbox';input.checked=checked;
    wrap.append(input,el('span',title));parent.append(wrap);return input;
  };
  const fields=fieldGroups276.map(([key,name])=>[key,check(groups,name,true)]);
  const selected=()=>fields.filter(([,input])=>input.checked).map(([key])=>key);
  const guard=()=>{
    writable();
    if(invalid())throw Error('입력한 값을 확인한 뒤 복사해 주세요.');
  };
  const pull=button('현재 배치로 가져오기',async()=>{
    guard();
    const from=others[Number(select.value)];
    const row=all().find(r=>r.entity_type==='chapter_role'&&!r.deleted&&r.entity_id===from.role.entity_id)
      ?.content.entries?.find(e=>e.entry_id===from.entry.entry_id&&e.deck_id===deckId);
    if(!row||JSON.stringify(row.encounter)!==JSON.stringify(from.entry.encounter))throw Error('가져올 설정이 변경되었습니다. 배치를 다시 확인해 주세요.');
    await change(copyEncounter276(row.encounter,selected()));paint(true);
  });
  details.append(el('p','체크한 항목만 바꿉니다. 덱 표시 이름과 등장 가중치는 유지됩니다.','au-hint'),groups,select,pull);
  host.append(details);
  if(!source||!stageMany)return;
  const choices=el('div',null,'au-copy-targets276');
  const targets=others.map(row=>[row,check(choices,label276(row))]);
  const selectedRows=()=>targets.filter(([,input])=>input.checked).map(([row])=>row);
  const apply=button('',async()=>{
    guard();
    const rows=selectedRows();
    const {changes}=copyPlan276({entities:all(),deckId,source,rows,groups:selected()});
    if(!changes.length)throw Error('선택한 배치에 이미 같은 설정이 적용되어 있습니다.');
    apply.disabled=true;
    try{await stageMany(changes);paint(true);}finally{update();}
  },'au-primary');
  const update=()=>{
    const n=selectedRows().length;
    apply.textContent='선택한 '+n+'곳에 복사';
    apply.disabled=!n||!selected().length;pull.disabled=!selected().length;
  };
  for(const [,input] of [...targets,...fields])input.onchange=update;
  const allTargets=button('모두 선택',()=>{for(const [,input] of targets)input.checked=true;update();});
  const none=button('선택 해제',()=>{for(const [,input] of targets)input.checked=false;update();});
  const actions=el('div',null,'au-copy-actions276');actions.append(allTargets,none);
  details.append(el('h4','현재 설정을 복사할 곳'),actions,choices,apply,el('p','저장 전에 변경 내용을 되돌릴 수 있습니다.','au-hint'));update();
}

// The primary destination stays checked. Other checkboxes create additional
// placements, never remove or overwrite an opponent already using the deck.
export function extraDestinations276({el,session,deckId,roles,stage,writable,persist}){
  const details=el('details',null,'au-extra276'),title=el('summary'),grid=el('div',null,'au-dest276');
  details.open=Boolean(session.showExtra276);
  details.ontoggle=()=>{session.showExtra276=details.open;persist();};
  const refresh=()=>{
    const n=1+(session.extra276??[]).length;
    title.textContent=n>1?'함께 배치할 구역 · '+n+'곳':'여러 구역에 함께 배치';
    stage.textContent=n>1?n+'곳에 배치 추가':'이 배치 추가';
  };
  details.append(title,el('p','체크한 곳에 같은 상대를 한 명씩 추가합니다. 이미 있는 상대는 유지합니다.','au-hint'),grid);
  for(const role of roles){
    const items=role.content.entries??[],roleId=role.entity_id,primary=roleId===session.roleId;
    const existing=items.filter(e=>e.deck_id===deckId).length;
    const label=el('label'),control=el('input'),title=routeLabel071(role).replace('일반 전투','일반');
    control.type='checkbox';control.disabled=primary||session.staged||items.length>=100;
    control.checked=primary||Boolean(session.extra276?.some(x=>x.roleId===roleId));
    control.setAttribute('aria-label',title+' 함께 배치');
    control.onchange=()=>{
      writable();
      if(session.staged||primary)throw Error('선택한 구역은 위에서 변경해 주세요.');
      const other=(session.extra276??[]).filter(x=>x.roleId!==roleId);
      if(control.checked)other.push({roleId,entryId:'enc-'+crypto.randomUUID()});
      session.extra276=other;persist();refresh();
    };
    label.append(control,el('span',title));
    if(existing||items.length>=100)label.append(el('small',items.length>=100?'정원 마감':'같은 덱 '+existing+'명'));
    grid.append(label);
  }
  refresh();return details;
}
