const key=row=>JSON.stringify([row.type,row.id]);

// Which drafts one save takes: everything, or the drafts of one thing plus what they lean on.
export function draftScope068({scope={},items=[]}={}){
  const wanted=new Set(),add=row=>{if(row)wanted.add(key(row));},taken=(...types)=>items.filter(row=>wanted.has(key(row))&&types.includes(row.type));
  for(const item of items)if(scope.id==null||item.id===String(scope.id)&&(!scope.types||scope.types.includes(item.type)))add(item);
  // A newly created deck must precede every placement that refers to it.
  for(const item of taken('chapter_role'))for(const entry of item.content?.entries??[])add(items.find(row=>row.type==='deck'&&row.operation==='create'&&row.id===entry.deck_id));
  // A deck or placement may link a trait set that so far exists only in a character draft.
  const linked=new Set(),link=value=>{if(value?.shared_character_id&&(value.use_shared_skills!==false||value.shared_skill_profile_id!=null))linked.add(value.shared_character_id);};
  for(const item of taken('deck','chapter_role')){link(item.content);for(const entry of item.content?.entries??[])link(entry.encounter);}
  for(const item of items)if(item.type==='character'&&linked.has(item.id))add(item);
  return items.filter(row=>wanted.has(key(row))).map(({type,id})=>({type,id}));
}
