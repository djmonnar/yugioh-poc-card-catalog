// What cannot be saved yet, found while editing. A wrong value keeps only its own item (and what leans on it) out
// of a save; everything else goes. The rules are the ones the store checks again before it sends anything.
import {validateAuthoringChange066} from './authoring066-validation.js?v=20261101-066';
import {draftScope068} from './authoring068-scope.js?v=20261103-071';
import {withCategories307} from './studio307-categories.js';

const list=value=>Array.isArray(value)?value:[];
export const itemKey307=({type,id})=>`${type}\n${id}`;

// Text that is no value yet (an empty number, a number outside its range) stays in its field and is no draft. The
// draft may still hold the last number that was fine on the way there, so the item waits until the field is right.
export function createTyped307({onChange=()=>{}}={}){
  const rows=new Map();
  return {
    get:key=>rows.get(key)??null,keys:()=>[...rows.keys()],entries:()=>[...rows],get size(){return rows.size;},
    set(key,row){const old=rows.get(key);if(old?.value===row.value&&old.message===row.message)return;rows.delete(key);rows.set(key,row);onChange();},
    delete(key){if(rows.delete(key))onChange();},
    clear(){if(!rows.size)return;rows.clear();onChange();}
  };
}

// The items a field belongs to, read from its edit key, and where its screen is. A value that also stands in a list
// ("list." in front of its key) is the same field.
export function fieldItems307(key,{entities=[],zonesOf=()=>[]}={}){
  const text=String(key),[head,id]=text.split('.');
  if(head==='card'){const kind=/^card\.\d+\.(?:name|english|description)$/.test(text)?'card_display':null;return kind?[{type:kind,id}]:[];}
  if(head==='lineup')return list(zonesOf(id)).map(zone=>({type:'chapter_role',id:zone,entryId:id}));
  if(head==='starter'){const row=entities.find(item=>item.entity_type==='starter_list'&&!item.deleted&&list(item.content?.entries).some(entry=>entry.starter_id===id));return row?[{type:'starter_list',id:row.entity_id,deckId:row.content.entries.find(entry=>entry.starter_id===id).deck_id}]:[];}
  if(head==='zone')return [{type:'chapter_role',id}];
  if(head==='category')return [{type:'category',id}];
  if(head==='group')return [{type:'category_group',id}];
  const at=head.indexOf(':');return at>0?[{type:head.slice(0,at),id:head.slice(at+1)}]:[];
}

// One wrong item each: the typed text first, because that is where the hand is, then the rules of the DB.
export function createDraftCheck307(){
  let last=null;const cards=new Map();
  // The list of starting decks is one item; the page to open is that of the deck whose settings are wrong.
  function wrongStarter(state,item){for(const entry of list(item.content?.entries))try{validateAuthoringChange066(state,item.type,item.id,{entries:[entry]},{operation:item.operation});}catch{return entry.deck_id;}return null;}
  function judge(state,item){
    const catalog=state.bootstrap?.catalog??state.gamePayload?.catalog??null,own=item.type.startsWith('card_'),mark=own?JSON.stringify([item.operation,item.content]):null,known=own?cards.get(itemKey307(item)):null;
    if(known&&known.mark===mark&&known.catalog===catalog)return known.issue;
    let issue=null;
    try{validateAuthoringChange066(state,item.type,item.id,item.fields,{operation:item.operation});}
    catch(error){const found=error.authoringIssue066;if(found)issue={type:item.type,id:item.id,fields:found.fields??[],message:found.message,...(found.entryId?{entryId:found.entryId}:{}),...(item.type==='starter_list'?{deckId:wrongStarter(state,item)}:{})};}
    if(own)cards.set(itemKey307(item),{mark,catalog,issue});return issue;
  }
  return function check(state,items,{typed=[],refused=null,zonesOf}={}){
    const waiting=items.filter(item=>item.dirty!==false&&!item.submitted),mark=JSON.stringify([waiting.map(item=>[item.type,item.id,item.operation,item.fields]),typed,refused]);
    if(last&&last.entities===state.entities&&last.bootstrap===state.bootstrap&&last.mark===mark)return last.issues;
    const issues=new Map();
    for(const [key,row] of typed)for(const item of fieldItems307(key,{entities:state.entities??[],zonesOf}))if(!issues.has(itemKey307(item)))issues.set(itemKey307(item),{...item,fields:[],key,label:row.label,message:row.message,typed:true});
    for(const item of waiting){if(issues.has(itemKey307(item)))continue;const issue=judge(state,item);if(issue)issues.set(itemKey307(item),issue);}
    if(refused&&!issues.has(itemKey307(refused))&&waiting.some(item=>item.type===refused.type&&item.id===refused.id))issues.set(itemKey307(refused),refused);
    for(const key of cards.keys())if(!waiting.some(item=>itemKey307(item)===key))cards.delete(key);
    last={entities:state.entities,bootstrap:state.bootstrap,mark,issues:[...issues.values()]};return last.issues;
  };
}
// One 편성 stands in several zones: they are one thing to fix.
export function issueCount307(issues){return new Set(issues.map(issue=>issue.key?`field ${issue.key}`:itemKey307(issue))).size;}

// Everything that cannot go yet: the wrong items and whatever would arrive at the DB without what it names.
export function waitingItems307(issues,items){
  const wrong=new Set(issues.map(itemKey307)),held=new Set(items.map(itemKey307).filter(key=>wrong.has(key)));if(!held.size)return held;
  const made=new Set(items.filter(item=>item.operation==='create'&&held.has(itemKey307(item))).map(itemKey307)),has=(type,id)=>made.has(itemKey307({type,id}));
  for(const item of items){
    if(held.has(itemKey307(item)))continue;
    const needs=withCategories307(draftScope068({scope:{id:item.id,types:[item.type]},items}),items),names=item.fields??{};
    if(needs.some(row=>wrong.has(itemKey307(row)))||item.type==='starter_list'&&list(names.entries).some(row=>has('deck',row.deck_id))||item.type==='category_group_order'&&list(names.group_ids).some(id=>has('category_group',id)))held.add(itemKey307(item));
  }
  return held;
}
// How a wrong field is found on its page: the start of its edit key, most exact first.
export function issueKeys307(issue){
  if(issue.key)return [issue.key,`list.${issue.key}`];
  const {type,id,fields=[],entryId}=issue,card=`card.${id}`;
  const own={card_setting:{rarity:`${card}.rarity`,stock:`${card}.stock`,draw_enabled:`${card}.draw`},card_limit:{normal_limit:`${card}.limit.normal_limit`,speed_limit:`${card}.limit.speed_limit`},card_display:{name:`${card}.name`,name_english:`${card}.english`,description:`${card}.description`},card_annotation:{tags:`${card}.categories`,links:`${card}.related`},category:{name:`category.${id}.name`},category_group:{name:`group.${id}.name`}}[type];
  if(type==='chapter_role')return entryId?[`lineup.${entryId}.skills`]:[`zone.${id}`];
  if(type==='starter_list')return [];
  return fields.map(field=>own?own[field]:`${type}:${id}.${field}`).filter(Boolean);
}
