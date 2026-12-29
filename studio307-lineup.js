// 편성: one character with one deck and one set of settings, placed in any number of zones. The DB keeps one row
// per zone; this module reads those rows as one 편성 and turns every change back into a patch for each of its zones.
import {characterChoice068} from './authoring068-character.js?v=20261103-071';
import {sharedTraitSource203} from './authoring203-trait-summary.js';
const copy=structuredClone,ROLES=['battle','elite','boss'],ROLE_SHORT={battle:'일반',elite:'엘리트',boss:'보스'},FULL=100;
const need=(ok,message)=>{if(!ok)throw Error(message);};
const fold=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');
const list=value=>Array.isArray(value)?value:[];
const live=(entities,type)=>list(entities).filter(row=>row.entity_type===type&&!row.deleted);

export const zoneName307=content=>`${content?.chapter}장 ${ROLE_SHORT[content?.role]??'전투'}`;
export function zones307(entities){
  return live(entities,'chapter_role').map(row=>({id:row.entity_id,chapter:Number(row.content.chapter),role:row.content.role,name:zoneName307(row.content),short:ROLE_SHORT[row.content.role]??'전투',lp:row.content.lp_bonus??0,count:list(row.content.entries).length,row}))
    .sort((a,b)=>a.chapter-b.chapter||ROLES.indexOf(a.role)-ROLES.indexOf(b.role));
}
// "1:battle" is one zone, "1" a whole chapter, "boss" one kind in every chapter, '' everything.
export function zoneFilter307(value){
  const [first='',second='']=String(value??'').split(':'),chapter=/^[1-9]$/.test(first)?Number(first):null,role=ROLES.includes(second)?second:ROLES.includes(first)?first:null;
  return {chapter,role,fits:zone=>(chapter==null||zone.chapter===chapter)&&(role==null||zone.role===role)};
}
export const zoneFilterText307=({chapter=null,role=null}={})=>[chapter,role].filter(value=>value!=null).join(':');

// Two decks with the same cards are one deck to the game; an empty deck is only itself.
const cardKeys=new WeakMap();
export function deckCards307(content){
  if(!content)return null;if(cardKeys.has(content))return cardKeys.get(content);
  const rows=zone=>list(content[zone]).map(row=>[row.source_id,row.count]).sort((a,b)=>a[0]-b[0]),main=rows('main'),extra=rows('extra'),key=main.length+extra.length?JSON.stringify([main,extra]):null;
  cardKeys.set(content,key);return key;
}
// Rows from before each placement had its own settings (and the public list) take them from their deck.
export function encounterOf307(entry,deck){
  if(entry?.encounter)return entry.encounter;const own=deck?.content??{};
  return {name:own.name??'',deck_name:own.deck_name??'',profile_id:own.profile_id??null,art_key:own.art_key??'',banlist_enabled:own.banlist_enabled===true,lp_bonus:own.lp_bonus??0,opening_draw_bonus:own.opening_draw_bonus??0,skills:copy(own.skills??[]),shared_character_id:own.shared_character_id??null,shared_skill_profile_id:own.shared_skill_profile_id??null,use_shared_skills:own.use_shared_skills===true};
}

const stable=value=>Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])])):value;
// What one 편성 has one of. `read` leaves out what does not change the fight, such as a character link that is switched off.
export const SETTINGS307=Object.freeze([
  {key:'name',label:'상대 이름',fields:['name'],read:value=>value.name??''},
  {key:'deck_name',label:'덱 표시 이름',fields:['deck_name'],read:value=>value.deck_name??''},
  {key:'traits',label:'특성',fields:['shared_character_id','shared_skill_profile_id','use_shared_skills','skills'],read:value=>[value.use_shared_skills?[value.shared_character_id??null,value.shared_skill_profile_id??null]:null,[...list(value.skills)].sort((a,b)=>String(a.kind).localeCompare(String(b.kind)))]},
  {key:'lp',label:'추가 LP',fields:['lp_bonus'],read:value=>value.lp_bonus??0},
  {key:'hand',label:'시작 패 추가 장수',fields:['opening_draw_bonus'],read:value=>value.opening_draw_bonus??0},
  {key:'limit',label:'카드 제한 적용',fields:['banlist_enabled'],read:value=>value.banlist_enabled===true},
  {key:'art',label:'캐릭터 그림',fields:['profile_id','art_key'],read:value=>[value.profile_id??null,value.art_key??'']}
]);
const settingText=(spec,value)=>JSON.stringify(stable(spec.read(value)));

