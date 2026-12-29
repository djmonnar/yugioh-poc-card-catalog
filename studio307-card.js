// The card window: what the owner changes most stands first, then the card's words, its related cards and its decks, each once.
import {withIcon307} from './studio307-ui.js';
import {cardValue307} from './studio307-cards.js';

const DISPLAY_FIELDS307=[['name','카드 이름','name',{type:'string',maxLength:100},'name_ko'],['english','영문 이름','name_english',{type:'string',maxLength:160},'name_en'],['description','카드 설명','description',{type:'string',multiline:true,maxLength:12000},'description_ko']];
// Older descriptions carry the line ends of the printed card. They are joined for reading only when every line is that short;
// numbered effects, bullets and finished sentences keep their own line, and the text being edited is never touched.
export function reflow307(value){
  const source=String(value??''),lines=source.split(/\r?\n/);if(lines.length<3||lines.some(line=>line.length>24))return source;
  return lines.reduce((text,line)=>text+(!text||!line.trim()||/(?:[.。)]|^)\s*$/.test(text)||/^[\s]*[①-⑳●◆▶※【\[]/.test(line)?(text?'\n':''):' ')+line,'');
}
export function cardFacts307(card){
  const monster=/몬스터/.test(card.type??''),known=value=>value!=null&&value!=='';
  return {line:[card.type,...(monster?[known(card.level)?`레벨 ${card.level}`:'',card.attribute,card.race]:[])].filter(known),
    values:monster&&known(card.atk)?[['공격력',card.atk],['수비력',card.def]].filter(([,value])=>known(value)):[]};
}

