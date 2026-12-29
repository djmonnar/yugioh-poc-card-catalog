// How a saved value reads in Korean: the comparison, conflict tables and the change log share this writer, so a
// card list, a trait or a linked deck looks the same everywhere and no id, field key or JSON reaches the screen.
import {traitLines203,sharedTraitSource203} from './authoring203-trait-summary.js';
import {encounterPreview276} from './authoring276-encounter.js';
import {enumLabels307,fieldLabel307,paramLabel307,roleLabel307,roleName307} from './studio307-labels.js';

const list=value=>Array.isArray(value)?value:[];
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const number=value=>value.toLocaleString('ko-KR');
const NONE='없음',SINGLE=new Set(['starter_list','shop_rules','map_rules','meta_score','category_group_order']);
const LIMITS=new Set(['normal_limit','speed_limit','frozen_normal_limit','frozen_speed_limit']);

export const contentTitle307=(content,type=null)=>type==='event'?content?.title||content?.name||'':content?.management_title||content?.deck_name||content?.name||content?.title||content?.profile?.name||'';

// The name a person would use for one stored item; '' for the settings that exist only once.
export function entityName307(type,id,{find=()=>null,cardName=()=>null}={}){
  if(String(type).startsWith('card_'))return cardName(id)||`카드 ${id}`;
  if(type==='chapter_role')return roleName307(find(type,id),id);
  if(SINGLE.has(type))return '';
  return contentTitle307(find(type,id),type)||(type==='category'?String(id):'지금 목록에 없는 항목');
}

// Card names by number, or by catalog slot for related-card links. The catalog is read on first use only.
export function cardNamer307(cards=()=>[]){
  let names=null,slots=null;
  return (id,ref=null)=>{
    if(!names){names=new Map();slots=new Map();for(const row of cards?.()??[]){const name=row.name_ko||row.name;names.set(String(row.source_id),name);if(row.slot!=null)slots.set(row.slot,name);}}
    return (id==null?slots.get(ref?.slot):names.get(String(id)))??null;
  };
}

export function valueText307({find=()=>null,characters=[],cardName=()=>null,definitions=[]}={}){
  const people=list(characters.characters??characters).map(row=>({...row,profile:{...row.profile,...find('character',row.id)}}));
  const card=id=>cardName(id)||`카드 ${id}`,name=(type,id)=>entityName307(type,id,{find,cardName});
  const skills=rows=>traitLines203(rows,{definitions,cardName}).join('\n');
  const deckName=id=>contentTitle307(find('deck',id))||'지금 목록에 없는 덱';
  const cardId=ref=>ref?.source_id??ref?.internal_id??null;
  // One element of a stored list.
  function item(key,value){
    if(value==null)return NONE;
    if(key==='relic_ids')return name('relic',value);
    if(key==='group_ids')return name('category_group',value);
    if(key==='fixed_source_ids'||key==='sourceIds')return card(value);
    if(!object(value))return typeof value==='number'?number(value):String(value);
    if(cardId(value)!=null||value.slot!=null)return (cardId(value)!=null?card(cardId(value)):value.name_ko??cardName(null,value)??`${value.slot}번 카드`)+(Number.isSafeInteger(value.count)&&value.count>1?` ×${value.count}`:'');
    if(typeof value.kind==='string')return skills([value]);
    if(typeof value.profile_id==='string'&&Array.isArray(value.skills))return value.name||'특성 묶음';
    if(typeof value.deck_id==='string'){const who=value.encounter?.name??value.name,deck=deckName(value.deck_id);return who&&who!==deck?`${who} (${deck})`:deck;}
    return display('',value);
  }
  function display(key,value,{itemId=null,type=null}={}){
    if(value==null)return LIMITS.has(key)?'기본값':NONE;
    if(value==='')return NONE;
    if(key==='skills'||key==='traits')return skills(value)||NONE;
    if(key==='profile_id')return people.find(row=>row.profile_id===value)?.profile?.name??'지금 목록에 없는 캐릭터';
    if(key==='shared_character_id')return people.find(row=>row.id===value)?.profile?.name??'지금 목록에 없는 캐릭터';
    if(key==='shared_skill_profile_id')return people.flatMap(row=>row.profile.skill_profiles??[]).find(row=>row.profile_id===value)?.name??'지금 목록에 없는 특성 묶음';
    if(key==='representative_source_id')return card(value);
    if(key==='deck_id')return deckName(value);
    if(key==='role')return roleLabel307(value);
    if(key==='portrait'||key==='art_key'||String(value).startsWith('data:'))return '등록한 이미지';
    if(LIMITS.has(key))return value===-1?'제한 없음':value===0?'금지':`${value}장`;
    if(/_percent$/.test(key))return `${value}%`;
    if(key==='ownershipMode')return String(enumLabels307(key,[value])[0]);
    if(key==='params'&&object(value))return Object.entries(value).map(([name,amount])=>`${paramLabel307(name,itemId)} ${number(amount)}`).join('\n')||NONE;
    if(Array.isArray(value))return value.map(entry=>item(key,entry)).join(', ')||NONE;
    if(object(value))return Object.entries(value).map(([name,entry])=>`${fieldLabel307(name,type)} ${display(name,entry)}`).join('\n')||NONE;
    if(typeof value==='boolean')return value?'예':'아니요';
    if(typeof value==='number')return number(value);
    return String(value);
  }
  // One opponent of a chapter, with the LP, hand and traits it really gets there.
  function placement(entry,role){
    if(!entry)return '미배치';
    const encounter=entry.encounter??{},{label,stats,effective}=encounterPreview276(encounter,{content:role},people),source=sharedTraitSource203(encounter,people);
    return [deckName(entry.deck_id),label===encounter.name?label:[encounter.name,label].filter(Boolean).join(' · '),stats,entry.weight!=null?`${fieldLabel307('weight')} ${number(entry.weight)}`:'',
      source?.missing||source?.profileName,skills(effective.skills)].filter(Boolean).join('\n');
  }
  function starter(entry){
    if(!entry)return '미등록';
    return [entry.name,deckName(entry.deck_id),entry.start_loadout?display('start_loadout',entry.start_loadout):'기본 시작 설정'].filter(Boolean).join('\n');
  }
  return {card,deckName,name,item,display,placement,starter,skills};
}

// The writer for what the editor shows right now.
export function stateText307(state={},{entities=state.entities??state.bootstrap?.authoring?.entities??[],cards}={}){
  let rows=null;
  const find=(type,id)=>{rows??=new Map(list(entities).filter(row=>!row.deleted&&!String(row.entity_type).startsWith('card_')).map(row=>[`${row.entity_type}\n${row.entity_id}`,row.content]));return rows.get(`${type}\n${id}`)??null;};
  return valueText307({find,cardName:cardNamer307(cards),characters:state.bootstrap?.characters??state.gamePayload?.characters??state.bootstrap?.game?.characters??[],definitions:state.bootstrap?.capabilities?.trait_form?.kinds??[]});
}
