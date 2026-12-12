import {sharedTraitSource203} from './authoring203-trait-summary.js';
import {planEnemyRoutes071,routeLabel071} from './authoring071-route-model.js?v=20261103-071';

export function studioIndex276(entities,characters){
  const decks=new Map(), roles=[],usage=new Map(),shared=new Map(),missing=[],starters=new Set();
  for(const e of entities){
    if(e.deleted)continue;
    if(e.entity_type==='deck')decks.set(e.entity_id,e);
    if(e.entity_type==='chapter_role')roles.push(e);
    if(e.entity_type==='starter_list')for(const row of e.content.entries??[])starters.add(row.deck_id);
  }
  const profiles=new Set(characters.map(c=>c.profile_id));
  for(const role of roles)for(const entry of role.content.entries??[]){
    const id=entry.deck_id, enc=entry.encounter??{}, source=sharedTraitSource203(enc,characters);
    const name=enc.name||decks.get(id)?.content.deck_name||id, label=routeLabel071(role)+' · '+name;
    if(!usage.has(id))usage.set(id,[]);
    const reason=!decks.has(id)?'덱 연결 없음':source?.missing||
      (characters.length&&enc.profile_id&&!profiles.has(enc.profile_id)?'캐릭터 확인 필요':'');
    if(reason)missing.push({id,label,reason});
    const row={role,entry,label,name,source,reason,hasSkills:!!(enc.skills?.length||source?.rows?.length)};
    usage.get(id).push(row);
    if(enc.use_shared_skills){
      const key=JSON.stringify([enc.shared_character_id,enc.shared_skill_profile_id??null]);
      if(!shared.has(key))shared.set(key,[]);
      shared.get(key).push(row);
    }
  }
  for(const id of starters)if(!decks.has(id))missing.push({id,label:'시작 덱',reason:'덱 연결 없음'});
  return {decks,roles,usage,starters,missing,shared,links:(id,p=null)=>shared.get(JSON.stringify([id,p]))??[]};
}

export function personalSkills276(enc,characters,form){
  const source=sharedTraitSource203(enc,characters);
  if(source?.missing)throw Error(source.missing);
  const out=new Map((enc.skills??[]).map(r=>[r.kind,structuredClone(r)]));
  const fields={use_shared_skills:false,shared_skill_profile_id:null};
  for(const row of source?.rows??[]){
    if(row.kind==='lp_bonus'||row.kind==='opening_draw'){
      const key=row.kind==='lp_bonus'?'lp_bonus':'opening_draw_bonus';
      if(!enc[key])fields[key]=row.value;
      continue;
    }
    if(out.has(row.kind))continue;
    const def=form?.kinds?.find(k=>k.kind===row.kind);
    if(!def)throw Error('지원하지 않는 공용 특성이 있어 원본을 유지했습니다.');
    const converted={...structuredClone(form.compiled.defaults),kind:row.kind};
    for(const [key,spec] of Object.entries(def.fields??{})){
      if(spec.type==='source-card')converted.sourceId=row.card?.internal_id;
      else if(spec.type==='counted-source-cards')converted.entries=(row.entries??[]).map(r=>({sourceId:r.card?.internal_id,count:r.count}));
      else if(spec.type==='enum')converted.position=spec.values[['attack','defense','set'].indexOf(row.position)];
      else if(row[key]!==undefined)converted[key]=structuredClone(row[key]);
      else if(spec.type==='stat-aura')converted.aura=structuredClone(row.aura);
      else if(spec.type==='destruction-reward')converted.destructionReward=structuredClone(row.destructionReward);
    }
    out.set(row.kind,converted);
  }
  if(out.size>8)throw Error('개별 특성은 8개까지 복사할 수 있습니다. 공용 연결을 유지했습니다.');
  return {...fields,skills:[...out.values()]};
}

export function planBulk276(entities,ids,roleId,fields,makeEncounter,makeId){
  const role=entities.find(r=>!r.deleted&&r.entity_type==='chapter_role'&&r.entity_id===roleId);
  if(!role||!ids.length)throw Error('구역과 덱을 선택해 주세요.');
  let live=role,created=0,updated=0;
  for(const deckId of new Set(ids)){
    const deck=entities.find(r=>!r.deleted&&r.entity_type==='deck'&&r.entity_id===deckId);
    if(!deck)throw Error('선택한 덱을 다시 확인해 주세요.');
    const rows=live.content.entries.filter(e=>e.deck_id===deckId);
    const targets=rows.length?rows.map(e=>({roleId,entryId:e.entry_id,encounter:fields})):
      [{roleId,entryId:makeId(),create:true,encounter:{...makeEncounter(deck),...fields}}];
    const plan=planEnemyRoutes071({entities:entities.map(e=>e===role?live:e),deckId,targets});
    if(plan.changes.length){
      live={...live,content:{...live.content,...plan.changes[0].fields}};
      if(rows.length)updated+=rows.length;else created++;
    }
  }
  return {created,updated,changes:live===role?[]:[{type:'chapter_role',id:roleId,fields:{entries:live.content.entries}}]};
}

export function duplicateRoutes276(index,sourceId,newId,newName,withSkills,makeId){
  const changes=[];
  for(const role of index.roles){
    const original=role.content.entries??[],copies=[];
    for(const row of original.filter(r=>r.deck_id===sourceId)){
      const copy=structuredClone(row);
      copy.entry_id=makeId();copy.deck_id=newId;
      if(!copy.encounter)throw Error('기존 배치의 상대 설정을 확인해 주세요.');
      copy.encounter.deck_name=newName;
      if(!withSkills)Object.assign(copy.encounter,{skills:[],use_shared_skills:false,shared_skill_profile_id:null});
      copies.push(copy);
    }
    if(!copies.length)continue;
    if(original.length+copies.length>100)throw Error(routeLabel071(role)+'에 배치할 자리가 부족합니다.');
    changes.push({type:'chapter_role',id:role.entity_id,fields:{entries:[...original,...copies]}});
  }
  return changes;
}

export function traitGroup276({kind,label}){
  const s=kind+' '+label;
  if(/counter|카운터/.test(s))return '카운터';
  if(/grave|묘지/.test(s))return '묘지';
  if(/destroy|파괴/.test(s))return '파괴';
  if(/opening|start_|시작/.test(s))return '시작 효과';
  if(/draw|드로우|패에/.test(s))return '드로우·패';
  if(/recover|heal|회복/.test(s))return '회복';
  if(/summon|소환/.test(s))return '소환';
  if(/aura|stat|lp_bonus|공격력|수비력|LP/.test(s))return '능력치';
  return '기타';
}
export function preferences276(doc,owner){
  const key='studio276:'+JSON.stringify([owner??'public']);
  let storage,prefs;
  try{storage=doc.defaultView?.localStorage;prefs=JSON.parse(storage?.getItem(key)??'null');}catch{}
  const list=k=>Array.isArray(prefs?.[k])?prefs[k].filter(v=>typeof v==='string'):[];
  const favorites=new Set(list('favorites')),recent=list('recent').slice(0,15);
  function save(){try{storage?.setItem(key,JSON.stringify({favorites:[...favorites],recent}));}catch{}}
  return {favorites,recent,toggle(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);save();},
    visit(id){const i=recent.indexOf(id);if(i>=0)recent.splice(i,1);recent.unshift(id);recent.splice(15);save();}};
}
