// The one Korean name table of the editor: forms, validation messages, the comparison, the save bar, conflict
// tables and the change log all read it. A DB field that is missing here shows a neutral Korean name, never its
// key, and tests/studio307-labels.test.js fails until the key is added.
const own=(table,key)=>typeof key==='string'&&Object.prototype.hasOwnProperty.call(table,key);

export const TYPE_LABELS307=Object.freeze({
  card_display:'카드 정보',card_setting:'카드 등급·보상',card_annotation:'카드 카테고리·관련 카드',card_limit:'카드 제한',
  category:'카테고리',category_group:'카테고리 묶음',category_group_order:'묶음 순서',
  deck:'덱',chapter_role:'장별 편성',starter_list:'시작 덱',map_rules:'맵 분포',
  character:'캐릭터',relic:'유물',event:'이벤트',shop_rules:'상점',meta_pack:'카드팩',meta_score:'점수·보상',
  recovery_archive:'이전 자료'
});
export const OPERATION_LABELS307=Object.freeze({create:'추가',patch:'수정',delete:'삭제'});
export const ROLE_LABELS307=Object.freeze({battle:'일반 전투',elite:'엘리트',boss:'보스'});

const FIELD_LABELS307=Object.freeze({
  // 공통
  name:'이름',title:'제목',description:'설명',description_ko:'설명',effect:'선택 결과 설명',enabled:'사용',archived:'보관',
  weight:'등장 가중치',price:'가격',rarity:'등급',rewardRarity:'보상 등급',params:'효과 수치',fields:'선택 가능한 필드',
  kind:'종류',iconKey:'아이콘',iconIndex:'아이콘 순번',encounterId:'연결된 전투',supportStatus:'지원 상태',schema:'자료 형식',id:'관리 번호',
  // 카드
  name_english:'영문 이름',stock:'상점 판매',draw_enabled:'전투 보상',tags:'카테고리',links:'관련 카드',display_note:'표시 메모',search_aliases:'검색용 이름',
  normal_limit:'일반 제한',speed_limit:'스피드 제한',frozen_normal_limit:'기본 일반 제한',frozen_speed_limit:'기본 스피드 제한',
  categories:'포함 카테고리',group_ids:'묶음 순서',source_id:'카드',identity_key:'카드 확인값',count:'매수',
  // 덱·편성
  deck_name:'덱 이름',management_title:'관리용 제목',profile_id:'연출 캐릭터',art_key:'캐릭터 그림',main:'메인 덱',extra:'엑스트라 덱',
  banlist_enabled:'카드 제한 적용',lp_bonus:'추가 LP',opening_draw_bonus:'시작 패 추가 장수',skills:'특성',representative_source_id:'대표 카드',
  use_shared_skills:'공용 특성 사용',shared_character_id:'공용 특성 연결',shared_skill_profile_id:'공용 특성 묶음',
  chapter:'장',role:'전투 종류',entries:'편성',entry_id:'배치 번호',deck_id:'연결된 덱',encounter:'상대 설정',
  starter_id:'시작 덱 번호',start_loadout:'시작 설정',lp:'시작 LP',gold:'시작 골드',traits:'시작 특성',relic_ids:'시작 유물',history:'이전 시작 덱',
  // 캐릭터
  profile:'프로필',portrait:'캐릭터 이미지',skill_profiles:'특성 묶음',
  // 상점·카드팩·점수
  shopEnabled:'상점 판매',regular_card_count:'일반 카드 진열 수',relic_count:'유물 진열 수',reroll_base:'첫 새로고침 골드',reroll_step:'새로고침마다 추가 골드',
  fusion_pair_enabled:'융합 몬스터·소재 진열',ritual_pair_enabled:'의식 몬스터·의식 마법 진열',fixed_source_ids:'항상 진열할 카드',sourceIds:'수록 카드',
  floorScore:'층 통과 점수',battleScore:'일반 전투 점수',eliteScore:'엘리트 점수',bossScore:'보스 점수',chapterClearScore:'장 완료 점수',completionScore:'완주 점수',
  scorePerPoint:'포인트당 점수',packPrice:'팩 가격',packCards:'팩당 카드 수',urWeight:'UR 확률 (%)',srWeight:'SR 확률 (%)',rWeight:'R 확률 (%)',nWeight:'N 확률 (%)',
  ownershipMode:'카드 보유 방식',unlockedTypeCopies:'해금 카드 수량',
  // 맵 분포
  battle_percent:'전투',event_percent:'이벤트',shop_percent:'상점',rest_percent:'휴식',elite_percent:'엘리트 전투',
  // 이전 자료
  source_key:'보관 위치',origin:'만든 곳',raw_json:'원문',sha256:'원문 확인값',bytes:'원문 크기'
});
// The same key means something narrower on these items.
const TYPE_FIELDS307=Object.freeze({
  character:{skills:'기본 특성',skill_profiles:'전투별 특성 묶음'},
  event:{name:'효과 요약'},
  chapter_role:{lp_bonus:'구역 추가 LP'}
});
// Effect numbers of relics and events (content.params).
const PARAM_LABELS307=Object.freeze({
  amount:'수치',atk:'공격력 증가',atk_cost:'공격력 감소',battles:'필요 전투 수',charges:'사용 횟수',choices:'선택 카드 수',count:'수량',damage:'데미지',damage_limit:'데미지 기준',
  def:'수비력 증가',discount_percent:'할인율 (%)',draw:'드로우 수',elite_wins:'엘리트 승리 수',enemy_lp:'상대 LP',extra_choices:'추가 선택지',floors:'적용 층 수',
  free_refreshes:'무료 새로고침 수',gold:'골드',heal:'회복량',heal_bonus:'추가 회복량',heal_per_monster:'몬스터당 회복량',level:'레벨',levels:'레벨 변화',lp:'LP',
  material_copies:'소재별 카드 수',max_heal:'최대 회복량',max_level:'최대 레벨',max_lp:'최대 LP',max_lp_cost:'최대 LP 비용',minimum:'최솟값',multiplier:'배율',
  n_gold:'N 유물 비용',opening_draw:'시작 드로우',opening_penalty:'시작 패 감소',percent:'비율 (%)',purchases:'필요 구매 횟수',r_gold:'R 유물 비용',remove_count:'제거할 카드 수',
  rerolls_per_reward:'보상 재선택 횟수',reward_count:'보상 수',skip_gold:'건너뛰기 골드',spell_limit:'마법 카드 제한',sr_gold:'SR 유물 비용',threshold:'발동 기준',
  tributes:'릴리스 수',ur_percent:'UR 확률 (%)',uses_per_battle:'전투당 사용 횟수',waivers_per_chapter:'장마다 면제 횟수',
  // (310) 새 유물 24종과 이벤트 14종
  cards:'카드 수',gold_choices:'골드를 낼 때 후보 수',max_gold:'최대 상금',mystery_cards:'수수께끼 팩 카드 수',mystery_gold:'수수께끼 팩 가격',r_cards:'R 카드에 드는 카드 수',
  rewards:'적용되는 카드 보상 수',slots:'찾는 카드 수',sr_cards:'SR 카드에 드는 카드 수',sr_choices:'SR 후보 수',sr_turns:'SR 보상 기한 (내 턴 수)',staple_cards:'범용 팩 카드 수',staple_gold:'범용 팩 가격',
  theme_cards:'주제 팩 카드 수',theme_gold:'주제 팩 가격',ur_cards:'UR 카드에 드는 카드 수',ur_gold:'UR 비용',ur_max_lp:'UR의 최대 LP 비용',ur_turns:'UR 보상 기한 (내 턴 수)',uses:'사용 횟수'
});
// Where the general name would not say what the number does.
const ITEM_PARAMS307=Object.freeze({
  hot_spring193:{percent:'최대 LP 회복 비율 (%)'},
  lp_thrift203:{amount:'줄어드는 LP 비용',minimum:'최소 LP 비용'},
  card_enhancement:{amount:'공격력·수비력 증가'},
  salvage_hammer310:{uses:'장마다 사용 횟수',cards:'부수는 카드 수'},
  greedy_dice310:{uses:'장마다 사용 횟수'},
  ember_pouch310:{damage:'추가 효과 데미지',uses:'전투당 적용 횟수'},
  grave_wheel310:{cards:'덱으로 되돌리는 카드 수'},
  root_seal310:{count:'내 카드풀로 바뀌는 후보 수'},
  twin_album310:{count:'더 얻는 카드 수'},
  duelist_mark310:{lp:'상대 LP 증가',choices:'늘어나는 카드 후보 수'},
  deck_appraiser310:{gold:'후보를 더 볼 때 비용',sr_gold:'SR 이상 후보 비용',choices:'무료 후보 수'},
  wish_tablet310:{gold:'N·R 카드 비용',sr_gold:'SR 카드 비용',ur_gold:'UR 카드 비용'},
  ante_duel310:{enemy_lp:'두 장을 걸 때 상대 LP 증가',choices:'상대 카드 후보 수'},
  lost_pair310:{gold:'직접 고를 때 비용'},
  crossroad_prophet310:{gold:'SR 이상 예언 비용'},
  puzzle_altar310:{gold:'모두 받을 때 비용',choices:'세트 후보 수'},
  roadside_camp310:{percent:'LP 회복 비율 (%)'},
  double_or_nothing310:{lp:'거는 LP',gold:'시작 상금',percent:'이길 확률 (%)'},
  shadow_trader310:{cards:'바치는 카드 수'}
});
const ENUM_LABELS307=Object.freeze({ownershipMode:{0:'장수별 보유',1:'종류 해금'}});

