import {studioIndex276,preferences276,duplicateRoutes276,personalSkills276} from './authoring276-studio.js';
import {audit276,bulk276,select276,traitSearch276} from './authoring276-controls.js';
import {builderSearchText} from './ai-deck-filters.js?v=20261012-filters122';
import {copiedDeckName} from './ai-deck-core.js?v=20261115-deck-copy';
import {fillSubtypeFilter} from './card-subtypes.js?v=20261011-tags';
import {createStatFilters} from './card-filters.js?v=20261007-44';
import {deckReadiness041,deckOptions041,deckManagementTitle041,groupExactDecks041} from './authoring041-decks.js?v=20261028-043';
import {createEditingGuard041} from './authoring041-editing.js?v=20261031-060';
import {cardLimitBadges044} from './authoring044-limits.js?v=20261029-044';
import {catalogAdditions049,catalogAdditionMatches049} from './authoring049-recent.js?v=20261030-049';
import {additionThemes067,additionThemeMatches067} from './authoring067-themes.js?v=20261102-067';
import {createMapPanel052} from './authoring052-map.js?v=20261030-052';
import {createCategoryPicker054,categoryMatcher054} from './authoring054-categories.js?v=20261031-060';
import {createCategoryGroupManager055} from './authoring055-category-groups.js?v=20261031-060';
import {completeCharacterTraits065} from './authoring065-errors.js?v=20261101-065';
import {completeEventText066,authoringFieldNames066} from './authoring066-validation.js?v=20261101-066';
import {renderChapters066} from './authoring066-chapters.js?v=20261101-066';
import {renderDeckSetup068} from './authoring068-deck-setup.js?v=20261110-101';
import {renderEnemyRoutes071,createRouteSession071,routesMemory071} from './authoring071-deck-routes.js?v=20261110-101';
import {deckPlacementSelection101} from './authoring101-deck-placements.js?v=20261110-101';
import {draftScope068} from './authoring068-scope.js?v=20261103-071';
import {characterChoice068,changeCharacter068,traitChoices068,changeTrait068} from './authoring068-character.js?v=20261103-071';
import {portraitUrl081} from './authoring081-assets.js?v=20261105-082';
import {traitCardMatches089} from './authoring089-traits.js?v=20261106-089';
import {traitHelp184,ouijaWithoutNecrofear184} from './authoring184-traits.js';
import {AURA_GROUPS199,AURA_DEFAULT199,auraOptions199,auraSummary199} from './authoring199-traits.js';
import {DESTRUCTION_DEFAULT211,DESTRUCTION_OPTIONS211,destructionAmount211,destructionRewardValues211} from './authoring211-traits.js';
import {COUNTER_GAIN253,COUNTER_TYPES253,COUNTER_TRAIT_HELP253,counterTraitValues253,counterTypeValid253} from './authoring253-counter-traits.js';
import {GRAVE_RECOVER259,GRAVE_RECOVER_TYPES259,graveRecoverValues259} from './authoring259-grave-recover.js';
import {traitKindOffered} from './trait-kinds.js';
import {traitFieldLabel196,traitDefault196} from './authoring196-traits.js';
import {traitLabel203,traitValues203,traitLines203,encounterTraitText203} from './authoring203-trait-summary.js';
import {CARD_SORTS091,filterValues091,cardQueryTokens091,cardFiltersMatch091,sortCards091} from './authoring091-search.js?v=20261106-091';
import {deckDeletionChanges153,deckDeletionPlan174,deckDeletionSteps174,openDeckDeletion153} from './authoring153-deck-delete.js';
import {cardDeckUsages172,cardDeckCountText172,deckHref172} from './authoring172-card-decks.js';import {cardRelations198,cardHref198} from './authoring198-card-relations.js';import {CATALOG_PARAMS170,CATALOG_FLAGS170,pageNumber170,thumbnailUrl170,createCardProblems170,cardFlagsMatch170,bulkCardPatches170,selectRange170} from './authoring170-catalog.js';
import {deckMatches170,deckExport170,deckFileName170,deckImport170,gameStatus170} from './authoring170-decks.js';
import {renderHistoryPanel170} from './authoring170-history.js';
import {freezeDeep307} from './authoring307-frozen.js';

export const AUTHORING_SECTIONS039=[['cards','카드 도감'],['decks','덱 만들기'],['chapters','장별 적 편성'],['map','맵 분포'],['starters','시작 덱'],['characters','캐릭터'],['relics','유물'],['events','이벤트'],['shop','상점'],['packs','카드팩'],['balance','점수·보상'],['recovery','이전 자료'],['history','변경 이력']];
const clone=structuredClone,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),text=v=>String(v??'');
const RACES039=['전사족','마법사족','천사족','악마족','언데드족','기계족','물족','화염족','암석족','비행야수족','식물족','곤충족','번개족','드래곤족','야수족','야수전사족','공룡족','어류족','해룡족','파충류족','사이킥족','환신야수족','창조신족','환룡족','사이버스족','환상마족'];
const ATTR039={1:'땅',2:'물',4:'화염',8:'바람',16:'빛',32:'어둠',64:'신'};
const PARAM_LABELS039={amount:'수량',atk:'공격력 증가',atk_cost:'공격력 감소',battles:'필요 전투 수',charges:'사용 횟수',choices:'선택 카드 수',count:'수량',damage:'데미지',damage_limit:'데미지 기준',def:'수비력 증가',discount_percent:'할인율 (%)',draw:'드로우 수',elite_wins:'엘리트 승리 수',enemy_lp:'상대 LP',extra_choices:'추가 선택지',floors:'적용 층 수',free_refreshes:'무료 새로고침 수',gold:'골드',heal:'회복량',heal_bonus:'추가 회복량',heal_per_monster:'몬스터당 회복량',level:'레벨',levels:'레벨 증가',lp:'LP',material_copies:'소재별 카드 수',max_heal:'최대 회복량',max_level:'최대 레벨',max_lp:'최대 LP',max_lp_cost:'최대 LP 비용',multiplier:'배율',n_gold:'N 유물 비용',opening_draw:'시작 드로우',opening_penalty:'시작 페널티',purchases:'필요 구매 횟수',r_gold:'R 유물 비용',remove_count:'제거할 카드 수',rerolls_per_reward:'보상 재선택 횟수',reward_count:'보상 수',skip_gold:'건너뛰기 골드',spell_limit:'마법 카드 제한',sr_gold:'SR 유물 비용',threshold:'발동 기준',tributes:'릴리스 수',ur_percent:'UR 확률 (%)',uses_per_battle:'전투당 사용 횟수',waivers_per_chapter:'장마다 면제 횟수'};
const names={name:'이름',name_english:'영문 이름',description:'설명',description_ko:'설명',effect:'선택 결과 설명',enabled:'사용',shopEnabled:'상점 판매',weight:'등장 가중치',price:'가격',rarity:'등급',rewardRarity:'보상 등급',amount:'수량',count:'수량',uses:'사용 횟수',heal:'회복량',gold:'골드',damage:'데미지',attack:'공격력',defense:'수비력',lp_bonus:'추가 LP',fields:'선택 가능한 필드',params:'효과 수치',floorScore:'층 통과 점수',battleScore:'일반 전투 점수',eliteScore:'엘리트 점수',bossScore:'보스 점수',chapterClearScore:'장 완료 점수',completionScore:'완주 점수',scorePerPoint:'포인트당 점수',packPrice:'팩 가격',packCards:'팩당 카드 수',urWeight:'UR 확률 가중치',srWeight:'SR 확률 가중치',rWeight:'R 확률 가중치',nWeight:'N 확률 가중치',ownershipMode:'카드 보유 방식',unlockedTypeCopies:'해금 카드 수량',title:'제목',stock:'상점 판매',draw_enabled:'전투 보상',portrait:'캐릭터 이미지',skills:'특성',skill_profiles:'특성 묶음',profile_id:'특성 이름',display_note:'표시 메모'};
const SEARCH_DELAY307=120,QUICK_DRAW307=100;
export const entityKey039=(type,id)=>`${type}:${id}`;
Object.assign(names,{deck_name:'덱 이름',management_title:'관리용 제목',profile_id:'연출 캐릭터',opening_draw_bonus:'시작 패 추가 장수',regular_card_count:'일반 카드 진열 수',relic_count:'유물 진열 수',reroll_base:'첫 새로고침 골드',reroll_step:'새로고침마다 추가 골드',fusion_pair_enabled:'융합 몬스터·소재 진열',ritual_pair_enabled:'의식 몬스터·의식 마법 진열',fixed_source_ids:'항상 진열할 카드',sourceIds:'수록 카드'});
export function entities039(state){let rows=state.entities??state.bootstrap?.authoring?.entities??[];if(rows instanceof Map)rows=[...rows.values()];if(Array.isArray(rows)&&rows.length){if(state.canEdit===false&&rows.every(row=>['category_group','category_group_order'].includes(row.entity_type)))return [...publicEntities039(state),...rows];return rows;}if(state.canEdit===false)return publicEntities039(state);return [];}
export function compositionMode044(state){return state.bootstrap?.capabilities?.deck_compositions044===true||state.bootstrap?.authoring044?.schema===1||state.authoring044?.schema===1||(state.entities??state.bootstrap?.authoring?.entities??[]).some?.(row=>row.entity_type==='chapter_role'&&row.content?.entries?.some(entry=>entry.encounter));}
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
export function deckDisplayName039(state,deck,displayTitle){const all=entities039(state),usages=[];for(const e of all){if(e.entity_type==='chapter_role'&&e.content.entries?.some(r=>r.deck_id===deck.entity_id))usages.push(`${e.content.chapter}장 ${{battle:'일반',elite:'엘리트',boss:'보스'}[e.content.role]}`);if(e.entity_type==='starter_list'&&e.content.entries?.some(r=>r.deck_id===deck.entity_id))usages.push('시작 덱');}displayTitle??=deckOptions041(all.filter(e=>e.entity_type==='deck')).find(row=>row.id===deck.entity_id)?.displayTitle;return `${displayTitle||deckManagementTitle041(deck.content)} · ${usages.join(', ')||'미편성'}`;}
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
    const label=names[key]??PARAM_LABELS039[key]??key;let spec={title:label};
    if(['text','multiline'].includes(d.type))spec={...spec,type:'string',maxLength:entity.entity_type==='character'&&key==='portrait'?Math.min(d.max??1000,1000):d.max??6000,minLength:['card_display','event'].includes(entity.entity_type)&&key==='name'?Math.max(d.min??0,1):d.min??0,multiline:d.type==='multiline'};
    else if(d.type==='enum')spec={...spec,type:'string',enum:d.values,enumNames:key==='ownershipMode'?['장수별 보유','종류 해금']:d.values};
    else if(d.type==='integer')spec={...spec,type:'integer',minimum:d.min,maximum:d.max,...(entity.entity_type==='deck'&&key==='lp_bonus'?{zeroOrMinimum:100,description:'0 또는 100~8,000 LP'}:{})};
    else if(d.type==='nullable_integer')spec={...spec,type:'string',enum:[null,...Array.from({length:d.max-d.min+1},(_,i)=>d.min+i)],enumNames:['기본값',...Array.from({length:d.max-d.min+1},(_,i)=>d.min+i===-1?'제한 없음':d.min+i===0?'금지':`${d.min+i}장`)]};
    else if(d.type==='boolean')spec={...spec,type:'boolean'};
    else if(d.type==='bounded_parameters'){const group=entity.entity_type==='relic'?'relics':'events',bounds=cap.form?.[group]?.find(r=>r.id===entity.entity_id)?.bounds??{};spec={...spec,type:'object',properties:Object.fromEntries(Object.entries(bounds).map(([k,b])=>[k,{title:PARAM_LABELS039[k]??k,type:'integer',minimum:b.min,maximum:b.max}]))};}
    else if(['source_refs','shop_card_refs'].includes(d.type))spec={...spec,title:d.type==='shop_card_refs'?'항상 진열할 카드':'수록 카드',type:'array',widget:'card_sources',maxItems:typeof d.max==='number'?d.max:undefined,maxItemsFrom:typeof d.max==='string'?d.max:undefined,filter:d.type==='shop_card_refs'?'shop':entity.entity_type==='meta_pack'?'pack':null};
    else if(['compiled_skills','compiled_character_skills','compiled_character_skill_profiles'].includes(d.type))spec={...spec,title:d.type==='compiled_character_skill_profiles'?'전투별 특성 묶음':d.type==='compiled_character_skills'?'기본 특성':'특성',type:'array',widget:'skills',maxItems:d.max??24,variant:d.type};
    else continue;
    properties[key]=spec;
  }
  return {type:'object',properties};
}

