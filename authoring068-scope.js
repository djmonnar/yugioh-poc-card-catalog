const key=row=>JSON.stringify([row.type,row.id]);
const rows=state=>{const value=state?.entities??state?.bootstrap?.authoring?.entities??[];return value instanceof Map?[...value.values()]:value;};
const references=(content,id)=>(content?.entries??[]).some(entry=>entry.deck_id===id);

// Each role is stored as a single entries array. When saving one deck, apply
// only its additions, edits and removals to the server's version of that array.
// The draft bank keeps the full desired array if other changes are still local.
function scopedEntries276(canonical,desired,deckId){
  for(const entries of [canonical,desired]){
    if(entries.some(entry=>!entry?.entry_id)||new Set(entries.map(entry=>entry.entry_id)).size!==entries.length)throw Error('구역 내 배치 정보가 누락되었거나 중복됩니다. 장별 편성을 확인해 주세요.');
  }
  const selected=new Set([...canonical,...desired].filter(entry=>entry.deck_id===deckId).map(entry=>entry.entry_id));
  const pending=new Map(desired.filter(entry=>selected.has(entry.entry_id)).map(entry=>[entry.entry_id,entry]));
  const result=[];
  for(const entry of canonical){
    if(!selected.has(entry.entry_id))result.push(entry);
    else if(pending.has(entry.entry_id)){result.push(pending.get(entry.entry_id));pending.delete(entry.entry_id);}
  }
  return result.concat([...pending.values()]);
}

// A removed placement exists only in the canonical snapshot. Include both sides
// so its deletion is committed with the deck that the editor is saving.
export function draftScope068({scope={},items=[],state={},canonical={},fieldsByKey=null}={}){
  const deckId=scope.deckSetup068??(scope.routes071!=null?scope.keys?.find(row=>row.type==='deck')?.id:null);
  if(deckId!=null&&fieldsByKey){
    const original=rows(canonical);
    items=items.map(item=>{
      if(item.type!=='chapter_role')return item;
      const previous=original.find(row=>row.entity_type===item.type&&row.entity_id===item.id)?.content.entries;
      if(!previous)return item;
      if(scope.routes071!=null&&!scope.keys?.some(k=>k.type===item.type&&k.id===item.id))return null;
      if(scope.routes071==null&&![...previous,...(item.fields?.entries??[])].some(entry=>entry?.deck_id===deckId))return null;
      const entries=Array.isArray(item.fields?.entries)?scopedEntries276(previous,item.fields.entries,String(deckId)):previous;
      const fields=scope.routes071!=null&&item.fields?.lp_bonus!=null?{lp_bonus:item.fields.lp_bonus}:{};
      if(JSON.stringify(entries)!==JSON.stringify(previous))fields.entries=entries;
      if(!Object.keys(fields).length)return null;
      fieldsByKey.set(key(item),fields);
      return {...item,content:{...item.content,entries}};
    }).filter(Boolean);
  }
  const wanted=new Set(),add=row=>{if(row)wanted.add(key(row));};
  if(scope.deckSetup068!=null){
    const id=String(scope.deckSetup068),all=[...rows(state),...rows(canonical)];
    for(const item of items)if(item.type==='deck'&&item.id===id||item.type==='chapter_role'&&(references(item.content,id)||all.some(row=>row.entity_type==='chapter_role'&&row.entity_id===item.id&&references(row.content,id))))add(item);
  }else if(scope.keys){for(const row of scope.keys)wanted.add(key(row));}
  else for(const item of items)if(scope.id==null||item.id===String(scope.id)&&(!scope.types||scope.types.includes(item.type)))add(item);
  // A newly created deck must precede every placement that refers to it, even
  // when the user pressed Save from the chapter editor instead of the deck.
  for(const item of items.filter(row=>wanted.has(key(row))&&row.type==='chapter_role'))for(const entry of item.content?.entries??[]){const dependency=items.find(row=>row.type==='deck'&&row.operation==='create'&&row.id===entry.deck_id);add(dependency);}
  // A deck or placement may link a trait set that so far exists only in a
  // character draft. The character precedes dependent rows in one RPC.
  const linked=new Map();
  const link=value=>{
    const id=value?.shared_character_id;if(!id||value.use_shared_skills===false&&value.shared_skill_profile_id==null)return;
    if(!linked.has(id))linked.set(id,new Set());
    linked.get(id).add(value.shared_skill_profile_id??null);
  };
  for(const item of items.filter(row=>wanted.has(key(row))&&['deck','chapter_role'].includes(row.type))){
    link(item.content);
    for(const entry of item.content?.entries??[])if(deckId==null||entry.deck_id===deckId)link(entry.encounter);
  }
  if(deckId!=null&&fieldsByKey){
    // The link may already be saved; a profile-only edit still belongs here.
    if(items.some(item=>item.type==='character'))for(const row of rows(state)){
      if(row.entity_type!=='chapter_role'||row.deleted)continue;
      if(scope.routes071!=null&&!scope.keys?.some(k=>k.type==='chapter_role'&&k.id===row.entity_id))continue;
      for(const entry of row.content.entries??[])if(entry.deck_id===deckId)link(entry.encounter);
    }
  }
  for(const item of items)if(item.type==='character'&&linked.has(item.id)){
    if(deckId!=null&&fieldsByKey){
      const profiles=linked.get(item.id),fields={},previous=rows(canonical).find(row=>row.entity_type==='character'&&row.entity_id===item.id)?.content;
      if(!previous)throw Error('연결된 캐릭터가 변경되었습니다. 자료를 다시 불러와 주세요.');
      if(profiles.has(null)&&item.fields?.skills)fields.skills=item.fields.skills;
      if(item.fields?.skill_profiles){
        if(new Set(item.fields.skill_profiles.map(p=>p.profile_id)).size!==item.fields.skill_profiles.length)throw Error('같은 식별자의 특성 묶음이 두 개 있습니다. 캐릭터를 확인해 주세요.');
        const next=new Map(item.fields.skill_profiles.filter(p=>profiles.has(p.profile_id)).map(p=>[p.profile_id,p]));
        const merged=(previous.skill_profiles??[]).map(p=>{const match=next.get(p.profile_id);next.delete(p.profile_id);return match??p;}).concat([...next.values()]);
        if(JSON.stringify(merged)!==JSON.stringify(previous.skill_profiles??[]))fields.skill_profiles=merged;
      }
      if(!Object.keys(fields).length)continue;
      // Characters predating named profiles have neither field. The RPC
      // requires both arrays on the first change to either one.
      if(!previous.skills&&!fields.skills)fields.skills=[];
      if(!previous.skill_profiles&&!fields.skill_profiles)fields.skill_profiles=[];
      fieldsByKey.set(key(item),fields);
    }
    add(item);
  }
  return items.filter(row=>wanted.has(key(row))).map(({type,id})=>({type,id}));
}