// What makes two placements the same 편성: the character, or the opponent as written, and the cards of the deck.
export function lineupKey307(entry,encounter,deck,characters){
  const id=characterChoice068(encounter,characters);return JSON.stringify([id||`?${encounter.profile_id??''}:${encounter.name??''}`,deckCards307(deck?.content)??entry.deck_id]);
}
export function lineups307(entities,characters=[]){
  const decks=new Map(live(entities,'deck').map(row=>[row.entity_id,row])),groups=new Map();
  for(const zone of zones307(entities))for(const entry of list(zone.row.content.entries)){
    const deck=decks.get(entry.deck_id)??null,encounter=encounterOf307(entry,deck),characterId=characterChoice068(encounter,characters),key=lineupKey307(entry,encounter,deck,characters);let group=groups.get(key);
    if(!group)groups.set(key,group={key,characterId,character:characters.find(row=>row.id===characterId)??null,rows:[]});
    group.rows.push({zone:zone.id,zoneRow:zone,entryId:entry.entry_id??entry.deck_id,deckId:entry.deck_id,deck,entry,encounter,weight:entry.weight??1});
  }
  return [...groups.values()].map(group=>{
    const variants=new Map();
    for(const row of group.rows){const signature=SETTINGS307.map(spec=>settingText(spec,row.encounter)).join('\n');if(!variants.has(signature))variants.set(signature,{encounter:row.encounter,rows:[]});variants.get(signature).rows.push(row);}
    const ordered=[...variants.values()].sort((a,b)=>b.rows.length-a.rows.length),encounter=ordered[0].encounter,uses=new Map();
    for(const row of group.rows)uses.set(row.deckId,(uses.get(row.deckId)??0)+1);
    const deckIds=[...uses].sort((a,b)=>b[1]-a[1]).map(([id])=>id),deck=decks.get(deckIds[0])??null;
    const source=sharedTraitSource203(encounter,characters),missing=group.rows.some(row=>!row.deck)?'연결된 덱이 없습니다.':group.rows.map(row=>sharedTraitSource203(row.encounter,characters)?.missing).find(Boolean)??(characters.length&&!group.characterId?'캐릭터를 확인해 주세요.':'');
    return {...group,encounter,variants:ordered,differs:ordered.length<2?[]:SETTINGS307.filter(spec=>new Set(group.rows.map(row=>settingText(spec,row.encounter))).size>1).map(spec=>spec.key),
      deckIds,deckId:deckIds[0],deck,name:group.character?.profile?.name||encounter.name||'상대',missing:missing?String(missing):'',hasTraits:Boolean(list(encounter.skills).length||source?.rows?.length),
      zones:[...new Set(group.rows.map(row=>row.zone))]};
  });
}
export const lineupOf307=(lineups,entryId)=>entryId==null?null:lineups.find(row=>row.rows.some(item=>item.entryId===entryId))??null;
// The 편성 of one deck, including those that use another deck with exactly the same cards.
export function deckLineups307(lineups,deck){
  const cards=deckCards307(deck?.content);
  return lineups.filter(row=>row.deckIds.includes(deck?.entity_id)||cards!=null&&deckCards307(row.deck?.content)===cards);
}

