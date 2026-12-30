import {builderSearchText} from './ai-deck-filters.js?v=20261012-filters122';
import {deckChecker041} from './authoring041-decks.js?v=20261028-043';
import {createEditingGuard041} from './authoring041-editing.js?v=20261031-060';
import {cardLimitBadges044} from './authoring044-limits.js?v=20261029-044';
import {renderMap307} from './studio307-map.js';
import {createSheet307} from './studio307-ui.js';
import {createCardWindow307} from './studio307-card.js';
import {createCardsScreen307} from './studio307-cards.js';
import {ITEM_TYPES307} from './studio307-place.js';
import {createList307} from './studio307-list.js';
import {createTraits307} from './studio307-traits.js';
import {createLineups307} from './studio307-lineups.js';
import {deckCards307,lineupOf307,lineups307,zoneFilter307,zones307} from './studio307-lineup.js';
import {createDecks307} from './studio307-decks.js';
import {createItems307} from './studio307-items.js';
import {createCategoryPicker054} from './authoring054-categories.js?v=20261031-060';
import {createCategoriesScreen307} from './studio307-categories.js';
import {completeCharacterTraits065} from './authoring065-errors.js?v=20261101-065';
import {completeEventText066} from './authoring066-validation.js?v=20261101-066';
import {enumLabels307,fieldLabel307,paramLabel307} from './studio307-labels.js';
import {stateText307} from './studio307-values.js';
import {draftScope068} from './authoring068-scope.js?v=20261103-071';
import {createTyped307,issueKeys307} from './studio307-check.js';
import {portraitUrl081} from './authoring081-assets.js?v=20261105-082';
import {sortCards091} from './authoring091-search.js?v=20261106-091';
import {deckDeletionChanges153,deckDeletionPlan174,deckDeletionSteps174,openDeckDeletion307} from './authoring153-deck-delete.js';
import {cardDeckUsages172,deckHref172} from './authoring172-card-decks.js';import {cardRelations198,cardHref198} from './authoring198-card-relations.js';import {CATALOG_PARAMS170,thumbnailUrl170} from './authoring170-catalog.js';
import {createHistoryScreen307} from './studio307-history.js';
import {freezeDeep307} from './authoring307-frozen.js';

export const AUTHORING_SECTIONS039=[['cards','카드 도감'],['categories','카테고리'],['decks','덱'],['chapters','장별 편성'],['map','맵 분포'],['starters','시작 덱'],['characters','캐릭터'],['relics','유물'],['events','이벤트'],['shop','상점'],['packs','카드팩'],['balance','점수·보상'],['recovery','이전 자료'],['history','변경 이력']];
const clone=structuredClone,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),text=v=>String(v??'');
const RACES039=['전사족','마법사족','천사족','악마족','언데드족','기계족','물족','화염족','암석족','비행야수족','식물족','곤충족','번개족','드래곤족','야수족','야수전사족','공룡족','어류족','해룡족','파충류족','사이킥족','환신야수족','창조신족','환룡족','사이버스족','환상마족'];
const ATTR039={1:'땅',2:'물',4:'화염',8:'바람',16:'빛',32:'어둠',64:'신'};
export const entityKey039=(type,id)=>`${type}:${id}`;
export function entities039(state){let rows=state.entities??state.bootstrap?.authoring?.entities??[];if(rows instanceof Map)rows=[...rows.values()];if(Array.isArray(rows)&&rows.length){if(state.canEdit===false&&rows.every(row=>['category_group','category_group_order'].includes(row.entity_type)))return [...publicEntities039(state),...rows];return rows;}if(state.canEdit===false)return publicEntities039(state);return [];}
// (307) A guest's rows are derived from the loaded response. The store shares one frozen view of a response until the
// next one arrives, so derive the rows once per view; every tile, list and dialog asks for them. States that are not
// frozen (fixtures and tools may still edit them) are derived afresh each time.
const guestRows307=new WeakMap();
export function publicEntities039(state){
  const boot=state.bootstrap;
  if(!boot||!Object.isFrozen(boot)||state.gamePayload!=null&&state.gamePayload!==boot.gamePayload||state.authoring044&&!boot.authoring044)return derivePublicEntities039(state);
  let rows=guestRows307.get(boot);if(!rows)guestRows307.set(boot,rows=freezeDeep307(derivePublicEntities039(state)));return rows;
}
function derivePublicEntities039(state){
  const game=state.gamePayload??state.bootstrap?.gamePayload??state.bootstrap?.game??{},rows=[],catalog=state.bootstrap?.catalog?.cards??game.catalog?.cards??game.catalog??[],bySource=new Map((Array.isArray(catalog)?catalog:[]).map(c=>[sourceId039(c),c]));
  const add=(entity_type,entity_id,content)=>rows.push({entity_type,entity_id,version:0,content,state:'saved',issues:[]});
  const refs=list=>{const counts=new Map();for(const id of list??[])counts.set(id,(counts.get(id)||0)+1);return [...counts].flatMap(([source_id,count])=>bySource.has(source_id)?[{source_id,identity_key:bySource.get(source_id).identity_key,count}]:[]);};
  const graph=state.bootstrap?.authoring044??state.authoring044;if(graph?.schema===1){for(const row of [...(graph.decks??[]),...(graph.chapter_roles??[]),...(graph.starter_list?[graph.starter_list]:[])])if(row&&!row.deleted&&row.content)rows.push({...(Object.isFrozen(row)&&Object.isFrozen(row.content)?row:clone(row)),version:0,state:'saved',issues:[]});}else{
  for(const d of game.opponents?.opponents??[])add('deck',d.id,{name:d.name,deck_name:d.deckName,profile_id:d.profileId,art_key:d.artKey,banlist_enabled:d.banlistEnabled,main:refs(d.main),extra:refs(d.extra),lp_bonus:d.lpBonus,opening_draw_bonus:d.openingDrawBonus,skills:d.skills??[]});
  for(const chapter of game.opponents?.chapters??[])for(const role of ['battle','elite','boss'])if(chapter[role])add('chapter_role',`${chapter.chapter}:${role}`,{chapter:chapter.chapter,role,lp_bonus:chapter[role].lpBonus,entries:chapter[role].entries.map(r=>({deck_id:r.opponentId,weight:r.weight}))});
  const starters=[];for(const s of game.starters?.starters??[]){const id=`public-starter-${s.id}`;add('deck',id,{name:s.name,deck_name:s.name,profile_id:'yugi',art_key:'',banlist_enabled:true,main:refs(s.main),extra:refs(s.extra),lp_bonus:0,opening_draw_bonus:0,skills:[]});starters.push({starter_id:s.id,name:s.name,deck_id:id});}if(starters.length)add('starter_list','main',{entries:starters});}
  for(const r of game.content022?.relics??[])add('relic',r.id,r);for(const e of game.content022?.events??[])add('event',e.id,e);if(game.shop_rules)add('shop_rules','main',game.shop_rules);if(state.bootstrap?.mapRules052)add('map_rules','main',state.bootstrap.mapRules052.config);if(game.meta017?.config)add('meta_score','main',game.meta017.config);for(const p of game.meta017?.packs??[])add('meta_pack',p.id,p);for(const c of game.characters??[])add('character',c.id,c.profile);return rows;
}
export function sourceId039(card){const id=card?.source_id??card?.sourceId??card?.internal_id;return Number.isSafeInteger(id)&&id>=0?id:null;}
export function fieldValue039(value,path,next){const parts=Array.isArray(path)?path:[path];if(!parts.length||parts.some(k=>['__proto__','prototype','constructor'].includes(k)))throw Error('편집할 항목을 확인해 주세요.');const result=clone(value),first=parts[0];let node=result;for(const k of parts.slice(0,-1)){if(!node[k]||typeof node[k]!=='object'||Array.isArray(node[k]))node[k]={};node=node[k];}node[parts.at(-1)]=next;return {[first]:result[first]};}
import {packCard,packAliases,officialCardText} from './registry.js';
import {canonicalPositionCategory212,canonicalPositionCategories212} from './authoring131-category-aliases.js?v=20261126-position-taxonomy212';

