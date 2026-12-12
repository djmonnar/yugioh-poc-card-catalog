// Read-only presentation policy matching the DB039 deck/starter projection.
// IDs and compositions remain distinct even when their display names match.
const count = rows => (rows??[]).reduce((n,row)=>n+(Number.isSafeInteger(row.count)?row.count:0),0);
const extra = card => Boolean((card.native_type??0)&(0x40|0x2000|0x800000|0x4000000));
const normalized = value => String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');
const family = card => card.alias||card.code||card.source_id;
const canonical = (value,key='') => Array.isArray(value)?(key==='main'||key==='extra'?[...value].sort((a,b)=>a.source_id-b.source_id):value).map(row=>canonical(row)):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(name=>[name,canonical(value[name],name)])):value;
export function groupExactDecks041(rows){const groups=new Map();for(const row of rows){const key=JSON.stringify(canonical((row.entity??row).content));if(!groups.has(key))groups.set(key,{key,representative:row,rows:[]});groups.get(key).rows.push(row);}return [...groups.values()];}
// A list can contain hundreds of decks. Build the identity and copy-limit
// lookup once per list, keeping edits to a reused card array visible next time.
function deckRules041(cards) {
  const index=new Map(),limits=new Map();
  for(const card of cards){
    const id=family(card);
    index.set(card.source_id,card);
    limits.set(id,Math.min(limits.get(id)??3,card.deck_limit??3));
  }
  return {index,limits};
}
export function deckReadiness041(entity,cards,{requireLimits=true}={}) {
  return readiness041(entity,deckRules041(cards),requireLimits);
}
function readiness041(entity,{index,limits},requireLimits) {
  const deck=entity?.content??entity??{},mainCount=count(deck.main),extraCount=count(deck.extra),issues=[];
  const issue=(code,message)=>{if(!issues.some(row=>row.code===code))issues.push({code,message});};
  if(mainCount<20||mainCount>30)issue('main_count',`메인 덱 ${mainCount}장 · 20~30장 필요`);
  if(extraCount>15)issue('extra_count',`EX 덱 ${extraCount}장 · 최대 15장`);
  if(!String(deck.deck_name??'').trim()||!String(deck.name??'').trim())issue('name_required','덱 이름과 상대 이름을 입력해 주세요.');
  if(requireLimits&&!deck.banlist_enabled)issue('limits_disabled','시작 덱은 카드 제한을 켜야 합니다.');
  const totals=new Map(),speeds=new Map();
  for(const zone of ['main','extra']){
    const seen=new Set();
    for(const row of deck[zone]??[]){
      const card=index.get(row.source_id);
      if(!card||card.special||card.playable===false||card.identity_key!==row.identity_key||seen.has(row.source_id)||extra(card)!==(zone==='extra')||!Number.isSafeInteger(row.count)||row.count<1||row.count>3){issue('invalid_card','카드 종류와 매수를 확인해 주세요.');continue;}
      seen.add(row.source_id);totals.set(family(card),(totals.get(family(card))??0)+row.count);
      if(deck.banlist_enabled&&card.speed_limit!=null&&card.speed_limit>=0)speeds.set(card.speed_limit,(speeds.get(card.speed_limit)??0)+row.count);
    }
  }
  for(const [key,total] of totals)if(total>(deck.banlist_enabled?limits.get(key):3))issue('copy_limit','같은 이름 카드의 제한 매수를 넘었습니다.');
  for(const [maximum,total] of speeds)if(maximum===0||total>maximum)issue('speed_limit',maximum===0?'금지 카드가 포함되어 있습니다.':`제한 ${maximum} 카드들의 합계를 확인해 주세요.`);
  const known=new Set(['main_20_required','name_required','copy_limit','speed_limit']);
  if((entity?.issues??[]).some(row=>!known.has(typeof row==='string'?row:row.code)))issue('db_review','DB에 저장된 덱 구성을 확인해 주세요.');
  return {ready:issues.length===0,mainCount,extraCount,limitsEnabled:Boolean(deck.banlist_enabled),issues,
    message:issues[0]?.message??'시작 덱으로 등록할 수 있습니다.'};
}

export function deckManagementTitle041(content,fallback='이름 없는 덱') {
  return content.management_title?.trim()||content.deck_name||content.name||fallback;
}

