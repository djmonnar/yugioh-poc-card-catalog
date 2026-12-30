import {ROLE_LABELS307 as roleName} from './studio307-labels.js';
const MAX_DECKS = 32;

export function deckDeletionBlocks153(rows,drafts=[]){
  const blocks=new Map();
  function add(id,reason){
    if(!id)return;
    if(!blocks.has(id))blocks.set(id,new Set());
    blocks.get(id).add(reason);
  }
  for(const row of rows){
    if(row.deleted||!['chapter_role','starter_list'].includes(row.entity_type))continue;
    const label=row.entity_type==='starter_list'?'시작 덱':`${row.content.chapter}장 ${roleName[row.content.role]??'편성'}`;
    for(const entry of row.content.entries??[])add(entry.deck_id,label);
  }
  for(const row of drafts)if(row.type==='deck')add(row.id,'저장 전 변경 있음');
  return blocks;
}

export function deckDeletionChanges153(choices,rows,drafts=[]){
  if(!choices.length||choices.length>MAX_DECKS||new Set(choices.map(row=>row.id)).size!==choices.length)
    throw Error('삭제할 덱을 1~32개 선택해 주세요.');
  const blocks=deckDeletionBlocks153(rows,drafts);
  const decks=new Map(rows.filter(row=>row.entity_type==='deck'&&!row.deleted).map(row=>[row.entity_id,row]));
  return choices.map(choice=>{
    const live=decks.get(choice.id);
    if(!live||live.version!==choice.version)throw Error('선택한 덱의 DB 내용이 바뀌었습니다. 덱을 다시 선택해 주세요.');
    const reasons=blocks.get(choice.id);
    if(reasons?.size)throw Error(`‘${choice.title}’ 덱을 삭제할 수 없습니다. ${[...reasons].join(', ')}을 확인해 주세요.`);
    return {type:'deck',id:choice.id,operation:'delete',fields:{},baseVersion:choice.version};
  });
}

// (174) 대표님 제보 2026-11-20: 편성에 들어 있거나 저장 전 변경이 있는 덱은 체크할 수 없었고, 이유만 작게 보였다.
// DB는 편성이 쓰는 덱의 삭제를 거부하므로 순서를 지킨다: 저장 전 덱 변경 취소 → 편성에서 빼는 저장 → 덱 삭제.
// 시작 덱 목록, 그 덱만 남은 편성, 저장 전 변경이 있는 편성은 여기서 고치지 않고 이유와 고칠 곳을 보인다.
const draftOf174=(drafts,type,id)=>(drafts??[]).some(row=>row.type===type&&row.id===id);
const roleLabel174=row=>`${row.content.chapter}장 ${roleName[row.content.role]??'편성'}`;
export function deckDeletionPlan174(rows,drafts=[]){
  const plans=new Map();
  const plan=id=>{if(!plans.has(id))plans.set(id,{hard:new Set(),fix:new Set(),pools:[],draft:false});return plans.get(id);};
  for(const row of rows){
    if(row.deleted||!['chapter_role','starter_list'].includes(row.entity_type))continue;
    const entries=row.content?.entries??[];
    for(const id of new Set(entries.map(entry=>entry.deck_id).filter(Boolean))){
      const p=plan(id);
      if(row.entity_type==='starter_list'){p.hard.add('시작 덱 목록에서 먼저 빼 주세요');continue;}
      const label=roleLabel174(row);
      if(draftOf174(drafts,'chapter_role',row.entity_id))p.hard.add(`${label} 편성에 저장 전 변경이 있습니다. 먼저 저장하거나 취소해 주세요`);
      else if(entries.every(entry=>entry.deck_id===id))p.hard.add(`${label}의 유일한 상대입니다. 다른 상대를 먼저 넣어 주세요`);
      else if(!p.pools.some(pool=>pool.entity_id===row.entity_id)){p.pools.push(row);p.fix.add(`${label} 편성에서 빠집니다`);}
    }
  }
  for(const row of drafts??[])if(row.type==='deck'){const p=plan(row.id);p.draft=true;p.fix.add('저장 전 변경은 취소됩니다');}
  return plans;
}
// 선택한 덱을 지우기 위한 순서: 취소할 덱 초안, 편성 저장(한 번에), 그다음 덱 삭제(deckDeletionChanges153으로 다시 확인).
export function deckDeletionSteps174(choices,rows,drafts=[]){
  if(!choices.length||choices.length>MAX_DECKS||new Set(choices.map(row=>row.id)).size!==choices.length)
    throw Error('삭제할 덱을 1~32개 선택해 주세요.');
  const plans=deckDeletionPlan174(rows,drafts),chosen=new Set(choices.map(row=>row.id)),pools=new Map(),draftKeys=[];
  for(const choice of choices){
    const p=plans.get(choice.id);
    if(p?.hard.size)throw Error(`‘${choice.title}’ 덱을 삭제할 수 없습니다. ${[...p.hard].join(', ')}.`);
    if(p?.draft)draftKeys.push({type:'deck',id:choice.id});
    for(const row of p?.pools??[])pools.set(row.entity_id,row);
  }
  const poolPatches=[...pools.values()].map(row=>{
    const entries=(row.content.entries??[]).filter(entry=>!chosen.has(entry.deck_id));
    if(!entries.length)throw Error(`${roleLabel174(row)}의 상대가 모두 빠지게 됩니다. 다른 상대를 먼저 넣어 주세요.`);
    return {type:'chapter_role',id:row.entity_id,operation:'patch',fields:{entries},baseVersion:row.version,baseContent:structuredClone(row.content)};
  });
  return {draftKeys,poolPatches};
}