const cardOverrides039=new Set(['card_display','card_setting','card_annotation','card_limit']);
const catalogProjections039=new WeakMap();
export function normalizeCatalog039(state){
  const boot=state.bootstrap??{},game=state.gamePayload??boot.game_payload??boot.game??{},raw=boot.catalog?.cards??boot.catalog??game.catalog?.cards??game.catalog??[],rows=Array.isArray(raw)?raw:[],overrides=entities039(state).filter(e=>cardOverrides039.has(e.entity_type)),lookup=new Map();
  const prior=Object.isFrozen(rows)?catalogProjections039.get(rows):null;
  if(prior?.overrides&&prior.overrides.length===overrides.length&&overrides.every((o,i)=>o===prior.overrides[i]))return prior.cards;
  const signature=Object.isFrozen(rows)?JSON.stringify(overrides.map(({entity_type,entity_id,content})=>[entity_type,entity_id,content])):null;
  if(signature!==null){const cached=catalogProjections039.get(rows);if(cached?.signature===signature)return cached.cards;}
  for(const e of overrides){const id=sourceId039(e.content)??(/^\d+$/.test(e.entity_id)?Number(e.entity_id):null);if(id!==null)lookup.set(entityKey039(e.entity_type,id),e.content);}
  const normalized=rows.map(raw=>{const id=sourceId039(raw);if(id===null)throw Error('카드 자료의 번호가 올바르지 않습니다.');const display=lookup.get(entityKey039('card_display',id))??{},setting=lookup.get(entityKey039('card_setting',id))??{},annotation=lookup.get(entityKey039('card_annotation',id))??{},limit=lookup.get(entityKey039('card_limit',id))??{};
    const metadata=packCard(id,raw.identity_key),maximumNormalLimit=metadata?.maximumNormalLimit??(raw.token===true?0:undefined),fixedToken=maximumNormalLimit===0;
    const inherited=(key,frozen,fallback)=>{if(!own(limit,key))return fallback;if(limit[key]!==null)return limit[key];if(!own(limit,frozen))throw Error('카드 제한의 기본 자료를 다시 확인해 주세요.');return limit[frozen];};
    const storedNormalLimit=inherited('normal_limit','frozen_normal_limit',raw.normal_limit??raw.deck_limit??raw.maxCopies??3);
    const normalLimit=maximumNormalLimit==null?storedNormalLimit:Math.min(maximumNormalLimit,storedNormalLimit),speedLimit=inherited('speed_limit','frozen_speed_limit',raw.speed_limit??null);
    const numeric=raw.native_type??(typeof raw.type==='number'?raw.type:0),spell=Boolean(numeric&2),kind=raw.type_name??(typeof raw.type==='string'?raw.type:numeric&1?numeric&0x40?'융합 몬스터':numeric&0x80?'의식 몬스터':numeric&0x20?'효과 몬스터':'일반 몬스터':spell?'마법':numeric&4?'함정':'특수 카드');
    const subtype=raw.subtype??(numeric&1?'':spell?numeric&0x10000?'속공':numeric&0x20000?'지속':numeric&0x40000?'장착':numeric&0x80000?'필드':numeric&0x80?'의식':'일반':numeric&0x100000?'카운터':numeric&0x20000?'지속':'일반');
    const image=metadata?.image??raw.image_url??raw.image??raw.imageUrl??(id>=2390&&id<=2419?`assets/native035/cards/${id}.jpg`:raw.web_slot?`assets/cards/${String(raw.web_slot).padStart(4,'0')}.webp`:'');
    const aliases=packAliases(metadata,display.search_aliases??raw.search_aliases??raw.searchAliases,[raw.name??raw.name_ko,raw.name_english??raw.nameEnglish??raw.name_en]);
    const card={...raw,rarity:setting.rarity??raw.rarity,stock:fixedToken?false:setting.stock??raw.stock,draw_enabled:fixedToken?false:setting.draw_enabled??raw.draw_enabled,source_id:id,internal_id:id,slot:raw.web_slot??raw.slot,identity_key:raw.identity_key,name_ko:display.name??raw.name??raw.name_ko,name_en:display.name_english??raw.name_english??raw.nameEnglish??raw.name_en,description_ko:display.description??raw.description??raw.description_ko,type:kind,subtype,race:typeof raw.race==='number'?RACES039.find((_,i)=>raw.race===2**i)??'':raw.race,attribute:ATTR039[raw.attribute]??raw.attribute,atk:raw.attack??raw.atk,def:raw.defense??raw.def,deck_limit:normalLimit,speed_limit:speedLimit,tags:annotation.tags??raw.categories??raw.tags??[],links:annotation.links??raw.links??[],special:fixedToken||raw.token===true||raw.playable===false,image,search_aliases:aliases};
    card.tags=canonicalPositionCategories212(card.tags);
    card.normal_limit_setting=own(limit,'normal_limit')?limit.normal_limit:raw.normal_limit??null;card.speed_limit_setting=own(limit,'speed_limit')?limit.speed_limit:raw.speed_limit??null;if(card.speed_limit===-1)card.speed_limit=null;card.reward_eligible=!fixedToken&&(raw.reward_eligible??card.rarity!=='L');card.searchText=[builderSearchText(card),...card.search_aliases,card.code,card.name_ko?.replaceAll('앤틱','엔틱'),...card.tags].join(' ').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');return card;});const limits=new Map();for(const c of normalized){const family=c.alias||c.code||c.source_id;limits.set(family,Math.min(limits.get(family)??3,c.deck_limit));}for(const c of normalized){c.effective_normal_limit=limits.get(c.alias||c.code||c.source_id);c.effective_copy_limit=c.speed_limit===0?0:c.effective_normal_limit;}
  projected276.add(normalized);
  if(signature!==null)catalogProjections039.set(rows,{signature,cards:normalized,overrides:overrides.every(e=>Object.isFrozen(e)&&Object.isFrozen(e.content))?overrides:null});
  return normalized;
}
export function nativeExtra039(card){const type=card.native_type??card.nativeType035??card.native?.type;if(Number.isSafeInteger(type))return Boolean(type&(0x40|0x2000|0x800000|0x4000000));return ['융합 몬스터','싱크로 몬스터','엑시즈 몬스터','링크 몬스터'].includes(card.type);}
const projected276=new WeakSet(),cardLookup276=new WeakMap();
function deckRules276(cards){
  let rules=cardLookup276.get(cards);
  if(!rules){
    const index=new Map(),familyLimits=new Map();
    for(const c of cards){
      index.set(sourceId039(c),c);
      const family=c.alias||c.code||c.source_id;
      familyLimits.set(family,Math.min(familyLimits.get(family)??3,c.deck_limit??3));
    }
    rules={index,familyLimits};
    if(projected276.has(cards))cardLookup276.set(cards,rules);
  }
  return rules;
}
export function changeDeckCard039(deck,card,delta,cards){
  if(![1,-1].includes(delta)||sourceId039(card)===null||card.special||card.token||card.playable===false)throw Error('이 카드는 덱에 넣을 수 없습니다.');
  const next=clone(deck),zone=nativeExtra039(card)?'extra':'main',id=sourceId039(card),rows=next[zone]??(next[zone]=[]),current=rows.find(r=>r.source_id===id);
  if(delta<0){if(!current)return next;current.count--;if(!current.count)next[zone]=rows.filter(r=>r!==current);}else if(current)current.count++;else rows.push({source_id:id,identity_key:card.identity_key,count:1});
  const {index,familyLimits}=deckRules276(cards),totals=new Map(),speedTotals=new Map();let main=0,extra=0;
  for(const z of ['main','extra'])for(const r of next[z]??[]){const c=index.get(r.source_id);if(!c||c.identity_key!==r.identity_key||nativeExtra039(c)!==(z==='extra')||!Number.isSafeInteger(r.count)||r.count<1||r.count>3)throw Error('카드의 종류와 매수를 확인해 주세요.');const family=c.alias||c.code||c.source_id;totals.set(family,(totals.get(family)||0)+r.count);if(totals.get(family)>3)throw Error('같은 이름의 카드는 합계 3장까지 넣을 수 있습니다.');if(z==='main')main+=r.count;else extra+=r.count;}
  if(next.banlist_enabled){for(const [family,total] of totals)if(total>familyLimits.get(family))throw Error('같은 이름 카드의 제한 매수를 확인해 주세요.');for(const z of ['main','extra'])for(const r of next[z]??[]){const c=index.get(r.source_id);if(c.speed_limit===0)throw Error('금지 카드는 카드 제한을 적용한 덱에 넣을 수 없습니다.');if(c.speed_limit>0)speedTotals.set(c.speed_limit,(speedTotals.get(c.speed_limit)||0)+r.count);}for(const [maximum,total] of speedTotals)if(total>maximum)throw Error(`제한 ${maximum} 카드들의 합계는 ${maximum}장까지입니다.`);}
  if(main>30||extra>15)throw Error('메인 덱은 30장, 엑스트라 덱은 15장까지 넣을 수 있습니다.');return next;
}
export function validateInput039(spec,input){
  if(spec.type==='boolean')return Boolean(input);
  if(spec.enum){if(!spec.enum.includes(input))throw Error('목록에서 값을 선택해 주세요.');return input;}
  if(spec.type==='integer'||spec.type==='number'){if(input===''||input===null)throw Error('숫자를 입력해 주세요.');const value=Number(input);if(!Number.isFinite(value)||spec.type==='integer'&&!Number.isSafeInteger(value)||spec.minimum!=null&&value<spec.minimum||spec.maximum!=null&&value>spec.maximum)throw Error(`${spec.minimum??'최솟값'}~${spec.maximum??'최댓값'} 범위를 확인해 주세요.`);if(spec.zeroOrMinimum!=null&&value!==0&&value<spec.zeroOrMinimum)throw Error(`0 또는 ${spec.zeroOrMinimum} 이상의 값을 입력해 주세요.`);return value;}
  const value=text(input);if(spec.maxLength!=null&&value.length>spec.maxLength)throw Error(`${spec.maxLength}자 이내로 입력해 주세요.`);if(spec.minLength!=null&&value.length<spec.minLength)throw Error('내용을 입력해 주세요.');return value;
}
export function formSchema039(state,entity){
  const cap=state.bootstrap?.capabilities??{},defs=cap.entities?.[entity.entity_type]?.fields??{},properties={};
  for(const [key,d] of Object.entries(defs)){
    if(key==='id'||entity.entity_type==='deck'&&key==='representative_source_id')continue;
    let spec={title:fieldLabel307(key,entity.entity_type)};
    if(['text','multiline'].includes(d.type))spec={...spec,type:'string',maxLength:entity.entity_type==='character'&&key==='portrait'?Math.min(d.max??1000,1000):d.max??6000,minLength:['card_display','event'].includes(entity.entity_type)&&key==='name'?Math.max(d.min??0,1):d.min??0,multiline:d.type==='multiline'};
    else if(d.type==='enum')spec={...spec,type:'string',enum:d.values,enumNames:enumLabels307(key,d.values)};
    else if(d.type==='integer')spec={...spec,type:'integer',minimum:d.min,maximum:d.max,...(entity.entity_type==='deck'&&key==='lp_bonus'?{zeroOrMinimum:100,description:'0 또는 100~8,000 LP'}:{})};
    else if(d.type==='nullable_integer')spec={...spec,type:'string',enum:[null,...Array.from({length:d.max-d.min+1},(_,i)=>d.min+i)],enumNames:['기본값',...Array.from({length:d.max-d.min+1},(_,i)=>d.min+i===-1?'제한 없음':d.min+i===0?'금지':`${d.min+i}장`)]};
    else if(d.type==='boolean')spec={...spec,type:'boolean'};
    else if(d.type==='bounded_parameters'){const group=entity.entity_type==='relic'?'relics':'events',bounds=cap.form?.[group]?.find(r=>r.id===entity.entity_id)?.bounds??{};spec={...spec,type:'object',properties:Object.fromEntries(Object.entries(bounds).map(([k,b])=>[k,{title:paramLabel307(k,entity.entity_id),type:'integer',minimum:b.min,maximum:b.max}]))};}
    else if(['source_refs','shop_card_refs'].includes(d.type))spec={...spec,type:'array',widget:'card_sources',maxItems:typeof d.max==='number'?d.max:undefined,maxItemsFrom:typeof d.max==='string'?d.max:undefined,filter:d.type==='shop_card_refs'?'shop':entity.entity_type==='meta_pack'?'pack':null};
    else if(['compiled_skills','compiled_character_skills','compiled_character_skill_profiles'].includes(d.type))spec={...spec,type:'array',widget:'skills',maxItems:d.max??24,variant:d.type};
    else continue;
    properties[key]=spec;
  }
  return {type:'object',properties};
}

export function createAuthoringPanels039({document:doc=globalThis.document,onChange,onNavigate=()=>{},onError=()=>{},onUpload=null,onRecoveryRead=null,onSaveDrafts060=null,onResolveDrafts060=null,getLatestState068=null,onStageMany071=null,onDeleteDecks153=null,onCancelDrafts174=null,onPlace307=()=>{},onEditingChange=()=>{},history170=null,historyDb171=null,catalogUrl170=null,onGroup170=run=>run(),onDownload170=null,typed307=createTyped307(),saved307=null,onReverse307=null,onOpenItem307=()=>{}}={}){
  // Bulk selection and image/recent-change lookups live for this panel instance only.
  let relationTrail198=[];
  const missingImages170=new Set();
  const selected=new Map(),filters=new Map(),categoryStates054=new Map();let dialog=null,refreshCardSave307=()=>{},issues307=[],marked307=[],currentState=null,currentCards=[],currentRoot=null,refreshCatalog041=null,quantityEdit276=null,painting307=false;
  // The card screen and the deck builder's card pool are one module; it reaches the panel only through these.
  const sheet307=createSheet307({document:doc,onError}),traitSheet307=createSheet307({document:doc,onError});
  const here307=()=>doc.defaultView?.location?.href??doc.location?.href??'https://studio.invalid/index.html';
  const history307=createHistoryScreen307({document:doc,el,button,db:historyDb171,source:history170,saved:saved307,getState:()=>currentState,getCards:()=>currentCards,getHref:here307,text:()=>stateText307(currentState,{cards:()=>currentCards}),open:onOpenItem307,onReverse:onReverse307,onError,
    onShowCards:sha=>{cards307.forgetRecent(sha);cards307.open({flags170:['recent'],recent170:sha});return onNavigate('cards',null,{top:true});}});
  let categoryCountState307=null,categoryCount307=null,categoryIndexState307=null,categoryIndex307=null,baseRulesState307=null,baseRules307=null;
  const cards307=createCardsScreen307({document:doc,el,button,sheet:sheet307,onError,history:history170,missingImages:missingImages170,
    cards:()=>currentCards,entities:()=>entities039(currentState),canEdit:()=>currentState?.canEdit===true,writeState:()=>currentState.writeState,localIssue:()=>currentState.localValidation066,
    readUrl:()=>catalogUrl170?.read?.(),writeUrl:state=>catalogUrl170?.write?.(state),redraw:()=>refreshCatalog041?.(),openCard:card=>openCard(card),picture,limitBadges,quantity:deckQuantity046,cardFacts:deckMonsterStats,
    liveDeck:deck=>entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===deck.entity_id)??deck,cardPatch,onGroup:run=>onGroup170(run),bind:control=>editing041.bind(control),
    picker:categoryPicker054,categoryRows:categoryRows054,categoryLabels:cardCategoryLabels049,categoryNames:categoryNames307,categoryName:categoryName307,rules:cardRules307,baseRules:cardBaseRules307,
    rarities:()=>cardBaseRules307().rarities,maxTags:()=>currentState.bootstrap?.capabilities?.entities?.card_annotation?.fields?.tags?.max??12});
  const cardWindow307=createCardWindow307({document:doc,el,button,field,fold:bindFoldState,picture,limitBadges,chooseCard,rules:cardRules307,patch:cardPatch,canEdit:()=>currentState?.canEdit===true,
    categoryLabels:cardCategoryLabels049,officialText:card=>officialCardText(card.code),relations:cardRelationsSection198,decks:cardDecks172,saveBar:cardSaveBar307,
    picker:categoryPicker054,pickerMemory:key=>{if(!categoryStates054.has(key))categoryStates054.set(key,{});return categoryStates054.get(key);},
    latest:card=>currentCards.find(item=>item.source_id===card.source_id),linked:reference=>currentCards.find(item=>item.slot===reference.slot&&item.identity_key===reference.identity_key),
    maxTags:()=>currentState.bootstrap?.capabilities?.entities?.card_annotation?.fields?.tags?.max??12,maxLinks:()=>currentState.bootstrap?.capabilities?.entities?.card_annotation?.fields?.links?.max??20});
  const canDo307=type=>currentState?.canEdit===true&&currentState.bootstrap?.capabilities?.entities?.[type]?.operations?.includes('patch')===true,manualItem307=(type,id)=>currentState?.manualDrafts060?.items?.find(item=>item.type===type&&item.id===id);
  const categories307=createCategoriesScreen307({document:doc,el,button,field,sheet:sheet307,onError,bind:control=>editing041.bind(control),busy:node=>editing041.isPressing()||Boolean(node&&editing041.isComposing(node)),newId:()=>`category-group-${globalThis.crypto.randomUUID()}`,
    owner:()=>currentState.user?.id??(currentState.canEdit?'editor':'public'),canEdit:()=>currentState?.canEdit===true,canGroup:()=>canDo307('category_group'),canOrder:()=>canDo307('category_group_order')&&Boolean(categoryGroupOrder056()),
    groups:()=>entities039(currentState).filter(row=>row.entity_type==='category_group'&&!row.deleted),order:categoryGroupOrder056,counts:categoryCounts307,stored:row=>storedCategory307(row.name),
    categories:()=>{const rows=categoryEntities212();return (rows.length||currentState.canEdit?rows.map(row=>({id:row.entity_id,name:row.content.name,archived:row.content.archived===true,draft:row.localDraft060===true,created:manualItem307('category',row.entity_id)?.operation==='create'})):categories().map(({name})=>({id:name,name})));},
    nameLimit:()=>formSchema039(currentState,{entity_type:'category'}).properties.name?.maxLength??40,created:(type,id)=>manualItem307(type,id)?.operation==='create',drafted:(type,id)=>Boolean(manualItem307(type,id)),
    stage:(type,id,fields,operation='patch')=>onChange(type,id,fields,{operation}),group:run=>onGroup170(run),cancel:keys=>onCancelDrafts174?.(keys),
    untag:name=>{for(const row of entities039(currentState))if(row.entity_type==='card_annotation'&&row.localDraft060&&row.content.tags?.includes(name))onChange('card_annotation',row.entity_id,{tags:row.content.tags.filter(tag=>tag!==name)},{operation:'patch'});},
    openCards:name=>{cards307.open({tags:[name]});return onNavigate('cards',null,{top:true});}});
  // A metadata ACK may rebuild this surface while its category editor is far
  // down the page. Capture the current position at render time, after the IME
  // guard has released it, rather than at the earlier network request.
  function scrollSnapshot056(root){
    const nodes=new Set();for(let node=root;node;node=node.parentElement??node.parentNode)nodes.add(node);
    for(const node of [doc.scrollingElement,doc.documentElement,doc.body,dialog?.open?dialog:null])if(node)nodes.add(node);
    return [...nodes].filter(node=>typeof node.scrollTop==='number'||typeof node.scrollLeft==='number').map(node=>({node,top:node.scrollTop??0,left:node.scrollLeft??0}));
  }
  function restoreScroll056(rows){for(const {node,top,left} of rows)if(node.isConnected!==false){node.scrollTop=top;node.scrollLeft=left;}}
  const editing041=createEditingGuard041({document:doc,getRoots:()=>[currentRoot,dialog?.open?dialog:null,sheet307.key?sheet307.root:null,traitSheet307.key?traitSheet307.root:null].filter(Boolean),onEditingChange});
  function mapPanel307(host){
    const find=rows=>(rows??[]).find(row=>row.entity_type==='map_rules'&&row.entity_id==='main'&&!row.deleted),live=find(entities039(currentState)),stored=find(currentState.bootstrap?.authoring?.entities)??(live?.pending||live?.localDraft060?null:live);
    title(host,'맵 분포');
    renderMap307({host,el,saved:stored?.content??currentState.bootstrap?.mapRules052?.config??null,draft:live?.content,canEdit:currentState.canEdit===true,
      canWrite:currentState.canEdit===true&&Boolean(live)&&currentState.bootstrap?.capabilities?.entities?.map_rules?.operations?.includes('patch')===true,
      editKey:entityKey039('map_rules','main'),onStage:fields=>onChange('map_rules','main',fields,{operation:'patch'}),onError,bindControl:control=>editing041.bind(control)});
  }
  // Where the fields of one item stand: its own window or sheet, or the page.
  const issueRoot307=(type,id)=>type.startsWith('card_')?dialog?.open&&dialog.dataset.source===String(id)?dialog:null:/^category(_group)?$/.test(type)?sheet307.key?sheet307.root:null:currentRoot;
  function issueFields307(issue,root=issueRoot307(issue.type,issue.id)){
    const keys=issueKeys307(issue),nodes=[...root?.querySelectorAll('[data-edit-key]')??[]].filter(node=>node.matches('input,select,textarea')&&node.type!=='search'),exact=nodes.filter(node=>keys.includes(node.dataset.editKey)),parts=nodes.filter(node=>keys.some(key=>node.dataset.editKey.startsWith(`${key}.`)));
    // One stored field can be several numbers: the message says which one it means.
    return [...exact,...(issue.message?parts.filter(node=>issue.message.includes(node.getAttribute('aria-label'))):parts)];
  }
  // Marks what the rules of the DB refuse, where it stands. Text that is no value yet marks itself while it is typed.
  function mark307(issues=[]){
    for(const undo of marked307)undo();marked307=[];issues307=issues;refreshCardSave307();
    for(const issue of issues){
      if(issue.typed||issue.type==='map_rules')continue;
      const fields=issueFields307(issue),alone=fields.length===1?fields[0].closest('.au-field')?.querySelector('.au-field-error'):null;
      for(const node of fields){node.setAttribute('aria-invalid','true');marked307.push(()=>node.setAttribute('aria-invalid','false'));}
      if(alone){alone.textContent=issue.message;marked307.push(()=>{if(alone.textContent===issue.message)alone.textContent='';});continue;}
      const place=fields[0]?.closest('.s307-pairs')??issuePage307(issue);if(!place)continue;
      const note=el('p',issue.message,'au-field-error s307-issue');if(fields.length)place.parentElement.insertBefore(note,place);else place.insertBefore(note,place.children[0]??null);marked307.push(()=>note.remove());
    }
  }
  // The open page of an item whose wrong part has no field of its own.
  function issuePage307({type,id,entryId=null,deckId=null}){
    const at=currentState?.section,open=selected.get(at),find=name=>currentRoot?.querySelector(name)??null;
    if(type.startsWith('card_'))return issueRoot307(type,id)?.querySelector('.s307-card-values')??null;
    if(type==='deck')return at==='decks'&&open===id?find('.s307-part'):null;
    if(type==='starter_list')return at==='decks'&&open===deckId?find('.s307-part-starter'):null;
    if(type==='chapter_role')return entryId&&selected.get('lineup')===entryId?find('.s307-place'):null;
    if(type==='shop_rules'||type==='meta_score')return find('.s307-form');
    return ITEM_TYPES307[at]===type&&open===id?find('.s307-detail'):null;
  }
  function el(tag,value,cls){const n=doc.createElement(tag);if(value!=null)n.textContent=text(value);if(cls)n.className=cls;return n;}
  function button(label,fn,cls=''){const b=el('button',label,cls);b.type='button';b.onclick=()=>{try{Promise.resolve(fn()).catch(onError);}catch(e){onError(e);}};return b;}
  function patch(entity,fields,operation='patch'){if(!currentState.canEdit)throw Error('편집 계정으로 로그인해 주세요.');if(entity.entity_type==='character'&&operation!=='delete')fields=completeCharacterTraits065(entity.content,fields);if(entity.entity_type==='event'&&operation!=='delete')fields=completeEventText066(entities039(currentState).find(row=>row.entity_type==='event'&&row.entity_id===entity.entity_id)?.content??entity.content,fields);return onChange(entity.entity_type,entity.entity_id,fields,{operation});}
  function limitBadges(card,{includeUnrestricted=false}={}){const box=el('div',null,'au-limit-badges');for(const badge of cardLimitBadges044(card,{includeUnrestricted,cards:currentCards})){const item=el('span',badge.label,`au-limit-badge au-limit-${badge.kind}`);item.title=badge.title;item.dataset.rule=badge.rule;box.append(item);}return box;}
  function cardPatch(type,card,fields){if(fields.tags)fields={...fields,tags:fields.tags.map(storedCategory307)};return onChange(type,String(sourceId039(card)),fields,{operation:'patch'});}
  function field(label,value,spec,onValue,key){const wrap=el('label',null,'au-field'),caption=el('span',label),control=spec.enum?el('select'):el(spec.multiline?'textarea':'input'),error=el('small',null,'au-field-error');if(spec.enum){for(const option of spec.enum){const n=el('option',spec.enumNames?.[spec.enum.indexOf(option)]??option);n.value=text(option);n.disabled=spec.readOnlyValues?.includes(option)??false;control.append(n);}control.value=text(value);}else if(spec.type==='boolean'){control.type='checkbox';control.checked=Boolean(value);}else{if(!spec.multiline)control.type=['integer','number'].includes(spec.type)?'number':'text';control.value=value??'';if(spec.minimum!=null)control.min=spec.minimum;if(spec.maximum!=null)control.max=spec.maximum;if(spec.maxLength!=null)control.maxLength=spec.maxLength;if(spec.type==='integer')control.step='1';if(spec.multiline)control.rows=4;}
    control.disabled=!currentState.canEdit||spec.readOnly===true;if(key!=null)control.dataset.editKey=key;control.setAttribute('aria-label',label);const event=spec.type==='boolean'||spec.enum?'change':'input',typedKey=key?.replace(/^list\./,'')??null,draft=typedKey!=null?typed307.get(typedKey):null;
    if(draft&&event==='input'){control.value=draft.value;error.textContent=draft.message;control.setAttribute('aria-invalid','true');}
    let lastSent=JSON.stringify(spec.type==='boolean'?Boolean(value):value??'');editing041.bind(control);
    const commit=inputEvent=>{if(control.isConnected===false||inputEvent?.isComposing||editing041.isComposing(control))return;try{const input=spec.type==='boolean'?control.checked:spec.enum?spec.enum.find(v=>text(v)===control.value):control.value,next=validateInput039(spec,input),signature=JSON.stringify(next);error.textContent='';control.setAttribute('aria-invalid','false');if(typedKey!=null)typed307.delete(typedKey);if(signature===lastSent)return;lastSent=signature;Promise.resolve(onValue(next)).catch(e=>{lastSent=null;error.textContent=e.message;control.setAttribute('aria-invalid','true');if(typedKey!=null&&event==='input')typed307.set(typedKey,{value:control.value,message:e.message,label});onError(e);});}catch(e){error.textContent=e.message;control.setAttribute('aria-invalid','true');if(typedKey!=null&&event==='input')typed307.set(typedKey,{value:control.value,message:e.message,label});}};
    control.addEventListener(event,commit);if(event==='input')control.addEventListener('compositionend',commit);wrap.append(caption,control,error);if(spec.description)wrap.append(el('small',spec.description,'au-hint'));return wrap;}
  // The decks that hold this card, by the names and zones of the deck list; each opens in place or in a new tab.
  function cardDecks172(card){
    const decks=entities039(currentState).filter(e=>e.entity_type==='deck'&&!e.deleted),usage=new Map(cardDeckUsages172(decks,card).map(row=>[row.id,row]));
    const box=el('section',null,'au-card-decks172'),heading=el('h3','들어 있는 덱 ');box.setAttribute('aria-label','이 카드가 들어 있는 덱');box.append(heading);
    const selectedDeck=decks.find(e=>e.entity_id===selected.get('decks'));
    if(selectedDeck&&currentState.canEdit&&card.playable!==false&&!card.special)box.append(button(`「${decks307.title(selectedDeck.entity_id)}」에 추가`,()=>{const next=changeDeckCard039(selectedDeck.content,card,1,currentCards);return patch(selectedDeck,{main:next.main,extra:next.extra});},'s307-card-add'));
    if(!usage.size){box.append(el('p','이 카드를 넣은 덱이 없습니다.','au-hint'));return box;}
    heading.append(el('small',`${usage.size.toLocaleString('ko-KR')}개`));
    const rows=decks307.rows().filter(row=>usage.has(row.id)),list=el('ul',null,'au-card-deck-list172'),more=button('덱 더 보기',()=>{shown+=12;draw();},'au-text-button');let shown=12;
    const href=id=>deckHref172(here307(),id,CATALOG_PARAMS170);
    const draw=()=>{list.replaceChildren(...rows.slice(0,shown).map(row=>{
      const item=el('li'),link=el('a',null,'au-card-deck-link172'),words=el('span'),{main,extra}=usage.get(row.id);link.href=href(row.id);link.dataset.deckId=row.id;words.append(el('b',row.title));if(row.tell)words.append(el('small',row.tell));
      link.append(words,el('small',[main?`메인 ${main}장`:null,extra?`EX ${extra}장`:null].filter(Boolean).join(', ')));
      link.addEventListener('click',event=>{if((event.button??0)!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();dialog?.close();try{Promise.resolve(onNavigate('decks',{deck:row.id})).catch(onError);}catch(error){onError(error);}});
      item.append(link);return item;}));more.hidden=shown>=rows.length;};
    draw();box.append(list,more);return box;
  }
  // 198: 카드 정보 창의 "관련 카드". 융합 소재·의식 짝·텍스트가 지칭하는 카드·직접 연결한 카드·이 카드를 지칭하는 카드를 묶어 보이고,
  // 누르면 같은 창에서 그 카드를 연다(링크라서 Ctrl·가운데 클릭은 새 탭). 빈 묶음은 숨기고, 관계가 없으면 칸 전체를 숨긴다.
  function cardRelationsSection198(card){
    const groups=cardRelations198(card,currentCards);if(!groups.length)return null;
    const box=el('section',null,'au-card-relations198');box.setAttribute('aria-label','관련 카드');box.append(el('h3','관련 카드'));
    const href=target=>cardHref198(here307(),target);
    for(const group of groups){
      const wrap=el('div',null,'au-card-relation-group198'),list=el('ul',null,'au-card-relation-list198'),step=group.page??group.cards.length;let shown=step;
      const head=el('h4',`${group.label} `);head.append(el('small',`${group.cards.length.toLocaleString('ko-KR')}장`));wrap.dataset.relation=group.key;wrap.append(head,list);
      const more=button('더 보기',()=>{shown+=step;draw();},'au-text-button');
      const draw=()=>{list.replaceChildren(...group.cards.slice(0,shown).map(target=>{
        const item=el('li'),link=el('a',null,'au-card-relation-link198'),art=picture(target);art.alt='';art.width=40;art.height=58;
        link.href=href(target);link.dataset.sourceId=String(target.source_id);link.append(art,el('span',target.name_ko),el('small',target.type,'au-card-relation-kind198'));
        link.addEventListener('click',event=>{if((event.button??0)!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();openCard(currentCards.find(row=>row.source_id===target.source_id)??target,{from:card});});
        item.append(link);return item;}));more.hidden=shown>=group.cards.length;};
      draw();if(group.page)wrap.append(more);box.append(wrap);
    }
    return box;
  }
  function picture(card,{full=false}={}){const img=el('img'),thumb=full?null:thumbnailUrl170(card.image);let fallback=Boolean(thumb);img.src=thumb??card.image;img.alt=card.name_ko??'';img.loading='lazy';img.decoding='async';img.width=160;img.height=232;img.onerror=()=>{if(fallback){fallback=false;img.src=card.image;return;}img.classList.add('au-image-missing');if(card.source_id!=null)missingImages170.add(card.source_id);};return img;}
  function title(host,name){host.append(el('h1',name));}
  function categoryGroups055(){const rows=entities039(currentState).filter(row=>row.entity_type==='category_group');return rows.length||currentState.bootstrap?.category_groups055?.schema===1?rows:undefined;}
  function categoryGroupOrder056(){return entities039(currentState).find(row=>row.entity_type==='category_group_order'&&row.entity_id==='main');}
  function categoryEntities212(){
    const rows=entities039(currentState).filter(row=>row.entity_type==='category');
    const names=new Set(rows.map(row=>row.content.name));
    return rows.filter(row=>{
      const name=row.content.name,canonical=canonicalPositionCategory212(name);
      return name===canonical||!names.has(canonical);
    });
  }
  function categories(){const rows=categoryEntities212().filter(e=>!e.content.archived).map(e=>({...e.content,entity:e}));return rows.length||currentState.canEdit?rows:[...new Set([...currentCards.flatMap(c=>c.tags),...(categoryGroups055()??[]).filter(row=>!row.content.archived).flatMap(row=>row.content.categories??[])])].filter(name=>typeof name==='string'&&name).sort((a,b)=>a.localeCompare(b,'ko')).map(name=>({name}));}
  // A renamed draft is still known to the DB, the cards and the groups by its saved name.
  function storedCategory307(name){
    const row=entities039(currentState).find(row=>row.entity_type==='category'&&row.localDraft060&&row.content.name===name);if(!row)return name;
    return currentState.canonicalEntities068?.find(old=>old.entity_type==='category'&&old.entity_id===row.entity_id)?.content.name??name;
  }
  function categoryCounts307(){
    if(categoryCountState307!==currentState){categoryCountState307=currentState;categoryCount307=new Map();for(const card of currentCards)for(const name of new Set(card.tags.map(categoryName307)))categoryCount307.set(name,(categoryCount307.get(name)??0)+1);}
    return categoryCount307;
  }
  function categoryRows054(){return categories().map(category=>({...category,aliases:[category.entity?.entity_id,category.id].filter(value=>typeof value==='string')}));}
  function categoryPicker054(key,values,onChange,mode='edit'){
    if(!categoryStates054.has(key))categoryStates054.set(key,{});
    return createCategoryPicker054({document:doc,categories:categoryRows054(),groups:categoryGroups055(),groupOrder:categoryGroupOrder056()?.content.group_ids,selected:values,onChange,onError,memory:categoryStates054.get(key),editKey:key,mode,bindControl:control=>editing041.bind(control)});
  }
  // A card may still hold a category's old ID; everywhere it is shown by its present name.
  function categoryName307(tag){
    if(categoryIndexState307!==currentState){
      categoryIndexState307=currentState;categoryIndex307={names:new Set(),ids:new Map()};
      for(const e of entities039(currentState))if(e.entity_type==='category'){categoryIndex307.names.add(e.content.name);for(const id of [e.entity_id,e.content.id])if(id!=null&&!categoryIndex307.ids.has(id))categoryIndex307.ids.set(id,e.content.name);}
    }
    return categoryIndex307.names.has(tag)?tag:categoryIndex307.ids.get(tag)??tag;
  }
  function categoryNames307(card){return [...new Set((card.tags??[]).filter(tag=>typeof tag==='string'&&tag.trim()).map(categoryName307).filter(name=>typeof name==='string'&&name.trim()))];}
  function cardCategoryLabels049(card){
    const labels=categoryNames307(card);
    if(!labels.length)return null;const list=el('ul',null,'au-card-categories');list.setAttribute('aria-label','카테고리');for(const name of labels)list.append(el('li',name));return list;
  }
  // What the DB form allows for grades and copy limits, narrowed by the few cards that have their own ceiling.
  function cardBaseRules307(){
    if(baseRulesState307!==currentState){
      const spec=formSchema039(currentState,{entity_type:'card_limit'}).properties,list=field=>field?.enum?.map((value,index)=>({value,label:field.enumNames[index]}));
      baseRulesState307=currentState;baseRules307={rarities:currentState.bootstrap?.capabilities?.entities?.card_setting?.fields?.rarity?.values??['N','R','SR','UR'],limits:{normal:list(spec.normal_limit),speed:list(spec.speed_limit)}};
    }
    return baseRules307;
  }
  function cardRules307(card){
    const {maximumNormalLimit:normal,maximumSpeedLimit:speed}=packCard(card.source_id,card.identity_key)??{},base=cardBaseRules307(),original=card.source_id<2390;
    const allowed=base.rarities.filter(value=>value!=='L'||original),values=[...new Set([...allowed,...(original?['L']:[]),card.rarity])];
    return {token:normal===0||card.token===true,rarities:values.map(value=>({value,disabled:!original&&!allowed.includes(value)})),
      limits:{normal:base.limits.normal?.filter(({value})=>normal==null||value==null||value<=normal),speed:base.limits.speed?.filter(({value})=>speed==null||value==null||value>=0&&value<=speed)}};
  }
  function latestState068(){return getLatestState068?.()??currentState;}
  function characterProfiles(state=currentState){const raw=state.bootstrap?.characters??state.gamePayload?.characters??state.bootstrap?.game?.characters??[];const records=Array.isArray(raw)?raw:raw.characters??[];const byId=new Map(entities039(state).filter(e=>e.entity_type==='character').map(e=>[e.entity_id,e]));return records.map(c=>{const entity=byId.get(c.id);return {...c,profile:{...(c.profile??{}),...(entity?.content??{})}};});}
  function chooseCard(host,selectedId,onSelect,key,filter=()=>true){
    const box=el('div',null,'au-card-picker'),input=el('input'),results=el('div',null,'au-card-picker-results'),count=el('p',null,'au-hint');
    let visible=30;
    input.type='search';input.placeholder='카드 이름으로 찾기';input.setAttribute('aria-label','대상 카드 검색');input.dataset.editKey=key;
    count.setAttribute('role','status');
    const more=button('카드 더 보기',()=>{visible+=30;display();},'au-text-button');
    const display=()=>{
      const q=input.value.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,''),matches=currentCards.filter(c=>!c.special&&c.playable!==false&&filter(c)&&(!q||c.searchText.includes(q))),rows=(q?sortCards091(matches,'relevance',input.value):matches).slice(0,visible);
      // (203) Choosing a card ends the search: release the box (Safari keeps focus there) so the choice shows at once.
      results.replaceChildren(...rows.map(c=>{const b=button(`${c.name_ko}${c.source_id===selectedId?' ✓':''}`,()=>{if(doc.activeElement===input)input.blur();return onSelect(c);},'au-card-pick');const img=picture(c);img.alt='';b.prepend(img);b.disabled=!currentState.canEdit;return b;}));
      count.textContent=matches.length?`${matches.length.toLocaleString('ko-KR')}종 중 ${rows.length.toLocaleString('ko-KR')}종 표시`:'일치하는 카드가 없습니다.';
      more.hidden=rows.length>=matches.length;
    };
    input.oninput=()=>{visible=30;display();};box.append(input,count,results,more);host.append(box);display();
  }
  function rememberFold(disclosure){
    filters.set(disclosure.dataset.foldKey,disclosure.open);
  }
  function bindFoldState(disclosure,key,defaultOpen=false){
    disclosure.setAttribute('data-fold-key',key);
    disclosure.open=filters.get(key)??defaultOpen;
    disclosure.addEventListener('toggle',event=>{
      if(event.target===disclosure&&disclosure.isConnected)rememberFold(disclosure);
    });
  }
  // The one save button outside the bar: a card is often edited and saved without leaving its window.
  function cardSaveBar307(card){
    if(!currentState.canEdit||!currentState.manualSave060||!onSaveDrafts060)return null;
    const scope={id:String(card.source_id),types:['card_display','card_setting','card_annotation','card_limit']},actions=el('div',null,'au-card-save060'),message=el('span'),save=button('이 카드 저장',()=>onSaveDrafts060(scope),'au-primary'),choices=el('div',null,'au-card-save-choices060'),choiceButtons=[button('내 수정 유지',()=>onResolveDrafts060(scope,'local')),button('DB 내용 사용',()=>onResolveDrafts060(scope,'remote'))];
    message.setAttribute('role','status');choices.append(...choiceButtons);actions.append(message,save,choices);
    refreshCardSave307=()=>{
      const summary=currentState?.manualDrafts060,keys=draftScope068({scope,items:summary?.items??[]}),items=(summary?.items??[]).filter(item=>keys.some(key=>key.type===item.type&&key.id===item.id)),dirty=items.some(item=>item.dirty===true),conflicted=items.some(item=>item.conflicts?.length);
      const busy=Boolean(summary?.saving||summary?.submittedCount||currentState?.pending>0),blocked=Boolean(currentState?.error||['loading','error','conflict','invalid'].includes(currentState?.phase)),wrong=issues307.find(issue=>issue.id===scope.id&&scope.types.includes(issue.type));
      const reason=!currentState?.canEdit?'편집 계정으로 로그인해 주세요.':busy?'저장 결과를 확인하고 있습니다.':blocked?'저장 오류나 DB 연결을 먼저 확인해 주세요.':conflicted?'이 카드의 DB 내용이 바뀌었습니다. 사용할 내용을 골라 주세요.':items.find(item=>item.structuralConflict)?.structuralConflict??wrong?.message??'';
      save.disabled=Boolean(reason)||!dirty;save.title=reason;message.textContent=summary?.storageError||summary?.error||reason;choices.hidden=!conflicted||!onResolveDrafts060;for(const choice of choiceButtons)choice.disabled=busy||!currentState?.canEdit;
    };
    refreshCardSave307();return actions;
  }
  function openCard(card,{from=null,back=false}={}){
    const previous198=dialog?.open?Number(dialog.dataset.source):null;if(from)relationTrail198.push(from.source_id);else if(!back&&previous198!==card.source_id)relationTrail198=[];
    if(!dialog){dialog=el('dialog',null,'au-card-dialog');dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});doc.body.append(dialog);}dialog.dataset.source=String(card.source_id);dialog.setAttribute('aria-label',`${card.name_ko} 카드 정보`);dialog.replaceChildren();
    const previous=currentCards.find(row=>row.source_id===relationTrail198.at(-1));
    const body=cardWindow307.body(card,{back:previous,onBack:()=>{relationTrail198.pop();openCard(previous,{back:true});},onClose:()=>dialog.close()});
    dialog.append(body);if(!dialog.open)dialog.showModal();if(from||back)dialog.scrollTop=0;
  }
  function deckQuantity046(card,deck){
    const live=()=>entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===deck.entity_id)??deck;
    const content=live().content,quantity=[...(content.main??[]),...(content.extra??[])].find(row=>row.source_id===card.source_id)?.count??0;
    const change=delta=>{
      const entity=live(),next=changeDeckCard039(entity.content,card,delta,currentCards);
      const fields={main:next.main,extra:next.extra};
      if (entity.content.representative_source_id===card.source_id &&
          ![...next.main,...next.extra].some(row=>row.source_id===card.source_id))
        fields.representative_source_id=null;
      if(currentState.manualSave060)quantityEdit276={id:deck.entity_id,fields};
      try{return patch(entity,fields);}catch(error){quantityEdit276=null;throw error;}
    };
    const controls=el('div',null,'au-quantity'),minus=button('−',()=>change(-1)),plus=button('＋',()=>change(1));
    controls.dataset.quantityId=String(card.source_id);
    controls.setAttribute('role','group');controls.setAttribute('aria-label',`${card.name_ko} 매수`);
    minus.setAttribute('aria-label',`${card.name_ko} 빼기`);plus.setAttribute('aria-label',`${card.name_ko} 추가`);
    minus.disabled=!currentState.canEdit||quantity===0;
    let reason='';try{changeDeckCard039(content,card,1,currentCards);}catch(error){reason=error.message;}
    plus.disabled=!currentState.canEdit||Boolean(reason);plus.title=currentState.canEdit?reason:'편집하려면 로그인해 주세요.';
    const count=el('span',quantity);count.setAttribute('aria-label',`${quantity}장`);controls.append(minus,count,plus);return controls;
  }
  function deckMonsterStats(card){
    const type=card.native_type??card.nativeType035??card.native?.type;
    if(Number.isSafeInteger(type)?!(type&1):!card.type.includes('몬스터'))return null;

    const rank=Boolean(type&0x800000),link=Boolean(type&0x4000000);
    const levelLabel=rank?'랭크':link?'링크':'레벨';
    const level=rank?card.rank??card.level:link?card.link_rating??card.level:card.level;
    const stat=value=>value<0?'?':value;
    const identity=[
      Number.isFinite(level)&&level>0?`${levelLabel} ${level}`:null,
      card.race||null,
      card.attribute||null
    ].filter(Boolean);
    const combat=[
      Number.isFinite(card.atk)?`공격력 ${stat(card.atk)}`:null,
      !link&&Number.isFinite(card.def)?`수비력 ${stat(card.def)}`:null
    ].filter(Boolean);
    if(!identity.length&&!combat.length)return null;

    const details=el('div',null,'au-deck-monster-stats');
    for(const fields of [identity,combat].filter(line=>line.length)){
      const line=el('div',null,'au-deck-stat-line');
      line.append(...fields.map(value=>el('small',value)));
      details.append(line);
    }
    return details;
  }
  // ---- one kit for the list, the forms and the screens built on them ----
  // While a screen is drawn everything reads the state being drawn; a button pressed later reads the newest one.
  const stateNow307=()=>painting307?currentState:latestState068(),perState307=read=>{let from=null,value;return ()=>{const state=stateNow307();if(from!==state){from=state;value=read(state);}return value;};};
  const characters307=perState307(characterProfiles),lineupRows307=perState307(state=>lineups307(entities039(state),characters307())),canEdit307=()=>currentState?.canEdit===true,liveRow307=(type,id)=>entities039(stateNow307()).find(row=>row.entity_type===type&&row.entity_id===id&&!row.deleted)??null;
  const cardById307=id=>deckRules276(currentCards).index.get(id)??null,capability307=type=>currentState.bootstrap?.capabilities?.entities?.[type],bind307=control=>editing041.bind(control);
  // Why the deck of a 편성 cannot fight yet, with the card limits of that 편성; empty when it can.
  let checker307=null,checkerCards307=null;
  function unready307({deck,encounter}){
    if(!deck)return '';if(checkerCards307!==currentCards){checkerCards307=currentCards;checker307=deckChecker041(currentCards);}
    const ready=checker307({...deck,content:{...deck.content,...encounter}},{requireLimits:false});return ready.ready?'':ready.message;
  }
  const list307=createList307({document:doc,el,button,memory:filters,bind:bind307,onRest:()=>mark307(issues307)});
  const traits307=createTraits307({document:doc,el,button,field,sheet:traitSheet307,onError,bind:bind307,bindFold:bindFoldState,keep:(key,open)=>filters.set(key,open),owner:()=>currentState.user?.id??'',canEdit:canEdit307,chooseCard,cards:()=>currentCards,cardName:id=>cardById307(id)?.name_ko??null,form:()=>currentState.bootstrap?.capabilities?.trait_form});
  const kit307={document:doc,el,button,field,list:list307,traits:traits307,sheet:sheet307,selected,memory:filters,onError,onNavigate,bind:bind307,bindFold:bindFoldState,chooseCard,picture,limitBadges,heading:title,download:(name,text)=>{if(typeof onDownload170!=='function')throw Error('이 화면에서는 파일을 내려받을 수 없습니다.');return onDownload170(name,text);},
    version:()=>currentState,state:()=>currentState,owner:()=>stateNow307().user?.id??'',canEdit:canEdit307,canWrite:()=>canEdit307()&&currentState.phase!=='error'&&!currentState.error,canDelete:()=>canEdit307()&&Boolean(onDeleteDecks153)&&!currentState.pending&&!currentState.manualDrafts060?.saving,
    entities:()=>entities039(stateNow307()),canonical:()=>stateNow307().canonicalEntities068??stateNow307().bootstrap?.authoring?.entities??[],characters:characters307,lineups:lineupRows307,unready:unready307,cards:()=>currentCards,cardById:cardById307,isExtra:nativeExtra039,thumb:card=>thumbnailUrl170(card.image)??card.image,face:character=>character?.profile?.portrait?portraitUrl081(character.profile.portrait):'',
    traitForm:()=>currentState.bootstrap?.capabilities?.trait_form,schema:row=>formSchema039(currentState,row),characterRow:id=>liveRow307('character',id),impact:(id,profile)=>lineupRows307().filter(item=>item.rows.some(({encounter})=>encounter.use_shared_skills&&encounter.shared_character_id===id&&(encounter.shared_skill_profile_id??null)===(profile??null))).length,
    stage(changes){if(!canEdit307())throw Error('편집 계정으로 로그인해 주세요.');if(stateNow307().user?.id!==currentState.user?.id)throw Error('로그인 계정이 바뀌었습니다. 항목을 다시 골라 주세요.');if(onStageMany071)return onStageMany071(changes);return Promise.all(changes.map(row=>onChange(row.type,row.id,row.fields,{operation:row.operation??'patch'})));},
    group:run=>onGroup170(run),write:(type,id,fields,operation='patch')=>{if(!canEdit307())throw Error('편집 계정으로 로그인해 주세요.');return onChange(type,id,fields,{operation});},create:(type,id,fields)=>onChange(type,id,fields,{operation:'create'}),patch,
    patchCharacter:(id,fields)=>{const row=liveRow307('character',id);if(!row)throw Error('캐릭터 자료를 다시 확인해 주세요.');return patch(row,fields);},patchZone:(id,fields)=>onChange('chapter_role',id,fields,{operation:'patch'}),zoneLp:()=>formSchema039(currentState,{entity_type:'chapter_role'}).properties.lp_bonus??{type:'integer',minimum:-3000,maximum:50000},
    onPlace:section=>onPlace307(section,{chosen:true}),redraw:()=>render(currentState.section,currentRoot,latestState068(),{force:true}),
    cover:deck=>decks307.cover(deck),deckTitle:id=>decks307.title(id),deckLabel:id=>decks307.label(id),deckMark:id=>decks307.mark(id),deckRows:()=>decks307.rows(),cardsKey:deck=>deckCards307(deck.content),changeDeckCard:changeDeckCard039,quantity:deckQuantity046,cardFacts:deckMonsterStats,openCard:card=>openCard(card),cardPool:(host,deck)=>cards307.render(host,{deck}),
    hasDeckField:name=>Boolean(capability307('deck')?.fields?.[name]),starterMax:()=>capability307('starter_list')?.fields?.entries?.max??100,starterCap:()=>currentState.bootstrap?.capabilities?.starter_loadout??null,relics:()=>entities039(stateNow307()).filter(row=>row.entity_type==='relic').map(({entity_id,content})=>({id:content.id??entity_id,name:content.name??entity_id,description:content.description?.trim()??'',enabled:content.enabled!==false})),
    lineupsInDeck:(host,deck)=>lineups307Screen.inDeck(host,deck),addLineups:ids=>lineups307Screen.openAdd({decks:ids}),lineupRow:(item,options)=>lineups307Screen.rowOf(item,options),showInDeck:(deck,entry)=>lineups307Screen.showInDeck(deck,entry),openDeletion:openDeletion307,
    upload:onUpload,openSaleCards(){cards307.open({status:['stock']});return onNavigate('cards',null,{top:true});}};
  const lineups307Screen=createLineups307(kit307),decks307=createDecks307(kit307),items307=createItems307(kit307);
  // Deleting is the one change that goes to the DB at once: the dialog says what leaves with the deck and asks again.
  function openDeletion307(ids,rows){
    const deletionRows=state=>[...(state.canonicalEntities068??[]),...entities039(state)],snapshot=latestState068(),owner=snapshot.user?.id;
    if(!onDeleteDecks153||!snapshot.canEdit||!owner)throw Error('편집 계정으로 로그인해 주세요.');if(snapshot.pending||snapshot.manualDrafts060?.saving)throw Error('진행 중인 저장이 끝난 뒤 삭제해 주세요.');
    openDeckDeletion307(sheet307,{el,button,rows:rows.filter(row=>ids.includes(row.id)),
      getBlocks:()=>{const live=latestState068();return deckDeletionPlan174(deletionRows(live),live.manualDrafts060?.items);},
      onDelete:choices=>{
        const live=latestState068();if(!live.canEdit||live.user?.id!==owner)throw Error('로그인 계정이 바뀌었습니다. 덱을 다시 선택해 주세요.');
        // Deck drafts first, then the save that takes the decks out of their zones, then the deletion, checked again on the rows of that moment.
        const steps=deckDeletionSteps174(choices,deletionRows(live),live.manualDrafts060?.items);
        if(steps.draftKeys.length){if(!onCancelDrafts174)throw Error('저장 전 변경을 먼저 저장하거나 취소해 주세요.');onCancelDrafts174(steps.draftKeys);}
        const remove=()=>{const now=latestState068();return onDeleteDecks153(deckDeletionChanges153(choices,deletionRows(now),now.manualDrafts060?.items));};
        if(!steps.poolPatches.length)return remove();
        return Promise.resolve(onDeleteDecks153(steps.poolPatches)).then(result=>result?.discarded?result:remove()).catch(error=>{onError(error);throw error;});
      }});
  }
  function recoveryPanel307(host,state){
    title(host,'이전 자료');
    const kind=key=>key?.includes('starter')?'이전 시작 덱':key?.includes('character')?'이전 캐릭터 자료':key?.includes('review')?'이전 카드 검토':key?.includes('content')?'이전 원정 콘텐츠':'이전 덱과 편집본';
    const rows=state.recoveries??entities039(state).filter(e=>e.entity_type==='recovery_archive').map(e=>({id:e.entity_id,name:kind(e.content.source_key),status:`${Math.ceil((e.content.bytes??0)/1024).toLocaleString('ko-KR')}KB`,download:onRecoveryRead?()=>onRecoveryRead(e.entity_id):null}));
    if(!rows.length)host.append(el('p','보관된 이전 자료가 없습니다.','au-empty'));
    for(const item of rows){const row=el('section',null,'s307-archive');row.append(el('h2',item.name??'이전 편집본'),el('small',item.status??'보관됨'));if(item.download)row.append(button('원문 내려받기',item.download,'s307-quiet'));host.append(row);}
  }
  // Every section and the module that draws it. A screen that can change in place returns how.
  function drawSection307(section,host,state){
    if(section==='cards'){title(host,'카드 도감');return cards307.render(host);}
    if(section==='categories'){title(host,'카테고리');categories307.render(host);return categories307.refresh;}
    if(section==='decks'||section==='starters'){decks307.screen(host,section);return section==='decks'?()=>{const live=entities039(currentState).find(row=>row.entity_type==='deck'&&row.entity_id===selected.get('decks')),was=painting307;painting307=true;try{if(live)decks307.refresh(live);}finally{painting307=was;}}:null;}
    if(section==='chapters'){title(host,'장별 편성');lineups307Screen.screen(host);}
    else if(section==='map')mapPanel307(host);
    else if(section==='recovery')recoveryPanel307(host,state);
    else if(section==='history'){title(host,'변경 이력');history307.render(host);}
    else items307.screen(host,section);
    return null;
  }
  const PLACE_SHEETS307=new Set(['shared-traits','copy-traits','zone-empty','zone-last','lineup-add','lineup-zones','lineup-settings','starter-add','starter-relics','deck-menu','pack-delete','trait-tools','deck-delete']);
  function render(section,root,state,{force=false,arriving=false}={}){
    if(arriving)return list307.arrive(()=>render(section,root,state,{force}));
    const previousRoot=currentRoot,previous=currentState,edit=quantityEdit276,sameOwner=previous?.user?.id===state.user?.id,priorCards=currentCards;quantityEdit276=null;
    currentRoot=root;currentState={...state,section};currentCards=normalizeCatalog039(state);refreshCardSave307();
    const samePanel=previousRoot===root&&previous?.section===section&&previous?.canEdit===state.canEdit&&sameOwner;
    if(!samePanel){if(PLACE_SHEETS307.has(sheet307.key))sheet307.close();traitSheet307.close();}
    // One card more or less changes only its numbers: pictures, the search and the place in the lists stay.
    if(edit&&samePanel&&!force&&section==='decks'&&priorCards===currentCards&&previous.canonicalEntities068===state.canonicalEntities068&&edit.id===selected.get('decks')&&!dialog?.open){
      const live=entities039(state).find(e=>e.entity_type==='deck'&&e.entity_id===edit.id);
      if(live&&Object.keys(edit.fields).every(k=>JSON.stringify(live.content[k])===JSON.stringify(edit.fields[k]))){
        const scroll=scrollSnapshot056(root);painting307=true;let done;try{done=decks307.refresh(live);}finally{painting307=false;}restoreScroll056(scroll);if(done)return true;
      }
    }
    if(editing041.defer(()=>render(section,root,currentState,{force:true}),{force:force||!samePanel})){if(!editing041.isSelecting())refreshCatalog041?.();return false;}
    // A details element changes before its asynchronous toggle event arrives.
    if(samePanel)for(const disclosure of root.querySelectorAll('[data-fold-key]'))rememberFold(disclosure);
    const scrollPositions056=samePanel?scrollSnapshot056(root):[],openCardId=dialog?.open?Number(dialog.dataset.source):null,active=doc.activeElement,editKey=active?.dataset?.editKey,range=editKey&&typeof active.selectionStart==='number'?[active.selectionStart,active.selectionEnd]:null;
    painting307=true;
    try{
      // The card screen changes in place: pictures, an open picker and the place in the list all stay as they are.
      if(samePanel&&!force&&section==='cards'&&refreshCatalog041)refreshCatalog041();
      else{cards307.leave(section);if(section!=='categories')categories307.leave();refreshCatalog041=null;root.replaceChildren();const host=el('div',null,'au-view');root.append(host);refreshCatalog041=drawSection307(section,host,state);}
      if(sheet307.key==='shared-traits')sheet307.refresh();
      if(openCardId!==null){const card=currentCards.find(c=>c.source_id===openCardId);if(card)openCard(card);}
    }finally{painting307=false;}
    if(['decks','chapters'].includes(section)||ITEM_TYPES307[section])onPlace307(section);
    if(editKey){const target=[root,...(dialog?.open?[dialog]:[])].flatMap(node=>[...node.querySelectorAll('[data-edit-key]')]).find(n=>n.dataset.editKey===editKey);if(target&&target!==doc.activeElement){target.focus({preventScroll:true});if(range&&target.setSelectionRange&&target.type!=='number')try{target.setSelectionRange(...range);}catch{/* some inputs have no caret */}}}
    restoreScroll056(scrollPositions056);editing041.refreshSignal();return true;
  }
  const itemAt307=section=>section==='decks'||ITEM_TYPES307[section]?selected.get(section):null;
  return {render,openCard,characters307,openCatalog307:partial=>cards307.open(partial),restoreCatalog170(partial={}){cards307.open(partial);},
    // Where a section stands: written in the address, and where it is returned to from the menu.
    place307(section){
      if(section==='chapters')return lineups307Screen.place();const id=itemAt307(section);if(!id)return {};
      return section==='decks'?{deck:id,...(selected.get('deck-part')&&selected.get('deck-part')!=='cards'?{part:selected.get('deck-part')}:{})}:{item:id};
    },
    // The list of a section: what its tab opens when it is pressed inside the section.
    listPlace307(section){const zone=section==='chapters'?selected.get('chapters'):null;return zone?{zone}:{};},
    // Opens what an address names. False when the DB rows do not have it (yet): signed out, or deleted since.
    openPlace307(section,{deck,part,item,zone,entry}={},state=currentState){
      const rows=entities039(state),find=(type,id)=>rows.some(row=>row.entity_type===type&&row.entity_id===id&&!row.deleted);
      if(section==='chapters'){
        const known=!zone||zones307(rows).some(zoneFilter307(zone).fits),found=Boolean(entry&&lineupOf307(lineups307(rows,characterProfiles(state)),entry));
        if(zone&&known)selected.set('chapters',zone);else selected.delete('chapters');if(found)selected.set('lineup',entry);else selected.delete('lineup');return known&&(!entry||found);
      }
      const type=section==='decks'?'deck':ITEM_TYPES307[section],id=section==='decks'?deck:item;if(!type)return true;
      if(!id){selected.delete(section);return true;}if(!find(type,id))return false;
      selected.set(section,id);if(section==='decks')selected.set('deck-part',part??'cards');return true;
    },
    selectEntity065(section,id,entryId=null,fields=[]){
      if(section==='chapters'){if(entryId)selected.set('lineup',entryId);else{selected.delete('lineup');selected.set('chapters',id);}}
      else if(section==='decks'){selected.set('decks',id);selected.set('deck-part',fields.length&&fields.every(key=>['name','deck_name','management_title','banlist_enabled'].includes(key))?'name':'cards');}
      else if(ITEM_TYPES307[section])selected.set(section,id);
    },
    lineupZones307:id=>currentState?lineupOf307(lineupRows307(),id)?.zones??[]:[],
    // Goes to one wrong field. False when it is not on the page.
    revealFields065(type,id,fields=[],{entryId=null,issue=null}={}){
      if(type==='category'||type==='category_group')categories307.open(type,id);
      const wanted=issue??{type,id,fields,entryId},root=issueRoot307(type,id),labels=wanted.fields.map(key=>fieldLabel307(key,type));let target=issueFields307(wanted,root)[0]??null;
      if(!target&&!issue?.typed)target=[...root?.querySelectorAll('fieldset,h3')??[]].map(node=>node.tagName==='H3'?node:node.querySelector('legend')).find(node=>labels.includes(node?.textContent.trim()))??null;
      if(!target)return false;for(let parent=target;parent&&parent!==root;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
      const block=target.closest('.au-field')??target;if(!target.matches('input,select,textarea'))target.setAttribute('tabindex','-1');target.focus?.({preventScroll:true});block.scrollIntoView?.({block:'center',behavior:'instant'});return true;
    },
    mark307,finishLists307:()=>list307.finish(),
    // The wrong field may already be in view: in a list cell, or on the page that is open.
    showIssue307(issue){const target=issueFields307(issue)[0];if(!target)return false;for(let parent=target;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;target.focus?.({preventScroll:true});(target.closest('.au-field')??target).scrollIntoView?.({block:'center',behavior:'instant'});return true;},
    closeSheets307({card=false}={}){sheet307.close();traitSheet307.close();if(card&&dialog?.open)dialog.close();},
    destroy(){editing041.dispose();dialog?.remove();sheet307.destroy();traitSheet307.destroy();}};
}
