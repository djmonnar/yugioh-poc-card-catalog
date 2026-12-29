import {traitCardMatches089,sharedTraitRefMatches089} from './authoring089-traits.js?v=20261106-089';
import {auraValid199} from './authoring199-traits.js';
import {destructionRewardValid211} from './authoring211-traits.js';
import {counterTypeValid253} from './authoring253-counter-traits.js';
import {GRAVE_RECOVER_TYPES259,traitKindOffered259} from './authoring259-grave-recover.js';
import {validateMapDraft052,MAP_FIELDS052} from './authoring052-map.js?v=20261030-052';
import {fieldLabel307,paramLabel307,withParticle307} from './studio307-labels.js';
import {cardMetadata302} from './authoring302-catalog.js?v=synchro-warrior302-a3613b5b414f';
// Local preflight explains known server contracts. The server remains authoritative.
const own=(value,key)=>Object.prototype.hasOwnProperty.call(value??{},key);
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function completeEventText066(content,fields){return content?.effect==null&&!own(fields,'effect')?{...fields,effect:''}:fields;}
export function validateAuthoringChange066(snapshot,type,id,fields,{operation='patch'}={}){
  const capabilities=snapshot.bootstrap?.capabilities,definition=capabilities?.entities?.[type];
  if(!definition)return;
  const fail=(keys,message)=>{const error=new Error(message);error.authoringIssue066={entityType:type,entityId:id,fields:keys,message};throw error;};
  const check=(valid,keys,message)=>{if(!valid)fail(keys,message);};
  if(definition.operations)check(definition.operations.includes(operation),[],'이 항목에서 지원하는 저장 작업을 확인해 주세요.');
  if(operation==='delete')return;
  const entities=snapshot.entities??snapshot.bootstrap?.authoring?.entities??[],row=entities.find(row=>row.entity_type===type&&row.entity_id===id),content={...(row?.content??{}),...fields};
  if(type==='map_rules'){
    // The four cell shares must fill a whole map; the whole set is judged together, never one number at a time.
    const result=validateMapDraft052(content),broken=Object.keys(result.errors);
    check(result.valid,broken.length?broken:MAP_FIELDS052.slice(0,4).map(({key})=>key),result.message);return;
  }
  const defs=definition.fields??{},length=value=>Array.from(value).length;
  for(const [key,spec] of Object.entries(defs)){
    if(!own(content,key))continue;
    const value=content[key],label=fieldLabel307(key,type),object307=withParticle307(label,'을/를');
    if(['text','multiline'].includes(spec.type)){
      check(typeof value==='string',[key],`${object307} 글자로 입력해 주세요.`);
      const minimum=(type==='deck'||type==='meta_pack')&&['name','deck_name'].includes(key)?0:spec.min??0,maximum=type==='character'&&key==='portrait'?Math.min(spec.max??1000,1000):spec.max;
      check(length(value)>=minimum,[key],`${object307} 입력해 주세요.`);
      if(maximum!=null)check(length(value)<=maximum,[key],`${withParticle307(label,'은/는')} ${maximum}자 이내로 입력해 주세요.`);
    }
    if(spec.type==='integer'||spec.type==='nullable_integer'&&value!==null)check(Number.isSafeInteger(value)&&(spec.min==null||value>=spec.min)&&(spec.max==null||value<=spec.max),[key],`${label}의 허용 범위 ${spec.min??'최솟값'}~${spec.max??'최댓값'}을 확인해 주세요.`);
    if(spec.type==='boolean')check(typeof value==='boolean',[key],`${object307} 다시 선택해 주세요.`);
    if(spec.type==='enum')check(spec.values?.includes(value),[key],`${object307} 목록에서 다시 선택해 주세요.`);
    if(spec.type==='bounded_parameters'){
      const forms=capabilities.form?.[type==='relic'?'relics':'events']??[],bounds=forms.find(form=>form.id===id)?.bounds;
      if(bounds)for(const [parameter,bound] of Object.entries(bounds))check(Number.isSafeInteger(value?.[parameter])&&value[parameter]>=bound.min&&value[parameter]<=bound.max,[key],`${paramLabel307(parameter,id)}의 입력 범위는 ${bound.min}~${bound.max}입니다.`);
    }
  }
  if(type==='card_display')check(typeof content.name==='string'&&content.name.trim().length>0,['name'],'카드 이름을 입력해 주세요.');
  if(type==='event')check(typeof content.name==='string'&&content.name.length>0,['name'],'이벤트 이름을 입력해 주세요.');
  if(type==='relic'&&id==='blood_contract')check(content.params?.threshold>=content.params?.lp,['params'],'피의 계약서의 발동 기준은 LP 비용 이상이어야 합니다.');
  if(type==='meta_score'){
    const keys=['urWeight','srWeight','rWeight','nWeight'],total=keys.reduce((sum,key)=>sum+content[key],0);
    check(total===100,keys,`카드팩 등급 확률의 합계는 100이어야 합니다. 현재 합계: ${total}`);
  }
  const raw=snapshot.bootstrap?.catalog?.cards??snapshot.bootstrap?.catalog??snapshot.gamePayload?.catalog?.cards??snapshot.gamePayload?.catalog??snapshot.bootstrap?.game?.catalog?.cards??snapshot.bootstrap?.game?.catalog??[];
  const cards=Array.isArray(raw)?raw:[],source=card=>card.source_id??card.sourceId??card.internal_id,slot=card=>card.web_slot??card.slot,extra=card=>Boolean((card.native_type??card.type??0)&(0x40|0x2000|0x800000|0x4000000)),playable=card=>card&&card.playable!==false&&!card.token&&!card.special;
  const bySource=new Map(cards.map(card=>[source(card),card])),bySlot=new Map(cards.map(card=>[slot(card),card]));
  if(type==='card_limit'||type==='card_setting'){
    const card=bySource.get(Number(id)),metadata=cardMetadata302(source(card??{}),card?.identity_key),maximum=metadata?.maximumNormalLimit;
    if(maximum===0){
      if(type==='card_limit')check(!own(fields,'normal_limit')&&!own(fields,'speed_limit'),Object.keys(fields),'효과로 생성되는 토큰에는 덱 제한을 설정할 수 없습니다.');
      else check(fields.stock!==true&&fields.draw_enabled!==true,['stock','draw_enabled'],'효과로 생성되는 토큰은 판매하거나 보상으로 지급할 수 없습니다.');
    }else if(type==='card_limit'&&maximum!=null&&fields.normal_limit!=null){
      check(fields.normal_limit<=maximum,['normal_limit'],`이 카드는 덱에 최대 ${maximum}장까지만 넣을 수 있습니다.`);
    }
    if(type==='card_limit'&&metadata?.maximumSpeedLimit!=null&&fields.speed_limit!=null)
      check(fields.speed_limit>=0&&fields.speed_limit<=metadata.maximumSpeedLimit,['speed_limit'],
        `이 카드는 스피드 제한 ${metadata.maximumSpeedLimit}까지 설정할 수 있습니다.`);
  }
  if(type==='card_annotation'){
    check(Array.isArray(content.tags)&&content.tags.length<=(defs.tags?.max??12),['tags'],`카테고리는 ${defs.tags?.max??12}개까지 선택할 수 있습니다.`);
    check(Array.isArray(content.links)&&content.links.length<=(defs.links?.max??20),['links'],`관련 카드는 ${defs.links?.max??20}개까지 연결할 수 있습니다.`);
    if(cards.length)for(const link of content.links){const card=bySlot.get(link.slot);check(card&&card.identity_key===link.identity_key,['links'],'정보가 바뀐 관련 카드 연결이 있습니다. 카드 정보에서 해당 연결을 제거하거나 카드를 다시 선택해 주세요.');}
  }
  if(type==='shop_rules'){
    check(Array.isArray(content.fixed_source_ids)&&new Set(content.fixed_source_ids).size===content.fixed_source_ids.length,['fixed_source_ids'],'항상 진열할 카드에 같은 카드를 중복해서 넣을 수 없습니다.');
    check(content.fixed_source_ids.length<=content.regular_card_count,['regular_card_count','fixed_source_ids'],'항상 진열할 카드 수가 일반 카드 진열 수보다 많습니다. 카드를 줄이거나 진열 수를 늘려 주세요.');
    const limitRows=new Map(entities.filter(row=>row.entity_type==='card_limit').map(row=>[row.entity_id,row.content])),family=card=>card.alias||card.code||source(card),normalLimit=card=>{const limits=limitRows.get(String(source(card)));return limits?.normal_limit??limits?.frozen_normal_limit??card?.normal_limit??card?.deck_limit??3;},familyLimits=new Map();
    for(const card of cards)if(card.playable!==false)familyLimits.set(family(card),Math.min(familyLimits.get(family(card))??3,normalLimit(card)));
    if(cards.length)for(const id of content.fixed_source_ids){
      const card=bySource.get(id),setting=entities.find(row=>row.entity_type==='card_setting'&&row.entity_id===String(id))?.content,limits=entities.find(row=>row.entity_type==='card_limit'&&row.entity_id===String(id))?.content;
      const normal=card?familyLimits.get(family(card)):0,speed=limits?.speed_limit??limits?.frozen_speed_limit??card?.speed_limit;
      check(playable(card)&&!extra(card)&&(setting?.stock??card.stock)===true&&normal>0&&speed!==0,['fixed_source_ids'],'항상 진열할 카드에 현재 판매할 수 없는 카드가 있습니다. 판매 설정과 카드 제한을 확인해 주세요.');
    }
  }
  const validateSkills=(rows,shared,keys,starter=false)=>{
    const maximum=shared?10:8,kinds=(capabilities.trait_form?.kinds??[]).filter(kind=>traitKindOffered259(kind,shared,starter));
    check(Array.isArray(rows)&&rows.length<=maximum,keys,`특성은 ${maximum}개까지 설정할 수 있습니다.`);
    check(new Set(rows.map(row=>row.kind)).size===rows.length,keys,'같은 종류의 특성은 한 번만 설정할 수 있습니다.');
    for(const row of rows){
      const kind=kinds.find(kind=>kind.kind===row.kind);if(!kinds.length)continue;
      check(Boolean(kind),keys,'현재 지원하지 않는 특성이 있습니다. 해당 특성을 제거한 뒤 다시 선택해 주세요.');
      for(const [key,spec] of Object.entries(kind.fields??{})){
        if(spec.type==='integer')check(Number.isSafeInteger(row[key])&&row[key]>=spec.min&&row[key]<=spec.max,keys,`${kind.label}의 수치는 ${spec.min}~${spec.max} 범위여야 합니다.`);
        if(spec.type==='counter-id')check(counterTypeValid253(row[key]),keys,'사용할 카운터 종류를 다시 선택해 주세요.');
        if(spec.type==='grave-card-type')check(typeof row[key]==='string'&&Object.hasOwn(GRAVE_RECOVER_TYPES259,row[key]),keys,'회수할 카드 종류를 다시 선택해 주세요.');
        if(spec.type==='enum')check((shared?['attack','defense','set']:spec.values).includes(row.position),keys,`${kind.label}의 표시 형식을 다시 선택해 주세요.`);
        if(spec.type==='source-card'&&cards.length){
          const ref=shared?row.card:null,card=bySource.get(shared?ref?.internal_id:row.sourceId);
          check(traitCardMatches089(card)&&(!shared||sharedTraitRefMatches089(card,ref)),keys,`${kind.label}의 대상 카드를 다시 선택해 주세요.`);
          if(spec.filter?.endsWith('-monster'))check(traitCardMatches089(card,spec.filter),keys,`${kind.label}에는 몬스터 카드를 선택해 주세요.`);
          if(spec.filter?.endsWith('-spell-trap'))check(traitCardMatches089(card,spec.filter),keys,`${kind.label}에는 마법·함정 카드를 선택해 주세요.`);
        }
        if(spec.type==='stat-aura')check(auraValid199(row.aura,spec),keys,`${kind.label}의 조건과 수치를 확인해 주세요. 공격력·수비력은 ${spec.atk_min}~${spec.atk_max}, ${spec.step??100} 단위이고 둘 다 0일 수 없습니다.`);
        if(spec.type==='destruction-reward')check(destructionRewardValid211(row[key]),keys,'파괴 보상의 원인, 횟수, 보상 수치를 확인해 주세요.');
        if(spec.type==='counted-source-cards'){
          const entries=row.entries??[],ids=entries.map(entry=>shared?entry.card?.internal_id:entry.sourceId);
          check(entries.length>0&&entries.length<=12&&new Set(ids).size===ids.length&&entries.every(entry=>Number.isSafeInteger(entry.count)&&entry.count>=1&&entry.count<=12)&&entries.reduce((sum,entry)=>sum+entry.count,0)<=12,keys,`${kind.label}는 중복 카드 없이 합계 1~12장으로 설정해 주세요.`);
          if(cards.length)for(const entry of entries){const ref=shared?entry.card:null,card=bySource.get(shared?ref?.internal_id:entry.sourceId);check(traitCardMatches089(card)&&(!shared||sharedTraitRefMatches089(card,ref)),keys,`${kind.label}의 대상 카드를 다시 선택해 주세요.`);}
        }
      }
    }
  };
  if(type==='character'){
    check(typeof content.name==='string'&&content.name.trim().length>0,['name'],'캐릭터 이름을 입력해 주세요.');
    check(typeof content.portrait==='string'&&content.portrait.length<=1000&&!content.portrait.includes('..')&&(content.portrait===''||/^((assets|content-packs)\/|https:\/\/[a-z]{20}\.supabase\.co\/storage\/v1\/object\/public\/poc-story-assets\/)[A-Za-z0-9_./-]+\.(png|jpe?g|webp)$/i.test(content.portrait)),['portrait'],'캐릭터 이미지는 업로드한 이미지나 프로젝트의 PNG·JPEG·WebP 경로를 사용해 주세요.');
    check(own(content,'skills')===own(content,'skill_profiles'),['skills','skill_profiles'],'캐릭터의 특성과 특성 묶음을 함께 준비해야 합니다. 초안으로 돌려 수정해 주세요.');
    if(own(content,'skills'))validateSkills(content.skills,true,['skills']);
    if(own(content,'skill_profiles')){
      const profiles=content.skill_profiles;check(Array.isArray(profiles)&&profiles.length<=10,['skill_profiles'],'특성 묶음은 10개까지 설정할 수 있습니다.');
      check(new Set(profiles.map(profile=>profile.profile_id)).size===profiles.length,['skill_profiles'],'중복된 특성 묶음이 있습니다.');
      for(const profile of profiles){check(typeof profile.profile_id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(profile.profile_id),['skill_profiles'],'특성 묶음의 식별자를 확인해 주세요.');check(typeof profile.name==='string'&&profile.name.trim().length>0&&length(profile.name.trim())<=100,['skill_profiles'],'특성 묶음 이름은 1~100자로 입력해 주세요.');validateSkills(profile.skills,true,['skill_profiles']);}
    }
  }
  if(type==='deck'){
    if(own(content,'skills'))validateSkills(content.skills,false,['skills']);
    if(content.representative_source_id!=null){
      const id=content.representative_source_id;
      check((content.main??[]).concat(content.extra??[]).some(ref=>ref.source_id===id),
        ['representative_source_id'],'대표 카드는 이 덱에 담긴 카드 중에서 선택해 주세요.');
    }
  }
  if(type==='starter_list')for(const entry of content.entries??[]){
    if(!own(entry,'start_loadout'))continue;
    const config=entry.start_loadout,rule=capabilities.starter_loadout,keys=['entries'];
    check(rule&&object(config),keys,'원정 시작 설정을 사용할 수 없습니다. 제작소를 새로 불러와 주세요.');
    check(Number.isSafeInteger(config.lp)&&config.lp>=1&&config.lp<=rule.lp_max,keys,`시작 LP는 1~${rule.lp_max.toLocaleString('ko-KR')}로 설정해 주세요.`);
    check(Number.isSafeInteger(config.gold)&&config.gold>=0&&config.gold<=rule.gold_max,keys,`시작 골드는 0~${rule.gold_max.toLocaleString('ko-KR')}로 설정해 주세요.`);
    const owned=entities.filter(row=>row.entity_type==='relic'&&!row.deleted);
    const relicIds=new Set(owned.map(row=>row.content.id??row.entity_id));
    check(Array.isArray(config.relic_ids)&&config.relic_ids.length<=rule.relics_max&&
      new Set(config.relic_ids).size===config.relic_ids.length&&config.relic_ids.every(id=>relicIds.has(id)),keys,'시작 유물 목록을 확인해 주세요.');
    check(Array.isArray(config.traits)&&config.traits.every(trait=>object(trait)&&trait.kind!=='lp_bonus'),keys,'시작 특성의 종류를 확인해 주세요.');
    validateSkills(config.traits,true,keys,true);
  }
  if(type==='chapter_role'){const numbers=(content.entries??[]).map(entry=>entry.entry_id).filter(Boolean);check(new Set(numbers).size===numbers.length,['entries'],'같은 번호의 배치가 중복되어 있습니다. 구역 자료를 확인해 주세요.');}
  if(type==='chapter_role')for(const entry of content.entries??[])if(entry.encounter){
    try{validateSkills(entry.encounter.skills??[],false,['entries']);}
    catch(error){if(error.authoringIssue066){error.message=`${entry.encounter.name||'편성된 상대'}: ${error.message}`;error.authoringIssue066={...error.authoringIssue066,entryId:entry.entry_id,message:error.message};}throw error;}
  }
}
