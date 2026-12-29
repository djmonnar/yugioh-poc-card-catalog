// Read-only presentation policy matching the DB039 deck/starter projection.
// IDs and compositions remain distinct even when their display names match.
const count = rows => (rows??[]).reduce((n,row)=>n+(Number.isSafeInteger(row.count)?row.count:0),0);
const extra = card => Boolean((card.native_type??0)&(0x40|0x2000|0x800000|0x4000000));
const family = card => card.alias||card.code||card.source_id;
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
// For a whole list of decks: the card index is built once.
export function deckChecker041(cards) {
  const rules=deckRules041(cards);return (entity,{requireLimits=true}={})=>readiness041(entity,rules,requireLimits);
}
function readiness041(entity,{index,limits},requireLimits) {
  const deck=entity?.content??entity??{},mainCount=count(deck.main),extraCount=count(deck.extra),issues=[];
  const issue=(code,message)=>{if(!issues.some(row=>row.code===code))issues.push({code,message});};
  if(mainCount<20||mainCount>30)issue('main_count',`메인 덱 ${mainCount}장, 20~30장 필요`);
  if(extraCount>15)issue('extra_count',`EX 덱 ${extraCount}장, 최대 15장`);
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

// A reason followed by what the game does meanwhile.
export const withReason307=(message,then)=>`${/[.!?]$/.test(message)?message:`${message}.`} ${then}`;

export function deckManagementTitle041(content,fallback='이름 없는 덱') {
  return content.management_title?.trim()||content.deck_name||content.name||fallback;
}