export function createAuthoringPanels039({document:doc=globalThis.document,onChange,onNavigate=()=>{},onError=()=>{},onUpload=null,onRecoveryRead=null,onRetryWrite=null,onSaveDrafts060=null,onResolveDrafts060=null,getLatestState068=null,onPrepareDeckSetup068=()=>{},onStageMany071=null,onDeleteDecks153=null,onCancelDrafts174=null,onEditingChange=()=>{},history170=null,historyDb171=null,catalogUrl170=null,onGroup170=run=>run(),onDownload170=null}={}){
  let deckDeletionDialog153,pendingCatalog170=null,deckImport170Notice=null;
  // Bulk selection and image/recent-change lookups live for this panel instance only.
  let relationTrail198=[];
  const missingImages170=new Set(),recentCards170=new Map(),bulk170={on:false,selected:new Set(),anchor:null,rarity:'',add:[],remove:[],message:''};
  const catalogDefaults170=()=>({query:'',type:[],tier:[],race:[],attribute:[],subtype:[],page:1,tags:[],categoryMatch:'all',statConditions:[],status:[],limit:[],speedLimit:[],browse:'all',addition:'latest',additionTheme:'all',sort:null,flags170:[],recent170:null});
  const selected=new Map(),filters=new Map(),statWidgets=new Map(),categoryStates054=new Map(),manualControls060=new Map();let dialog=null,currentState=null,currentCards=[],currentRoot=null,refreshCatalog041=null,localDeckSetup068=null;
  let quantityRefresh276=null,quantityEdit276=null;
  const categoryEditor056={owner:null,open:false,archivedOpen:false,name:'',renames:new Map()};
  // A metadata ACK may rebuild this surface while its category editor is far
  // down the page. Capture the current position at render time, after the IME
  // guard has released it, rather than at the earlier network request.
  function scrollSnapshot056(root){
    const nodes=new Set();for(let node=root;node;node=node.parentElement??node.parentNode)nodes.add(node);
    for(const node of [doc.scrollingElement,doc.documentElement,doc.body,dialog?.open?dialog:null])if(node)nodes.add(node);
    return [...nodes].filter(node=>typeof node.scrollTop==='number'||typeof node.scrollLeft==='number').map(node=>({node,top:node.scrollTop??0,left:node.scrollLeft??0}));
  }
  function restoreScroll056(rows){for(const {node,top,left} of rows)if(node.isConnected!==false){node.scrollTop=top;node.scrollLeft=left;}}
  const invalidFields041=new Map(),editing041=createEditingGuard041({document:doc,getRoots:()=>[currentRoot,dialog?.open?dialog:null].filter(Boolean),onEditingChange});
  const mapPanel052=createMapPanel052({document:doc,getState:mapState052,onSave:config=>patch(mapState052().entity,config),onError,bindControl:control=>editing041.bind(control)});
  const categoryManager055=createCategoryGroupManager055({document:doc,getState:()=>({groups:entities039(currentState).filter(row=>row.entity_type==='category_group'),order:categoryGroupOrder056(),categories:categoryEntities212().map(row=>({...row.content})),canEdit:currentState.canEdit===true,canWrite:currentState.bootstrap?.capabilities?.entities?.category_group?.operations?.includes('patch')===true,canOrderWrite:currentState.bootstrap?.capabilities?.entities?.category_group_order?.operations?.includes('patch')===true,owner:currentState.user?.id??(currentState.canEdit?'editor':'public'),phase:currentState.phase,error:currentState.error,writeState:currentState.writeState}),onSave:(...args)=>onChange(...args),onRetry:onRetryWrite,onError,bindControl:control=>editing041.bind(control)});
  function mapState052(){
    const live=entities039(currentState).find(row=>row.entity_type==='map_rules'&&row.entity_id==='main'&&!row.deleted),authoritative=currentState.bootstrap?.authoring?.entities?.find(row=>row.entity_type==='map_rules'&&row.entity_id==='main'&&!row.deleted),metadata=currentState.bootstrap?.mapRules052;
    const row=authoritative??(!live?.pending?live:null),capability=currentState.bootstrap?.capabilities?.entities?.map_rules;
    return {config:row?.content??metadata?.config??null,revision:row?.version??metadata?.revision??0,entity:live,owner:currentState.user?.id??(currentState.canEdit?'editor':'public'),canEdit:currentState.canEdit===true,
      canWrite:currentState.canEdit===true&&!!live&&capability?.operations?.includes('patch')===true,pending:live?.pending===true,phase:currentState.phase};
  }
  function mapSettings052(host){title(host,'맵 분포','새 원정에서 생성할 전투·이벤트·상점·휴식 칸의 비율을 설정하세요.');host.append(el('p','1층 전투와 마지막 보스는 고정입니다. 그 사이에는 2층부터 각 갈래마다 아래 확률을 적용합니다. 엘리트는 5층부터 전투 칸에서 추가로 판정합니다.','au-hint'),el('p','저장한 설정은 새로 시작하는 원정에 적용됩니다. 이미 진행 중인 원정의 맵은 바뀌지 않습니다.','au-hint'));mapPanel052.render(host);}
  function el(tag,value,cls){const n=doc.createElement(tag);if(value!=null)n.textContent=text(value);if(cls)n.className=cls;return n;}
  function button(label,fn,cls=''){const b=el('button',label,cls);b.type='button';if(!currentState?.canEdit&&['덱 복사','목록에서 제외','특성 제거','특성 묶음 제거','특성 묶음 추가'].includes(label))b.disabled=true;b.onclick=()=>{try{Promise.resolve(fn()).catch(onError);}catch(e){onError(e);}};return b;}
  function refreshManualControls060(){for(const [node,refresh] of manualControls060){if(node.isConnected===false)manualControls060.delete(node);else refresh();}}
  function manualSaveControl060(scope,save,{message=null,choices=null,choiceButtons=[]}={}){
    refreshManualControls060();
    const refresh=()=>{
      const summary=currentState?.manualDrafts060;
      let keys=[],scopeError='';
      try{
        if(summary?.items?.length)keys=draftScope068({scope,items:summary.items,state:currentState,canonical:{entities:currentState?.canonicalEntities068??currentState?.bootstrap?.authoring?.entities??[]},fieldsByKey:new Map()});
      }catch(error){scopeError=error.message||'함께 저장할 항목을 확인해 주세요.';}
      const items=(summary?.items??[]).filter(item=>keys.some(key=>key.type===item.type&&key.id===item.id)),dirty=Boolean(scope.localDirty068)||items.some(item=>item.dirty===true),conflicted=items.some(item=>item.conflicts?.length),structural=scopeError||items.find(item=>item.structuralConflict)?.structuralConflict;
      const busy=Boolean(summary?.saving||summary?.submittedCount||currentState?.pending>0),blocked=Boolean(currentState?.error||['loading','error','conflict','invalid'].includes(currentState?.phase));
      const reason=!currentState?.canEdit?'편집 계정으로 로그인해 주세요.':busy?'저장 결과를 확인하고 있습니다.':blocked?(currentState?.phase==='error'&&!currentState?.pending?'상단의 다시 연결을 눌러 최신 자료를 확인해 주세요.':'먼저 기존 저장 오류나 DB 연결을 확인해 주세요.'):conflicted?'이 항목의 DB 내용이 바뀌었습니다. 사용할 내용을 골라 주세요.':structural||(!dirty?'저장할 변경이 없습니다.':'수정한 내용은 저장을 눌러 반영하세요.');
      save.disabled=!currentState?.canEdit||busy||blocked||conflicted||Boolean(structural)||!dirty;save.title=save.disabled?reason:'';
      const scoped=scope.deckSetup068!=null||scope.routes071!=null;
      const scopeHint=scoped&&!save.disabled&&items.length?' · '+items.length+'개 항목'+(items.some(item=>item.type==='character')?' (공용 특성 포함)':''):'';
      if(message)message.textContent=summary?.storageError||summary?.error||reason+scopeHint;if(choices)choices.hidden=!conflicted;for(const choice of choiceButtons)choice.disabled=busy||!currentState?.canEdit;
    };
    manualControls060.set(save,refresh);refresh();return save;
  }
  function patch(entity,fields,operation='patch'){if(!currentState.canEdit)throw Error('편집 계정으로 로그인해 주세요.');if(entity.entity_type==='character'&&operation!=='delete')fields=completeCharacterTraits065(entity.content,fields);if(entity.entity_type==='event'&&operation!=='delete')fields=completeEventText066(entities039(currentState).find(row=>row.entity_type==='event'&&row.entity_id===entity.entity_id)?.content??entity.content,fields);return onChange(entity.entity_type,entity.entity_id,fields,{operation});}
  function limitBadges(card,{includeUnrestricted=false}={}){const box=el('div',null,'au-limit-badges');for(const badge of cardLimitBadges044(card,{includeUnrestricted,cards:currentCards})){const item=el('span',badge.label,`au-limit-badge au-limit-${badge.kind}`);item.title=badge.title;item.dataset.rule=badge.rule;box.append(item);}return box;}
  function cardEntity(type,card){return entities039(currentState).find(e=>e.entity_type===type&&sourceId039(e.content)===sourceId039(card))??{entity_type:type,entity_id:String(sourceId039(card)),version:0,content:{source_id:sourceId039(card),identity_key:card.identity_key}};}
  function cardPatch(type,card,fields){return onChange(type,String(sourceId039(card)),fields,{operation:'patch'});}
  function field(label,value,spec,onValue,key){const wrap=el('label',null,'au-field'),caption=el('span',label),control=spec.enum?el('select'):el(spec.multiline?'textarea':'input'),error=el('small',null,'au-field-error');if(spec.enum){for(const option of spec.enum){const n=el('option',spec.enumNames?.[spec.enum.indexOf(option)]??option);n.value=text(option);n.disabled=spec.readOnlyValues?.includes(option)??false;control.append(n);}control.value=text(value);}else if(spec.type==='boolean'){control.type='checkbox';control.checked=Boolean(value);}else{if(!spec.multiline)control.type=['integer','number'].includes(spec.type)?'number':'text';control.value=value??'';if(spec.minimum!=null)control.min=spec.minimum;if(spec.maximum!=null)control.max=spec.maximum;if(spec.maxLength!=null)control.maxLength=spec.maxLength;if(spec.type==='integer')control.step='1';if(spec.multiline)control.rows=4;}
    control.disabled=!currentState.canEdit||spec.readOnly===true;if(key!=null)control.dataset.editKey=key;control.setAttribute('aria-label',label);const event=spec.type==='boolean'||spec.enum?'change':'input',draft=key!=null?invalidFields041.get(key):null;
    if(draft&&event==='input'){control.value=draft.value;error.textContent=draft.message;control.setAttribute('aria-invalid','true');}
    let lastSent=JSON.stringify(spec.type==='boolean'?Boolean(value):value??'');editing041.bind(control);
    const commit=inputEvent=>{if(control.isConnected===false||inputEvent?.isComposing||editing041.isComposing(control))return;try{const input=spec.type==='boolean'?control.checked:spec.enum?spec.enum.find(v=>text(v)===control.value):control.value,next=validateInput039(spec,input),signature=JSON.stringify(next);error.textContent='';control.setAttribute('aria-invalid','false');if(key!=null)invalidFields041.delete(key);if(signature===lastSent)return;lastSent=signature;Promise.resolve(onValue(next)).catch(e=>{lastSent=null;error.textContent=e.message;control.setAttribute('aria-invalid','true');if(key!=null&&event==='input')invalidFields041.set(key,{value:control.value,message:e.message});onError(e);});}catch(e){error.textContent=e.message;control.setAttribute('aria-invalid','true');if(key!=null&&event==='input')invalidFields041.set(key,{value:control.value,message:e.message});}};
    control.addEventListener(event,commit);if(event==='input')control.addEventListener('compositionend',commit);wrap.append(caption,control,error);if(spec.description)wrap.append(el('small',spec.description,'au-hint'));return wrap;}
  function status(entity){const box=el('div',null,'au-entity-status');const state=currentState.entityStates?.[entityKey039(entity.entity_type,entity.entity_id)]??entity.state;box.append(el('span',entity.localDraft060?'저장 전 변경':entity.pending?(currentState.phase==='invalid'?'입력 확인 필요 · 아직 반영되지 않음':'DB에 저장 중…'):state==='saved_needs_review'?'DB 저장됨 · 구성 확인 필요':state==='saving'?'자동 저장 중…':'DB에 저장됨'));const game=gameStatus170(entity,{state:currentState,usages:entity.entity_type==='deck'?deckUsages170(entity.entity_id):[]});if(entity.entity_type==='deck'){const count=(entity.content.main??[]).reduce((n,r)=>n+r.count,0);if(count<20&&game?.kind!=='stale')box.append(el('small',`메인 ${count}/20장 · 완성하면 게임에 반영됩니다.`));}for(const issue of entity.issues??[])box.append(el('small',issue.message??issue));if(game){const badge=el('span',game.label,`au-game-status170 au-game-${game.kind}170`);badge.title=game.detail;box.dataset.gameStatus=game.kind;box.append(badge,el('small',game.detail,'au-game-detail170'));}return box;}
  function deckUsages170(id){return entities039(currentState).filter(row=>['chapter_role','starter_list'].includes(row.entity_type)&&!row.deleted&&row.content?.entries?.some(entry=>entry.deck_id===id));}
  // 172: 카드 정보 창에 이 카드가 들어 있는 덱을 덱 목록과 같은 이름·순서로 보이고, 누르면 그 덱 편집으로 간다(새 탭 열기도 된다).
  function cardDecks172(card){
    const decks=entities039(currentState).filter(e=>e.entity_type==='deck'&&!e.deleted),usage=new Map(cardDeckUsages172(decks,card).map(row=>[row.id,row]));
    const box=el('section',null,'au-card-decks172');box.setAttribute('aria-label','이 카드가 들어 있는 덱');box.append(el('h3',usage.size?`들어 있는 덱 · ${usage.size.toLocaleString('ko-KR')}개`:'들어 있는 덱'));
    if(!usage.size){box.append(el('p','이 카드를 넣은 덱이 없습니다.','au-hint'));return box;}
    const rows=deckOptions041(decks,{cards:currentCards,characters:characterProfiles()}).filter(row=>usage.has(row.id)),list=el('ul',null,'au-card-deck-list172'),more=button('덱 더 보기',()=>{shown+=12;draw();},'au-text-button');let shown=12;
    const href=id=>deckHref172(doc.defaultView?.location?.href??doc.location?.href??'https://studio.invalid/index.html',id,CATALOG_PARAMS170);
    const draw=()=>{list.replaceChildren(...rows.slice(0,shown).map(row=>{
      const item=el('li'),link=el('a',null,'au-card-deck-link172'),counts=usage.get(row.id);link.href=href(row.id);link.dataset.deckId=row.id;
      link.append(el('span',deckDisplayName039(currentState,row.entity,row.gameTitle&&row.gameTitle!==row.title?`${row.displayTitle} (덱 이름: ${row.gameTitle})`:row.displayTitle)),el('small',cardDeckCountText172(counts)));
      link.addEventListener('click',event=>{if((event.button??0)!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();dialog?.close();selected.set('decks',row.id);try{Promise.resolve(onNavigate('decks',row.id)).catch(onError);}catch(error){onError(error);}});
      item.append(link);return item;}));more.hidden=shown>=rows.length;};
    draw();box.append(list,more);return box;
  }
  // 198: 카드 정보 창의 "관련 카드". 융합 소재·의식 짝·텍스트가 지칭하는 카드·직접 연결한 카드·이 카드를 지칭하는 카드를 묶어 보이고,
  // 누르면 같은 창에서 그 카드를 연다(링크라서 Ctrl·가운데 클릭은 새 탭). 빈 묶음은 숨기고, 관계가 없으면 칸 전체를 숨긴다.
  function cardRelationsSection198(card){
    const groups=cardRelations198(card,currentCards);if(!groups.length)return null;
    const box=el('section',null,'au-card-relations198');box.setAttribute('aria-label','관련 카드');box.append(el('h3','관련 카드'));
    const href=target=>cardHref198(doc.defaultView?.location?.href??doc.location?.href??'https://studio.invalid/index.html',target);
    for(const group of groups){
      const wrap=el('div',null,'au-card-relation-group198'),list=el('ul',null,'au-card-relation-list198'),step=group.page??group.cards.length;let shown=step;
      wrap.dataset.relation=group.key;wrap.append(el('h4',`${group.label} · ${group.cards.length.toLocaleString('ko-KR')}장`),list);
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
  function title(host,name,description){host.append(el('h1',name));if(description)host.append(el('p',description,'au-lead'));}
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
  function categoryRows054(){return categories().map(category=>({...category,aliases:[category.entity?.entity_id,category.id].filter(value=>typeof value==='string')}));}
  function categoryPicker054(key,values,onChange,mode='edit'){
    if(!categoryStates054.has(key))categoryStates054.set(key,{});
    return createCategoryPicker054({document:doc,categories:categoryRows054(),groups:categoryGroups055(),groupOrder:categoryGroupOrder056()?.content.group_ids,selected:values,onChange,onError,memory:categoryStates054.get(key),editKey:key,mode,bindControl:control=>editing041.bind(control)});
  }
  // (307) One lookup per rendered state for all tiles; the first row wins, as in the list order.
  let categoriesFor307=null,categoryLookup307=null;
  function knownCategories307(){
    if(categoriesFor307===currentState)return categoryLookup307;
    const names=new Set(),ids=new Map();
    for(const {entity_type,entity_id,content} of entities039(currentState)){if(entity_type!=='category')continue;names.add(content.name);for(const id of [entity_id,content.id])if(!ids.has(id))ids.set(id,content.name);}
    categoriesFor307=currentState;return categoryLookup307={names,ids};
  }
  function cardCategoryLabels049(card){
    const known=knownCategories307(),labels=[];
    for(const tag of card.tags??[]){if(typeof tag!=='string'||!tag.trim())continue;const name=(known.names.has(tag)?tag:known.ids.get(tag))??tag;if(typeof name==='string'&&name.trim()&&!labels.includes(name))labels.push(name);}
    if(!labels.length)return null;const list=el('ul',null,'au-card-categories');list.setAttribute('aria-label','카테고리');for(const name of labels)list.append(el('li',name));return list;
  }
  function latestState068(){return getLatestState068?.()??currentState;}
  function characterProfiles(state=currentState){const raw=state.bootstrap?.characters??state.gamePayload?.characters??state.bootstrap?.game?.characters??[];const records=Array.isArray(raw)?raw:raw.characters??[];const byId=new Map(entities039(state).filter(e=>e.entity_type==='character').map(e=>[e.entity_id,e]));return records.map(c=>{const entity=byId.get(c.id);return {...c,profile:{...(c.profile??{}),...(entity?.content??{})}};});}
  function sharedTraitsPreview051(host,value,characters){
    if(!value.use_shared_skills)return;
    const shared=characters.find(c=>c.id===value.shared_character_id),box=el('section',null,'au-shared-traits-preview');box.setAttribute('aria-label','연결된 공용 특성');box.append(el('h3','연결된 공용 특성'));
    if(!shared){box.append(el('p','연결한 캐릭터 정보를 찾을 수 없습니다. 공용 특성을 다시 선택해 주세요.','au-hint'));host.append(box);return;}
    const profiles=shared.profile.skill_profiles??[],selected=value.shared_skill_profile_id?profiles.find(p=>p.profile_id===value.shared_skill_profile_id):null;
    box.append(el('p',`${shared.profile.name} · ${selected?.name??'기본 특성'}`,'au-hint'));
    if(value.shared_skill_profile_id&&!selected){box.append(el('p','연결한 특성 묶음을 찾을 수 없습니다. 사용할 묶음을 다시 선택해 주세요.','au-hint'));host.append(box);return;}
    const skills=selected?.skills??shared.profile.skills??[],definitions=currentState.bootstrap?.capabilities?.trait_form?.kinds??[];
    if(!skills.length){box.append(el('p','이 선택에 등록된 공용 특성이 없습니다.','au-hint'));if(profiles.length)box.append(el('p','위의 공용 특성 묶음에서 사용할 특성을 선택하세요.','au-hint'));}
    else{
      const list=el('ul');
      const cardName=card=>currentCards.find(c=>c.source_id===card?.internal_id)?.name_ko??card?.name_ko??'카드 미선택';
      for(const row of skills){
        const definition=definitions.find(k=>k.kind===row.kind),item=el('li'),details=[];
        item.append(el('strong',definition?.label??'기존 특성'));
        const customValues=counterTraitValues253(row)??graveRecoverValues259(row);
        if(customValues)details.push(...customValues);
        for(const [key,spec] of Object.entries(customValues?{}:definition?.fields??{})){
          if(spec.type==='integer'&&Number.isFinite(row[key]))details.push(key==='threshold'?`LP ${row[key].toLocaleString('ko-KR')} 이하`:row.kind==='lp_bonus'||row.kind==='heal_once'?`${row[key].toLocaleString('ko-KR')} LP`:row.kind==='union_power'?`공격력·수비력 +${row[key].toLocaleString('ko-KR')}`:`${row[key]}장`);
          if(spec.type==='source-card')details.push(cardName(row.card));
          if(spec.type==='stat-aura')details.push(auraSummary199(row.aura,spec));
          if(spec.type==='destruction-reward')details.push(...destructionRewardValues211(row.destructionReward));
          if(spec.type==='counted-source-cards')details.push(`합계 ${(row.entries??[]).reduce((n,entry)=>n+entry.count,0)}장`,...(row.entries??[]).map(entry=>`${cardName(entry.card)} ${entry.count}장`));
          if(spec.type==='enum'){const index=['attack','defense','set'].indexOf(row.position),label=spec.labels?.[index];if(label)details.push(label);}
        }
        if(details.length)item.append(el('span',` · ${details.join(' · ')}`));
        if((value.skills??[]).some(own=>own.kind===row.kind)||row.kind==='lp_bonus'&&(value.lp_bonus??0)!==0||row.kind==='opening_draw'&&(value.opening_draw_bonus??0)!==0)item.append(el('small',' · 이 상대의 직접 설정이 우선','au-hint'));
        if(!definition)item.append(el('span',' · 상세 정보는 캐릭터 화면에서 확인해 주세요.'));
        list.append(item);
      }
      box.append(list);
    }
    host.append(box);
  }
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
  // (203) Names and values of stored traits, read with the database definitions and the current card names.
  function traitOptions203(){const {index}=deckRules276(currentCards);return {definitions:currentState.bootstrap?.capabilities?.trait_form?.kinds??[],cardName:id=>index.get(id)?.name_ko??null};}
  function encounterTraits203(value,characters=characterProfiles(currentState)){return encounterTraitText203(value,{characters,...traitOptions203()});}
  // (203) Every trait is one folded row "이름 · 값" (closed unless opened before or just added); its editor opens under it.
  function traitOpenKey203(key,kind){return `trait-open203:${currentState.user?.id??''}:${key}:${kind}`;}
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
  function traitFold203(box,row,key,options){
    const fold=el('details',null,'au-trait-row203'),head=el('summary',null,'au-trait-head203'),openKey=traitOpenKey203(key,row.kind),values=traitValues203(row,options);
    head.append(el('strong',traitLabel203(row,options.definitions)));if(values.length)head.append(el('span',values.join(' · '),'au-trait-values203'));
    bindFoldState(fold,openKey);
    fold.append(head,box);return fold;
  }
  // (184) A 위저보드 trait needs Dark Necrofear in the main deck to reveal letters. A note, not an error.
  function ouijaWarning184(host,skills,main){if(ouijaWithoutNecrofear184(skills,currentCards,main))host.append(el('p','위저보드 특성이 있지만 이 덱의 메인 덱에 다크 네크로피어가 없습니다. 다크 네크로피어가 나오지 않으면 글자가 놓이지 않습니다.','au-hint au-ouija-warning184'));}
  function skillFields(host,rows,onRows,key,shared=false,getRows=()=>rows,allowed=()=>true,starter=false){
    // (197) Character shared traits take the kinds the database marks shared (from 197 also the 184 kinds, union_power and the recover kinds);
    // Starter decks take the supported starter kinds. Decks and encounters take every compiled kind.
    const form=currentState.bootstrap?.capabilities?.trait_form,definitions=(form?.kinds??[]).filter(k=>traitKindOffered(k,shared,starter)&&allowed(k.kind));
    if(!definitions.length){host.append(el('p',`설정된 특성 ${rows.length}개 · 특성 편집 자료를 확인하는 중입니다.`,'au-hint'));return;}
    const mainCard=c=>traitCardMatches089(c),cardRef=c=>({slot:c.slot,internal_id:c.source_id,identity_key:c.identity_key,name_ko:c.name_ko});
    const liveRows=()=>getRows()??[],summaryOptions=traitOptions203();
    const replace=(kind,update)=>{
      const latest=liveRows(),current=latest.find(row=>row.kind===kind);
      if(!current)throw Error('이 특성이 변경됐습니다. 현재 목록을 다시 확인해 주세요.');
      const next=update(current);
      // (199) 시작 덱 (start_deck) shares the 시작 묘지 entry list and its 12-card total.
      if((next.kind==='start_grave'||next.kind==='start_deck')&&((next.entries??[]).length>12||(next.entries??[]).reduce((n,r)=>n+r.count,0)>12))throw Error(next.kind==='start_deck'?'시작 덱은 합계 12장까지 설정할 수 있습니다.':'시작 묘지는 합계 12장까지 설정할 수 있습니다.');
      return onRows(latest.map(row=>row.kind===kind?next:row));
    };
    for(const [index,row] of rows.entries()){
      const definition=definitions.find(k=>k.kind===row.kind),box=el('fieldset',null,'au-form-group');box.append(el('legend',definition?.label??'기존 특성'));
      const counterHelp=COUNTER_TRAIT_HELP253[row.kind],help=counterHelp??(definition?traitHelp184(definition):'');
      if(help)box.append(el('p',help,'au-hint au-trait-help184'));
      const remove=button('특성 제거',()=>onRows(liveRows().filter(item=>item.kind!==row.kind)));
      if(!counterHelp)box.append(remove);
      for(const [keyName,spec] of Object.entries(definition?.fields??{})){
        if(spec.type==='integer'){
          const intervalLabel=keyName==='threshold'&&({[COUNTER_GAIN253]:'축적 주기 (내 턴)',[GRAVE_RECOVER259.kind]:'회수 주기 (내 턴)'})[row.kind];
          box.append(field(intervalLabel||traitFieldLabel196(row.kind,keyName),row[keyName],{type:'integer',minimum:spec.min,maximum:spec.max},value=>replace(row.kind,live=>({...live,[keyName]:value})),`${key}.${index}.${keyName}`));
        }
        if(spec.type==='grave-card-type')box.append(field('회수할 카드 종류',row[keyName],{type:'string',enum:Object.keys(GRAVE_RECOVER_TYPES259),enumNames:Object.values(GRAVE_RECOVER_TYPES259)},value=>replace(row.kind,live=>({...live,[keyName]:value})),`${key}.${index}.${keyName}`));
        if(spec.type==='counter-id'){
          const ids=Object.keys(COUNTER_TYPES253).map(Number),names=Object.values(COUNTER_TYPES253);
          const selected=counterTypeValid253(row[keyName])?row[keyName]:'';
          if(selected===''){ids.unshift('');names.unshift('카운터 종류 선택');}
          box.append(field('카운터 종류',selected,{type:'integer',enum:ids,enumNames:names,readOnlyValues:['']},
            value=>replace(row.kind,live=>({...live,[keyName]:value})),`${key}.${index}.${keyName}`));
        }
        if(spec.type==='enum'){
          const values=shared?['attack','defense','set']:spec.values;
          box.append(field('표시 형식',row.position,{enum:values,enumNames:spec.labels,type:'string'},position=>replace(row.kind,live=>({...live,position})),`${key}.${index}.position`));
        }
        if(spec.type==='source-card'){
          const selectedId=shared?row.card?.internal_id:row.sourceId,card=currentCards.find(c=>c.source_id===selectedId);
          box.append(el('p',`선택한 카드: ${card?.name_ko??'카드를 선택하세요'}`,'au-hint'));
          chooseCard(box,selectedId,card=>replace(row.kind,live=>shared?{...live,card:cardRef(card)}:{...live,sourceId:card.source_id}),`${key}.${index}.card`,card=>traitCardMatches089(card,spec.filter));
        }
        if(spec.type==='destruction-reward'){
          const options={...DESTRUCTION_DEFAULT211,...row.destructionReward},prefix=`${key}.${index}.${keyName}`;
          const update=(setting,value)=>replace(row.kind,live=>{
            const previous={...DESTRUCTION_DEFAULT211,...live.destructionReward};
            const next={...previous,[setting]:value};
            if(setting==='reward'&&value!==previous.reward)next.amount=value==='draw'?1:DESTRUCTION_DEFAULT211.amount;
            return {...live,destructionReward:next};
          });
          for(const [setting,label] of [['cause','파괴 원인'],['frequency','발동 횟수'],['reward','보상']]){
            const choices=DESTRUCTION_OPTIONS211[setting];
            box.append(field(label,options[setting],{type:'string',enum:Object.keys(choices),enumNames:Object.values(choices)},
              value=>update(setting,value),`${prefix}.${setting}`));
          }
          box.append(field(options.reward==='draw'?'드로우할 매수':'회복할 LP',options.amount,
            {type:'integer',...destructionAmount211(options.reward)},value=>update('amount',value),`${prefix}.amount`));
        }
        if(spec.type==='stat-aura'){
          const aura={...AURA_DEFAULT199,...(row.aura??{})};
          box.append(el('p',`조건 · ${auraSummary199(row.aura,spec)}`,'au-hint au-aura-summary199'));
          for(const [group,label] of AURA_GROUPS199){
            const set=el('fieldset',null,'au-aura-group199'),chips=el('div',null,'au-filter-chips au-chips199');set.append(el('legend',label));
            for(const [bit,name] of auraOptions199(spec,group)){
              const chip=el('label',null,'level-choice au-chip199'),input=el('input');input.type='checkbox';input.checked=(aura[group]&bit)!==0;input.disabled=!currentState.canEdit;
              input.setAttribute('aria-label',`${label} ${name}`);input.dataset.editKey=`${key}.${index}.aura.${group}.${bit}`;
              // (203) A refused chip change reports its reason instead of failing silently.
              input.addEventListener('change',()=>{try{Promise.resolve(replace(row.kind,live=>{const now={...AURA_DEFAULT199,...(live.aura??{})};return {...live,aura:{...now,[group]:input.checked?(now[group]|bit):(now[group]&~bit)}};})).catch(onError);}catch(error){onError(error);}});
              chip.append(input,el('span',name));chips.append(chip);
            }
            set.append(chips);box.append(set);
          }
          for(const [stat,label,minimum,maximum] of [['atk','공격력 조정',spec.atk_min,spec.atk_max],['def','수비력 조정',spec.def_min,spec.def_max]]){
            const wrap=field(label,aura[stat],{type:'integer',minimum,maximum},value=>replace(row.kind,live=>({...live,aura:{...AURA_DEFAULT199,...(live.aura??{}),[stat]:value}})),`${key}.${index}.aura.${stat}`);
            const input=wrap.querySelector?.('input');if(input)input.step=String(spec.step??100);box.append(wrap);
          }
        }
        if(spec.type==='counted-source-cards'){
          const entryId=entry=>shared?entry.card?.internal_id:entry.sourceId,total=(row.entries??[]).reduce((n,r)=>n+r.count,0);
          box.append(el('p',`${definition.label} · ${total}/12장`,'au-hint'));
          for(const [j,entry] of (row.entries??[]).entries()){
            const id=entryId(entry),card=currentCards.find(c=>c.source_id===id),line=el('div',null,'au-toolbar');
            line.append(el('span',card?.name_ko??'카드'),field('매수',entry.count,{type:'integer',minimum:1,maximum:12},count=>replace(row.kind,live=>({...live,entries:live.entries.map(item=>entryId(item)===id?{...item,count}:item)})),`${key}.${index}.grave.${j}`),button('빼기',()=>replace(row.kind,live=>({...live,entries:live.entries.filter(item=>entryId(item)!==id)}))));box.append(line);
          }
          chooseCard(box,null,card=>replace(row.kind,live=>live.entries.some(item=>entryId(item)===card.source_id)?live:{...live,entries:[...live.entries,shared?{card:cardRef(card),count:1}:{sourceId:card.source_id,count:1}]}),`${key}.${index}.grave.add`,card=>{const latest=liveRows().find(item=>item.kind===row.kind);return latest&&(latest.entries??[]).reduce((n,r)=>n+r.count,0)<12&&mainCard(card)&&!latest.entries.some(item=>entryId(item)===card.source_id);});
        }
      }
      if(counterHelp)box.append(remove);
      host.append(traitFold203(box,row,key,summaryOptions));
    }
    const maximum=shared?10:8,available=definitions.filter(kind=>!rows.some(row=>row.kind===kind.kind));
    if(rows.length<maximum&&available.length){
      const select=el('select'),choiceKey=`trait-choice:${currentState.user?.id??''}:${key}`;
      select.disabled=!currentState.canEdit;select.setAttribute('aria-label','추가할 특성');select.dataset.editKey=choiceKey;editing041.bind(select);
      for(const kind of available){const option=el('option',kind.label);option.value=kind.kind;select.append(option);}
      const chosen=filters.get(choiceKey);
      if(available.some(kind=>kind.kind===chosen))select.value=chosen;
      const add=button('특성 추가',()=>{
        const definition=definitions.find(kind=>kind.kind===select.value),latest=liveRows();
        if(!definition||latest.some(row=>row.kind===definition.kind))throw Error('이미 추가된 특성입니다. 현재 목록에서 수정해 주세요.');
        if(latest.length>=maximum)throw Error(`특성은 ${maximum}개까지 추가할 수 있습니다.`);
        const source=Object.values(definition.fields).find(spec=>spec.type==='source-card'),first=currentCards.find(card=>traitCardMatches089(card,source?.filter));
        let next=shared?{kind:definition.kind}:{kind:definition.kind,...clone(form.compiled.defaults)};
        for(const [fieldKey,spec] of Object.entries(definition.fields)){
          if(spec.type==='integer')next[fieldKey]=definition.kind===GRAVE_RECOVER259.kind&&fieldKey==='threshold'?2:traitDefault196(definition.kind,fieldKey,spec);
          if(spec.type==='counter-id')next[fieldKey]=1;
          if(spec.type==='grave-card-type')next[fieldKey]='all';
          if(spec.type==='enum')next.position=shared?'attack':spec.values[0];
          if(spec.type==='stat-aura')next.aura={...AURA_DEFAULT199};
          if(spec.type==='destruction-reward')next.destructionReward={...DESTRUCTION_DEFAULT211};
          if(spec.type==='source-card'||spec.type==='counted-source-cards'){
            if(!first)throw Error('선택 가능한 카드가 없습니다.');
            if(spec.type==='source-card'){if(shared)next.card=cardRef(first);else next.sourceId=first.source_id;}
            else next.entries=[shared?{card:cardRef(first),count:1}:{sourceId:first.source_id,count:1}];
          }
        }
        // (203) A just-added trait opens so its card or value can be chosen right away.
        filters.set(traitOpenKey203(key,definition.kind),true);
        return onRows([...latest,next]);
      });add.disabled=!currentState.canEdit;
      // (184) The help of the kind about to be added, so its meaning is visible before adding it.
      const addHelp=el('p','','au-hint au-trait-help184');const showAddHelp=()=>{const chosen=definitions.find(kind=>kind.kind===select.value);addHelp.textContent=COUNTER_TRAIT_HELP253[select.value]??(chosen?traitHelp184(chosen):'');addHelp.hidden=!addHelp.textContent;};
      select.addEventListener('change',()=>{filters.set(choiceKey,select.value);showAddHelp();});
      if(currentState.canEdit&&available.length>6)host.append(traitSearch276({el,available,select,add,help:def=>COUNTER_TRAIT_HELP253[def.kind]??traitHelp184(def),update:()=>{filters.set(choiceKey,select.value);showAddHelp();},canEdit:currentState.canEdit}));
      showAddHelp();host.append(select,add,addHelp);
    }
  }
  function foldForm(host,label,key,renderContent,className){
    const disclosure=el('details',null,className);
    const stateKey=`form-open:${currentState.user?.id??''}:${key}`;
    disclosure.append(el('summary',label));
    bindFoldState(disclosure,stateKey);
    let content=null;
    const showContent=()=>{
      if(content)return;
      content=el('div',null,'au-folded-form-content');
      renderContent(content);
      disclosure.append(content);
    };
    if(disclosure.open)showContent();
    disclosure.addEventListener('toggle',event=>{
      if(event.target===disclosure&&disclosure.isConnected&&disclosure.open)showContent();
    });
    host.append(disclosure);
  }
  function characterTraitDisclosure(host,label,key,renderContent,profile=false){
    foldForm(host,label,key,renderContent,profile?'au-category-group054 au-character-trait-profile':'au-trait-editor au-character-traits');
  }
  function schemaForm(host,schema,value,change,prefix,getValue=()=>value){
    for(const [key,spec] of Object.entries(schema?.properties??{})){
      if(spec.readOnly||spec.hidden)continue;
      const label=spec.title??spec.label??names[key]??key,val=value?.[key],latest=()=>getValue()?.[key];
      if(spec.type==='object'){
        const group=el('fieldset',null,'au-form-group');group.append(el('legend',label));
        schemaForm(group,spec,val??{},fields=>change({[key]:{...(latest()??{}),...fields}}),`${prefix}.${key}`,()=>latest()??{});host.append(group);continue;
      }
      if(spec.widget==='card_sources'){
        const group=el('fieldset',null,'au-form-group');group.append(el('legend',`${label} · ${(val??[]).length}장`));
        for(const id of val??[]){const card=currentCards.find(card=>card.source_id===id);group.append(button(`${card?.name_ko??'카드'} ×`,()=>change({[key]:(latest()??[]).filter(value=>value!==id)})));}
        chooseCard(group,null,card=>{
          const current=latest()??[],maximum=spec.maxItemsFrom?getValue()?.[spec.maxItemsFrom]:spec.maxItems??1450;
          if(current.includes(card.source_id))return;
          if(current.length>=maximum)throw Error('선택 가능한 카드 수를 확인해 주세요.');
          return change({[key]:[...current,card.source_id]});
        },`${prefix}.${key}`,card=>spec.filter==='shop'?card.stock&&!nativeExtra039(card)&&card.effective_copy_limit>0:spec.filter==='pack'?['N','R','SR','UR'].includes(card.rarity):true);host.append(group);continue;
      }
      if(spec.widget==='skills'){
        if(spec.variant==='compiled_character_skill_profiles'){
          characterTraitDisclosure(host,`${label} · ${(val??[]).length}개`,`${prefix}.${key}`,group=>{
            group.append(el('p','전투 설정에서 이름을 고르면 선택한 묶음의 특성이 적용됩니다.','au-hint'));
            for(const profile of val??[]){
              const profileKey=`${prefix}.profile.${profile.profile_id}`;
              const profileNow=()=>latest()?.find(item=>item.profile_id===profile.profile_id);
              const update=fields=>{if(!profileNow())throw Error('이 특성 묶음이 변경됐습니다. 현재 목록을 확인해 주세요.');return change({[key]:(latest()??[]).map(item=>item.profile_id===profile.profile_id?{...item,...fields}:item)});};
              characterTraitDisclosure(group,`${profile.name} · ${(profile.skills??[]).length}개`,profileKey,box=>{
                sharedImpact276(box,prefix,profile.profile_id);
                box.append(field('특성 묶음 이름',profile.name,{type:'string',minLength:1,maxLength:100},name=>update({name}),`${profileKey}.name`));
                skillFields(box,profile.skills??[],skills=>update({skills}),profileKey,true,()=>profileNow()?.skills??[]);
                box.append(button('특성 묶음 제거',()=>change({[key]:(latest()??[]).filter(item=>item.profile_id!==profile.profile_id)})));
              },true);
            }
            const add=button('특성 묶음 추가',()=>{const current=latest()??[];if(current.length>=10)throw Error('특성 묶음은 10개까지 추가할 수 있습니다.');return change({[key]:[...current,{profile_id:`profile-${crypto.randomUUID()}`,name:'새 특성 묶음',skills:[]}]});});
            add.disabled=!currentState.canEdit||(val??[]).length>=10;group.append(add);
            if((val??[]).length>=10)group.append(el('p','특성 묶음은 10개까지 설정할 수 있습니다.','au-hint'));
          });continue;
        }
        if(spec.variant==='compiled_character_skills'){
          characterTraitDisclosure(host,`기본 특성 · ${(val??[]).length}개`,`${prefix}.${key}`,group=>{
            sharedImpact276(group,prefix);
            group.append(el('p','전투 설정에서 ‘기본 특성’을 선택할 때 적용됩니다.','au-hint'));
            skillFields(group,val??[],rows=>change({[key]:rows}),`${prefix}.${key}`,true,()=>latest()??[]);
          });continue;
        }
        const group=el('fieldset',null,'au-form-group');group.append(el('legend',label));
        skillFields(group,val??[],rows=>change({[key]:rows}),`${prefix}.${key}`,false,()=>latest()??[]);
        host.append(group);continue;
      }
      if(spec.type==='array'){
        if(spec.items?.enum){
          const group=el('fieldset',null,'au-form-group');group.append(el('legend',label));
          for(const option of spec.items.enum)group.append(field(spec.items.enumNames?.[spec.items.enum.indexOf(option)]??option,(val??[]).includes(option),{type:'boolean'},checked=>{const current=latest()??[];return change({[key]:checked?[...new Set([...current,option])]:current.filter(value=>value!==option)});},`${prefix}.${key}.${option}`));host.append(group);
        }else host.append(el('p',`${label} · ${(val??[]).length}개`,'au-hint'));continue;
      }
      host.append(field(label,val,spec,next=>change({[key]:next}),`${prefix}.${key}`));
    }
  }
  function openCard(card,{from=null,back=false}={}){
    const previous198=dialog?.open?Number(dialog.dataset.source):null;if(from)relationTrail198.push(from.source_id);else if(!back&&previous198!==card.source_id)relationTrail198=[];
    if(!dialog){dialog=el('dialog',null,'au-card-dialog');dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});doc.body.append(dialog);}dialog.dataset.source=String(card.source_id);dialog.setAttribute('aria-label',`${card.name_ko} 카드 정보`);dialog.replaceChildren();
    const body=el('div',null,'au-card-detail'),head=el('div',null,'au-card-heading');head.append(picture(card,{full:true}),el('h2',card.name_ko),el('p',[card.type,card.race,card.attribute,card.level?`레벨 ${card.level}`:'',card.atk!=null?`${card.atk} / ${card.def}`:''].filter(Boolean).join(' · ')));body.append(button('닫기',()=>dialog.close(),'au-dialog-close'));const back198=currentCards.find(row=>row.source_id===relationTrail198.at(-1));if(back198)body.append(button(`← ${back198.name_ko}`,()=>{relationTrail198.pop();openCard(back198,{back:true});},'au-card-back198'));body.append(head);const categoryLabels=cardCategoryLabels049(card);if(categoryLabels)body.append(categoryLabels);
    const description=el('p',null,'au-card-description'),lines=String(card.description_ko??'').split(/<br\s*\/?\s*>/i);
    if(lines.length===1)description.textContent=lines[0];
    else for(const [index,line] of lines.entries()){if(index)description.append(el('br'));description.append(el('span',line));}
    body.append(limitBadges(card,{includeUnrestricted:true}));
    const officialText=officialCardText(card.code);
    if(officialText){
      const link=el('a','공식 카드 텍스트','au-official-card-text212');
      link.setAttribute('href',officialText);link.setAttribute('target','_blank');link.setAttribute('rel','noopener noreferrer');
      body.append(link);
    }
    body.append(description);const relations198=cardRelationsSection198(card);if(relations198)body.append(relations198);body.append(cardDecks172(card));
    if(currentState.canEdit){
      const forms=el('div',null,'au-form-grid'),allowed=(currentState.bootstrap?.capabilities?.entities?.card_setting?.fields?.rarity?.values??['N','R','SR','UR']).filter(r=>r!=='L'||card.source_id<2390),rarities=[...new Set([...allowed,...(card.source_id<2390?['L']:[]),card.rarity])];
      const {maximumNormalLimit,maximumSpeedLimit}=packCard(card.source_id,card.identity_key)??{};
      const effectToken=maximumNormalLimit===0,stockReadOnly=card.rarity==='L'||effectToken;
      forms.append(field('카드 이름',card.name_ko,{type:'string',maxLength:100},v=>cardPatch('card_display',card,{name:v}),`card.${card.source_id}.name`),field('영문 이름',card.name_en,{type:'string',maxLength:160},v=>cardPatch('card_display',card,{name_english:v}),`card.${card.source_id}.english`),field('카드 설명',card.description_ko,{type:'string',multiline:true,maxLength:12000},v=>cardPatch('card_display',card,{description:v}),`card.${card.source_id}.description`),field('등급',card.rarity,{type:'string',enum:rarities,readOnlyValues:card.source_id<2390?[]:rarities.filter(v=>!allowed.includes(v))},v=>cardPatch('card_setting',card,v==='L'?{rarity:v,stock:false,draw_enabled:false}:{rarity:v}),`card.${card.source_id}.rarity`),field('상점 판매',card.stock,{type:'boolean',readOnly:stockReadOnly},v=>cardPatch('card_setting',card,{stock:v}),`card.${card.source_id}.stock`),field('전투 보상',card.draw_enabled!==false,{type:'boolean',readOnly:stockReadOnly},v=>cardPatch('card_setting',card,{draw_enabled:v}),`card.${card.source_id}.draw`));body.append(forms,el('small','설명을 바꾸어도 카드의 실제 효과 처리 규칙은 바뀌지 않습니다.','au-hint'));
      if(!effectToken){
        const limits=el('details',null,'au-trait-editor');limits.append(el('summary','플레이어 카드 제한'));
        const schema=formSchema039(currentState,cardEntity('card_limit',card)),normal=schema.properties.normal_limit;
        if(maximumNormalLimit!=null&&normal?.enum){
          const admitted=normal.enum.map((value,index)=>({value,label:normal.enumNames[index]})).filter(({value})=>value==null||value<=maximumNormalLimit);
          normal.enum=admitted.map(option=>option.value);
          normal.enumNames=admitted.map(option=>option.label);
        }
        const speed=schema.properties.speed_limit;
        if(maximumSpeedLimit!=null&&speed?.enum){
          const admitted=speed.enum.map((value,index)=>({value,label:speed.enumNames[index]}))
            .filter(({value})=>value==null||value>=0&&value<=maximumSpeedLimit);
          speed.enum=admitted.map(option=>option.value);
          speed.enumNames=admitted.map(option=>option.label);
        }
        schemaForm(limits,schema,{normal_limit:card.normal_limit_setting,speed_limit:card.speed_limit_setting},fields=>cardPatch('card_limit',card,fields),`card.${card.source_id}.limit`);body.append(limits);
      }
      const currentCard066=()=>currentCards.find(item=>item.source_id===card.source_id)??card,annotationFields066=currentState.bootstrap?.capabilities?.entities?.card_annotation?.fields??{};
      const tags=el('fieldset',null,'au-form-group au-category-editor054');tags.append(el('legend','카테고리'));
      const picker=categoryPicker054(`card.${card.source_id}.categories`,card.tags,values=>{const maximum=annotationFields066.tags?.max??12;if(values.length>maximum)throw Error(`카테고리는 ${maximum}개까지 선택할 수 있습니다.`);return cardPatch('card_annotation',card,{tags:values});});
      tags.append(picker.root);if(!categories().length)tags.append(el('small','카드 도감의 카테고리 관리에서 분류를 추가할 수 있습니다.','au-hint'));body.append(tags);
      const related=el('details',null,'au-trait-editor');related.append(el('summary',`관련 카드 · ${card.links.length}개`));
      for(const reference of card.links){
        const linked=currentCards.find(item=>item.slot===reference.slot&&item.identity_key===reference.identity_key),remove=button(linked?`${linked.name_ko} ×`:`정보가 바뀐 관련 카드 · ${reference.slot}번 연결 제거`,()=>cardPatch('card_annotation',card,{links:currentCard066().links.filter(item=>item.slot!==reference.slot||item.identity_key!==reference.identity_key)}));
        if(!linked){related.open=true;related.append(el('p','사용할 수 없는 관련 카드 연결입니다. 이 연결을 제거하거나 대상 카드를 다시 선택해 주세요.','au-field-error'));}
        related.append(remove);
      }
      chooseCard(related,null,linked=>{
        const latest=currentCard066(),maximum=annotationFields066.links?.max??20;
        if(linked.source_id===card.source_id||latest.links.some(reference=>reference.identity_key===linked.identity_key))return;
        if(latest.links.length>=maximum)throw Error(`관련 카드는 ${maximum}개까지 연결할 수 있습니다.`);
        return cardPatch('card_annotation',card,{links:[...latest.links,{slot:linked.slot,identity_key:linked.identity_key}]});
      },`card.${card.source_id}.related`,linked=>linked.source_id!==card.source_id);body.append(related);
    }
    const selectedDeck=entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===selected.get('decks'));if(selectedDeck&&card.playable!==false&&!card.special){const add=button(`「${deckManagementTitle041(selectedDeck.content,'편집 중인 덱')}」에 추가`,()=>{const next=changeDeckCard039(selectedDeck.content,card,1,currentCards);return patch(selectedDeck,{main:next.main,extra:next.extra});},'au-primary');add.disabled=!currentState.canEdit;body.append(add);}
    if(currentState.canEdit&&currentState.manualSave060&&onSaveDrafts060){
      const types=['card_display','card_setting','card_annotation','card_limit'],scope={id:String(card.source_id),types},actions=el('div',null,'au-card-save060'),message=el('span'),save=button('이 카드 저장',()=>onSaveDrafts060(scope),'au-primary');actions.append(message,save);
      let choices=null,choiceButtons=[];if(onResolveDrafts060){choices=el('div',null,'au-card-save-choices060');choiceButtons=[button('내 수정 유지',()=>onResolveDrafts060(scope,'local')),button('DB 내용 사용',()=>onResolveDrafts060(scope,'remote'))];choices.append(...choiceButtons);actions.append(choices);}
      body.append(actions);manualSaveControl060(scope,save,{message,choices,choiceButtons});
    }
    dialog.append(body);if(!dialog.open)dialog.showModal();if(from||back)dialog.scrollTop=0;
  }
  function deckQuantity046(card,deck,{owned=false}={}){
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
    const controls=el('div',null,`au-quantity${owned?' au-deck-quantity':''}`),minus=button('−',()=>change(-1)),plus=button('＋',()=>change(1));
    controls.dataset.quantityId=String(card.source_id);
    controls.setAttribute('role','group');controls.setAttribute('aria-label',`${card.name_ko} 매수`);
    minus.setAttribute('aria-label',`${card.name_ko} 빼기`);plus.setAttribute('aria-label',`${card.name_ko} 추가`);
    minus.disabled=!currentState.canEdit||quantity===0;
    let reason='';try{changeDeckCard039(content,card,1,currentCards);}catch(error){reason=error.message;}
    plus.disabled=!currentState.canEdit||Boolean(reason);plus.title=currentState.canEdit?reason:'편집하려면 로그인해 주세요.';
    const count=el('span',quantity);count.setAttribute('aria-label',`${quantity}장`);controls.append(minus,count,plus);return controls;
  }
  function deckCoverCheckbox(deck,card){
    const label=el('label',null,'au-deck-cover'),input=el('input');
    input.type='checkbox';
    input.checked=deck.content.representative_source_id===card.source_id;
    input.disabled=!currentState.canEdit;
    input.setAttribute('aria-label',`${card.name_ko}를 시작 덱 대표 카드로 지정`);
    input.dataset.editKey=`deck.${deck.entity_id}.cover.${card.source_id}`;
    input.onchange=async()=>{
      const live=entities039(currentState).find(row=>row.entity_type==='deck'&&row.entity_id===deck.entity_id);
      if (!live || !currentState.canEdit) return;
      const representative_source_id=input.checked ? card.source_id : null;
      try { await patch(live,{representative_source_id}); }
      catch(error){
        input.checked=live.content.representative_source_id===card.source_id;
        onError(error);
      }
    };
    label.append(input,el('span','대표 카드'));
    return label;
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
  function cardGrid(host,cards,{deck=null,bulk=null}={}){const grid=el('div',null,'au-card-grid');for(const card of cards){const tile=el('article',null,'au-card-tile'),art=button('',()=>openCard(currentCards.find(c=>c.source_id===card.source_id)??card),'au-card-art');art.setAttribute('aria-label',`${card.name_ko} 카드 정보`);art.append(picture(card));tile.append(art);if(bulk){const check=el('input',null,'au-bulk-check170');check.type='checkbox';check.checked=bulk.selected.has(card.source_id);check.setAttribute('aria-label',`${card.name_ko} 선택`);check.setAttribute('data-bulk-id',String(card.source_id));check.onclick=event=>bulk.toggle(card.source_id,check.checked,event?.shiftKey===true);tile.classList.toggle('au-selected170',check.checked);tile.prepend(check);}const categoryLabels=cardCategoryLabels049(card);if(categoryLabels)tile.append(categoryLabels);tile.append(el('strong',card.name_ko),el('span',card.rarity,'au-rarity'),el('small',card.type,'au-card-kind'),limitBadges(card));if(deck){tile.append(deckQuantity046(card,deck));tile.draggable=true;tile.ondragstart=e=>e.dataTransfer.setData('application/x-authoring039-card',JSON.stringify({source_id:card.source_id,deck_id:deck.entity_id}));}grid.append(tile);}host.append(grid);}
  function categoryManager(host){
    const owner=currentState.user?.id??(currentState.canEdit?'editor':'public');
    if(categoryEditor056.owner!==owner)Object.assign(categoryEditor056,{owner,open:false,archivedOpen:false,name:'',renames:new Map()});
    const categorySpec=formSchema039(currentState,{entity_type:'category'}).properties.name??{type:'string',minLength:1,maxLength:40},box=el('details',null,'au-trait-editor'),summary=el('summary','카테고리 관리');
    box.dataset.editKey='category056.management';summary.dataset.editKey='category056.management.summary';box.open=categoryEditor056.open;box.ontoggle=()=>{categoryEditor056.open=box.open;};box.append(summary);
    for(const category of categories()){
      const row=el('div',null,'au-toolbar'),id=category.entity.entity_id,renames=categoryEditor056.renames;
      const draft=renames.get(id)??{name:category.name,busy:false};
      const write=currentState.writeState,rejected=write?.entityType==='category'&&write.entityId===id&&write.rejected===true;
      if(rejected)draft.busy=false;
      const label=el('label',null,'au-field'),rename=el('input'),archive=button('보관',()=>patch(category.entity,{},'delete'));
      rename.value=draft.name;rename.maxLength=categorySpec.maxLength;
      rename.setAttribute('aria-label','카테고리 이름');rename.dataset.editKey=`category.${id}.name`;
      label.append(el('span','카테고리 이름'),rename);
      editing041.bind(rename);
      const save=button('이름 저장',async()=>{
        if(!currentState.canEdit||draft.busy||category.entity.pending&&!rejected||editing041.isComposing(rename))return;
        const name=canonicalPositionCategory212(validateInput039(categorySpec,rename.value.trim()));
        if(!rejected&&name===category.name)return;
        const duplicate=entities039(currentState).find(entity=>entity.entity_type==='category'&&entity.entity_id!==id&&entity.content.name===name);
        if(duplicate)throw Error(duplicate.content.archived?'보관한 카테고리 이름입니다.':'같은 이름의 카테고리가 있습니다.');
        draft.busy=true;renames.set(id,draft);updateButtons();
        try{
          const result=await patch(category.entity,{name});
          if(result?.discarded)draft.busy=false;
          else renames.delete(id);
        }catch(error){draft.busy=false;throw error;}
        finally{updateButtons();}
      });
      save.setAttribute('aria-label',`${id} 이름 저장`);
      function updateButtons(){
        rename.disabled=!currentState.canEdit||draft.busy||Boolean(category.entity.pending&&!rejected);
        save.disabled=rename.disabled||!rename.value.trim()||!rejected&&rename.value.trim()===category.name||editing041.isComposing(rename);
        archive.disabled=rename.disabled||rename.value.trim()!==category.name;
      }
      rename.oninput=rename.oncompositionend=()=>{
        draft.name=rename.value;
        if(draft.name===category.name)renames.delete(id);
        else renames.set(id,draft);
        updateButtons();
      };
      rename.oncompositionstart=()=>{save.disabled=true;};
      updateButtons();row.append(label,save,archive);box.append(row);
    }
    const input=el('input');input.placeholder='새 카테고리 이름';input.maxLength=categorySpec.maxLength;input.value=categoryEditor056.name;input.setAttribute('aria-label','새 카테고리 이름');input.dataset.editKey='category056.new-name';editing041.bind(input);
    input.oninput=input.oncompositionend=()=>{categoryEditor056.name=input.value;};
    const add=button('카테고리 추가',()=>{
      const name=canonicalPositionCategory212(validateInput039(categorySpec,input.value.trim()));categoryEditor056.name=input.value;categoryEditor056.open=true;
      const known=entities039(currentState).find(row=>row.entity_type==='category'&&(row.entity_id===name||row.content.name===name));
      if(known)throw Error(known.content.archived?'보관한 카테고리입니다. 아래에서 복원해 주세요.':'같은 이름의 카테고리가 있습니다.');
      return Promise.resolve(onChange('category',name,{name},{operation:'create'})).then(ack=>{
        if(ack?.discarded||categoryEditor056.owner!==owner||categoryEditor056.name.trim()!==name)return;
        categoryEditor056.name='';const current=[...(currentRoot?.querySelectorAll('[data-edit-key]')??[])].find(node=>node.dataset.editKey==='category056.new-name');if(current?.value.trim()===name)current.value='';
      });
    });
    add.dataset.editKey='category056.add';add.disabled=!currentState.canEdit;box.append(input,add);
    const archived=categoryEntities212().filter(e=>e.content.archived);
    if(archived.length){const list=el('details'),archiveSummary=el('summary','보관한 카테고리');list.open=categoryEditor056.archivedOpen;list.ontoggle=()=>{categoryEditor056.archivedOpen=list.open;};archiveSummary.dataset.editKey='category056.archived.summary';list.append(archiveSummary);for(const e of archived)list.append(button(`${e.content.name} 복원`,()=>patch(e,{archived:false})));box.append(list);}host.append(box);
  }
  // ---- 170: recent changes, bulk card edits ----
  const BULK_MAX170=200;
  function recentFor170(sha){
    const key=sha??'latest';let entry=recentCards170.get(key);if(entry)return entry;
    entry={loading:true,result:null};recentCards170.set(key,entry);
    if(!history170){entry.loading=false;entry.result={ok:false,message:'변경 기록을 불러올 연결이 없습니다.'};return entry;}
    Promise.resolve().then(()=>history170.changedCards(sha)).then(result=>{entry.result=result;}).catch(error=>{entry.result={ok:false,message:error?.message??'변경 기록을 불러오지 못했습니다.'};}).finally(()=>{entry.loading=false;if(recentCards170.get(key)===entry)refreshCatalog041?.();});
    return entry;
  }
  function toggleBulk170(results,orderedIds,id,on,shift){
    const next=shift&&bulk170.anchor!=null?selectRange170(bulk170.selected,orderedIds,bulk170.anchor,id,on):new Set(bulk170.selected);
    if(!shift||bulk170.anchor==null){if(on)next.add(id);else next.delete(id);}
    bulk170.anchor=id;bulk170.message=next.size>BULK_MAX170?`한 번에 ${BULK_MAX170}장까지 고를 수 있습니다.`:'';
    bulk170.selected.clear();for(const value of [...next].slice(0,BULK_MAX170))bulk170.selected.add(value);
    for(const node of results.querySelectorAll('.au-bulk-check170')){const checked=bulk170.selected.has(Number(node.getAttribute('data-bulk-id')));node.checked=checked;node.parentElement?.classList.toggle('au-selected170',checked);}
    bulk170.refresh?.();
  }
  function applyBulk170(redisplay){
    if(!currentState.canEdit)throw Error('편집 계정으로 로그인해 주세요.');
    const cards=currentCards.filter(card=>bulk170.selected.has(card.source_id));
    if(!cards.length)throw Error('편집할 카드를 먼저 고르세요.');
    if(!bulk170.rarity&&!bulk170.add.length&&!bulk170.remove.length)throw Error('바꿀 등급이나 넣고 뺄 카테고리를 고르세요.');
    const capability=currentState.bootstrap?.capabilities?.entities??{},allowed=capability.card_setting?.fields?.rarity?.values??['N','R','SR','UR'],maxTags=capability.card_annotation?.fields?.tags?.max??12;
    const {patches,skipped}=bulkCardPatches170(cards,{rarity:bulk170.rarity||null,addTags:bulk170.add,removeTags:bulk170.remove,allowedRarities:allowed,maxTags});
    if(!patches.length){bulk170.message=skipped.length?skipped.slice(0,3).map(row=>row.reason).join(' '):'선택한 카드에 이미 같은 값이 들어 있습니다.';redisplay();return;}
    const failures=[];let staged=0;
    // Each card goes through the single editor's patch path; one undo step covers the batch.
    onGroup170(()=>{for(const change of patches){try{const result=cardPatch(change.type,change.card,change.fields);staged++;Promise.resolve(result).catch(onError);}catch(error){failures.push(`${change.card.name_ko}: ${error?.message??error}`);}}});
    const changed=new Set(patches.map(row=>row.id)).size;
    bulk170.message=[staged?`카드 ${changed.toLocaleString('ko-KR')}장에 변경 ${staged.toLocaleString('ko-KR')}건을 준비했습니다.${currentState.manualSave060?' 변경 사항 저장을 눌러 반영하세요. 되돌리기로 한 번에 취소할 수 있습니다.':''}`:'변경을 준비하지 못했습니다.',skipped.length?`${skipped.length}장은 건너뛰었습니다: ${skipped.slice(0,3).map(row=>row.reason).join(' ')}`:'',failures.slice(0,3).join(' ')].filter(Boolean).join(' ');
    redisplay();
  }
  function renderBulk170(box,listed,redisplay){
    box.replaceChildren();box.hidden=!currentState.canEdit;
    if(box.hidden){bulk170.on=false;bulk170.selected.clear();bulk170.anchor=null;return;}
    const known=new Set(currentCards.map(card=>card.source_id));for(const id of [...bulk170.selected])if(!known.has(id))bulk170.selected.delete(id);
    const toggle=button(bulk170.on?'여러 카드 편집 닫기':'여러 카드 편집',()=>{bulk170.on=!bulk170.on;bulk170.message='';if(!bulk170.on){bulk170.selected.clear();bulk170.anchor=null;}redisplay();},'au-bulk-toggle170');
    toggle.setAttribute('aria-expanded',String(bulk170.on));box.append(toggle);
    if(!bulk170.on){bulk170.refresh=null;return;}
    const count=el('p',null,'au-bulk-count170'),apply=button('선택한 카드에 적용',()=>applyBulk170(redisplay),'au-primary');count.setAttribute('role','status');
    bulk170.refresh=()=>{count.textContent=`선택 ${bulk170.selected.size.toLocaleString('ko-KR')}장${bulk170.message?` · ${bulk170.message}`:''}`;apply.disabled=!bulk170.selected.size;};
    const pick=(ids,on)=>{for(const id of ids){if(!on)bulk170.selected.delete(id);else if(bulk170.selected.size<BULK_MAX170)bulk170.selected.add(id);}bulk170.message=on&&ids.length>BULK_MAX170?`한 번에 ${BULK_MAX170}장까지 고를 수 있습니다.`:'';redisplay();};
    const tools=el('div',null,'au-bulk-tools170');tools.append(button('현재 페이지 선택',()=>pick(listed().pageRows.map(card=>card.source_id),true)),button('검색 결과 전체 선택',()=>pick(listed().rows.map(card=>card.source_id),true)),button('선택 해제',()=>{bulk170.selected.clear();bulk170.anchor=null;bulk170.message='';redisplay();}));
    const capability=currentState.bootstrap?.capabilities?.entities?.card_setting?.fields?.rarity?.values??['N','R','SR','UR'];
    const rarity=el('select'),rarityField=el('label',null,'au-field au-bulk-rarity170');rarity.setAttribute('aria-label','바꿀 등급');rarity.dataset.editKey='bulk170.rarity';
    for(const [value,label] of [['','등급 그대로'],...capability.map(value=>[value,`${value} 등급으로`])]){const option=el('option',label);option.value=value;rarity.append(option);}
    rarity.value=bulk170.rarity;rarity.onchange=()=>{bulk170.rarity=rarity.value;};rarityField.append(el('span','등급'),rarity);
    const addBox=el('fieldset',null,'au-form-group au-category-editor054 au-bulk-categories170'),removeBox=el('fieldset',null,'au-form-group au-category-editor054 au-bulk-categories170');
    addBox.append(el('legend','넣을 카테고리'),categoryPicker054('bulk170.add',bulk170.add,values=>{bulk170.add=values;bulk170.summarizeCategories?.();}).root);
    removeBox.append(el('legend','뺄 카테고리'),categoryPicker054('bulk170.remove',bulk170.remove,values=>{bulk170.remove=values;bulk170.summarizeCategories?.();}).root);
    const categoryDetails=el('details',null,'au-bulk-category-details170'),categorySummary=el('summary');categoryDetails.open=bulk170.categoriesOpen===true;categoryDetails.ontoggle=()=>{bulk170.categoriesOpen=categoryDetails.open;};const summarize=()=>{categorySummary.textContent=`카테고리 넣기·빼기${bulk170.add.length||bulk170.remove.length?` · 넣기 ${bulk170.add.length}개 · 빼기 ${bulk170.remove.length}개`:''}`;};summarize();categoryDetails.append(categorySummary,addBox,removeBox);bulk170.summarizeCategories=summarize;
    box.append(el('p','카드 그림 위 상자로 고르고, Shift를 누른 채 누르면 그 사이의 카드를 함께 고릅니다. 적용하면 카드마다 저장 전 변경이 준비됩니다.','au-hint'),count,tools,rarityField,categoryDetails,apply);
    bulk170.refresh();
  }
  function cardsPanel(host,{deck=null}={}){
    if(!deck&&currentState.canEdit)categoryManager055.render(host);
    const key=deck?'deck-cards':'cards',state=filters.get(key)??{...catalogDefaults170(),...(!deck?catalogUrl170?.read?.()??{}:{})};filters.set(key,state);if(!deck&&pendingCatalog170){Object.assign(state,pendingCatalog170);pendingCatalog170=null;}state.flags170=filterValues091(state.flags170);
    const browse=el('div',null,'au-catalog-browse'),modes=el('div',null,'au-catalog-modes');modes.setAttribute('role','group');modes.setAttribute('aria-label','카드 보기');
    const allCards=button('전체 카드',()=>{state.browse='all';state.page=1;display();}),recentCards=button('최근 추가',()=>{state.browse='recent';state.addition=catalogAdditions049(currentCards).latest?.key??'latest';state.additionTheme='all';state.sort=null;state.page=1;display();});modes.append(allCards,recentCards);browse.append(modes);
    const additionField=el('label',null,'au-catalog-order au-catalog-addition'),additionSelect=el('select');additionField.append(el('span','추가 묶음'),additionSelect);additionSelect.setAttribute('aria-label','추가 묶음');additionSelect.onchange=()=>{state.addition=additionSelect.value;state.additionTheme='all';state.page=1;display();};browse.append(additionField);
    const orderField=el('label',null,'au-catalog-order'),order=el('select');orderField.append(el('span','정렬'),order);order.setAttribute('aria-label','카드 정렬');for(const [value,label] of CARD_SORTS091){const option=el('option',label);option.value=value;order.append(option);}order.value=displaySort();order.onchange=()=>{state.sort=order.value;state.page=1;display();};browse.append(orderField);host.append(browse);
    const themeField=el('section',null,'au-addition-themes067'),themeLabel=el('h2','추가 카드 분류'),themeButtons=el('div');themeButtons.setAttribute('role','group');themeButtons.setAttribute('aria-label','추가 카드 분류');themeField.append(themeLabel,themeButtons);host.append(themeField);
    const toolbar=el('div',null,'au-catalog-tools au-catalog-toolbar'),searchRow=el('div',null,'au-catalog-search'),search=el('input');search.type='search';search.placeholder='이름·효과·조건 검색 (예: 전사족 빛속성)';search.setAttribute('aria-label','카드 검색');search.value=state.query;search.dataset.editKey=`${key}.search`;
    let searchTimer307=null,drawTime307=null,list307=null;const clear=button('검색 지우기',()=>{search.value='';state.query='';state.page=1;display();search.focus({preventScroll:true});},'au-search-clear');clear.hidden=!state.query;searchRow.append(search,clear);toolbar.append(searchRow);
    const flagRow170=el('div',null,'au-flags170'),flagInputs170=new Map();flagRow170.setAttribute('role','group');flagRow170.setAttribute('aria-label','목록 조건');
    for(const [flag,label,hint] of CATALOG_FLAGS170){const wrap=el('label',null,'au-flag170'),input=el('input');input.type='checkbox';input.setAttribute('aria-label',label);input.dataset.editKey=`${key}.flag170.${flag}`;wrap.title=hint;input.onchange=()=>{const set=new Set(filterValues091(state.flags170));if(input.checked)set.add(flag);else{set.delete(flag);if(flag==='recent'){recentCards170.delete(state.recent170??'latest');state.recent170=null;}}state.flags170=[...set];state.page=1;display();};wrap.append(input,el('span',label));flagRow170.append(wrap);flagInputs170.set(flag,input);}
    toolbar.append(flagRow170);
    // (171) 덱 만들기에서는 도감 관리용 조건(분류 없음·그림 없음·문제 있음·최근 변경)을 숨긴다.
    flagRow170.hidden=Boolean(deck);
    // Refresh only the results, preserving the input node and its live IME session.
    // Android may keep a Korean word composing until space, Enter or blur.
    // (307) Every key updates the query at once. Where a redraw is quick (a desktop) it follows each key; elsewhere the
    // results are redrawn when typing rests for a moment. Composing text
    // counts as typing, so results never wait for the end of a composition, and a composition that ends on the text
    // already searched does not start another redraw. Enter and the clear button do not wait.
    const updateSearch=()=>{if(state.query===search.value)return;state.query=search.value;state.page=1;clear.hidden=!state.query;redrawSearch307();};
    search.oninput=updateSearch;search.oncompositionend=updateSearch;search.onchange=updateSearch;search.onsearch=()=>{updateSearch();if(searchTimer307!==null)display();};
    const choices=[['type','종류',[...new Set(currentCards.map(c=>c.type).filter(Boolean))]],['tier','등급',['N','R','SR','UR','L']],['race','종족',[...new Set(currentCards.map(c=>c.race).filter(Boolean))]],['attribute','속성',[...new Set(currentCards.map(c=>c.attribute).filter(Boolean))]],['limit','일반 금제',['0','1','2','3']],['speedLimit','스피드 금제',['0','1','2','3','unrestricted']],['status','판매·보상',['stock','reward']]];
    const details=el('details',null,'au-filter-details au-filter091'),filterSummary=el('summary','카드 필터'),filterControls=new Map();details.open=filters.get(`${key}.filter-open`)??false;details.ontoggle=()=>filters.set(`${key}.filter-open`,details.open);details.append(filterSummary);
    details.append(el('p','여러 개를 고를 수 있습니다. 같은 항목은 ‘또는’, 다른 항목은 ‘그리고’로 적용합니다.','au-hint au-filter-hint091'));
    const facetGrid091=el('div',null,'au-facet-grid091');details.append(facetGrid091);
    const choiceLabel=(label,v)=>v==='unrestricted'?'제한 없음':v==='stock'?'상점 판매':v==='reward'?'전투 보상':label.includes('금제')?v==='0'?'금지':`${v}장`:v;
    function multiFilter091(fieldKey,label,values,sourceSelect=null){
      const root=el('fieldset',null,'au-facet091'),legend=el('legend',label),select=sourceSelect??el('select'),selectedValues=el('div',null,'au-facet-values091');root.append(legend);select.setAttribute('aria-label',label);
      if(!sourceSelect){const first=el('option','고르기');first.value='';select.append(first);for(const value of values){const option=el('option',choiceLabel(label,value));option.value=value;select.append(option);}}
      else if(select.options[0])select.options[0].textContent='고르기';
      select.value='';select.onchange=()=>{const value=select.value;if(!value)return;state[fieldKey]=[...new Set([...filterValues091(state[fieldKey]),value])];select.value='';state.page=1;display();};
      const clearGroup=button(`${label} 선택 해제`,()=>{state[fieldKey]=[];state.page=1;display();select.focus({preventScroll:true});},'au-facet-clear091');root.append(select,selectedValues,clearGroup);facetGrid091.append(root);
      const refresh=()=>{const selected=filterValues091(state[fieldKey]);legend.textContent=label+(selected.length?` · ${selected.length}개`:'');selectedValues.replaceChildren();for(const value of selected){const option=[...select.options].find(o=>o.value===value),name=option?.textContent??value,remove=button(`${name} 해제`,()=>{state[fieldKey]=filterValues091(state[fieldKey]).filter(v=>v!==value);state.page=1;display();select.focus({preventScroll:true});},'au-facet-chip091');remove.setAttribute('aria-label',`${label} ${name} 해제`);selectedValues.append(remove);}selectedValues.hidden=!selected.length;clearGroup.hidden=!selected.length;for(const option of select.options)if(option.value)option.disabled=selected.includes(option.value);select.disabled=select.options.length>1&&[...select.options].filter(o=>o.value).every(o=>o.disabled);};
      filterControls.set(fieldKey,{select,refresh});return select;
    }
    for(const [fieldKey,label,values]of choices)multiFilter091(fieldKey,label,values);
    const subtype=el('select');fillSubtypeFilter(subtype,'');multiFilter091('subtype','세부 종류',[],subtype);
    const categoryField=el('fieldset',null,'au-form-group au-category-editor054');
    const categoryModes=el('div',null,'au-category-modes054');
    categoryModes.setAttribute('role','radiogroup');
    categoryModes.setAttribute('aria-label','카테고리 포함 조건');
    const categoryModeInputs=[];
    for(const [value,text] of [['all','모두 포함'],['any','하나라도 포함']]){
      const label=el('label',null,'au-category-option054'),input=el('input');
      input.type='radio';
      input.name=`${key}.category-match`;
      input.value=value;
      input.setAttribute('aria-label',text);
      input.onchange=()=>{if(input.checked){state.categoryMatch=value;state.page=1;display();}};
      label.append(input,el('span',text));
      categoryModes.append(label);
      categoryModeInputs.push(input);
    }
    const categoryPicker=categoryPicker054(`${key}.categories`,state.tags,values=>{state.tags=values;state.page=1;display();},'filter');
    categoryField.append(el('legend','카테고리 필터'),categoryModes,categoryPicker.root);
    details.append(categoryField);
    let stat=statWidgets.get(key);if(!stat){const root=el('section',null,'stat-filters');stat={root,api:createStatFilters(root,()=>stat.onChange?.())};const oldHeading=root.querySelector('h3');if(oldHeading){root.insertBefore(el('h2',oldHeading.textContent),oldHeading);oldHeading.remove();}statWidgets.set(key,stat);}stat.onChange=()=>{for(const n of stat.root.querySelectorAll('input,select'))n.dataset.editKey=`${key}.stat.${n.id||n.getAttribute('aria-label')||n.value}`;state.statConditions=stat.api.values();state.page=1;display();};details.append(stat.root);
    const reset=()=>{Object.assign(state,{query:'',type:[],tier:[],race:[],attribute:[],subtype:[],page:1,tags:[],categoryMatch:'all',statConditions:[],status:[],limit:[],speedLimit:[],browse:'all',addition:'latest',additionTheme:'all',sort:null,flags170:[],recent170:null});search.value='';for(const control of filterControls.values())control.select.value='';categoryPicker.setSelected([]);stat.api.reset();display();};details.append(button('필터 초기화',reset));toolbar.append(details);host.append(toolbar);
    const bulkBox170=deck?null:el('section',null,'au-bulk170');if(bulkBox170){bulkBox170.setAttribute('aria-label','여러 카드 편집');host.append(bulkBox170);}
    const results=el('section',null,'au-catalog-results');results.setAttribute('aria-label','카드 검색 결과');host.append(results);
    function displaySort(){return state.sort??(state.browse==='recent'&&!state.query.trim()?'registered':'relevance');}
    // A document without a window has no typing bursts (and no timers of its own): draw at once.
    // So does a device whose last redraw kept up with typing; one that cannot be timed waits.
    function redrawSearch307(){
      const win=doc.defaultView;if(!win?.setTimeout||drawTime307!==null&&drawTime307<=QUICK_DRAW307){display();return;}
      win.clearTimeout(searchTimer307);searchTimer307=win.setTimeout(()=>{searchTimer307=null;if(results.isConnected)display();},SEARCH_DELAY307);
    }
    // The rows of the text in the search box. Buttons that act on the list ask for them here: a waiting redraw is done
    // first, so a press never takes the cards of an older search.
    function listed307(){if(searchTimer307!==null)display();return list307;}
    function display(){const clock=doc.defaultView?.performance,start=clock?.now();draw307();drawTime307=clock?clock.now()-start:null;}
    function draw307(){
      if(searchTimer307!==null){doc.defaultView.clearTimeout(searchTimer307);searchTimer307=null;}
      const additions=catalogAdditions049(currentCards);if(state.sort&&!CARD_SORTS091.some(([value])=>value===state.sort))state.sort=null;if(state.browse==='recent'&&!additions.latest)state.browse='all';
      allCards.setAttribute('aria-pressed',String(state.browse!=='recent'));recentCards.setAttribute('aria-pressed',String(state.browse==='recent'));recentCards.disabled=!additions.latest;recentCards.title=additions.latest?`최근에 추가된 ${additions.latest.count.toLocaleString('ko-KR')}종 보기`:'아직 추가된 카드가 없습니다.';
      additionField.hidden=state.browse!=='recent';additionSelect.replaceChildren();for(const [index,group] of additions.groups.entries()){const option=el('option',`${group.label}${index===0?' (최근)':''} · ${group.count.toLocaleString('ko-KR')}종`);option.value=group.key;additionSelect.append(option);}if(additions.groups.length>1){const option=el('option',`추가 카드 전체 · ${additions.count.toLocaleString('ko-KR')}종`);option.value='all';additionSelect.append(option);}if(state.addition==='latest'||state.addition!=='all'&&!additions.groups.some(group=>group.key===state.addition))state.addition=additions.latest?.key??'latest';additionSelect.value=state.addition;order.value=displaySort();
      const themes=additionThemes067(currentCards,state.addition,additions);if(!themes.some(theme=>theme.key===state.additionTheme))state.additionTheme='all';themeField.hidden=state.browse!=='recent';themeButtons.replaceChildren();for(const theme of [{key:'all',label:'분류 전체',count:themes.reduce((sum,row)=>sum+row.count,0)},...themes]){const choose=button(`${theme.label} · ${theme.count.toLocaleString('ko-KR')}종`,()=>{state.additionTheme=theme.key;state.page=1;display();});choose.dataset.theme=theme.key;choose.setAttribute('aria-pressed',String(state.additionTheme===theme.key));themeButtons.append(choose);}
      for(const input of categoryModeInputs)input.checked=input.value===state.categoryMatch;
      clear.hidden=!state.query;categoryPicker.setSelected(state.tags);for(const control of filterControls.values())control.refresh();for(const [flag,input] of flagInputs170)input.checked=filterValues091(state.flags170).includes(flag);const active=[...choices.map(([fieldKey])=>fieldKey),'subtype'].reduce((n,fieldKey)=>n+filterValues091(state[fieldKey]).length,0)+state.tags.length+(state.statConditions?.length??0);filterSummary.textContent=active?`카드 필터 · ${active}개 적용`:'카드 필터';
      const flags170=filterValues091(state.flags170),recent170=flags170.includes('recent')?recentFor170(state.recent170):null,flagContext170={problems:flags170.includes('problem')?createCardProblems170({cards:currentCards,entities:entities039(currentState),writeState:currentState.writeState,localIssue:currentState.localValidation066}):null,missingImages:missingImages170,recent:recent170?.result?.ok?recent170.result.ids:null};
      const matchesCategories=categoryMatcher054(categoryRows054()),tokens=cardQueryTokens091(state.query),liveDeck=deck?(entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===deck.entity_id)??deck):null,pool=currentCards.filter(c=>(!deck||!c.special&&c.playable!==false)&&(state.browse!=='recent'||catalogAdditionMatches049(c,state.addition,additions)&&additionThemeMatches067(c,state.additionTheme,additions))&&matchesCategories(c.tags,state.tags,state.categoryMatch)&&cardFiltersMatch091({...c,special:deck?c.special:false},{...state,tags:[]},tokens)&&cardFlagsMatch170(c,flags170,flagContext170)),rows=sortCards091(pool,displaySort(),state.query),pageSize=24,pages=Math.max(1,Math.ceil(rows.length/pageSize));state.page=Math.min(Math.max(1,Number.isSafeInteger(state.page)?state.page:1),pages);if(!deck)catalogUrl170?.write?.(state);results.replaceChildren();const summary=el('p',`${rows.length.toLocaleString('ko-KR')}종${state.browse==='recent'?` · ${additionSelect.selectedOptions[0]?.textContent.split(' · ')[0]??'최근 추가'}${state.additionTheme!=='all'?` · ${themes.find(theme=>theme.key===state.additionTheme)?.label??''}`:''}`:''}${displaySort()!=='name'&&(displaySort()!=='relevance'||Boolean(state.query.trim()))?` · ${CARD_SORTS091.find(([value])=>value===displaySort())?.[1]??''}`:''}${deck?' · 카드 터치: 정보 / ＋: 덱에 추가':''}`,'au-card-results-summary');summary.setAttribute('role','status');results.append(summary);
      if(flags170.length){const names=flags170.map(flag=>CATALOG_FLAGS170.find(row=>row[0]===flag)?.[1]).filter(Boolean);summary.textContent+=` · ${names.join(' · ')}`;
        if(recent170){const result=recent170.result;if(recent170.loading)summary.textContent+=' (변경 기록 불러오는 중…)';else if(result?.ok)summary.textContent+=` (${result.title??'최근 기록'} 기준${result.partial?' · 일부 카드만':''})`;else{const note=el('p',`${result?.message??'변경 기록을 불러오지 못했습니다.'} ‘최근 변경’ 조건은 적용하지 않았습니다.`,'au-hint au-recent-error170');note.append(button('다시 시도',()=>{recentCards170.delete(state.recent170??'latest');display();},'au-text-button'));results.append(note);}}}
      const pager=position=>{const nav=el('nav',null,'au-pagination');nav.setAttribute('aria-label','카드 페이지');const go=next=>{if(searchTimer307===null)state.page=Math.min(Math.max(1,next),pages);display();};
        const first=button('처음',()=>go(1),'au-page-edge170'),prev=button('이전',()=>go(state.page-1)),next=button('다음',()=>go(state.page+1)),last=button('마지막',()=>go(pages),'au-page-edge170');first.disabled=prev.disabled=state.page<=1;next.disabled=last.disabled=state.page>=pages;
        const jump=el('span',null,'au-page-jump170'),input=el('input'),move=button('이동',()=>{const target=pageNumber170(input.value,pages);if(!target){input.setAttribute('aria-invalid','true');throw Error(`1~${pages} 사이의 페이지 번호를 입력해 주세요.`);}go(target);});
        input.type='number';input.min='1';input.max=String(pages);input.step='1';input.inputMode='numeric';input.placeholder='쪽';input.setAttribute('aria-label',`이동할 페이지 (1~${pages})`);input.dataset.editKey=`${key}.page170.${position}`;input.onkeydown=event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault?.();move.click();}};jump.append(input,move);
        nav.append(first,prev,el('span',`${state.page} / ${pages}`),next,last,jump);return nav;};const pageRows170=rows.slice((state.page-1)*pageSize,state.page*pageSize);list307={rows,pageRows:pageRows170};if(bulkBox170)renderBulk170(bulkBox170,listed307,display);
      if(rows.length>pageSize)results.append(pager('top'));if(rows.length)cardGrid(results,pageRows170,{deck:liveDeck,bulk:bulkBox170&&bulk170.on&&currentState.canEdit?{selected:bulk170.selected,toggle:(id,on,shift)=>toggleBulk170(results,rows.map(c=>c.source_id),id,on,shift)}:null});else{const empty=el('div',null,'au-empty');empty.append(el('p',state.browse==='recent'?'추가된 카드 중 검색 조건에 맞는 카드가 없습니다. 이름이나 필터를 바꿔 보세요.':'검색 결과가 없습니다. 이름이나 필터를 바꿔 보세요.'),button('필터 초기화',reset));results.append(empty);}if(rows.length>pageSize)results.append(pager('bottom'));
    }
    refreshCatalog041=display;display();if(!deck&&currentState.canEdit)categoryManager(host);
  }
  function deckPanel(host){
    host.classList.add('au-deck-studio276');
    const composition=compositionMode044(currentState);
    const heading=el('div',null,'au-deck-heading297');
    title(heading,'덱 만들기');
    host.append(heading);
    const decks=entities039(currentState).filter(e=>e.entity_type==='deck'&&!e.deleted),characters=characterProfiles(),tools=el('div',null,'au-toolbar');
    if(!decks.some(e=>e.entity_id===selected.get('decks')))selected.set('decks',decks[0]?.entity_id);
    // 170: a searchable list replaces the long native dropdown (up to 1,536 decks).
    const studio=studioIndex276(entities039(currentState),characters),pref=preferences276(doc,currentState.user?.id);
    const pickerKey='picker276:'+String(currentState.user?.id??'public');
    let refreshPicker276=null;
    if(decks.length){
      const picker=el('section',null,'au-deck-picker170'),searchRow=el('div',null,'au-catalog-tools'),search=el('input'),searchStatus=el('p',null,'au-hint au-deck-count170'),current=el('p',null,'au-deck-current170'),list=el('div',null,'au-deck-list170');
      picker.setAttribute('aria-label','편집할 덱 고르기');list.setAttribute('role','list');list.setAttribute('aria-label','덱 목록');searchStatus.setAttribute('role','status');
      const rows=deckOptions041(decks,{cards:currentCards,characters}).map(row=>{
        const placed=studio.usage.get(row.id)??[],names=[...new Set(placed.map(x=>x.name))];
        const title=row.gameTitle&&row.gameTitle!==row.title?row.displayTitle+' (덱 이름: '+row.gameTitle+')':row.displayTitle;
        const labels=[...new Set(placed.map(x=>x.label.split(' · ').slice(0,2).join(' ').replace('일반 전투','일반')))];
        if(studio.starters.has(row.id))labels.push('시작 덱');
        const reasons=row.readiness.issues.filter(issue=>issue.code!=='limits_disabled'||studio.starters.has(row.id));
        return {id:row.id,title,placed,issue:reasons[0]?.message,
          search:row.search+' '+names.join('').normalize('NFKC').toLowerCase().replace(/\s/g,''),
          label:title+' · '+(labels.join(', ')||'미편성'),detail:row.detail,deck:row.entity};
      });
      const queryKey='deck-query:'+(currentState.user?.id??(currentState.canEdit?'editor':'public')),limitKey=queryKey+':limit170';
      const details=el('details',null,'au-picker276'),summary=el('summary'),controls=el('div',null,'au-filter276');
      details.open=filters.get(pickerKey)??true;
      details.addEventListener('toggle',()=>{if(details.isConnected)filters.set(pickerKey,details.open);});
      const scope=select276(el,'덱 목록 필터',[['','전체 덱'],['star','즐겨찾기'],['recent','최근 사용'],['unused','미배치'],['empty','특성 없는 상대'],['starter','시작 덱'],['issue','확인 필요']]);
      const person=select276(el,'덱별 캐릭터',[['','모든 캐릭터'],...characters.map(c=>[c.id,c.profile?.name??c.id])]);
      scope.value=filters.get(queryKey+'view')??'';person.value=filters.get(queryKey+'person')??'';
      search.type='search';search.placeholder='관리용 제목·덱 이름으로 찾기';
      search.setAttribute('aria-label','편집할 덱 검색');search.dataset.editKey='deck.search';search.value=filters.get(queryKey)??'';
      const more=button('덱 더 보기',()=>{filters.set(limitKey,(filters.get(limitKey)??40)+40);updateOptions();},'au-text-button');
      const {index}=deckRules276(currentCards);
      function addImage(row,choose){
        const data=row.deck.content,enc=row.placed[0]?.entry.encounter;
        const char=enc&&characters.find(c=>c.id===characterChoice068(enc,characters));
        const card=index.get(data.representative_source_id??data.main?.[0]?.source_id);
        if(card?.image){const img=picture(card);img.alt='';img.className='au-cover276';choose.prepend(img);}
        if(char?.profile?.portrait){
          const img=el('img');img.alt='';img.className='au-face276';img.loading='lazy';img.src=portraitUrl081(char.profile.portrait);img.onerror=()=>img.remove();choose.prepend(img);
        }
      }
      const updateOptions=()=>{
        filters.set(queryKey,search.value);filters.set(queryKey+'view',scope.value);filters.set(queryKey+'person',person.value);
        const matches=deckMatches170(rows,search.value).filter(r=>{
          const placed=person.value?r.placed.filter(x=>characterChoice068(x.entry.encounter??{},characters)===person.value):r.placed;
          if(person.value&&!placed.length)return false;
          switch(scope.value){
            case 'star':return pref.favorites.has(r.id);
            case 'recent':return pref.recent.includes(r.id);
            case 'unused':return !placed.length&&!studio.starters.has(r.id);
            case 'empty':return placed.some(x=>!x.hasSkills);
            case 'starter':return studio.starters.has(r.id);
            case 'issue':return r.issue||placed.some(x=>x.reason);
            default:return true;
          }
        });
        if(scope.value==='recent')matches.sort((a,b)=>pref.recent.indexOf(a.id)-pref.recent.indexOf(b.id));
        const activeId=selected.get('decks'),active=rows.find(row=>row.id===activeId),limit=filters.get(limitKey)??40,shown=matches.slice(0,limit);
        current.textContent=active?'편집 중 · '+active.label:'편집할 덱을 고르세요.';
        list.replaceChildren();
        for(const row of shown){
          const item=el('div',null,'au-deck-item170'),choose=button(row.label,()=>chooseDeck170(row.id),'au-deck-option170');
          item.setAttribute('role','listitem');choose.setAttribute('data-deck-id',row.id);if(row.detail)choose.title=row.detail;
          choose.setAttribute('aria-current',String(row.id===activeId));if(row.id===activeId)choose.classList.add('active');
          addImage(row,choose);
          const fav=button(pref.favorites.has(row.id)?'★':'☆',()=>{pref.toggle(row.id);updateOptions();},'au-star276');
          fav.setAttribute('aria-label',row.title+' 즐겨찾기');fav.setAttribute('aria-pressed',String(pref.favorites.has(row.id)));
          item.append(choose,fav);list.append(item);
        }
        searchStatus.textContent=matches.length?rows.length+'개 중 '+matches.length+'개'+(shown.length<matches.length?' · '+shown.length+'개 표시':''):'일치하는 덱이 없습니다.';
        list.hidden=!matches.length;more.hidden=shown.length>=matches.length;
      };
      refreshPicker276=live=>{
        const row=rows.find(x=>x.id===live.entity_id);
        if(!row)return;
        row.deck=live;
        row.issue=deckReadiness041(live,currentCards,{requireLimits:studio.starters.has(row.id)}).issues[0]?.message;
        if(details.open)updateOptions();
      };
      details.addEventListener('toggle',()=>{if(details.open&&details.isConnected)updateOptions();});
      const reset=()=>{filters.delete(limitKey);updateOptions();};
      scope.onchange=person.onchange=reset;
      search.oninput=event=>{if(!event.isComposing)reset();};search.addEventListener('compositionend',reset);
      controls.append(scope,person);searchRow.append(search);summary.append(current);
      details.append(summary,searchRow,controls,searchStatus,list,more);picker.append(details);
      host.append(picker);updateOptions();
      if(composition){
        const desk=el('div',null,'au-management276');
        audit276({host:desk,el,button,index:studio,characters,rows,onNavigate,choose:chooseDeck170});
        if(currentState.canEdit)bulk276({host:desk,el,button,index:studio,characters,rows,
          getEntities:()=>entities039(latestState068()),getCharacters:()=>characterProfiles(latestState068()),
          stage:changes=>{if(localDeckSetup068?.hasLocal)throw Error('편집 중인 배치를 먼저 초안에 추가해 주세요.');return onStageMany071(changes);},makeEncounter:encounterDefaults044});
        details.append(desk);
      }
    }
    function chooseDeck170(id){
      if(!id)return;
      pref.visit(id);filters.set(pickerKey,false);selected.set('decks',id);
      if(!filters.has('deck-view:'+id))filters.set('deck-view:'+id,'deck');
      return onNavigate('decks',id);
    }
    const create=button('새 덱',async()=>{
      if(create.disabled)return;
      const owner=latestState068().user?.id??null;
      create.disabled=true;
      try{
        if(localDeckSetup068?.hasLocal)await localDeckSetup068.prepare();
        const state=latestState068();
        if((state.user?.id??null)!==owner||!state.canEdit)throw Error('로그인 계정이 바뀌었습니다. 현재 화면에서 새 덱을 다시 만들어 주세요.');
        if(state.phase==='error'||state.error)throw Error('다시 연결한 뒤 새 덱을 만들어 주세요.');
        const id=`deck-${crypto.randomUUID()}`,c=composition?characters.find(row=>row.profile_id==='yugi'):characters[0];
        await onChange('deck',id,{name:composition?'새 덱':'새 상대',deck_name:'새 덱',profile_id:c?.profile_id??'yugi',art_key:c?.art_key??'CharacterPresentation012/images/yugi/start',banlist_enabled:false,main:[],extra:[],lp_bonus:0,opening_draw_bonus:0,skills:[],...(currentState.bootstrap?.capabilities?.entities?.deck?.fields?.shared_character_id?{shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false}:{})},{operation:'create'});
        if((latestState068().user?.id??null)===owner)await chooseDeck170(id);
      }finally{
        const state=latestState068();
        create.disabled=!state.canEdit||state.phase==='error'||Boolean(state.error);
      }
    },'au-primary');
    create.disabled=!currentState.canEdit||currentState.phase==='error'||Boolean(currentState.error);
    heading.append(create);
    // 170: deck files. Import rebuilds the composition with changeDeckCard039 and
    // stages a new deck through the normal create path; nothing is written directly.
    const importInput170=el('input'),importDeck170=button('덱 파일 가져오기',()=>{if(!latestState068().canEdit)throw Error('편집 계정으로 로그인해 주세요.');importInput170.click?.();});
    importInput170.type='file';importInput170.accept='application/json,.json';importInput170.hidden=true;importInput170.setAttribute('aria-label','덱 파일 선택');importDeck170.disabled=!currentState.canEdit;
    importInput170.onchange=async()=>{
      const file=importInput170.files?.[0];importInput170.value='';if(!file)return;
      try{
        if(file.size>200000)throw Error('덱 파일이 너무 큽니다.');
        const owner=latestState068().user?.id??null,raw=await file.text();
        if(localDeckSetup068?.hasLocal)await localDeckSetup068.prepare();
        const state=latestState068();if(!state.canEdit||(state.user?.id??null)!==owner)throw Error('편집 계정을 확인한 뒤 다시 가져와 주세요.');
        const result=deckImport170(raw,{cards:currentCards,characters:characterProfiles(state),changeDeckCard:changeDeckCard039,composition,sharedFields:Boolean(state.bootstrap?.capabilities?.entities?.deck?.fields?.shared_character_id)});
        const id=`deck-${crypto.randomUUID()}`;await onChange('deck',id,result.fields,{operation:'create'});
        if((latestState068().user?.id??null)===owner){deckImport170Notice={id,warnings:result.warnings,main:result.mainCount,extra:result.extraCount};filters.set(`deck-view:${id}`,'deck');await onNavigate('decks',id);}
      }catch(error){onError(error);}
    };
    const fileTools=el('details',null,'au-deck-files276'),fileSummary=el('summary','덱 관리');
    fileTools.append(fileSummary,tools);tools.append(importDeck170,importInput170);host.append(fileTools);
    const deck=decks.find(e=>e.entity_id===selected.get('decks'));if(!deck){host.append(el('p','새 덱을 만들어 카드를 넣어 보세요.','au-empty'));return;}
    if(composition){
      const jumps=el('div',null,'au-shortcuts276');
      const jump=selector=>{const target=host.querySelector(selector);
        (target?.offsetHeight?target:host.querySelector('.au-deck-workspace'))?.scrollIntoView?.({block:'start',behavior:'instant'});
      };
      jumps.append(button('카드 편집',()=>jump('.au-deck-tabs')),button('캐릭터·배치',()=>jump('#deck-setup276')));
      jumps.append(fileTools);host.append(jumps);
    }
    const copyOwner=currentState.user?.id??null;
    const withSkills=el('input'),withRoutes=el('input');
    withSkills.type=withRoutes.type='checkbox';withSkills.checked=true;
    if(composition&&studio.usage.has(deck.entity_id)&&currentState.canEdit&&onStageMany071){
      const settings=el('div',null,'au-copy-settings276'),copyRoutes=el('label'),copySkills=el('label');
      copyRoutes.append(withRoutes,el('span','적 배치 '+studio.usage.get(deck.entity_id).length+'곳도 복사'));
      copySkills.append(withSkills,el('span','공용 연결·개별 특성 포함'));
      withSkills.disabled=true;withRoutes.onchange=()=>{withSkills.disabled=!withRoutes.checked;};
      settings.append(copyRoutes,copySkills);tools.append(settings);
    }
    const copyDeck=button('덱 복사',async()=>{
      if(copyDeck.disabled)return;
      copyDeck.disabled=true;
      try{
        if(localDeckSetup068?.hasLocal)await localDeckSetup068.prepare();
        const state=latestState068();
        if(!state.canEdit||(state.user?.id??null)!==copyOwner)throw Error('편집 계정을 확인한 뒤 덱을 다시 복사해 주세요.');
        const liveDecks=entities039(state).filter(row=>row.entity_type==='deck'&&!row.deleted);
        const source=liveDecks.find(row=>row.entity_id===deck.entity_id);
        if(!source)throw Error('복사할 덱을 찾을 수 없습니다. 덱 목록을 확인해 주세요.');
        const content=clone(source.content),nameOptions={maxLength:100,fallback:'덱'};
        const titles=liveDecks.map(row=>deckManagementTitle041(row.content));
        const names=liveDecks.map(row=>row.content.deck_name||row.content.name||'');
        content.deck_name=copiedDeckName(content.deck_name||content.name||'',[...names,...titles],nameOptions);
        const mirroredTitle=Boolean(content.management_title?.trim())&&content.management_title.trim()===(source.content.deck_name||source.content.name||'').trim();
        if(mirroredTitle)content.management_title=content.deck_name;else if(content.management_title?.trim())content.management_title=copiedDeckName(content.management_title,titles,nameOptions);
        if(composition)content.name=content.deck_name;
        const id=`deck-${crypto.randomUUID()}`;
        const result=withRoutes.checked&&onStageMany071?
          await onStageMany071([{type:'deck',id,fields:content,operation:'create'},
            ...duplicateRoutes276(studioIndex276(entities039(state),characterProfiles(state)),deck.entity_id,id,content.deck_name,withSkills.checked,()=>'enc-'+crypto.randomUUID())]):
          await onChange('deck',id,content,{operation:'create'});
        filters.set(pickerKey,false);pref.visit(id);
        if((latestState068().user?.id??null)===copyOwner){
          filters.set(`deck-view:${id}`,'deck');
          await onNavigate('decks',id);
        }
        return result;
      }finally{copyDeck.disabled=!latestState068().canEdit;}
    });
    copyDeck.disabled=!currentState.canEdit;
    tools.append(copyDeck);
    const exportDeck170=button('덱 파일 내보내기',()=>{
      if(typeof onDownload170!=='function')throw Error('이 화면에서는 파일을 내려받을 수 없습니다.');
      const live=entities039(latestState068()).find(row=>row.entity_type==='deck'&&row.entity_id===deck.entity_id)??deck;
      return onDownload170(deckFileName170(live),`${JSON.stringify(deckExport170(live,currentCards),null,2)}\n`);
    });
    exportDeck170.title='카드 구성과 덱 설정을 JSON 파일로 내려받습니다. 전투 특성과 출현 위치는 포함하지 않습니다.';tools.append(exportDeck170);
    if(deckImport170Notice&&(deckImport170Notice.id!==deck.entity_id||!deck.localDraft060&&!deck.pending))deckImport170Notice=null;if(deckImport170Notice){const notice=el('section',null,'au-panel au-deck-import170');notice.setAttribute('role','status');notice.append(el('strong','덱 파일을 새 덱으로 가져왔습니다.'),el('p',`메인 ${deckImport170Notice.main}장 · EX ${deckImport170Notice.extra}장. ${currentState.manualSave060?'변경 사항 저장을 눌러야 DB에 반영됩니다.':'저장 상태를 확인해 주세요.'}`,'au-hint'));for(const warning of deckImport170Notice.warnings)notice.append(el('p',warning,'au-hint'));host.append(notice);}
    if(!composition&&currentState.manualSave060&&onSaveDrafts060){const scope={id:deck.entity_id,types:['deck']},save=button('덱 저장',()=>onSaveDrafts060(scope),'au-primary');tools.append(save);manualSaveControl060(scope,save);}
    const value=deck.content,props=el('div',null,'au-form-grid');
    props.append(
      field('덱 이름',value.deck_name,{type:'string',maxLength:100,description:'게임에 표시할 덱 이름입니다. 관리용 제목이 이전 덱 이름과 같으면 함께 바뀝니다.'},deck_name=>{const mirrored=Boolean(value.management_title?.trim())&&value.management_title.trim()===(value.deck_name??'').trim(),follow=mirrored?{management_title:deck_name.trim()}:{};return patch(deck,composition?{deck_name,name:deck_name,...follow}:{deck_name,...follow});},`${deck.entity_id}.deck_name`),
      field('관리용 제목',value.management_title,{type:'string',maxLength:100,description:'제작 화면에서 덱을 구분하는 제목입니다. 비워 두면 덱 이름이 표시됩니다.'},title=>patch(deck,{management_title:title.trim()}),`${entityKey039('deck',deck.entity_id)}.management_title`)
    );
    if(!composition)props.append(field('상대 이름',value.name,{type:'string',maxLength:100},name=>patch(deck,{name}),`${deck.entity_id}.name`));
    if(composition){props.append(field('카드 제한 적용',value.banlist_enabled,{type:'boolean'},banlist_enabled=>patch(deck,{banlist_enabled}),`${deck.entity_id}.banlist`),el('p','제한을 켜면 금지·제한 매수를 검사합니다. 시작 덱에는 카드 제한이 필요합니다. 적의 제한 적용 여부는 각 편성에서 따로 정합니다.','au-hint'));}else{
    const profiles=[...new Map(characters.filter(c=>c.profile_id).map(c=>[c.profile_id,c])).values()];if(profiles.length)props.append(field('연출 캐릭터',value.profile_id,{enum:profiles.map(c=>c.profile_id),enumNames:profiles.map(c=>c.profile.name),type:'string'},id=>{const c=profiles.find(c=>c.profile_id===id);return patch(deck,{profile_id:id,art_key:c.art_key,name:c.profile.name});},`${deck.entity_id}.profile`));
    const deckFields=formSchema039(currentState,deck).properties;props.append(field('카드 제한 적용',value.banlist_enabled,{type:'boolean'},v=>patch(deck,{banlist_enabled:v}),`${deck.entity_id}.banlist`),field('덱의 추가 LP',value.lp_bonus??0,deckFields.lp_bonus??{type:'integer',minimum:0,maximum:8000,zeroOrMinimum:100},lp_bonus=>patch(deck,{lp_bonus}),`${deck.entity_id}.lp`),field('시작 패 추가 장수',value.opening_draw_bonus??0,deckFields.opening_draw_bonus??{type:'integer',minimum:0,maximum:3},opening_draw_bonus=>patch(deck,{opening_draw_bonus}),`${deck.entity_id}.opening`));if(currentState.bootstrap?.capabilities?.entities?.deck?.fields?.shared_character_id){const sharedIds=['',...characters.map(c=>c.id)],sharedNames=['연결하지 않음',...characters.map(c=>c.profile.name)];props.append(field('공용 특성 연결',value.use_shared_skills?value.shared_character_id??'':'',{type:'string',enum:sharedIds,enumNames:sharedNames},id=>patch(deck,{shared_character_id:id||null,shared_skill_profile_id:null,use_shared_skills:Boolean(id)}),`${deck.entity_id}.shared_character`));const shared=characters.find(c=>c.id===value.shared_character_id),profiles=shared?.profile.skill_profiles??[];if(value.use_shared_skills&&profiles.length)props.append(field('공용 특성 묶음',value.shared_skill_profile_id??'',{type:'string',enum:['',...profiles.map(p=>p.profile_id)],enumNames:['기본 특성',...profiles.map(p=>p.name)]},id=>patch(deck,{shared_skill_profile_id:id||null}),`${deck.entity_id}.shared_profile`));props.append(el('small','공용 특성은 연결한 덱에 적용됩니다. 아래의 덱 전투 특성도 유지됩니다.','au-hint'));}
    }
    const settings=el('details',null,'au-deck-settings');bindFoldState(settings,`deck-settings:${deck.entity_id}`,!(value.main??[]).length);settings.append(el('summary',composition?'덱 설정 · 이름·카드 제한':'덱 설정 · 이름·상대·전투 특성'),props);const deckStatus=el('div',null,'au-deck-badge276');deckStatus.append(status(deck));host.append(settings,deckStatus);
    if(!composition){sharedTraitsPreview051(settings,value,characters);const traits=el('details',null,'au-trait-editor');bindFoldState(traits,`deck-traits:${deck.entity_id}`);traits.append(el('summary',`이 덱의 전투 특성 · ${(value.skills??[]).length}개`));skillFields(traits,value.skills??[],skills=>patch(deck,{skills}),`${deck.entity_id}.skills`,false,()=>entities039(currentState).find(row=>row.entity_type==='deck'&&row.entity_id===deck.entity_id)?.content.skills??[]);ouijaWarning184(traits,value.skills,value.main);settings.append(traits);}
    if(composition)renderDeckSetup068({host,getState:latestState068,entities:entities039,renderState:currentState,getCharacters:characterProfiles,traitText:encounterTraits203,deckId:deck.entity_id,onBulkAssign:(id,options)=>openEnemyRoutes071(id,{...options,fromDeck101:true}),el,button,field,patch,stageMany:onStageMany071,renderEncounter:encounterForm068,onNavigate,onSaveDrafts:onSaveDrafts060,manualSaveControl:manualSaveControl060,filters,registerSave068:setup=>{localDeckSetup068=setup;onPrepareDeckSetup068(setup);},rerender:({force=false}={})=>render('decks',currentRoot,latestState068(),{force})});
    host.append(el('p','카드에 금지·제한·준제한과 스피드 제한을 표시합니다. 스피드 제한은 같은 숫자의 카드 전체를 합산합니다.','au-hint au-limit-guide'));
    const split=el('div',null,'au-deck-workspace'),owned=el('section',null,'au-deck-owned'),catalog=el('section',null,'au-deck-catalog'),tabs=el('div',null,'au-deck-tabs');tabs.setAttribute('aria-label','덱 카드 보기');const activeView=filters.get(`deck-view:${deck.entity_id}`)??'cards';split.dataset.mobileView=activeView;for(const [mode,label] of [['deck',`내 덱 · ${(value.main??[]).reduce((n,r)=>n+r.count,0)}장`],['cards','카드 찾기']]){const tab=button(label,()=>{filters.set(`deck-view:${deck.entity_id}`,mode);split.dataset.mobileView=mode;if(mode==='cards')mountCatalog276();for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});tab.dataset.mode=mode;tab.setAttribute('aria-pressed',String(mode===activeView));tabs.append(tab);}host.append(tabs);
    function displayOwned(){
      const live=entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===deck.entity_id)??deck,index=deckRules276(currentCards).index;
      owned.replaceChildren();const total=(live.content.main??[]).reduce((n,row)=>n+row.count,0),deckTab=[...tabs.children].find(b=>b.dataset.mode==='deck');if(deckTab)deckTab.textContent=`내 덱 · ${total}장`;
      const canSetCover=Boolean(currentState.bootstrap?.capabilities?.entities?.deck?.fields?.representative_source_id);
      for(const zone of ['main','extra']){const rows=live.content[zone]??[],box=el('div',null,'au-deck-zone');box.append(el('h2',`${zone==='main'?'메인':'EX'} · ${rows.reduce((n,r)=>n+r.count,0)} / ${zone==='main'?'20~30':'15'}장`));
        if(zone==='main'){const counts={monster:0,spell:0,trap:0};for(const row of rows){const c=index.get(row.source_id);if(!c)continue;const type=c.native_type??c.nativeType035??c.native?.type;if(Number.isSafeInteger(type)){if(type&1)counts.monster+=row.count;else if(type&2)counts.spell+=row.count;else if(type&4)counts.trap+=row.count;}else if(c.type?.includes('몬스터'))counts.monster+=row.count;else if(c.type==='마법')counts.spell+=row.count;else if(c.type==='함정')counts.trap+=row.count;}const summary=el('div',null,'au-deck-counts');summary.setAttribute('role','status');summary.setAttribute('aria-label','메인 덱 카드 구성');for(const [key,label] of [['monster','몬스터'],['spell','마법'],['trap','함정']])summary.append(el('span',`${label} ${counts[key]}장`));box.append(summary);}
        if(zone==='main'&&canSetCover&&total>0)box.append(el('p','대표 카드로 고른 한 장이 시작 덱 썸네일에 표시됩니다.','au-hint'));
        for(const row of rows){
          const c=index.get(row.source_id);if(!c)continue;
          const line=el('div',null,'au-deck-row'),art=button('',()=>openCard(currentCards.find(card=>card.source_id===c.source_id)??c));
          art.setAttribute('aria-label',`${c.name_ko} 카드 정보`);
          art.append(picture(c));
          const cardName=el('div',null,'au-deck-card-name');
          cardName.append(el('strong',c.name_ko),limitBadges(c));
          const stats=deckMonsterStats(c);
          if(stats)cardName.append(stats);
          if(canSetCover && c.playable!==false && !c.special)cardName.append(deckCoverCheckbox(live,c));
          line.append(art,cardName,deckQuantity046(c,live,{owned:true}));
          box.append(line);
        }
        box.ondragover=e=>e.preventDefault();box.ondrop=e=>{e.preventDefault();try{const raw=JSON.parse(e.dataTransfer.getData('application/x-authoring039-card')),c=currentCards.find(c=>c.source_id===raw.source_id);if(!c||nativeExtra039(c)!==(zone==='extra'))throw Error('카드의 덱 위치를 확인해 주세요.');const entity=entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===deck.entity_id)??deck,next=changeDeckCard039(entity.content,c,1,currentCards);Promise.resolve(patch(entity,{main:next.main,extra:next.extra})).catch(onError);}catch(e){onError(e);}};owned.append(box);
      }
    }
    displayOwned();catalog.append(el('h2','카드 찾기'));split.append(owned,catalog);host.append(split);
    let catalogDraw276=null;
    function mountCatalog276(){
      if(catalogDraw276)return;
      const refresh=refreshCatalog041;
      cardsPanel(catalog,{deck});
      catalogDraw276=refreshCatalog041;
      refreshCatalog041=refresh;
    }
    const mobile=doc.defaultView?.matchMedia?.('(max-width:700px)');
    if(!mobile?.matches||activeView==='cards')mountCatalog276();
    else if(doc.defaultView?.ResizeObserver){
      const observer=new doc.defaultView.ResizeObserver(()=>{
        if(!host.isConnected||catalogDraw276){observer.disconnect();return;}
        if(!mobile.matches){mountCatalog276();observer.disconnect();}
      });
      observer.observe(host);
    }else mountCatalog276();
    refreshCatalog041=()=>{displayOwned();catalogDraw276?.();};
    quantityRefresh276=live=>{
      const scroll=scrollSnapshot056(currentRoot),index=deckRules276(currentCards).index;
      const focused=doc.activeElement,activeControl=focused?.parentElement?.dataset?.quantityId,activeLabel=focused?.getAttribute?.('aria-label');
      const y=focused?.getBoundingClientRect?.().top;
      const deckScroll=owned.scrollTop;
      deckStatus.replaceChildren(status(live));
      refreshPicker276?.(live);
      displayOwned();
      for(const control of catalog.querySelectorAll('[data-quantity-id]')){
        const card=index.get(Number(control.dataset.quantityId));
        if(!card)continue;
        const next=deckQuantity046(card,live);
        for(let i=0;i<3;i++){
          const src=next.children[i],dst=control.children[i];
          if(src.textContent!==dst.textContent)dst.textContent=src.textContent;
          dst.disabled=src.disabled;dst.title=src.title;dst.setAttribute('aria-label',src.getAttribute('aria-label'));
        }
      }
      restoreScroll056(scroll);owned.scrollTop=deckScroll;
      if(activeControl&&focused?.isConnected===false){
        const target=[...owned.querySelectorAll('[data-quantity-id]')].find(n=>n.dataset.quantityId===activeControl);
        const b=target&&[...target.children].find(n=>n.getAttribute('aria-label')===activeLabel);
        if(b){b.focus?.({preventScroll:true});if(y!=null)doc.defaultView?.scrollBy?.(0,b.getBoundingClientRect().top-y);}
      }
    };
    const actions=el('div',null,'au-toolbar au-deck-actions');
    actions.append(button('장별 편성에서 사용',()=>{const area=host.querySelector('#deck-setup276');if(!area)return onNavigate('chapters');if(area.dataset.mode==='summary')(area.querySelector('.au-quick276')?area.querySelector('.au-setup-toggle068'):area.querySelector('.au-start276'))?.click();host.querySelector('#deck-setup276')?.scrollIntoView?.({block:'start'});}),button('시작 덱에서 사용',()=>{const live=entities039(currentState).find(e=>e.entity_type==='deck'&&e.entity_id===deck.entity_id)??deck;filters.set('starter-register',{deckId:deck.entity_id,name:live.content.deck_name||live.content.name||''});onNavigate('starters');}));host.append(actions);
    if(onDeleteDecks153){
      const deletionRows=state=>[...(state.canonicalEntities068??[]),...entities039(state)];
      const remove=button('덱 삭제',()=>{
        const snapshot=latestState068(),owner=snapshot.user?.id;
        if(!snapshot.canEdit||!owner)throw Error('편집 계정으로 로그인해 주세요.');
        if(snapshot.pending||snapshot.manualDrafts060?.saving)throw Error('진행 중인 저장이 끝난 뒤 삭제해 주세요.');
        if(localDeckSetup068?.hasLocal)throw Error('설정 중인 배치를 저장하거나 취소한 뒤 삭제해 주세요.');
        const rows=deckOptions041(entities039(snapshot).filter(row=>row.entity_type==='deck'&&!row.deleted),{cards:currentCards,characters})
          .map(row=>({id:row.id,title:row.displayTitle,detail:row.detail,search:row.search,version:row.entity.version}));
        deckDeletionDialog153=openDeckDeletion153({document:doc,el,button,rows,trigger:remove,
          getBlocks:()=>{const live=latestState068();return deckDeletionPlan174(deletionRows(live),live.manualDrafts060?.items);},
          onDelete:choices=>{
            const live=latestState068();
            if(!live.canEdit||live.user?.id!==owner)throw Error('로그인 계정이 바뀌었습니다. 덱을 다시 선택해 주세요.');
            if(localDeckSetup068?.hasLocal)throw Error('설정 중인 배치를 저장하거나 취소한 뒤 삭제해 주세요.');
            // (174) 덱 초안 취소 -> 편성에서 빼는 저장 -> 덱 삭제. 앞 단계가 끝난 DB 상태로 삭제를 다시 확인한다.
            const steps=deckDeletionSteps174(choices,deletionRows(live),live.manualDrafts060?.items);
            if(steps.draftKeys.length){if(!onCancelDrafts174)throw Error('저장 전 변경을 먼저 저장하거나 취소해 주세요.');onCancelDrafts174(steps.draftKeys);}
            const remove153=()=>{const now=latestState068();return onDeleteDecks153(deckDeletionChanges153(choices,deletionRows(now),now.manualDrafts060?.items));};
            if(!steps.poolPatches.length)return remove153();
            return Promise.resolve(onDeleteDecks153(steps.poolPatches)).then(result=>result?.discarded?result:remove153()).catch(error=>{onError(error);throw error;});
          }});
      });
      remove.disabled=!currentState.canEdit||Boolean(currentState.pending)||Boolean(currentState.manualDrafts060?.saving);
      tools.append(remove);
    }
  }
  function encounterDefaults044(deck){const c=characterProfiles().find(row=>row.profile_id==='yugi')??characterProfiles()[0];return {name:c?.profile?.name??'새 상대',deck_name:deck.content.deck_name??'새 덱',profile_id:c?.profile_id??'yugi',art_key:c?.art_key??'CharacterPresentation012/images/yugi/start',banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false};}
  function sharedImpact276(host,prefix,profileId=null){
    if(!prefix.startsWith('character:'))return;
    const id=prefix.slice('character:'.length),rows=studioIndex276(entities039(currentState),characterProfiles()).links(id,profileId);
    const section=el('details',null,'au-impact276');
    section.append(el('summary','공용 특성 수정 시 적 배치 '+rows.length+'곳에 적용'));
    if(rows.length)for(const row of rows)section.append(el('p',row.label));
    else section.append(el('p','이 특성을 사용하는 적이 없습니다.'));
    host.append(section);
  }
  function encounterTools276(host,value,change,key,getEntry,characters){
    if(!currentState.canEdit)return;
    const live=()=>getEntry()?.encounter??value,body=el('div',null,'au-trait-actions276');
    const showAdvanced=()=>{
      filters.set(key+'.advanced068',true);
      const panel=host.querySelector('.au-encounter-advanced068');
      if(panel)panel.open=true;
    };
    const index=studioIndex276(entities039(currentState),characters);
    const id=characterChoice068(value,characters),owner=entities039(currentState).find(e=>e.entity_type==='character'&&e.entity_id===id);
    if(value.use_shared_skills){
      const n=index.links(value.shared_character_id,value.shared_skill_profile_id).length;
      body.append(el('p','같은 공용 특성을 쓰는 적 배치 '+n+'곳','au-hint'),button('이 상대만 따로 편집',()=>{
        const fields=personalSkills276(live(),characterProfiles(latestState068()),currentState.bootstrap.capabilities.trait_form);
        showAdvanced();return change(fields);
      }));
    }
    if(value.use_shared_skills||value.skills?.length)body.append(button('이 상대의 특성 해제',()=>change({use_shared_skills:false,shared_skill_profile_id:null,skills:[]})));
    const sourceRows=[...index.usage.entries()].flatMap(([id,uses])=>uses.filter(x=>x.hasSkills&&!x.reason).map(x=>({id,...x})));
    if(sourceRows.length){
      const copyBox=el('details'),copyFrom=select276(el,'특성을 가져올 상대',[['','배치를 선택하세요'],...sourceRows.map((x,i)=>[String(i),x.label+' · '+(index.decks.get(x.id)?.content.deck_name??'')])]);
      copyBox.append(el('summary','다른 덱의 특성 복사'),copyFrom,el('p','현재 공용 연결을 해제하고 직접 특성을 교체합니다. 추가 LP와 시작 패는 복사하지 않습니다.','au-hint'),button('개별 특성으로 복사',()=>{
        const target=sourceRows[copyFrom.value];if(!target)throw Error('복사할 상대를 선택해 주세요.');
        const state=latestState068(),source=entities039(state).find(e=>e.entity_type==='chapter_role'&&e.entity_id===target.role.entity_id)?.content.entries.find(e=>e.entry_id===target.entry.entry_id&&e.deck_id===target.id);
        if(!source)throw Error('복사할 배치가 변경됐습니다.');
        const {skills}=personalSkills276(source.encounter,characterProfiles(state),state.bootstrap.capabilities.trait_form);
        showAdvanced();return change({skills,shared_skill_profile_id:null,use_shared_skills:false});
      }));
      body.append(copyBox);
    }
    if(owner){
      const schema=formSchema039(currentState,owner),properties=Object.fromEntries(Object.entries(schema.properties??{}).filter(([k])=>k==='skills'||k==='skill_profiles'));
      if(Object.keys(properties).length)foldForm(body,'공용 특성 만들기·수정',key+'.profile276',box=>{
        const latest=()=>entities039(currentState).find(r=>r.entity_type==='character'&&r.entity_id===id)?.content??owner.content;
        box.append(el('p','공용 묶음을 바꾸면 연결된 상대에게 모두 적용됩니다. 묶음을 만든 후 위 특성 목록에서 선택하세요.','au-hint'));
        schemaForm(box,{properties},latest(),fields=>patch({...owner,content:latest()},fields),entityKey039('character',id),latest);
      },'au-shared-editor276');
    }
    host.append(body);
  }
  function encounterForm068(host,entry,deck,change,key,getEntry=()=>entry,{prominentLp=false}={}){
    const value=entry.encounter??encounterDefaults044(deck),characters=characterProfiles(),props=el('div',null,'au-form-grid'),traits=traitChoices068(value,characters);
    if(characters.length)props.append(field('캐릭터',characterChoice068(value,characters),{type:'string',enum:characters.map(c=>c.id),enumNames:characters.map(c=>c.profile?.name??'캐릭터')},id=>change(changeCharacter068(id,characterProfiles(latestState068()))),`${key}.character068`));
    props.append(field('특성',traits.current,{type:'string',enum:traits.choices.map(c=>c.value),enumNames:traits.choices.map(c=>c.label)},id=>change(changeTrait068(id,characterChoice068(getEntry()?.encounter??value,characterProfiles(latestState068())))),`${key}.trait068`));
    if(prominentLp)props.append(field('상대 추가 LP',value.lp_bonus??0,{type:'integer',minimum:0,maximum:8000,zeroOrMinimum:100},lp_bonus=>change({lp_bonus}),`${key}.lp`));
    host.append(props);if(traits.choices.length===1)host.append(el('p','이 캐릭터에는 등록된 공용 특성이 없습니다. 필요하면 세부 설정에서 직접 추가할 수 있습니다.','au-hint'));
    sharedTraitsPreview051(host,value,characters);
    encounterTools276(host,value,change,key,getEntry,characters);
    const advanced=el('details',null,'au-encounter-advanced068');bindFoldState(advanced,`${key}.advanced068`);advanced.append(el('summary',`세부 설정 · 이름·LP·직접 특성 ${(value.skills??[]).length}개`));
    const extra=el('div',null,'au-form-grid');extra.append(field('상대 이름',value.name,{type:'string',maxLength:100},name=>change({name}),`${key}.name`),field('상대 덱 표시 이름',value.deck_name??deck.content.deck_name,{type:'string',maxLength:100},deck_name=>change({deck_name}),`${key}.deck_name`),...(prominentLp?[]:[field('상대 추가 LP',value.lp_bonus??0,{type:'integer',minimum:0,maximum:8000,zeroOrMinimum:100,description:'0이면 연결된 공용 특성의 LP를 사용합니다.'},lp_bonus=>change({lp_bonus}),`${key}.lp`)]),field('시작 패 추가 장수',value.opening_draw_bonus??0,{type:'integer',minimum:0,maximum:3},opening_draw_bonus=>change({opening_draw_bonus}),`${key}.opening`),field('상대 카드 제한 적용',value.banlist_enabled,{type:'boolean'},banlist_enabled=>change({banlist_enabled}),`${key}.banlist`));advanced.append(extra);
    skillFields(advanced,value.skills??[],skills=>change({skills}),`${key}.skills`,false,()=>getEntry()?.encounter?.skills??[]);ouijaWarning184(advanced,value.skills,deck?.content?.main);advanced.append(el('p','직접 설정한 특성은 공용 특성과 함께 적용됩니다. 같은 종류가 겹치면 직접 설정한 값을 사용합니다.','au-hint'));host.append(advanced);
  }
  function encounterForm044(host,entry,deck,change,key,getEntry=()=>entry){
    const value=entry.encounter??encounterDefaults044(deck),characters=characterProfiles(),profiles=[...new Map(characters.filter(c=>c.profile_id).map(c=>[c.profile_id,c])).values()],props=el('div',null,'au-form-grid');
    props.append(field('상대 이름',value.name,{type:'string',maxLength:100},name=>change({name}),`${key}.name`),field('상대 덱 표시 이름',value.deck_name??deck.content.deck_name,{type:'string',maxLength:100},deck_name=>change({deck_name}),`${key}.deck_name`));
    if(profiles.length)props.append(field('연출 캐릭터',value.profile_id,{enum:profiles.map(c=>c.profile_id),enumNames:profiles.map(c=>c.profile.name),type:'string'},id=>{const c=profiles.find(c=>c.profile_id===id);return change({profile_id:id,art_key:c.art_key,name:c.profile.name});},`${key}.profile`));
    props.append(field('상대 추가 LP',value.lp_bonus??0,{type:'integer',minimum:0,maximum:8000,zeroOrMinimum:100,description:'0 또는 100~8,000 LP'},lp_bonus=>change({lp_bonus}),`${key}.lp`),field('시작 패 추가 장수',value.opening_draw_bonus??0,{type:'integer',minimum:0,maximum:3},opening_draw_bonus=>change({opening_draw_bonus}),`${key}.opening`),field('상대 카드 제한 적용',value.banlist_enabled,{type:'boolean'},banlist_enabled=>change({banlist_enabled}),`${key}.banlist`));
    const sharedIds=['',...characters.map(c=>c.id)],sharedNames=['연결하지 않음',...characters.map(c=>c.profile.name)];
    props.append(field('공용 특성 연결',value.use_shared_skills?value.shared_character_id??'':'',{type:'string',enum:sharedIds,enumNames:sharedNames},id=>change({shared_character_id:id||null,shared_skill_profile_id:null,use_shared_skills:Boolean(id)}),`${key}.shared_character`));
    const shared=characters.find(c=>c.id===value.shared_character_id),sharedProfiles=shared?.profile.skill_profiles??[];
    if(value.use_shared_skills&&sharedProfiles.length)props.append(field('공용 특성 묶음',value.shared_skill_profile_id??'',{type:'string',enum:['',...sharedProfiles.map(p=>p.profile_id)],enumNames:['기본 특성',...sharedProfiles.map(p=>p.name)]},id=>change({shared_skill_profile_id:id||null}),`${key}.shared_profile`));
    host.append(props);sharedTraitsPreview051(host,value,characters);host.append(el('p','이 상대의 LP·특성·캐릭터는 이 구역에서만 바뀝니다. 카드 구성은 연결된 덱을 함께 사용합니다.','au-hint'));
    const traits=el('div',null,'au-encounter-traits');traits.append(el('h3',`이 상대에게 직접 설정한 특성 · ${(value.skills??[]).length}개`));skillFields(traits,value.skills??[],skills=>change({skills}),`${key}.skills`,false,()=>getEntry()?.encounter?.skills??[]);ouijaWarning184(traits,value.skills,deck?.content?.main);host.append(traits);
  }
  async function openEnemyRoutes071(deckId=null,options101={}){
    const owner=latestState068().user?.id??null;
    if(localDeckSetup068?.hasLocal)await localDeckSetup068.prepare();
    if((latestState068().user?.id??null)!==owner)throw Error('로그인 계정이 바뀌었습니다. 현재 계정에서 배치를 다시 선택해 주세요.');
    const session=createRouteSession071(deckId),keys=options101.keys??[];
    if(keys.length){
      const chosen=deckPlacementSelection101(entities039(latestState068()),deckId,keys);
      if(chosen.length!==keys.length)throw Error('선택한 배치가 변경됐습니다. 덱에서 다시 선택해 주세요.');
      session.targets=Object.fromEntries(chosen.map(row=>[row.key,{roleId:row.role.entity_id,entryId:row.entry.entry_id,create:false,encounter:{}}]));
      session.stagedKeys=[...new Set(chosen.map(row=>row.role.entity_id))].map(id=>({type:'chapter_role',id}));
      session.active=chosen[0].key;
    }
    session.fromDeck101=options101.fromDeck101===true;
    filters.set(routesMemory071(latestState068()),session);onNavigate('chapters');
  }
  function chaptersCompositionPanel044(host){
    const memory=routesMemory071(latestState068()),session=filters.get(memory);
    if(session?.open){renderEnemyRoutes071({host,session,getState:latestState068,entities:entities039,getCharacters:characterProfiles,traitText:encounterTraits203,deckOptions:deckOptions041,el,button,field,renderEncounter:encounterForm068,stageMany:changes=>{if(!onStageMany071)throw Error('여러 구역 초안 연결을 준비하지 못했습니다.');return onStageMany071(changes);},onSaveDrafts:onSaveDrafts060,manualSaveControl:manualSaveControl060,registerSave:setup=>{localDeckSetup068=setup;onPrepareDeckSetup068(setup);},isInvalid:prefix=>[...invalidFields041.keys()].some(key=>key.startsWith(prefix)),persist:()=>filters.set(memory,session),rerender:({force=false}={})=>render('chapters',currentRoot,latestState068(),{force}),onClose:()=>{session.open=false;if(session.fromDeck101)onNavigate('decks',session.deckId);else render('chapters',currentRoot,latestState068(),{force:true});},getReadiness:row=>deckReadiness041(row,currentCards,{requireLimits:false})});return;}
    renderChapters066({host,onBulkAssign:openEnemyRoutes071,traitText:encounterTraits203,getState:()=>currentState,entities:entities039,cards:currentCards,characters:characterProfiles(),deckOptions:deckOptions041,readiness:deckReadiness041,el,button,field,patch,onNavigate,onSaveDrafts:onSaveDrafts060,manualSaveControl:manualSaveControl060,status,encounterDefaults:encounterDefaults044,encounterForm:encounterForm044,selected,filters,rerender:()=>render('chapters',currentRoot,currentState,{force:true})});
  }
  function chaptersPanel(host){
    if(compositionMode044(currentState))return chaptersCompositionPanel044(host);
    title(host,'장별 적 편성','장을 고른 뒤 일반 전투·엘리트·보스에 등장할 덱을 편성하세요.');
    const all=entities039(currentState),decks=all.filter(e=>e.entity_type==='deck'),roleOrder=['battle','elite','boss'],roles=all.filter(e=>e.entity_type==='chapter_role').sort((a,b)=>a.content.chapter-b.content.chapter||roleOrder.indexOf(a.content.role)-roleOrder.indexOf(b.content.role)),characters=characterProfiles();
    if(!roles.some(row=>row.entity_id===selected.get('chapters')))selected.set('chapters',roles[0]?.entity_id);
    const entity=roles.find(row=>row.entity_id===selected.get('chapters'));
    if(!entity){host.append(el('p','편집할 장별 편성 자료가 없습니다. 연결을 확인해 주세요.','au-empty'));return;}
    const value=entity.content,roleNames={battle:'일반 전투',elite:'엘리트',boss:'보스'},tabs=el('nav',null,'au-chapter-tabs'),roleTabs=el('nav',null,'au-role-tabs');tabs.setAttribute('aria-label','편집할 장');roleTabs.setAttribute('aria-label','전투 종류');
    const selectRole=(chapter,role)=>{const next=roles.find(row=>row.content.chapter===chapter&&row.content.role===role)??roles.find(row=>row.content.chapter===chapter);if(next){selected.set('chapters',next.entity_id);render('chapters',currentRoot,currentState);}};
    for(const chapter of [1,2,3]){const b=button(`${chapter}장`,()=>selectRole(chapter,value.role));b.setAttribute('aria-pressed',String(value.chapter===chapter));b.disabled=!roles.some(row=>row.content.chapter===chapter);tabs.append(b);}
    for(const role of ['battle','elite','boss']){const b=button(roleNames[role],()=>selectRole(value.chapter,role));b.setAttribute('aria-pressed',String(value.role===role));b.disabled=!roles.some(row=>row.content.chapter===value.chapter&&row.content.role===role);roleTabs.append(b);}host.append(tabs,roleTabs);
    const latest=()=>entities039(currentState).find(row=>row.entity_type==='chapter_role'&&row.entity_id===entity.entity_id)??entity,changeEntries=fn=>{const live=latest();return patch(live,{entries:fn(live.content.entries??[])});};
    const settings=el('div',null,'au-role-settings');settings.append(field('구역 추가 LP',value.lp_bonus??0,{type:'integer',minimum:-3000,maximum:50000},lp_bonus=>patch(latest(),{lp_bonus}),`${entity.entity_id}.lp`),el('p','덱의 추가 LP에 이 수치가 더해집니다.','au-hint'));host.append(settings,status(entity));
    const summaries=deckOptions041(decks,{cards:currentCards,characters}),byId=new Map(summaries.map(row=>[row.id,row])),entries=value.entries??[],totalWeight=entries.reduce((sum,row)=>sum+row.weight,0),pool=el('section',null,'au-pool-selected');
    pool.append(el('h2',`${value.chapter}장 ${roleNames[value.role]} · 편성된 덱 ${entries.length}개`),el('p','한 전투에서는 아래 덱 중 하나가 등장합니다. 가중치가 높을수록 자주 등장합니다.','au-hint'));
    const assignedQuery=el('input'),assignedRows=el('div',null,'au-assigned-list'),assignedPager=el('div',null,'au-pagination'),assignedKey=`chapter-assigned.${entity.entity_id}`;assignedQuery.type='search';assignedQuery.placeholder='편성된 덱에서 찾기';assignedQuery.setAttribute('aria-label','편성된 덱 검색');assignedQuery.className='au-candidate-search';assignedQuery.dataset.editKey=assignedKey;assignedQuery.value=filters.get(assignedKey)??'';pool.append(assignedQuery,assignedRows,assignedPager);host.append(pool);
    const displayAssigned=()=>{const q=assignedQuery.value.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,''),matches=entries.filter(entry=>!q||byId.get(entry.deck_id)?.search.includes(q)),groups=groupExactDecks041(matches.map(entry=>({entry,entity:byId.get(entry.deck_id)?.entity??{content:{missingDeck:entry.deck_id}}}))),pages=Math.max(1,Math.ceil(groups.length/8));let page=Math.min(filters.get(`${assignedKey}.page`)??1,pages);filters.set(`${assignedKey}.page`,page);assignedRows.replaceChildren();assignedPager.replaceChildren();
    if(!matches.length)assignedRows.append(el('p',q?'일치하는 편성 덱이 없습니다.':'아래에서 덱을 추가하세요. 후보가 없으면 기존 게임 편성이 유지됩니다.','au-empty'));
    groups.slice((page-1)*8,page*8).forEach(group=>{let groupHost=assignedRows;if(group.rows.length>1){groupHost=el('details',null,'au-exact-group');const chance=group.rows.reduce((sum,row)=>sum+row.entry.weight,0)/Math.max(1,totalWeight)*100;groupHost.append(el('summary',`${byId.get(group.rows[0].entry.deck_id)?.title??'같은 덱'} · 같은 구성 ${group.rows.length}개 · 합계 등장 확률 ${chance.toLocaleString('ko-KR',{maximumFractionDigits:1})}%`));assignedRows.append(groupHost);}group.rows.forEach(({entry})=>{
      const summary=byId.get(entry.deck_id),row=el('article',null,'au-assignment-row'),info=el('div',null,'au-assignment-info'),actions=el('div',null,'au-assignment-actions');row.dataset.deckId=entry.deck_id;
      info.append(el('strong',summary?.displayTitle??'연결된 덱을 찾을 수 없습니다.'),el('small',summary?.detail??entry.deck_id,'au-hint'),el('small',`등장 확률 ${(entry.weight/Math.max(1,totalWeight)*100).toLocaleString('ko-KR',{maximumFractionDigits:1})}%`,'au-assignment-chance'));
      if(summary){const readiness=deckReadiness041(summary.entity,currentCards,{requireLimits:false});if(!readiness.ready)info.append(el('small',`${readiness.message} · 완성 전에는 마지막 유효 편성을 사용합니다.`,'au-readiness'));}
      const weight=field('가중치',entry.weight,{type:'integer',minimum:1,maximum:10000},n=>changeEntries(rows=>rows.map(r=>r.deck_id===entry.deck_id?{...r,weight:n}:r)),`${entity.entity_id}.${entry.deck_id}.weight`);weight.classList.add('au-assignment-weight');
      const edit=button('덱 편집',()=>{selected.set('decks',entry.deck_id);onNavigate('decks',entry.deck_id);}),remove=button('후보에서 제외',()=>changeEntries(rows=>rows.filter(r=>r.deck_id!==entry.deck_id)));edit.disabled=!summary;remove.disabled=!currentState.canEdit;actions.append(edit,remove);row.append(info,weight,actions);groupHost.append(row);
    });});if(pages>1){for(const [label,next] of [['이전',page-1],['다음',page+1]]){const b=button(label,()=>{filters.set(`${assignedKey}.page`,next);displayAssigned();});b.disabled=next<1||next>pages;assignedPager.append(b);}assignedPager.insertBefore(el('span',`${page} / ${pages} · ${matches.length}개 덱`),assignedPager.lastChild);}};
    assignedQuery.oninput=()=>{filters.set(assignedKey,assignedQuery.value);filters.set(`${assignedKey}.page`,1);displayAssigned();};displayAssigned();
    const available=el('section',null,'au-pool-candidates'),query=el('input'),results=el('div',null,'au-candidate-list'),pager=el('div',null,'au-pagination'),copies=el('label',null,'au-duplicate-toggle'),showCopies=el('input'),copyHint=el('p',null,'au-candidate-count');available.append(el('h2','후보 덱 추가'));query.type='search';query.placeholder='덱 이름·상대 이름으로 찾기';query.setAttribute('aria-label','후보 덱 검색');query.className='au-candidate-search';query.dataset.editKey='chapter.deckquery';query.value=filters.get('chapter-query')??'';showCopies.type='checkbox';showCopies.setAttribute('aria-label','편성된 덱과 같은 구성도 보기');showCopies.checked=filters.get('chapter-show-copies')===true;copies.append(showCopies,el('span','편성된 덱과 같은 구성도 보기'));available.append(query,copies,copyHint,results,pager);host.append(available);
    const displayCandidates=()=>{
      const rows=deckOptions041(decks,{query:query.value,exclude:entries.map(row=>row.deck_id),cards:currentCards,characters}),selectedKeys=new Set(groupExactDecks041(summaries.filter(row=>entries.some(entry=>entry.deck_id===row.id))).map(group=>group.key)),allGroups=groupExactDecks041(rows),groups=showCopies.checked?allGroups:allGroups.filter(group=>!selectedKeys.has(group.key)),hidden=allGroups.filter(group=>selectedKeys.has(group.key)).reduce((sum,group)=>sum+group.rows.length,0),pages=Math.max(1,Math.ceil(groups.length/12));let page=Math.min(filters.get('chapter-page')??1,pages);filters.set('chapter-page',page);results.replaceChildren();pager.replaceChildren();copyHint.textContent=`${groups.length}개 구성${!showCopies.checked&&hidden?` · 이미 편성된 덱과 같은 구성 ${hidden}개 숨김`:''}. 같은 구성의 복사본은 묶어서 표시합니다.`;
      if(!groups.length)results.append(el('p',query.value?'일치하는 새로운 구성이 없습니다.':'추가할 새로운 덱 구성이 없습니다. 같은 구성도 보기에서 복사본을 확인할 수 있습니다.','au-empty'));
      for(const group of groups.slice((page-1)*12,page*12)){
        const choiceKey=`chapter-candidate:${currentState.user?.id??''}:${entity.entity_id}:${group.representative.id}`;
        let summary=group.rows.find(item=>item.id===filters.get(choiceKey))??group.representative;
        const row=el('article',null,'au-assignment-row'),info=el('div',null,'au-assignment-info'),actions=el('div',null,'au-assignment-actions'),readiness=deckReadiness041(summary.entity,currentCards,{requireLimits:false});row.dataset.deckId=summary.id;info.append(el('strong',summary.displayTitle),el('small',summary.detail,'au-hint'));if(!readiness.ready)info.append(el('small',readiness.message,'au-readiness'));
        const add=button('후보에 추가',()=>changeEntries(current=>{const liveDeck=entities039(currentState).find(entity=>entity.entity_type==='deck'&&entity.entity_id===summary.id);if(!liveDeck||!deckReadiness041(liveDeck,currentCards,{requireLimits:false}).ready)throw Error('덱 구성을 완성한 뒤 추가해 주세요.');if(current.some(r=>r.deck_id===summary.id))return current;if(current.length>=100)throw Error('한 구역에는 후보 덱을 100개까지 넣을 수 있습니다.');return [...current,{deck_id:summary.id,weight:1}];}),'au-primary');add.disabled=!currentState.canEdit||!readiness.ready||entries.length>=100;
        const edit=button('덱 편집',()=>{selected.set('decks',summary.id);onNavigate('decks',summary.id);});
        if(group.rows.length>1){
          const duplicate=el('details',null,'au-identical-decks'),choose=el('select');
          bindFoldState(duplicate,`${choiceKey}.open`);
          duplicate.append(el('summary',`같은 구성 ${group.rows.length}개 · 덱 선택`));
          choose.setAttribute('aria-label','동일 구성 덱 선택');choose.dataset.editKey=choiceKey;editing041.bind(choose);
          for(const item of group.rows){const option=el('option',item.detail);option.value=item.id;choose.append(option);}
          choose.value=summary.id;
          choose.onchange=()=>{
            summary=group.rows.find(item=>item.id===choose.value)??group.representative;
            filters.set(choiceKey,summary.id);row.dataset.deckId=summary.id;info.querySelector('small').textContent=summary.detail;
            add.disabled=!currentState.canEdit||!deckReadiness041(summary.entity,currentCards,{requireLimits:false}).ready||entries.length>=100;
          };
          duplicate.append(choose);info.append(duplicate);
        }
        actions.append(add,edit);row.append(info,actions);results.append(row);
      }
      if(pages>1){for(const [label,next] of [['이전',page-1],['다음',page+1]]){const b=button(label,()=>{filters.set('chapter-page',next);displayCandidates();});b.disabled=next<1||next>pages;pager.append(b);}pager.insertBefore(el('span',`${page} / ${pages} · ${groups.length}개 구성`),pager.lastChild);}
    };query.oninput=()=>{filters.set('chapter-query',query.value);filters.set('chapter-page',1);displayCandidates();};query.addEventListener('compositionend',displayCandidates);showCopies.onchange=()=>{filters.set('chapter-show-copies',showCopies.checked);filters.set('chapter-page',1);displayCandidates();};displayCandidates();
  }
  function starterLoadoutForm(host,entry,latest,capability){
    const prefix=`starter.${entry.starter_id}.loadout`;
    const empty={lp:4000,gold:0,traits:[],relic_ids:[]};
    const read=()=>latest().content.entries?.find(row=>row.starter_id===entry.starter_id)?.start_loadout??empty;
    const save=fields=>{
      const live=latest(),rows=live.content.entries??[];
      const attached=rows.find(row=>row.starter_id===entry.starter_id);
      if(!attached)throw Error('시작 덱 목록이 바뀌었습니다. 다시 선택해 주세요.');
      return patch(live,{entries:rows.map(row=>row===attached?{...row,start_loadout:{...empty,...row.start_loadout,...fields}}:row)});
    };
    const config={...empty,...entry.start_loadout};
    const label=`원정 시작 설정 · ${config.lp.toLocaleString('ko-KR')} LP · ${config.gold.toLocaleString('ko-KR')} G · 유물 ${config.relic_ids.length}개 · 특성 ${config.traits.length}개`;
    foldForm(host,label,prefix,content=>{
      const numbers=el('div',null,'au-form-grid');
      numbers.append(
        field('시작 LP',config.lp,{type:'integer',minimum:1,maximum:capability.lp_max},lp=>save({lp}),`${prefix}.lp`),
        field('시작 골드',config.gold,{type:'integer',minimum:0,maximum:capability.gold_max},gold=>save({gold}),`${prefix}.gold`));
      content.append(numbers);
      const relics=entities039(currentState).filter(row=>row.entity_type==='relic').map(row=>({
        id:row.content.id??row.entity_id,name:row.content.name??row.entity_id,
        description:row.content.description?.trim(),enabled:row.content.enabled!==false
      }));
      const relicGroup=el('fieldset',null,'au-form-group au-starter-relics');
      relicGroup.append(el('legend',`시작 유물 · ${config.relic_ids.length}개`));
      const relicRow=(relic,action)=>{
        const row=el('li',null,'au-starter-relic-row'),info=el('div');
        info.append(el('strong',relic.name),el('p',relic.description||'등록된 효과 설명이 없습니다.','au-hint'));
        action.setAttribute('aria-label',`${relic.name} ${action.textContent}`);
        action.disabled=!currentState.canEdit;
        row.append(info,action);
        return row;
      };
      const selectedRelics=el('ul',null,'au-starter-relic-list');
      for(const id of config.relic_ids){
        const relic=relics.find(relic=>relic.id===id)??{name:id};
        selectedRelics.append(relicRow(relic,button('빼기',()=>save({relic_ids:(read().relic_ids??[]).filter(value=>value!==id)}))));
      }
      if(config.relic_ids.length)relicGroup.append(selectedRelics);
      const available=relics.filter(relic=>relic.enabled&&!config.relic_ids.includes(relic.id));
      if(available.length&&(capability.relics_max==null||config.relic_ids.length<capability.relics_max)){
        const pickerKey=`${prefix}.relic-picker`,searchKey=`${pickerKey}.search`;
        foldForm(relicGroup,'시작 유물 고르기',pickerKey,picker=>{
          const search=el('input'),matches=el('ul',null,'au-starter-relic-list'),empty=el('p','검색 결과가 없습니다.','au-empty');
          const normalize=value=>value.normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');
          search.type='search';search.placeholder='유물 이름 또는 효과 검색';search.setAttribute('aria-label',search.placeholder);
          search.dataset.editKey=searchKey;search.value=filters.get(searchKey)??'';
          const options=available.map(relic=>({
            searchText:normalize(`${relic.name} ${relic.description??''}`),
            row:relicRow(relic,button('추가',()=>{
              const ids=read().relic_ids??[];
              if(ids.includes(relic.id))return;
              if(capability.relics_max!=null&&ids.length>=capability.relics_max)throw Error('추가할 수 있는 시작 유물 수를 확인해 주세요.');
              return save({relic_ids:[...ids,relic.id]});
            }))
          }));
          const update=()=>{
            const query=normalize(search.value);
            const filtered=options.filter(option=>option.searchText.includes(query)).map(option=>option.row);
            matches.replaceChildren(...filtered);
            empty.hidden=filtered.length>0;
          };
          search.addEventListener('input',()=>{filters.set(searchKey,search.value);update();});
          update();picker.append(search,matches,empty);
        },'au-starter-relic-picker');
      }
      content.append(relicGroup);
      // (203) 대표님 "특성 섹션이 항상 열려 있어서 보기 힘들다": the trait section folds (closed unless opened before);
      // its summary names every trait with its values, and each trait below is one folded row.
      const traits=el('details',null,'au-starter-traits203'),traitsKey=`${prefix}.traits-open203`,traitsHead=el('summary',null,'au-trait-section203'),lines=traitLines203(config.traits,traitOptions203());
      traitsHead.append(el('strong',`시작 특성 · ${config.traits.length}개`));if(lines.length)traitsHead.append(el('span',lines.join(' · '),'au-trait-values203'));
      bindFoldState(traits,traitsKey);
      traits.append(traitsHead,el('p','이 시작 덱으로 연 원정의 듀얼마다 적용됩니다.','au-hint'));
      skillFields(traits,config.traits,rows=>{filters.set(traitsKey,true);return save({traits:rows});},`${prefix}.traits`,true,()=>read().traits??[],kind=>kind!=='lp_bonus',true);
      content.append(traits);
    },'au-starter-edit au-starter-loadout');
  }
  function startersPanel(host){
    title(host,'시작 덱','새 원정을 시작할 때 고를 수 있는 덱을 등록하세요.');
    const all=entities039(currentState),entity=all.find(e=>e.entity_type==='starter_list'),decks=all.filter(e=>e.entity_type==='deck'),characters=characterProfiles();
    if(!entity){host.append(el('p','시작 덱 목록을 불러오지 못했습니다. 연결을 확인해 주세요.','au-empty'));return;}
    const entries=entity.content.entries??[],maxEntries=currentState.bootstrap?.capabilities?.entities?.starter_list?.fields?.entries?.max??100,candidates=deckOptions041(decks,{exclude:entries.map(row=>row.deck_id),cards:currentCards,characters}),latest=()=>entities039(currentState).find(row=>row.entity_type==='starter_list'&&row.entity_id===entity.entity_id)??entity;
    let draft=filters.get('starter-register');if(!draft||!candidates.some(row=>row.id===draft.deckId)){const first=candidates.find(row=>row.readiness.ready)??candidates[0];draft={deckId:first?.id??'',name:first?.gameTitle??''};filters.set('starter-register',draft);}
    const form=el('section',null,'au-starter-register'),controls=el('div',null,'au-starter-form'),pick=el('label',null,'au-field'),select=el('select'),notice=el('div',null,'au-readiness');form.append(el('h2','시작 덱 추가'));pick.append(el('span','등록할 덱'));select.setAttribute('aria-label','추가할 시작 덱');select.dataset.editKey='starter.register.deck';
    if(!candidates.length){const option=el('option','등록할 수 있는 새 덱이 없습니다.');option.value='';select.append(option);select.disabled=true;}
    for(const row of candidates){const option=el('option',`${row.displayTitle} · ${row.detail} · ${row.readiness.ready?'등록 가능':row.readiness.limitsEnabled?'구성 확인':'카드 제한 꺼짐'}`);option.value=row.id;select.append(option);}select.value=draft.deckId;select.disabled=select.disabled||!currentState.canEdit;pick.append(select);controls.append(pick);
    const nameField=field('등록할 게임 표시 이름',draft.name,{type:'string',maxLength:80},name=>{draft.name=name;updateRegistration();},'starter.register.name'),starterName=nameField.querySelector('input');controls.append(nameField,notice);
    const openSelected=()=>{if(!draft.deckId)return;selected.set('decks',draft.deckId);onNavigate('decks',draft.deckId);},edit=button('선택한 덱 편집',openSelected),enableLimits=button('카드 제한 켜기',()=>{const live=entities039(currentState).find(row=>row.entity_type==='deck'&&row.entity_id===draft.deckId);if(live)return patch(live,{banlist_enabled:true});}),add=button('시작 덱 등록',()=>{
      const live=latest(),liveEntries=live.content.entries??[];if(liveEntries.length>=maxEntries)throw Error(`시작 덱은 ${maxEntries}개까지 등록할 수 있습니다.`);
      const deck=entities039(currentState).find(row=>row.entity_type==='deck'&&row.entity_id===draft.deckId);if(!deck)return;
      const readiness=deckReadiness041(deck,currentCards);if(!readiness.ready)throw Error(readiness.issues.map(row=>row.message).join(' '));if(liveEntries.some(row=>row.deck_id===deck.entity_id))return;
      const name=validateInput039({type:'string',minLength:1,maxLength:80},starterName.value.trim()),previous=(live.content.history??[]).find(row=>row.deck_id===deck.entity_id);
      return patch(live,{entries:[...liveEntries,{starter_id:previous?.starter_id??`starter-${deck.entity_id}`.slice(0,100),name,deck_id:deck.entity_id}]});
    },'au-primary'),actions=el('div',null,'au-starter-actions');actions.append(add,edit,enableLimits);controls.append(actions);form.append(controls);host.append(form);
    function updateRegistration(){
      const chosen=candidates.find(row=>row.id===draft.deckId),readiness=chosen?.readiness,name=starterName.value.trim(),validName=name.length>0&&name.length<=80;notice.replaceChildren();notice.dataset.state=readiness?.ready?'ready':'blocked';
      if(!chosen){notice.append(el('p','덱 만들기에서 새 덱을 만든 뒤 여기에서 등록하세요.'));}
      else if(readiness.ready){notice.append(el('p',`메인 ${readiness.mainCount}장 · EX ${readiness.extraCount}장 · 등록할 수 있습니다.`));}
      else{notice.append(el('p','이 덱은 아직 시작 덱으로 등록할 수 없습니다.'));for(const issue of readiness.issues)notice.append(el('p',issue.message));if(!readiness.limitsEnabled)notice.append(el('p',compositionMode044(currentState)?'시작 덱으로 등록하려면 카드 제한을 켜 주세요. 적 편성의 제한 적용 여부는 바뀌지 않습니다.':'카드 제한을 켜면 같은 덱을 사용하는 적 편성에도 적용됩니다.'));}
      if(chosen&&!validName)notice.append(el('p','게임 표시 이름을 1~80자로 입력해 주세요.'));
      if(entries.length>=maxEntries)notice.append(el('p',`시작 덱은 ${maxEntries}개까지 등록할 수 있습니다.`));
      add.disabled=!currentState.canEdit||!chosen||!readiness?.ready||!validName||entries.length>=maxEntries;edit.disabled=!chosen;starterName.disabled=!chosen||!currentState.canEdit;enableLimits.hidden=!chosen||readiness?.limitsEnabled===true;enableLimits.disabled=!currentState.canEdit;
    }
    starterName.addEventListener('input',()=>{draft.name=starterName.value;updateRegistration();});select.onchange=()=>{const chosen=candidates.find(row=>row.id===select.value);draft.deckId=chosen?.id??'';draft.name=chosen?.gameTitle??'';starterName.value=draft.name;updateRegistration();};updateRegistration();
    const list=el('section',null,'au-starter-list');list.append(el('h2',`등록된 시작 덱 ${entries.length}개`));if(!entries.length)list.append(el('p','아직 등록된 시작 덱이 없습니다. 위에서 덱을 추가하세요.','au-empty'));
    const summaries=new Map(deckOptions041(decks,{cards:currentCards,characters}).map(row=>[row.id,row]));
    // (203) 대표님 "시작 덱 확인하는 곳이 너무 길다": each starter is one folded row. Its summary line shows the deck size,
    // the start LP and gold, and the start relics and traits by name and value; editing opens under it.
    const loadoutCapability=currentState.bootstrap?.capabilities?.starter_loadout,relicNames=new Map(entities039(currentState).filter(row=>row.entity_type==='relic').map(row=>[row.content.id??row.entity_id,row.content.name??row.entity_id])),traitOptions=traitOptions203();
    for(const entry of entries){
      const summary=summaries.get(entry.deck_id),row=el('details',null,'au-starter-row au-starter-fold203'),head=el('summary',null,'au-starter-head203'),info=el('div',null,'au-starter-summary'),actions=el('div',null,'au-starter-actions'),rename=el('details',null,'au-starter-edit');
      const names=el('div'),renameKey=`starter.rename:${entry.starter_id}`,openKey=`starter-open203:${currentState.user?.id??''}:${entry.starter_id}`;
      bindFoldState(row,openKey);
      const startLoadout={lp:4000,gold:0,traits:[],relic_ids:[],...entry.start_loadout},facts=[];
      if(summary)facts.push(`메인 ${summary.readiness.mainCount}장 · EX ${summary.readiness.extraCount}장`);
      if(loadoutCapability)facts.push(`${startLoadout.lp.toLocaleString('ko-KR')} LP · ${startLoadout.gold.toLocaleString('ko-KR')} G`);
      head.append(el('h3',entry.name));if(facts.length)head.append(el('small',facts.join(' · '),'au-starter-facts203'));
      if(loadoutCapability&&startLoadout.relic_ids.length)head.append(el('small',`유물 ${startLoadout.relic_ids.length}개 · ${startLoadout.relic_ids.map(id=>relicNames.get(id)??id).join(', ')}`,'au-starter-relics203'));
      if(loadoutCapability&&startLoadout.traits.length)head.append(el('small',`특성 ${startLoadout.traits.length}개 · ${traitLines203(startLoadout.traits,traitOptions).join(' · ')}`,'au-starter-trait-line203'));
      if(!summary)head.append(el('small','연결된 덱을 확인해 주세요.','au-readiness'));
      else if(!summary.readiness.ready)head.append(el('small',`${summary.readiness.message} · 완성 전에는 기존 시작 덱을 사용합니다.`,'au-readiness'));
      row.append(head);
      if(summary)names.append(el('small',`관리용 제목 · ${summary.title}`,'au-hint'));
      info.append(names);
      bindFoldState(rename,renameKey);
      rename.append(el('summary','이름 편집'),field('게임 표시 이름',entry.name,{type:'string',minLength:1,maxLength:80},name=>{
        const live=latest();return patch(live,{entries:(live.content.entries??[]).map(r=>r.starter_id===entry.starter_id?{...r,name}:r)});
      },`starter.${entry.starter_id}.name`));
      if(summary)rename.append(field('관리용 제목',summary.entity.content.management_title??'',{type:'string',maxLength:100,
        description:'제작 화면에서 연결된 덱을 구분하는 이름입니다. 비워 두면 덱 이름을 표시합니다.'},name=>{
        const deck=entities039(currentState).find(item=>item.entity_type==='deck'&&item.entity_id===entry.deck_id);
        if(deck)return patch(deck,{management_title:name.trim()});
      },`starter.${entry.starter_id}.management_title`));
      const edit=button('덱 편집',()=>{selected.set('decks',entry.deck_id);onNavigate('decks',entry.deck_id);}),remove=button('목록에서 제외',()=>{const live=latest();return patch(live,{entries:(live.content.entries??[]).filter(r=>r.starter_id!==entry.starter_id)});});edit.disabled=!summary;remove.disabled=!currentState.canEdit;actions.append(edit,remove);row.append(info,actions,rename);
      const loadout=currentState.bootstrap?.capabilities?.starter_loadout;
      if(loadout)starterLoadoutForm(row,entry,latest,loadout);
      list.append(row);
    }host.append(list,status(entity));
  }
  function genericPanel(host,section){
    if(section==='map'){mapSettings052(host);return;}
    const type={characters:'character',relics:'relic',events:'event',shop:'shop_rules',packs:'meta_pack',balance:'meta_score'}[section],titleText=AUTHORING_SECTIONS039.find(r=>r[0]===section)?.[1]??'설정';title(host,titleText,!currentState.canEdit?'저장된 정보를 확인할 수 있습니다. 편집하려면 로그인해 주세요.':currentState.manualSave060?'항목을 수정한 뒤 변경 사항 저장을 눌러 반영하세요.':'변경 내용은 같은 DB에 자동으로 저장됩니다.');
    const all=entities039(currentState).filter(e=>e.entity_type===type),tools=el('div',null,'au-toolbar'),select=el('select');select.setAttribute('aria-label',`${titleText} 선택`);for(const entity of all){const option=el('option',entity.content.title??entity.content.name??titleText);option.value=entity.entity_id;select.append(option);}if(!all.some(e=>e.entity_id===selected.get(section)))selected.set(section,all[0]?.entity_id);select.value=selected.get(section)??'';select.onchange=()=>{selected.set(section,select.value);render(section,currentRoot,currentState);};tools.append(select);
    if(section==='packs'){const add=button('새 카드팩',()=>{const id=`pack-${crypto.randomUUID()}`;selected.set(section,id);return onChange('meta_pack',id,{id,name:'새 카드팩',description:'',enabled:true,sourceIds:[]},{operation:'create'});},'au-primary');add.disabled=!currentState.canEdit;tools.append(add);}host.append(tools);
    const entity=all.find(e=>e.entity_id===selected.get(section));if(!entity){host.append(el('p',section==='packs'?'새 카드팩을 만들어 수록 카드를 선택하세요.':'DB의 편집 자료를 준비하는 중입니다.','au-empty'));return;}
    const value=entity.content,box=el('section',null,'au-panel');box.append(el('h2',value.title??value.name??titleText),status(entity));const schema=formSchema039(currentState,entity);schemaForm(box,schema,value,fields=>patch(entity,fields),entityKey039(type,entity.entity_id),()=>entities039(currentState).find(row=>row.entity_type===type&&row.entity_id===entity.entity_id)?.content??value);
    if(section==='characters'){
      const people276=characterProfiles(),overview=studioIndex276(entities039(currentState),characterProfiles()),related=[...overview.usage].filter(([,uses])=>uses.some(x=>characterChoice068(x.entry.encounter??{},people276)===entity.entity_id));
      const list=el('details',null,'au-related276');list.append(el('summary','이 캐릭터의 덱 '+related.length+'개'));
      for(const [id,uses] of related)list.append(button((overview.decks.get(id)?.content.deck_name??'덱')+' · '+uses.filter(x=>characterChoice068(x.entry.encounter??{},people276)===entity.entity_id).length+'곳',()=>onNavigate('decks',id)));
      box.append(list);
    }
    if(section==='characters'){const picture=el('img');picture.className='au-character-picture';if(value.portrait)picture.src=portraitUrl081(value.portrait);else picture.hidden=true;picture.alt=value.name??'';box.prepend(picture);if(onUpload){const input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.setAttribute('aria-label','캐릭터 이미지 업로드');input.disabled=!currentState.canEdit;input.onchange=async()=>{const file=input.files?.[0];if(!file)return;input.disabled=true;try{const portrait=await onUpload(file);await patch(entity,{portrait});}catch(e){onError(e);}finally{input.value='';input.disabled=!currentState.canEdit;}};box.append(input);}}if(!Object.keys(schema.properties).length)box.append(el('p','편집 항목의 범위를 확인하는 중입니다.','au-hint'));host.append(box);
    if(section==='packs'){const remove=button('카드팩 삭제',()=>patch(entity,{},'delete'));remove.disabled=!currentState.canEdit;host.append(remove);}if(section==='shop')host.append(button('판매 카드 관리',()=>onNavigate('cards')),button('판매 유물 관리',()=>onNavigate('relics')));
  }
  function render(section,root,state,{force=false}={}){if(deckDeletionDialog153?.open&&(section!=='decks'||!state.canEdit||state.user?.id!==currentState?.user?.id))deckDeletionDialog153.close();const priorCards=currentCards,priorState=currentState,edit=quantityEdit276;quantityEdit276=null;const previousRoot=currentRoot,previousSection=currentState?.section,previousEditability=currentState?.canEdit,previousOwner=currentState?.user?.id;currentRoot=root;currentState={...state,section};currentCards=normalizeCatalog039(state);refreshManualControls060();
    if(edit&&quantityRefresh276&&!force&&section==='decks'&&previousSection===section&&previousRoot===root&&priorCards===currentCards&&previousOwner===state.user?.id&&state.canEdit&&previousEditability===state.canEdit&&priorState?.canonicalEntities068===state.canonicalEntities068&&edit.id===selected.get('decks')&&!dialog?.open&&!localDeckSetup068?.hasLocal){
      const live=entities039(state).find(e=>e.entity_type==='deck'&&e.entity_id===edit.id);
      if(live&&Object.keys(edit.fields).every(k=>JSON.stringify(live.content[k])===JSON.stringify(edit.fields[k]))){
        quantityRefresh276(live);return true;
      }
    }
    if(editing041.defer(()=>render(section,root,currentState,{force:true}),{force:force||previousRoot!==root||previousSection!==section||previousEditability!==state.canEdit||previousOwner!==state.user?.id})){if(!editing041.isSelecting())refreshCatalog041?.();return false;}const samePanel=previousRoot===root&&previousSection===section&&previousEditability===state.canEdit&&previousOwner===state.user?.id;
    // A details element changes before its asynchronous toggle event arrives.
    if(samePanel)for(const disclosure of root.querySelectorAll('[data-fold-key]'))rememberFold(disclosure);
    const scrollPositions056=samePanel?scrollSnapshot056(root):[];const openCardId=dialog?.open?Number(dialog.dataset.source):null,active=doc.activeElement,editKey=active?.dataset?.editKey,range=editKey&&typeof active.selectionStart==='number'?[active.selectionStart,active.selectionEnd]:null;quantityRefresh276=null;refreshCatalog041=null;localDeckSetup068=null;onPrepareDeckSetup068(null);root.replaceChildren();const host=el('div',null,'au-view');root.append(host);if(section==='cards'){title(host,'카드 도감','카드 정보를 확인하고 등급·판매·보상·카테고리를 편집하세요.');cardsPanel(host);}else if(section==='decks')deckPanel(host);else if(section==='chapters')chaptersPanel(host);else if(section==='starters')startersPanel(host);else if(section==='recovery'){title(host,'이전 자료','예전 기기에 남은 편집본은 복구 보관소에 보존됩니다. 자동으로 게임 설정을 바꾸지 않습니다.');for(const item of state.recoveries??entities039(state).filter(e=>e.entity_type==='recovery_archive').map(e=>({id:e.entity_id,name:e.content.source_key?.includes('starter')?'이전 시작 덱':e.content.source_key?.includes('character')?'이전 캐릭터 자료':e.content.source_key?.includes('review')?'이전 카드 검토':e.content.source_key?.includes('content')?'이전 원정 콘텐츠':'이전 덱·편집본',status:`DB 복구 보관소 · ${Math.ceil((e.content.bytes??0)/1024)}KB`,download:onRecoveryRead?()=>onRecoveryRead(e.entity_id):null}))){const row=el('section',null,'au-panel');row.append(el('h2',item.name??'이전 편집본'),el('p',item.status??'보관됨'));if(item.download)row.append(button('원문 내려받기',item.download));host.append(row);}}else if(section==='history')renderHistoryPanel170({host,doc,el,button,source:history170,db:state.canEdit?historyDb171:null,onShowCards:sha=>{const state=filters.get('cards'),next={flags170:['recent'],recent170:sha,page:1};recentCards170.delete(sha);if(state)Object.assign(state,next);else pendingCatalog170={...next};return onNavigate('cards');}});else genericPanel(host,section);if(openCardId!==null){const card=currentCards.find(c=>c.source_id===openCardId);if(card)openCard(card);}if(editKey){const target=[...root.querySelectorAll('[data-edit-key]'),...(dialog?.open?dialog.querySelectorAll('[data-edit-key]'):[])].find(n=>n.dataset.editKey===editKey);if(target){target.focus({preventScroll:true});if(range&&target.setSelectionRange&&target.type!=='number')try{target.setSelectionRange(...range);}catch{}}}restoreScroll056(scrollPositions056);editing041.refreshSignal();return true;}
  return {render,openCard,prepareSave068(scope={}){if(localDeckSetup068&&(scope.deckSetup068===localDeckSetup068.deckId||scope.routes071!=null&&scope.routes071===localDeckSetup068.scope071||scope.id==null&&!scope.keys&&!scope.types))return localDeckSetup068.prepare?.();},cancelLocalSetup068(){return localDeckSetup068?.cancel?.();},selectDeck(id){selected.set('decks',id);let label=null;for(const node of currentRoot?.querySelectorAll('.au-deck-option170')??[]){const on=node.getAttribute('data-deck-id')===id;node.classList.toggle('active',on);node.setAttribute('aria-current',String(on));if(on)label=node.textContent;}const current=currentRoot?.querySelector('.au-deck-current170');if(current&&label)current.textContent=`편집 중 · ${label}`;},restoreCatalog170(partial={}){const state=filters.get('cards');if(state)Object.assign(state,catalogDefaults170(),partial);else pendingCatalog170={...partial};},selectEntity065(section,id,entryId){selected.set(section,id);if(section==='chapters'&&entryId){filters.set(`chapter-selected066:${id}`,entryId);filters.set(`chapter-mode066:${id}`,'editor');}},revealFields065(type,id,fields=[]){
    const prefix=entityKey039(type,id),roots=type.startsWith('card_')&&dialog?.open?[dialog]:[currentRoot],labels=fields.map(key=>names[key]??authoringFieldNames066[key]??key),controls=roots.flatMap(root=>[...root.querySelectorAll('[data-edit-key]')]);
    let target=controls.find(node=>fields.some(key=>node.dataset.editKey===`${prefix}.${key}`||node.dataset.editKey.startsWith(`${prefix}.${key}.`)));
    if(!target)target=roots.flatMap(root=>[...root.querySelectorAll('fieldset')]).find(node=>labels.includes(node.querySelector('legend')?.textContent));
    if(!target)target=roots.flatMap(root=>[...root.querySelectorAll('details')]).find(node=>labels.some(label=>node.querySelector('summary')?.textContent.startsWith(label)));
    if(target?.tagName==='DETAILS')target.open=true;
    if(!target)return;for(let parent=target.parentElement;parent&&parent!==currentRoot;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
    const block=target.closest('.au-field')??target;block.classList.add('au-error-target065');if(!target.matches('input,select,textarea'))target.setAttribute('tabindex','-1');target.focus?.({preventScroll:true});block.scrollIntoView?.({block:'center',behavior:'instant'});
  },destroy(){manualControls060.clear();editing041.dispose();mapPanel052.destroy();dialog?.remove();}};
}