// (307) One sheet asks before decks leave the DB: the open deck, or the ones chosen in the list. It says what each takes
// with it, and why one of them has to stay. getBlocks: id -> {hard, fix} (174), or id -> Set of reasons (153).
export function openDeckDeletion307(sheet,{el,button,rows,getBlocks,onDelete}){
  const planOf=id=>{const value=getBlocks().get(id);return value instanceof Set?{hard:value,fix:new Set()}:value??{hard:new Set(),fix:new Set()};};
  const left=new Set();let problem='';
  sheet.open({key:'deck-delete',title:rows.length>1?`덱 ${rows.length}개 삭제`:'덱 삭제',render(body,foot){
    const plans=new Map(rows.map(row=>[row.id,planOf(row.id)])),going=rows.filter(row=>!left.has(row.id)&&!plans.get(row.id).hard.size),list=el('ul',null,'s307-picks s307-leaving'),many=rows.length>1;
    for(const row of rows){
      const {hard,fix}=plans.get(row.id),item=el('li'),line=el(many?'label':'div',null,'s307-pick-row'),words=el('span');item.dataset.id=row.id;if(hard.size)item.className='s307-stays';
      if(many){const check=el('input');check.type='checkbox';check.checked=going.includes(row);check.disabled=hard.size>0;check.setAttribute('aria-label',`${row.title} 삭제`);check.dataset.editKey=`deck-delete.${row.id}`;check.onchange=()=>{if(check.checked)left.delete(row.id);else left.add(row.id);sheet.refresh();};line.append(check);}
      words.append(el('b',row.title));
      for(const reason of hard)words.append(el('small',`삭제할 수 없음: ${reason}`,'s307-warn'));if(!hard.size)for(const effect of fix)words.append(el('small',effect,'s307-warn'));
      line.append(words);item.append(line);list.append(item);
    }
    body.append(list);if(going.length)body.append(el('p','지금 바로 DB에서 지웁니다. 되돌릴 수 없습니다.','s307-leaving-note'));
    if(problem){const note=el('p',problem,'au-field-error');note.setAttribute('role','alert');body.append(note);}
    const remove=button(going.length>1?`${going.length}개 삭제`:'삭제',()=>{let request;try{request=onDelete(going);}catch(error){problem=error.message;sheet.refresh();return;}sheet.close();return request;},'s307-delete');remove.disabled=!going.length;
    foot.append(button('그대로 두기',()=>sheet.close()),remove);
  }});
}