function check(row,zone){
  const value=row.encounter,lp=value.lp_bonus??0,where=zoneName307(zone.content);
  need(Number.isInteger(lp)&&(lp===0||lp>=100&&lp<=8000),`${where}의 추가 LP는 0 또는 100~8,000으로 입력해 주세요.`);
  need(Number.isInteger(row.weight)&&row.weight>=1&&row.weight<=10000,'등장 가중치는 1~10,000으로 입력해 주세요.');
  need(typeof value.name==='string'&&value.name.trim()&&typeof value.deck_name==='string'&&value.deck_name.trim()&&value.profile_id&&value.art_key,'상대 이름과 캐릭터를 확인해 주세요.');
  need(Array.isArray(value.skills)&&value.skills.length<=8,'직접 특성은 8개까지 설정할 수 있습니다.');
}
// edits: {zone, entry, deck} plus one of set/weight, remove, create. set is a group of values, or a function that makes
// them from the settings this one zone has now. Every edit is checked against the newest rows
// before anything is returned, so a zone that changed meanwhile stops the whole change instead of half of it.
export function planRows307(entities,edits){
  const decks=new Map(live(entities,'deck').map(row=>[row.entity_id,row])),zones=new Map(live(entities,'chapter_role').map(row=>[row.entity_id,row])),taken=new Map(),next=new Map();
  for(const zone of zones.values())for(const entry of [...list(zone.content.entries),...list(zone.ready_content?.entries)]){if(!taken.has(entry.entry_id))taken.set(entry.entry_id,new Set());taken.get(entry.entry_id).add(zone.entity_id);}
  for(const edit of edits){
    const zone=zones.get(edit.zone);need(zone,'구역 자료가 바뀌었습니다. 편성을 다시 열어 주세요.');
    const entries=next.get(edit.zone)??copy(list(zone.content.entries)),named=entries.filter(row=>(row.entry_id??row.deck_id)===edit.entry),mine=named.filter(row=>row.deck_id===edit.deck),at=entries.indexOf(mine[0]??named[0]);
    need(mine.length<2,'같은 번호의 배치가 여러 개 있습니다. 구역 자료를 확인해 주세요.');
    if(edit.create){
      if(at>=0){need(entries[at].deck_id===edit.deck,'같은 배치 번호가 이미 사용 중입니다.');continue;}
      need(decks.has(edit.deck),'편성할 덱을 다시 선택해 주세요.');
      const used=taken.get(edit.entry);need(typeof edit.entry==='string'&&edit.entry&&(!used||edit.restore&&used.size===1&&used.has(edit.zone)),'다른 배치가 사용한 번호입니다. 다시 시도해 주세요.');
      need(entries.length<FULL,`${zoneName307(zone.content)}은 상대 ${FULL}명이 모두 찼습니다.`);
      const row={...copy(edit.extra??{}),entry_id:edit.entry,deck_id:edit.deck,weight:edit.weight??1,encounter:copy(edit.encounter)};check(row,zone);
      entries.splice(edit.at??entries.length,0,row);taken.set(edit.entry,new Set([edit.zone]));
    }else{
      need(at>=0&&entries[at].deck_id===edit.deck,'이 편성이 바뀌거나 빠졌습니다. 목록에서 다시 열어 주세요.');
      if(edit.remove)entries.splice(at,1);
      else{
        const own=encounterOf307(entries[at],decks.get(edit.deck)),set=typeof edit.set==='function'?edit.set(own):edit.set;
        const row={...entries[at],...(edit.weight===undefined?{}:{weight:edit.weight}),encounter:{...own,...copy(set??{})}};check(row,zone);
        if(JSON.stringify(row)===JSON.stringify(entries[at]))continue;entries[at]=row;
      }
    }
    next.set(edit.zone,entries);
  }
  return [...next].filter(([id,entries])=>JSON.stringify(entries)!==JSON.stringify(list(zones.get(id).content.entries))).map(([id,entries])=>({type:'chapter_role',id,fields:{entries}}));
}
const rowEdit=row=>({zone:row.zone,entry:row.entryId,deck:row.deckId});
// A value goes to every zone as it is. What only makes sense inside a list, one trait of many, is given as a function:
// zones that differ keep everything the edit did not touch.
export const setLineup307=(entities,lineup,set)=>planRows307(entities,lineup.rows.map(row=>({...rowEdit(row),set})));
export const weighLineup307=(entities,lineup,weight,zone=null,entry=null)=>planRows307(entities,lineup.rows.filter(row=>(zone==null||row.zone===zone)&&(entry==null||row.entryId===entry)).map(row=>({...rowEdit(row),weight})));
export const settingsOf307=encounter=>Object.fromEntries(SETTINGS307.flatMap(spec=>spec.fields).filter(key=>Object.hasOwn(encounter,key)).map(key=>[key,copy(encounter[key])]));
export const unifyLineup307=(entities,lineup,encounter)=>setLineup307(entities,lineup,settingsOf307(encounter));
export const leaveZones307=(entities,lineups,zones=null)=>planRows307(entities,lineups.flatMap(lineup=>lineup.rows.filter(row=>zones==null||zones.includes(row.zone)).map(row=>({...rowEdit(row),remove:true}))));
// Zones that would have no opponent left. The game keeps the last complete list for such a zone. A zone that has none
// in the DB either only goes back to what it was.
export const emptiedZones307=(entities,changes,canonical=[])=>changes.filter(change=>!change.fields.entries.length&&list((live(canonical,'chapter_role').find(row=>row.entity_id===change.id)??live(entities,'chapter_role').find(row=>row.entity_id===change.id))?.content.entries).length).map(change=>zoneName307(live(entities,'chapter_role').find(row=>row.entity_id===change.id)?.content));