export function createCardWindow307(kit){
  const {document:doc,el,button,field,fold}=kit;
  function heading(card,{back,onBack,onClose}){
    const bar=el('div',null,'s307-card-bar'),head=el('div',null,'au-card-heading'),words=el('div',null,'s307-card-words'),line=el('p',null,'s307-facts'),facts=cardFacts307(card);
    if(back){const previous=button(back.name_ko,onBack,'s307-plain au-card-back198');withIcon307(doc,previous,'back',back.name_ko);previous.setAttribute('aria-label',`이전 카드 ${back.name_ko}`);bar.append(previous);}
    const close=button('닫기',onClose,'s307-plain au-dialog-close');withIcon307(doc,close,'close','닫기');bar.append(close);
    // The front is shown in full; a tap makes it large enough to read.
    const art=button('',()=>{const large=art.getAttribute('aria-pressed')!=='true';art.setAttribute('aria-pressed',String(large));head.dataset.large=String(large);},'s307-card-front');art.setAttribute('aria-label','카드 그림 크게 보기');art.setAttribute('aria-pressed','false');art.append(kit.picture(card,{full:true}));
    for(const part of facts.line)line.append(el('span',part));words.append(el('h2',card.name_ko),line);
    if(facts.values.length){const values=el('p',null,'s307-facts');for(const [label,value] of facts.values){const item=el('span',`${label} `);item.append(el('b',value));values.append(item);}words.append(values);}
    if(!kit.canEdit()){const state=kit.limitBadges(card,{includeUnrestricted:true});state.prepend(el('span',card.rarity,'au-rarity'));words.append(state);const labels=kit.categoryLabels(card);if(labels)words.append(labels);}
    head.append(art,words);return [bar,head];
  }
  // 등급, 제한, 판매, 보상: the same values, rules and drafts as the edit list.
  function values(card){
    const box=el('div',null,'s307-card-values'),rules=kit.rules(card),key=`card.${card.source_id}`,locked=card.rarity==='L'||rules.token;
    box.append(field('등급',card.rarity,{type:'string',enum:rules.rarities.map(row=>row.value),readOnlyValues:rules.rarities.filter(row=>row.disabled).map(row=>row.value)},value=>kit.patch('card_setting',card,value==='L'?{rarity:value,stock:false,draw_enabled:false}:{rarity:value}),`${key}.rarity`));
    if(!rules.token)for(const [name,label,current] of [['normal','일반 제한',card.normal_limit_setting],['speed','스피드 제한',card.speed_limit_setting]]){
      const options=rules.limits[name],shown=cardValue307(card,name,rules);if(!options)continue;
      box.append(field(label,current??null,{type:'integer',enum:options.map(row=>row.value),enumNames:options.map(row=>row.value==null&&!shown.set?`기본 ${shown.text}`:row.label)},value=>kit.patch('card_limit',card,{[`${name}_limit`]:value}),`${key}.limit.${name}_limit`));
    }
    box.append(field('상점 판매',card.stock,{type:'boolean',readOnly:locked},value=>kit.patch('card_setting',card,{stock:value}),`${key}.stock`),
      field('전투 보상',card.draw_enabled!==false,{type:'boolean',readOnly:locked},value=>kit.patch('card_setting',card,{draw_enabled:value}),`${key}.draw`));
    return box;
  }
  function categories(card){
    const box=el('fieldset',null,'au-form-group au-category-editor054 s307-card-tags'),key=`card.${card.source_id}.categories`,memory=kit.pickerMemory(key);box.append(el('legend','카테고리'));
    const picker=kit.picker(key,card.tags,next=>{const maximum=kit.maxTags();if(next.length>maximum)throw Error(`카테고리는 ${maximum}개까지 선택할 수 있습니다.`);return kit.patch('card_annotation',card,{tags:next});});
    const open=button('카테고리 고르기',()=>{memory.shown=!memory.shown;show();if(memory.shown)picker.root.querySelector('input')?.focus({preventScroll:true});},'s307-card-pick-tags'),show=()=>{picker.root.dataset.shown=String(Boolean(memory.shown));open.setAttribute('aria-expanded',String(Boolean(memory.shown)));withIcon307(doc,open,memory.shown?'close':'plus',memory.shown?'고르기 닫기':'카테고리 고르기');};
    show();box.append(picker.root,open);return box;
  }
  function words(card){
    const box=el('section',null,'s307-card-text'),description=el('p',null,'au-card-description'),lines=String(card.description_ko??'').split(/<br\s*\/?\s*>/i),official=kit.officialText(card),links=el('div',null,'s307-card-text-links');box.setAttribute('aria-label','카드 설명');
    if(lines.length===1)description.textContent=reflow307(lines[0]);else for(const [index,line] of lines.entries()){if(index)description.append(el('br'));description.append(el('span',line));}
    box.append(description);
    if(official){const link=el('a','공식 카드 텍스트','au-official-card-text212');link.setAttribute('href',official);link.setAttribute('target','_blank');link.setAttribute('rel','noopener noreferrer');links.append(link);}
    if(kit.canEdit()){
      const edit=el('details',null,'s307-fold'),open=el('summary','이름과 설명 고치기');edit.append(open);fold(edit,`card-text307:${card.source_id}`);
      open.addEventListener('click',()=>{if(!edit.open)doc.defaultView?.requestAnimationFrame?.(()=>box.scrollIntoView?.({block:'start'}));});
      for(const [name,label,wire,spec,own] of DISPLAY_FIELDS307)edit.append(field(label,card[own],spec,value=>kit.patch('card_display',card,{[wire]:value}),`card.${card.source_id}.${name}`));
      edit.append(el('p','설명을 바꾸어도 실제 효과 처리는 바뀌지 않습니다.','au-hint'));links.append(edit);
    }
    if(links.children.length)box.append(links);return box;
  }
  function related(card){
    const linksNow=()=>(kit.latest(card)??card).links,unlink=reference=>kit.patch('card_annotation',card,{links:linksNow().filter(item=>item.slot!==reference.slot||item.identity_key!==reference.identity_key)});
    const box=el('div',null,'s307-card-related'),section=kit.relations(card);if(section)box.append(section);
    if(kit.canEdit()){
      const edit=el('details',null,'s307-fold'),stale=card.links.filter(reference=>!kit.linked(reference));edit.append(el('summary','관련 카드 직접 연결'));fold(edit,`card-links307:${card.source_id}`);
      const own=el('div',null,'s307-own-links');for(const reference of card.links){const target=kit.linked(reference);if(!target)continue;const remove=button(`${target.name_ko} ×`,()=>unlink(reference));remove.setAttribute('aria-label',`${target.name_ko} 연결 제거`);own.append(remove);}
      if(own.children.length)edit.append(own);
      if(stale.length){edit.open=true;edit.append(el('p','사용할 수 없는 관련 카드 연결입니다. 이 연결을 제거하거나 대상 카드를 다시 선택해 주세요.','au-field-error'));for(const reference of stale)edit.append(button(`정보가 바뀐 관련 카드 · ${reference.slot}번 연결 제거`,()=>unlink(reference)));}
      kit.chooseCard(edit,null,linked=>{
        const links=linksNow(),maximum=kit.maxLinks();
        if(linked.source_id===card.source_id||links.some(reference=>reference.identity_key===linked.identity_key))return;
        if(links.length>=maximum)throw Error(`관련 카드는 ${maximum}개까지 연결할 수 있습니다.`);
        return kit.patch('card_annotation',card,{links:[...links,{slot:linked.slot,identity_key:linked.identity_key}]});
      },`card.${card.source_id}.related`,linked=>linked.source_id!==card.source_id);box.append(edit);
    }
    return box.children.length?box:null;
  }
  return {body(card,options){
    const root=el('div',null,'au-card-detail');root.append(...heading(card,options));
    if(kit.canEdit())root.append(values(card),categories(card));
    root.append(words(card));const links=related(card);if(links)root.append(links);root.append(kit.decks(card));
    const save=kit.saveBar(card);if(save)root.append(save);return root;
  }};
}
