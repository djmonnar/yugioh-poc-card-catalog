// What one press of 저장 becomes, and how much it is in the words of a person. The DB takes at most 32 rows in one
// request; decks, the zones they stand in and the trait sets these use stay in one request as long as they fit.
import {compareChanges276} from './authoring068-batch.js?v=20261102-068';
import {encounterOf307,lineupKey307} from './studio307-lineup.js';
export const SAVE_LIMIT307=32;
const TOGETHER=new Set(['deck','chapter_role','character']),list=value=>Array.isArray(value)?value:[],keyOf=({type,id})=>`${type}\n${id}`;
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);

// The trait sets a deck or a zone is linked to, now and before the change.
function linkedCharacters(...contents){
  const found=new Set(),link=value=>{if(value?.shared_character_id&&(value.use_shared_skills!==false||value.shared_skill_profile_id!=null))found.add(value.shared_character_id);};
  for(const content of contents){link(content);for(const entry of list(content?.entries))link(entry.encounter);}
  return found;
}
// Rows that belong together. strict leaves out what only looks better in one request: a renamed deck and its zones.
function families(items,before,strict){
  const parent=new Map(items.map(item=>[keyOf(item),keyOf(item)])),root=key=>{while(parent.get(key)!==key)key=parent.get(key);return key;},join=(a,b)=>{if(parent.has(b))parent.set(root(b),root(a));};
  for(const item of items){
    if(item.type==='character')continue;const old=before(item.type,item.id);
    for(const id of linkedCharacters(item.content,old))join(keyOf(item),keyOf({type:'character',id}));
    for(const entry of list(item.content?.entries)){const deck=items.find(row=>row.type==='deck'&&row.id===entry.deck_id);if(deck&&(!strict||deck.operation==='create'))join(keyOf(item),keyOf(deck));}
  }
  const groups=new Map();for(const item of items){const key=root(keyOf(item));if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
  return [...groups.values()];
}
const ref=({type,id})=>({type,id});
// groups: rows that go out together, at most 32 each; needs: the group that has to arrive first. single: one by one.
export function savePlan307(keys,items,{before=()=>null,limit=SAVE_LIMIT307}={}){
  const wanted=new Set(keys.map(keyOf)),rows=items.filter(item=>wanted.has(keyOf(item))),together=rows.filter(item=>TOGETHER.has(item.type)),single=rows.filter(item=>!TOGETHER.has(item.type)).map(ref),groups=[];
  if(!together.some(item=>item.type!=='character'))return {groups,single:rows.map(ref)};
  const put=family=>{const open=groups.find(group=>!group.whole&&group.rows.length+family.length<=limit);if(open)open.rows.push(...family.map(ref));else groups.push({rows:family.map(ref),needs:null});};
  for(const wide of families(together,before,false))for(const family of wide.length<=limit?[wide]:families(wide,before,true)){
    if(family.length<=limit){put(family);continue;}
    // Too many for one request even so: what others name goes first, and the rest only after it arrived.
    const ordered=[...family].sort(compareChanges276);let needs=null;
    for(let at=0;at<ordered.length;at+=limit){const group={rows:ordered.slice(at,at+limit).map(ref),needs,whole:true};groups.push(group);needs=group;}
  }
  for(const group of [...groups])if(!group.whole&&group.rows.every(row=>row.type==='character')){groups.splice(groups.indexOf(group),1);single.unshift(...group.rows);}
  return {groups,single};
}

// One card, one 편성 and one deck are one change each, however many rows of the DB they are.
export function changeUnits307(items,{before=()=>null,deck=()=>null,characters=[]}={}){
  const units=new Set();
  for(const item of items){
    if(item.dirty===false)continue;
    if(item.type.startsWith('card_')){units.add(`card\n${item.id}`);continue;}
    if(item.type!=='chapter_role'){units.add(keyOf(item));continue;}
    const old=before(item.type,item.id)??{},now=item.content??{},size=units.size,entryKey=entry=>entry.entry_id??entry.deck_id,was=new Map(list(old.entries).map(entry=>[entryKey(entry),entry])),is=new Map(list(now.entries).map(entry=>[entryKey(entry),entry]));
    if(Object.keys(item.fields??now).some(name=>name!=='entries'&&!same(now[name],old[name])))units.add(keyOf(item));
    for(const id of new Set([...was.keys(),...is.keys()])){
      const entry=is.get(id)??was.get(id);if(same(is.get(id),was.get(id)))continue;
      const row=deck(entry.deck_id);units.add(`lineup\n${lineupKey307(entry,encounterOf307(entry,row),row,characters)}`);
    }
    // Only the order changed, or nothing the DB row does not have already.
    if(units.size===size&&!same(now.entries,old.entries)&&![...is.keys()].some(id=>!same(is.get(id),was.get(id))))units.add(keyOf(item));
  }
  return units;
}