// Switching a zone on copies the settings of the 편성. A zone that was only switched off since the last save gets every
// row it had back, number and place included, so off and on again leaves nothing to save. What was changed in between
// comes along; a value this zone alone had stays its own.
export function enterZone307(entities,lineup,zone,{characters=[],canonical=[],makeId=()=>`enc-${crypto.randomUUID()}`}={}){
  if(lineup.rows?.some(row=>row.zone===zone))return [];
  const now=live(entities,'chapter_role').find(row=>row.entity_id===zone),before=live(canonical,'chapter_role').find(row=>row.entity_id===zone),here=new Set(list(now?.content.entries).map(row=>row.entry_id));
  const old=list(before?.content.entries).map((row,at)=>({row,at})).filter(({row})=>row.entry_id&&!here.has(row.entry_id)&&lineup.deckIds.includes(row.deck_id)&&row.encounter&&characterChoice068(row.encounter,characters)===lineup.characterId);
  if(!old.length){
    const {entry_id,deck_id,weight,encounter,...extra}=lineup.rows?.[0]?.entry??{};
    return planRows307(entities,[{zone,entry:makeId(),deck:lineup.deckId,create:true,weight:1,extra,encounter:lineup.encounter}]);
  }
  const saved=lineups307(canonical,characters).find(item=>item.rows.some(row=>row.zone===zone&&row.entryId===old[0].row.entry_id))?.encounter,changed=saved?Object.fromEntries(Object.entries(lineup.encounter).filter(([key,value])=>JSON.stringify(stable(value))!==JSON.stringify(stable(saved[key])))):lineup.encounter;
  return planRows307(entities,old.map(({row:{entry_id,deck_id,weight,encounter,...extra},at})=>({zone,entry:entry_id,deck:deck_id,create:true,restore:true,at,weight,extra,encounter:{...encounter,...copy(changed)}})));
}
// One choice of character and settings for one or many decks. A deck that already has this character keeps its own
// settings and only gains the zones it lacks.
export function addLineups307(entities,characters,{decks,encounterFor,zones,makeId=()=>`enc-${crypto.randomUUID()}`}){
  need(decks.length,'덱을 골라 주세요.');need(zones.length,'구역을 하나 이상 골라 주세요.');
  const all=lineups307(entities,characters),edits=[];let created=0,kept=0;
  for(const id of new Set(decks)){
    const deck=live(entities,'deck').find(row=>row.entity_id===id);need(deck,'편성할 덱을 다시 선택해 주세요.');
    const encounter=encounterFor(deck),who=characterChoice068(encounter,characters),same=deckLineups307(all,deck).find(row=>row.characterId===who);
    if(same)kept++;else created++;
    for(const zone of zones)if(!same?.zones.includes(zone))edits.push({zone,entry:makeId(),deck:same?.deckId??id,create:true,encounter:same?.encounter??encounter});
  }
  return {changes:planRows307(entities,edits),created,kept,edits};
}
export const lineupSearch307=(lineup,titles=()=>'')=>fold([lineup.name,...lineup.rows.map(row=>row.encounter.name),...lineup.rows.map(row=>row.encounter.deck_name),...lineup.deckIds.map(titles)].join(' '));
export const fold307=fold;