// Folder names of the public change record (web-db-history). Its own Korean label is used for the rest.
const SECTION_LABELS307=Object.freeze({'map-rules':TYPE_LABELS307.map_rules,'content-profiles':'콘텐츠 설정'});
const NEUTRAL307='그 밖의 설정';
export function typeLabel307(type){return own(TYPE_LABELS307,type)?TYPE_LABELS307[type]:'편집 항목';}
export function sectionLabel307(section,label){return own(SECTION_LABELS307,section)?SECTION_LABELS307[section]:/[가-힣]/.test(label??'')?label:NEUTRAL307;}
export function operationLabel307(operation){return own(OPERATION_LABELS307,operation)?OPERATION_LABELS307[operation]:'변경';}
export function roleLabel307(role){return own(ROLE_LABELS307,role)?ROLE_LABELS307[role]:'전투';}
// "2장 · 엘리트" from a chapter row's content, or from its id ("2:elite") when the row is gone.
export function roleName307(content,id=''){const [chapter,role]=content?[content.chapter,content.role]:String(id).split(':');return chapter?`${chapter}장 ${roleLabel307(role)}`:'';}
export function fieldKnown307(key,type=null){return own(TYPE_FIELDS307[type]??{},key)||own(FIELD_LABELS307,key);}
export function fieldLabel307(key,type=null){
  const narrow=TYPE_FIELDS307[type];
  return narrow&&own(narrow,key)?narrow[key]:own(FIELD_LABELS307,key)?FIELD_LABELS307[key]:NEUTRAL307;
}
export function paramKnown307(key){return own(PARAM_LABELS307,key);}
export function paramLabel307(key,itemId=null){
  const item=own(ITEM_PARAMS307,itemId)?ITEM_PARAMS307[itemId]:null;
  return item&&own(item,key)?item[key]:own(PARAM_LABELS307,key)?PARAM_LABELS307[key]:NEUTRAL307;
}
export function enumLabels307(key,values=[]){return own(ENUM_LABELS307,key)?values.map(value=>ENUM_LABELS307[key][value]??value):values;}

// "이름을" / "설명은": picks the particle from the last Korean syllable ("UR 확률 (%)을" reads the 률).
export function withParticle307(word,pair){
  const [closed,open]=pair.split('/'),last=[...String(word)].reverse().find(ch=>ch>='가'&&ch<='힣');
  return `${word}${last&&(last.codePointAt(0)-0xac00)%28===0?open:closed}`;
}