export function deckOptions041(decks,{query='',exclude=[],cards=[],characters=[]}={}) {
  const excluded=new Set(exclude),names=new Map(),q=normalized(query),rules=deckRules041(cards);
  for(const deck of decks){
    const title=deckManagementTitle041(deck.content);
    if(!names.has(title))names.set(title,[]);
    names.get(title).push(deck);
  }
  const variantGroups=new Map();
  for(const [title,peers] of names)if(peers.length>1)variantGroups.set(title,deckVariants043(peers,characters));
  return decks.filter(deck=>!excluded.has(deck.entity_id)).map(deck=>{
    const value=deck.content,title=deckManagementTitle041(value),gameTitle=value.deck_name||value.name||'';
    const profile=characters.find(row=>row.profile_id===value.profile_id),name=value.name||profile?.profile?.name||'상대 미지정';
    const counts=`메인 ${count(value.main)}장 · EX ${count(value.extra)}장`,sameName=variantGroups.has(title),variant=variantGroups.get(title)?.get(deck)??'',displayTitle=variant?`${title} · ${variant}`:title;
    const prefix=/^ch([123])_(battle|elite|boss)_/.exec(deck.entity_id),idLabel=prefix?`${prefix[1]}장 ${{battle:'일반',elite:'엘리트',boss:'보스'}[prefix[2]]} · ${deck.entity_id.slice(-7)}`:`덱 ${deck.entity_id.slice(-7)}`;
    const detail=[gameTitle!==title?gameTitle:null,name!==title&&name!==gameTitle?name:null,counts,sameName?idLabel:null].filter(Boolean).join(' · ');
    const readiness=readiness041(deck,rules,true);
    return {entity:deck,id:deck.entity_id,title,gameTitle,displayTitle,variant,detail,readiness,search:normalized([title,gameTitle,name,variant,value.profile_id,deck.entity_id].join(' '))};
  }).filter(row=>!q||row.search.includes(q)).sort((a,b)=>a.title.localeCompare(b.title,'ko')||a.id.localeCompare(b.id));
}

// Labels describe differing settings; they never rename or merge a saved deck.
function deckVariants043(peers,characters) {
  // Compute labels once per group of identical display names. The order of
  // variant numbers is still lexical over the canonicalized field values.
  const variants=new Map();
  const index=get=>{
    const keys=peers.map(deck=>JSON.stringify(canonical(get(deck.content))));
    const ranks=new Map([...new Set(keys)].sort().map((value,i)=>[value,i+1]));
    return ranks.size>1?keys.map(key=>ranks.get(key)):null;
  };
  const lp=index(row=>row.lp_bonus??0),draw=index(row=>row.opening_draw_bonus??0);
  const limits=index(row=>Boolean(row.banlist_enabled)),profile=index(row=>row.profile_id??'');
  const art=profile?null:index(row=>row.art_key??'');
  const cards=index(row=>({main:row.main??[],extra:row.extra??[]}));
  const traits=row=>({skills:row.skills??[],shared:row.use_shared_skills?{character:row.shared_character_id??null,profile:row.shared_skill_profile_id??null}:null});
  const skills=index(traits);
  const skillLabel=row=>{
    const n=(row.skills??[]).length;
    return row.use_shared_skills?`공용 특성${n?` + 개별 ${n}개`:''}`:n?`특성 ${n}개`:'특성 없음';
  };
  const groups=new Map();
  if(skills){
    peers.forEach(({content},i)=>{
      const label=skillLabel(content);
      if(!groups.has(label))groups.set(label,new Set());
      groups.get(label).add(skills[i]);
    });
    for(const [key,numbers] of groups)groups.set(key,new Map([...numbers].sort((a,b)=>a-b).map((n,i)=>[n,i+1])));
  }
  const signed=n=>`${n>0?'+':''}${n.toLocaleString('ko-KR')}`;
  peers.forEach((deck,i)=>{
    const value=deck.content,labels=[];
    if(lp)labels.push(`추가 LP ${signed(value.lp_bonus??0)}`);
    if(draw)labels.push(`시작 패 ${signed(value.opening_draw_bonus??0)}장`);
    if(limits)labels.push(value.banlist_enabled?'카드 제한 적용':'카드 제한 해제');
    if(skills){
      const base=skillLabel(value),ranks=groups.get(base);
      labels.push(ranks.size>1?`${base} (구성 ${ranks.get(skills[i])})`:base);
    }
    if(profile){
      const name=characters.find(row=>row.profile_id===value.profile_id)?.profile?.name;
      labels.push(name?`연출 ${name}`:`캐릭터 설정 ${profile[i]}`);
    }else if(art)labels.push(`이미지 설정 ${art[i]}`);
    if(cards)labels.push(`카드 구성 ${cards[i]}`);
    variants.set(deck,labels.join(' · '));
  });
  return variants;
}
