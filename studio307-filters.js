// The card filter: one sheet that holds every condition, and the row of chips that shows what is on right now.
import {filterValues091} from './authoring091-search.js?v=20261106-091';
import {CATALOG_FLAGS170} from './authoring170-catalog.js';
import {SPELL_TRAP_SUBTYPES} from './card-subtypes.js?v=20261011-tags';
import {icon307} from './studio307-ui.js';
const unique=values=>[...new Set(values.filter(Boolean))];
const WIDE=['몬스터','마법','함정'],TIERS=['N','R','SR','UR','L'],ATTRIBUTES=['빛','어둠','땅','물','화염','바람','신'];
const limitName=value=>value==='unrestricted'?'제한 없음':value==='0'?'금지':`${value}장`;

const row=value=>[value,value];
export function facets307(cards){
  const held=unique(cards.map(card=>card.attribute)),monsters=unique(cards.map(card=>card.type)).filter(value=>value.includes('몬스터')).sort((a,b)=>a.localeCompare(b,'ko'));
  // Each entry is [value, name, short name on its button]. Two groups may set the same condition: 종류 and 몬스터 종류.
  return [
    {key:'type',label:'종류',values:WIDE.map(row)},
    {key:'tier',label:'등급',values:TIERS.map(row)},
    {key:'attribute',label:'속성',values:[...ATTRIBUTES.filter(value=>held.includes(value)),...held.filter(value=>!ATTRIBUTES.includes(value))].map(row)},
    {key:'limit',label:'일반 제한',values:['0','1','2','3'].map(value=>[value,limitName(value)])},
    {key:'speedLimit',label:'스피드 제한',values:['0','1','2','3','unrestricted'].map(value=>[value,limitName(value)])},
    {key:'status',label:'판매와 보상',values:[['stock','상점 판매'],['reward','전투 보상']]},
    {key:'race',label:'종족',values:unique(cards.map(card=>card.race)).sort((a,b)=>a.localeCompare(b,'ko')).map(row)},
    {key:'type',label:'몬스터 종류',values:monsters.map(value=>[value,value,value.replace(/ ?몬스터/,'').trim()||value])},
    {key:'subtype',label:'마법·함정 종류',values:Object.entries(SPELL_TRAP_SUBTYPES).flatMap(([kind,names])=>names.map(name=>[`${kind}:${name}`,`${name} ${kind}`]))}
  ];
}
const flip=(state,key,value)=>{const list=filterValues091(state[key]);state[key]=list.includes(value)?list.filter(item=>item!==value):[...list,value];};

// What is on, in the order of the sheet. Each entry knows how to take itself away.
export function activeFilters307(state,facets,{stat=null,flags=true}={}){
  const on=[];
  for(const key of unique(facets.map(facet=>facet.key)))for(const value of filterValues091(state[key])){
    const same=facets.filter(facet=>facet.key===key),name=same.flatMap(facet=>facet.values).find(entry=>entry[0]===value)?.[1]??value,label=same[0].label;
    on.push({text:['limit','speedLimit'].includes(key)?`${label} ${name}`:name,aria:`${label} ${name} 해제`,remove:()=>{state[key]=filterValues091(state[key]).filter(item=>item!==value);}});
  }
  for(const tag of state.tags??[])on.push({text:tag,aria:`카테고리 ${tag} 해제`,remove:()=>{state.tags=state.tags.filter(item=>item!==tag);}});
  for(const condition of stat?.api.list?.()??[])if(condition.summary)on.push({text:condition.summary,aria:`${condition.summary} 해제`,remove:()=>stat.api.remove(condition.field)});
  if(flags)for(const flag of filterValues091(state.flags170)){const name=CATALOG_FLAGS170.find(([key])=>key===flag)?.[1]??flag;on.push({text:name,aria:`${name} 해제`,flag,remove:()=>{state.flags170=filterValues091(state.flags170).filter(item=>item!==flag);}});}
  return on;
}

// ctx: {document,el,button,state,facets,stat,picker,flags,onChange,onReset,onClose}
export function createFilterView307({document:doc,el,button,state,facets,stat,picker,flags=true,onFlagOff=()=>{},onChange,onReset,onClose}){
  const chips=[],modes=[];let categories=null,done=null;
  const chip=(key,value,label,aria)=>{const b=button(label,()=>{flip(state,key,value);if(key==='flags170'&&!filterValues091(state.flags170).includes(value))onFlagOff(value);onChange();},'s307-choice');b.setAttribute('aria-label',aria);b.dataset.editKey=`filter307.${key}.${value}`;chips.push({b,key,value});return b;};
  const block=(label,...content)=>{const box=el('fieldset',null,'s307-facet');box.append(el('legend',label),...content);return box;};
  const choices=(...nodes)=>{const box=el('div',null,'s307-choices');box.append(...nodes);return box;};
  return {
    render(body,foot){
      chips.length=0;modes.length=0;
      for(const facet of facets)body.append(block(facet.label,choices(...facet.values.map(([value,name,short])=>chip(facet.key,value,short??name,`${facet.label} ${name}`)))));
      if(flags)body.append(block('살펴볼 카드',choices(...CATALOG_FLAGS170.map(([value,name,hint])=>{const b=chip('flags170',value,name,name);b.title=hint;return b;}))));
      const match=el('div',null,'s307-segment');match.setAttribute('role','group');match.setAttribute('aria-label','카테고리 포함 조건');
      for(const [value,name] of [['all','모두 포함'],['any','하나라도 포함']]){const b=button(name,()=>{state.categoryMatch=value;onChange();});modes.push({b,value});match.append(b);}
      categories=picker(state.tags,values=>{state.tags=values;onChange();});body.append(block('카테고리',match,categories.root),stat.root);
      done=button('',onClose,'au-primary');foot.append(button('필터 초기화',onReset),done);
    },
    refresh(total){
      for(const {b,key,value} of chips)b.setAttribute('aria-pressed',String(filterValues091(state[key]).includes(value)));
      for(const {b,value} of modes)b.setAttribute('aria-pressed',String(state.categoryMatch===value));
      categories?.setSelected(state.tags);if(done)done.textContent=total?`${total.toLocaleString('ko-KR')}종 보기`:'맞는 카드가 없습니다';
    }
  };
}

export function renderChips307({document:doc,el,button,host,active,onChange,onReset}){
  host.replaceChildren();host.hidden=!active.length;if(host.hidden)return;
  for(const item of active){const b=button(item.text,()=>{item.remove();onChange(item);},'s307-chip');b.setAttribute('aria-label',item.aria);b.append(icon307(doc,'close',16));host.append(b);}
  if(active.length>1)host.append(button('필터 초기화',onReset,'s307-chip-reset'));
}
