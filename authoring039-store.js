// One database snapshot and one serial, idempotent authoring queue.
// Keep unfinished writes and recovery receipts separate from the read cache.
import {parseMapRules052,parseMapPatch052} from './authoring052-map.js?v=20261030-052';
import {rejectionReason065,validationInfo065} from './authoring065-errors.js?v=20261101-065';
import {completeEventText066,validateAuthoringChange066} from './authoring066-validation.js?v=20261101-066';
import {gameIdentityAccepts302} from './authoring302-identity.js?v=synchro-warrior302-a3613b5b414f';
import {createAuthoringCache256,readAuthoringCache256} from './authoring256-cache.js';
import {decodeAuthoringParts256,encodeAuthoringParts256,knownAuthoringParts256,mergeAuthoringParts256,sha256256 as digest} from './authoring256-sync.js';
import {freezeDeep307} from './authoring307-frozen.js';
import {batchChanges068,batchFields068,batchWriteState068,restoreBatch068,enqueueBatch068,drainBatch068,getRejectedBatch068 as readRejectedBatch068,releaseRejectedBatch068 as releaseBatch068,resolveBatchConflict068} from './authoring068-batch.js?v=20261102-068';
export const PROJECT039 = 'ygoclassic-expedition';
export const IDENTITY039 = Object.freeze({base_catalog_sha256:'b73dd51c78aeab8c9beebf936b46e4cac16040e70df3a7980dec38c40db21e09',catalog035_sha256:'b5f1e9749cec0c1497c5fdcbfb2dc9c64895dcd859f083ec0ec4014580f05308',native_manifest_sha256:'4674de031c9e3044c86b90fcd402d9533d9353347802f268863746bf3bd7e4d7'});
export const LEGACY_CREATION_KEYS039 = Object.freeze([
  'poc-ai-decks-v1','poc-ai-native035-drafts-v1','poc-native035-draft-v1',
  'poc-card-catalog-reviews-v1','poc-native035-card-catalog-reviews-v1',
  'poc-ai-decks-v1-before-import','poc-ai-native035-drafts-v1-before-replace',
  'poc-native035-before-load038','poc-card-catalog-reviews-before-import037',
  'poc-card-catalog-reviews-before-reset037','poc-card-catalog-reviews-recovery037',
  'poc-card-pack-drafts-v1','yugioh-classic-campaign164-draft',
  'yugioh-classic-expedition-content166-draft','yugioh-classic-expedition-content163-draft',
  'yugioh-classic-expedition-content159-draft','yugioh-classic-expedition-content158-draft',
  'yugioh-classic-expedition-content157-draft','poc-character-editor-v1',
  'poc-character-transfer-v1','poc-character-library-v1',
  'poc-starting-deck-editor026','poc-starting-deck-backup026'
]);
const HASH = /^[a-f0-9]{64}$/;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const KINDS = new Set(['card_display','card_setting','card_annotation','card_limit','category','category_group','category_group_order','character','deck','chapter_role','starter_list','relic','event','shop_rules','map_rules','meta_pack','meta_score','recovery_archive']);
const clone = value => structuredClone(value);
// A new outer object or list over the same contents.
const shell307 = value => Array.isArray(value)?[...value]:object(value)?{...value}:value;
const equal = (a,b) => {
  if(a===b)return true;
  if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((value,i)=>equal(value,b[i]));
  if(!object(a)||!object(b))return false;
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(name=>Object.hasOwn(b,name)&&equal(a[name],b[name]));
};
const key = (type,id) => `${type}\n${id}`;
const integer = value => Number.isSafeInteger(value) && value >= 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value) && [Object.prototype,null].includes(Object.getPrototypeOf(value));
function need(ok,message) { if (!ok) throw new Error(message); }
function categoryRename039(change){
  return change.type==='category'&&change.operation==='patch'&&typeof change.fields.name==='string'&&
    change.fields.name!==change.id ? change.fields.name : null;
}
function renameCategoryReferences039(names,from,to){
  return [...new Set(names.map(name=>name===from?to:name))];
}
function explain(error,{writing=false,saved=false}={}) {
  const message=String(error?.message??error??'DB 연결을 확인해줘.');
  if(error?.code==='57014'||/statement timeout/i.test(message)){
    if(writing)return '서버 처리 시간이 초과됐습니다. 저장 요청은 보관되어 있으며 같은 요청으로 다시 확인합니다.';
    return (saved?'저장은 완료됐습니다. ':'')+'최신 자료를 불러오는 시간이 초과됐습니다. 다시 연결을 눌러 주세요.';
  }
  if(/unified039_duplicate_deck/.test(message+' '+String(error?.details??'')))return '같은 카드 구성의 덱이 이미 있습니다. 기존 덱을 선택해 주세요.';
  if(/unified039_encounter_settings_belong_to_chapter/.test(message+' '+String(error?.details??'')))return '상대 LP와 특성은 장별 적 편성에서 수정해 주세요. 화면을 새로고침하면 새 편집기를 사용할 수 있습니다.';
  if(/unified039_editor_required/.test(message))return '편집 권한을 확인하지 못했어. 편집 계정으로 다시 로그인해줘.';
  if(/unified039_(validation|invalid)/.test(message))return validationInfo065(rejectionReason065(error)).message;
  return message;
}
function safe(value,depth=0) {
  need(depth < 32,'제작 데이터가 너무 깊게 중첩되어 있어.');
  if (Array.isArray(value)) { need(value.length <= 20000,'제작 데이터 항목이 너무 많아.'); for (const v of value) safe(v,depth+1); }
  else if (object(value)) for (const [k,v] of Object.entries(value)) { need(!['__proto__','constructor','prototype'].includes(k),'허용되지 않은 데이터 키야.'); safe(v,depth+1); }
  else need(value === null || ['string','boolean'].includes(typeof value) || typeof value === 'number' && Number.isFinite(value),'제작 데이터 형식을 확인해줘.');
  return value;
}
function validEntity(row) {
  need(object(row) && KINDS.has(row.entity_type) && typeof row.entity_id === 'string' && row.entity_id.length <= 200 && integer(row.version),'DB 항목의 식별자와 버전을 확인할 수 없어.');
  need(row.deleted === true || object(row.content),'DB 항목의 내용이 올바르지 않아.');
  if(row.entity_type==='map_rules'){need(row.entity_id==='main'&&row.deleted!==true,'맵 분포 항목을 확인해 주세요.');parseMapRules052(row.content);}
  if(row.entity_type==='category_group'){
    const text=value=>typeof value==='string'&&value.length>=1&&value.length<=40&&value===value.trim()&&!/[\u0000-\u001f\u007f]/.test(value),value=row.content;
    need(/^category-group-[a-z0-9-]{1,64}$/.test(row.entity_id)&&row.deleted!==true&&object(value)&&Object.keys(value).length===3&&text(value.name)&&typeof value.archived==='boolean'&&Array.isArray(value.categories)&&value.categories.length<=512&&value.categories.every(text)&&new Set(value.categories).size===value.categories.length,'카테고리 묶음의 이름과 포함 항목을 확인해 주세요.');
  }
  if(row.entity_type==='category_group_order'){
    const value=row.content;
    need(row.entity_id==='main'&&row.deleted!==true&&object(value)&&Object.keys(value).length===1&&Array.isArray(value.group_ids)&&value.group_ids.length<=64&&value.group_ids.every(id=>typeof id==='string'&&/^category-group-[a-z0-9-]{1,64}$/.test(id))&&new Set(value.group_ids).size===value.group_ids.length,'카테고리 묶음 순서를 확인해 주세요.');
  }
  return safe(row);
}
// New entity kinds travel outside the legacy entities array so older web and
// Unity clients can keep reading the same bootstrap and category-rename ACKs.
function categoryGroupRows055(envelope){
  if(envelope==null)return [];
  need(object(envelope)&&Object.keys(envelope).length===2&&envelope.schema===1&&Array.isArray(envelope.groups)&&envelope.groups.length<=64,'카테고리 묶음 응답을 확인할 수 없습니다.');
  const ids=new Set();
  for(const row of envelope.groups){validEntity(row);need(row.entity_type==='category_group'&&!ids.has(row.entity_id),'카테고리 묶음 목록이 중복되었습니다.');ids.add(row.entity_id);}
  return envelope.groups;
}
function categoryGroupOrderRows056(envelope){
  if(envelope==null)return [];
  need(object(envelope)&&Object.keys(envelope).length===2&&envelope.schema===1&&Object.hasOwn(envelope,'entity'),'카테고리 묶음 순서 응답을 확인할 수 없습니다.');
  if(envelope.entity===null)return [];
  validEntity(envelope.entity);need(envelope.entity.entity_type==='category_group_order','카테고리 묶음 순서 항목을 확인할 수 없습니다.');
  return [envelope.entity];
}
export async function normalizeBootstrap039(raw,crypto=globalThis.crypto) {
  need(object(raw) && raw.schema === 1 && raw.kind === 'unified039-bootstrap' && raw.project_id === PROJECT039 && integer(raw.project_revision) && typeof raw.unchanged === 'boolean','통합 DB 응답을 확인할 수 없어.');
  need(object(raw.permissions) && typeof raw.permissions.can_edit === 'boolean','DB 편집 권한 응답이 올바르지 않아.');
  let mapRules052=null;
  if(raw.map_rules052!==undefined){
    const envelope=raw.map_rules052;need(object(envelope)&&Object.keys(envelope).length===4&&envelope.schema===1&&integer(envelope.revision)&&typeof envelope.config_json==='string'&&envelope.config_json.length<=2048&&HASH.test(envelope.sha256),'맵 분포 응답을 확인해 주세요.');
    need(await digest(envelope.config_json,crypto)===envelope.sha256,'맵 분포의 검증값이 일치하지 않습니다.');
    mapRules052={schema:1,revision:envelope.revision,sha256:envelope.sha256,config:parseMapRules052(safe(JSON.parse(envelope.config_json)))};
  }
  const categoryGroups055=categoryGroupRows055(raw.category_groups055),categoryGroupOrder056=categoryGroupOrderRows056(raw.category_group_order056);
  if (raw.unchanged) return {...clone(raw),mapRules052};
  const graph=raw.authoring044;
  if(graph!=null){
    need(object(graph)&&graph.schema===1&&Array.isArray(graph.decks)&&graph.decks.length<=1536&&Array.isArray(graph.chapter_roles)&&graph.chapter_roles.length<=9,'공유 덱 자료의 형식을 확인할 수 없어.');
    safe(graph);const ids=new Set();
    for(const row of graph.decks){validEntity(row);need(row.entity_type==='deck'&&!row.deleted&&!ids.has(row.entity_id),'공유 덱 목록이 올바르지 않아.');ids.add(row.entity_id);}
    const roles=new Set(),encounters=new Set();
    for(const row of graph.chapter_roles){validEntity(row);need(row.entity_type==='chapter_role'&&!row.deleted&&!roles.has(row.entity_id)&&Array.isArray(row.content.entries),'장별 편성 자료가 올바르지 않아.');roles.add(row.entity_id);for(const entry of row.content.entries){need(ids.has(entry.deck_id)&&typeof entry.entry_id==='string'&&!encounters.has(entry.entry_id)&&object(entry.encounter),'장별 편성의 덱 연결이 올바르지 않아.');encounters.add(entry.entry_id);}}
    validEntity(graph.starter_list);need(graph.starter_list.entity_type==='starter_list'&&!graph.starter_list.deleted&&Array.isArray(graph.starter_list.content.entries)&&graph.starter_list.content.entries.every(entry=>ids.has(entry.deck_id)),'시작 덱 연결이 올바르지 않아.');
  }
  const env = raw.game;
  need(object(env) && env.schema === 1 && env.kind === 'poc-unified-game039' && integer(env.game_revision) && integer(env.authoring_revision) && /^\d+$/.test(env.metadata_revision) && HASH.test(env.source_fingerprint) && typeof env.payload_json === 'string','게임용 제작 데이터의 형식이 올바르지 않아.');
  need(env.authoring_revision<=raw.project_revision&&env.game_revision<=raw.project_revision&&gameIdentityAccepts302(env.identity),'제작 데이터의 게임 버전이 일치하지 않아.');
  need(await digest(env.payload_json,crypto) === env.source_fingerprint,'게임용 제작 데이터의 검증값이 일치하지 않아.');
  const payload = safe(JSON.parse(env.payload_json));
  for (const field of ['catalog','deck_rules035','opponents','starters','content022','meta017','characters','shop_rules']) need(payload[field] !== undefined,`게임용 ${field} 데이터가 없어.`);
  const legacyRows = raw.authoring?.entities ?? [];
  need(Array.isArray(legacyRows),'제작 항목 목록이 올바르지 않아.');
  const rows = [...legacyRows,...categoryGroups055,...categoryGroupOrder056];
  need(Array.isArray(rows),'제작 항목 목록이 올바르지 않아.');
  const seen = new Set();
  for (const row of rows) { validEntity(row); const k=key(row.entity_type,row.entity_id); need(!seen.has(k),'DB에 중복된 제작 항목이 있어.'); seen.add(k); }
  // Detach the incoming wire data once. Cloning raw, then authoring, then rows
  // used to traverse the entire editable graph three times on every refresh.
  // (307) The game envelope is kept out of that copy: it carries the 4 MB
  // payload text, which is immutable and used to be copied twice here.
  const {game:_wire,...source}=raw,{payload_json,...envelope}=env;
  if(raw.authoring||categoryGroups055.length||categoryGroupOrder056.length)source.authoring={...raw.authoring,entities:rows};
  return {...clone(source),mapRules052,gamePayload:payload,
    gameEnvelope:{...clone(envelope),payload_json},game:{...clone(envelope),payload_json,...payload}};
}

const BATCH068={HASH,UUID,PROJECT039,clone,equal,key,integer,object,need,safe,validEntity,categoryGroupRows055,categoryGroupOrderRows056,validateAuthoringChange066,rejectionReason065,validationInfo065};

// The anonymous RPC exposes ready decks (without management titles) in
// authoring044 and public category groups outside authoring. Never persist the
// normalized object: it combines these public rows with the editor row shape.
const guestFields277=new Set(['schema','kind','project_id','project_revision','view','permissions','unchanged',
  'identity','capabilities','authoring','authoring044','game','map_rules052','category_groups055','category_group_order056']);
const guestGameFields277=new Set(['schema','kind','game_revision','authoring_revision','metadata_revision','identity','source_fingerprint','payload_json']);
const guestRowFields277=new Set(['entity_type','entity_id','version','state','issues','content']);
function guestWire277(raw){
  return raw?.view==='authoring'&&raw.permissions?.can_edit===false&&raw.authoring===null;
}
function cacheableGuest277(raw){
  if(!guestWire277(raw)||raw.unchanged!==false||Object.keys(raw.permissions).length!==1||
     !Object.keys(raw).every(k=>guestFields277.has(k))||!object(raw.game)||!Object.keys(raw.game).every(k=>guestGameFields277.has(k))||
     (raw.identity&&!equal(raw.identity,raw.game.identity)))return false;
  const graph=raw.authoring044;
  if(graph&&!Object.keys(graph).every(k=>['schema','decks','chapter_roles','starter_list'].includes(k)))return false;
  const rows=graph?[...graph.decks,...graph.chapter_roles,graph.starter_list]:[];
  rows.push(...(raw.category_groups055?.groups??[]));
  if(raw.category_group_order056?.entity)rows.push(raw.category_group_order056.entity);
  for(const row of rows){
    if(!Object.keys(row).every(k=>guestRowFields277.has(k))||row.state!=='saved'||!Array.isArray(row.issues)||
       row.issues.length||Object.hasOwn(row.content,'management_title'))return false;
  }
  return true;
}
async function decodeGuest277(key,record,crypto){
  try{
    if(await digest(record.body,crypto)!==record.checksum)return null;
    const [scope,raw]=JSON.parse(record.body);
    if(scope!==key||raw.project_revision!==record.revision||!cacheableGuest277(raw))return null;
    return await normalizeBootstrap039(raw,crypto);
  }catch{return null;}
}

export class AuthoringStore039 {
  // (203) Supabase 전송량: the conditional check runs every 60 s while the tab is shown and someone uses it, every
  // 5 minutes after 10 minutes without a tap or key, never while hidden; showing the tab again checks at once only
  // when the last check is at least half a period old. Unchanged answers carry no entities or game payload.
  constructor({client,storage=globalThis.localStorage,crypto=globalThis.crypto,debounceMs=400,idleRefreshMs=400,pollMs=60000,idlePollMs=300000,idleAfterMs=600000,redirectUrl=globalThis.location?.href,events=globalThis,visibility=globalThis.document,cacheScope=null,snapshotCache=cacheScope?createAuthoringCache256():null}={}) {
    need(client?.rpc && client?.auth,'DB 연결이 필요해.');
    Object.assign(this,{client,storage,crypto,debounceMs,idleRefreshMs,pollMs,idlePollMs,idleAfterMs,redirectUrl,events,visibility});
    this.listeners=new Map(); this.queue=[]; this.user=null; this.bootstrap=null; this.phase='loading'; this.error=null; this.pendingRevision=null; this.fetchedRevision=null; this.generation=0; this.busy=false; this.stopped=false; this.failures=0; this.refreshTask=null; this.retryRequestId=null; this.retryNotBefore=0; this.conflictInfo=null;
    this.checkedAt083=null;this.savedAt083=null;this.readError083=null;this.activeAt203=Date.now();
    this.cacheScope256=cacheScope;this.snapshotCache256=snapshotCache;
    this.online=()=>this.retry();
    this.visible170=()=>{if(this.hidden170())return;this.activeAt203=Date.now();if(this.due203(this.pollMs/2))this.pollOnce170();};
    this.activity203=()=>{const now=Date.now(),wasIdle=this.idle203(now);this.activeAt203=now;if(wasIdle&&this.due203(this.pollMs))this.pollOnce170();};
  }
  subscribe(fn,{readOnlyGame=false,readOnlyEntities=false}={}) {
    const mode=readOnlyEntities?2:readOnlyGame?1:0;
    this.listeners.set(fn,mode);
    fn(this.snapshot({readOnlyGame,readOnlyEntities}));
    return ()=>this.listeners.delete(fn);
  }
  canEdit083(){return !!this.user&&!this.cacheEditRevoked256&&this.bootstrap?.permissions?.can_edit===true;}
  viewBootstrap039(immutableRows=false) {
    if(!this.bootstrap){this.viewGame039=null;return null;}
    const {game,gameEnvelope,gamePayload,game_payload,catalog,...editable}=this.bootstrap;
    const readOnly={game,gameEnvelope,gamePayload,game_payload,catalog};
    const stored=this.viewGame039;
    if(!stored||Object.keys(readOnly).some(key=>readOnly[key]!==stored.source[key]))
      // (307) Only normalizeBootstrap039 creates these values and nothing
      // changes what is inside them. Share the contents and freeze them where
      // they are, instead of copying the whole catalog and both payload texts.
      this.viewGame039={source:readOnly,copy:freezeDeep307(Object.fromEntries(Object.entries(readOnly).map(([name,value])=>[name,shell307(value)])))};
    if(!immutableRows)return {...clone(editable),...this.viewGame039.copy};
    const source=this.bootstrap;
    // ACKs replace rows and advance the revision in place. An unchanged
    // project may still receive a new permission or map envelope.
    const prior=this.renderView276,{authoring,...metadata}=editable;
    if(prior?.source===source&&prior.game===this.viewGame039&&prior.revision===source.project_revision&&prior.permissions===source.permissions&&
       prior.map===source.mapRules052&&prior.mapWire===source.map_rules052&&prior.authoring===authoring)return prior.view;
    const {authoring044,...small}=metadata,view={...clone(small),...this.viewGame039.copy};
    // (307) Row contents were detached from the wire when the response or ACK
    // arrived, and a later change replaces the whole row. So the view shares
    // the contents and freezes them in place: an in-place edit throws instead
    // of leaking into the screen. Permissions, map rules and other small
    // fields can change in place and stay copied.
    if(authoring044!==undefined)view.authoring044=shell307(authoring044);
    if(authoring){
      const {entities,...fields}=authoring;
      // Keep one frozen row object until that row is replaced.
      const cache=this.rowCopies276??=new WeakMap();
      view.authoring={...clone(fields),entities:(entities??[]).map(row=>{
        let copy=cache.get(row);
        if(!copy){copy=freezeDeep307({...row});cache.set(row,copy);}
        return copy;
      })};
    }else if(Object.hasOwn(source,'authoring'))view.authoring=authoring;
    this.renderView276={source,game:this.viewGame039,revision:source.project_revision,permissions:source.permissions,map:source.mapRules052,
      mapWire:source.map_rules052,authoring,view:freezeDeep307(view)};
    return view;
  }
  snapshot({readOnlyGame=false,readOnlyEntities=false}={}) {
    if(this.refreshTask?.generation===this.generation)this.refreshTask.checkingExposed083=true;
    const bootstrap=this.cacheEditRevoked256?null:readOnlyEntities||readOnlyGame?this.viewBootstrap039(readOnlyEntities):clone(this.bootstrap);
    const rows=bootstrap?.authoring?.entities??[];
    const entities=readOnlyEntities?(this.queue.length?[...rows]:rows):clone(rows);
    for (const item of this.cacheEditRevoked256?[]:this.queue) for (const q of batchChanges068(item)) {
      const i=entities.findIndex(e=>key(e.entity_type,e.entity_id)===key(q.type,q.id));
      if(q.operation==='delete') { if(i>=0) entities.splice(i,1); continue; }
      const next={...(i<0?{entity_type:q.type,entity_id:q.id,version:0,state:'draft',issues:[]}:entities[i]),content:{...(entities[i]?.content??{}),...clone(q.fields)},pending:true};
      if(i<0) entities.push(next); else entities[i]=next;
    }
    const status=this.phase==='conflict'?'현재 DB와 저장 대기분을 확인해 주세요.':this.phase==='invalid'?'수정할 값을 확인해줘.':this.phase==='error'?(this.queue.length?'저장을 다시 시도할게.':'연결 확인 필요'):this.busy?'저장 중…':this.queue.length?'변경 사항 저장 대기 중…':this.phase==='loading'?'제작 데이터 불러오는 중…':'자동 저장됨';
    const head=this.queue[0],primary=head?batchChanges068(head)[0]:null,batchState=batchWriteState068(head),writeFields=batchFields068(head),writeState=head?{entityType:primary.type,entityId:primary.id,operation:primary.operation,fields:writeFields,phase:this.phase,rejected:head.rejected===true,uncertain:this.phase==='error'&&Boolean(head.body),...batchState,...(head.rejected?{validation:{...validationInfo065(head.rejectionReason,writeFields),...batchState}}:{}),...(this.phase==='conflict'&&this.conflictInfo?{conflict:clone(this.conflictInfo)}:{})}:null;
    // Rendering and validation share a detached immutable game projection. The
    // regular snapshot stays fully detached for consumers that edit a copy.
    if(readOnlyEntities)freezeDeep307(entities);
    return {bootstrap,entities,gamePayload:bootstrap?.gamePayload??null,phase:this.phase,status,error:this.error,writeState,user:this.user?{id:this.user.id,email:this.user.email}:null,canEdit:this.canEdit083(),pending:this.queue.length,
      sync083:{checking:!!this.refreshTask&&this.refreshTask.generation===this.generation,checkedAt:this.checkedAt083,savedAt:this.savedAt083,readError:this.readError083}};
  }
  emit() {
    const snapshots=[];
    for(const [fn,mode] of this.listeners)fn(snapshots[mode]??=this.snapshot({readOnlyGame:mode!==0,readOnlyEntities:mode===2}));
  }
  getRow(type,id) { return this.bootstrap?.authoring?.entities?.find(e=>e.entity_type===type&&e.entity_id===id); }
  outboxKey() { return this.user?`poc-authoring039-outbox:${this.user.id}`:null; }
  persist() {
    // A failed first read has not restored this account's outbox yet.
    if(!this.outboxKey()||(!this.bootstrap&&!this.queue.length)) return;
    try { this.storage?.setItem(this.outboxKey(),JSON.stringify({schema:1,items:this.queue.map(({resolve,...q})=>q)})); }
    catch { this.error='이 기기에 저장 대기분을 보관할 수 없어. DB 연결이 돌아올 때까지 이 창을 유지해줘.'; }
  }
  restore() {
    try {
      const raw=this.storage?.getItem(this.outboxKey()); if(!raw) return;
      const data=JSON.parse(raw); need(data.schema===1&&Array.isArray(data.items)&&data.items.length<=1000,'outbox');
      for(const q of data.items) {
        if(q.batch068===true){restoreBatch068(this,q,BATCH068);continue;}
        need(KINDS.has(q.type)&&typeof q.id==='string'&&q.id.length<=200&&['create','patch','delete'].includes(q.operation)&&object(q.fields)&&integer(q.baseVersion)&&object(q.baseContent),'outbox'); safe(q.fields);
        if(q.type==='map_rules'){need(q.id==='main'&&q.operation==='patch','outbox map rules');parseMapPatch052(q.fields);}
        if(q.type==='category_group_order'){need(q.id==='main'&&q.operation==='patch','outbox category group order');validEntity({entity_type:q.type,entity_id:q.id,version:0,content:q.fields});}
        if(q.body) { need(UUID.test(q.requestId)&&q.body.request_id===q.requestId&&q.body.project_id===PROJECT039&&q.body.schema===1&&integer(q.body.expected_project_revision),'outbox'); const c=q.body.changes; need(c?.length===1&&c[0].entity_type===q.type&&c[0].entity_id===q.id&&c[0].operation===q.operation&&c[0].expected_entity_version===q.baseVersion&&equal(c[0].fields,q.fields),'outbox'); }
      }
      this.queue=data.items.map(q=>({...q,resolve:()=>{}}));
      if(this.queue[0]?.rejected){this.phase='invalid';this.error=validationInfo065(this.queue[0].rejectionReason,batchFields068(this.queue[0])).message;this.emit();}
    } catch { this.error='이전 저장 대기분을 자동으로 읽지 못했어. 원본은 보존되어 있어.'; }
  }
  async start() {
    if(!this.watching) { this.watching=true; this.events.addEventListener?.('online',this.online);
      this.authSubscription=this.client.auth.onAuthStateChange?.((_event,session)=>queueMicrotask(()=>this.acceptSession(session).catch(e=>this.setError(e)))); }
    let result;try { result=await this.client.auth.getSession(); if(result.error) throw result.error; }
    catch(error) { this.setError(error); throw error; }
    await this.acceptSession(result.data?.session??null);
    return this;
  }
  startPolling170(){
    if(this.stopped||!this.watching||!this.pollMs||this.poll)return;
    this.poll=setInterval(()=>this.tick203(),this.pollMs);
    this.poll.unref?.();
    this.visibility?.addEventListener?.('visibilitychange',this.visible170);
    for(const type of ['pointerdown','keydown'])this.events.addEventListener?.(type,this.activity203,{capture:true,passive:true});
  }
  // The periodic check is a conditional read (p_known_revision): an unchanged
  // DB answers without entities or game payload. Hidden tabs skip it and check
  // once as soon as they are shown again.
  hidden170(){return this.visibility?.hidden===true;}
  idle203(now=Date.now()){return now-this.activeAt203>=this.idleAfterMs;}
  due203(period,now=Date.now()){return this.checkedAt083===null||now-this.checkedAt083>=period;}
  // Interval tick: an idle tab checks only once per idlePollMs (1 s slack for timer drift).
  tick203(){if(this.idle203()&&!this.due203(this.idlePollMs-1000))return;this.pollOnce170();}
  pollOnce170(){
    const generation=this.generation;
    if(this.stopped||this.busy||this.queue.length||this.hidden170())return;
    this.refresh().catch(e=>{if(generation===this.generation&&!this.queue.length)this.setError(e);});
  }
  async acceptSession(session) {
    const id=session?.user?.id??null;
    if(this.started&&id===(this.user?.id??null)) return;
    const priorCacheKey=this.cacheKey256;
    this.cacheKey256=id&&this.cacheScope256&&this.snapshotCache256?JSON.stringify([this.cacheScope256,PROJECT039,id]):null;
    this.guestKey277=!id&&this.cacheScope256?JSON.stringify([this.cacheScope256,PROJECT039,null,'public277']):null;
    this.syncSnapshot256=null;this.syncUnavailable256=false;this.cacheEditRevoked256=false;
    this.renderView276=null;this.viewGame039=null;this.rowCopies276=null;
    this.started=true; this.persist(); this.generation++; const generation=this.generation; clearTimeout(this.idleTimer); this.busy=false; this.pendingRevision=null; this.retryRequestId=null; this.retryNotBefore=0; this.conflictInfo=null; this.checkedAt083=null;this.savedAt083=null;this.readError083=null;this.user=session?.user??null; this.queue=[]; this.bootstrap=null; this.fetchedRevision=null; this.phase='loading'; this.error=null; this.emit();
    if(priorCacheKey&&priorCacheKey!==this.cacheKey256)void this.clearCachedRead256(priorCacheKey);
    try {
      if(this.cacheKey256){
        const key=this.cacheKey256,stored=await readAuthoringCache256(this.snapshotCache256,key);
        const cached=await decodeAuthoringParts256(key,stored,this.crypto);
        if(generation!==this.generation||this.stopped)return;
        this.syncSnapshot256=cached;
        if(stored&&!cached)void this.clearCachedRead256(key);
      }
      await this.refresh(!this.syncSnapshot256&&!this.guestKey277);
    }
    catch(e) { if(generation===this.generation){this.setError(e);throw e;} }
  }
  async refresh(force=false) {
    const generation=this.generation;
    if(this.stopped)return;
    const active=this.refreshTask;
    if(active){
      if(active.generation===generation&&(!force||active.force))return active.promise;
      // A forced read must still run after a conditional read fails. Requests
      // made for a new account also wait for the old read without using it.
      try{await active.promise;}catch{/* The follow-up has its own result. */}
      if(generation!==this.generation||this.stopped)return;
      return this.refresh(force||active.generation!==generation);
    }
    const task={generation,force,pendingAtStart:this.pendingRevision,canFollowAck:false,changed:false,promise:null};this.refreshTask=task;
    task.promise=this.refreshOnce(force,generation).then(changed=>{task.canFollowAck=true;task.changed=changed===true;return changed;}).catch(e=>{if(e.code==='authoring039_stale_read')task.canFollowAck=true;if(generation===this.generation){const message=this.readFailure083(e);task.changed=this.readError083!==message;this.readError083=message;throw e;}}).finally(()=>{
      if(this.refreshTask===task){
        this.refreshTask=null;
        if(generation===this.generation&&!this.stopped&&(force||task.changed||task.checkingExposed083))this.emit();
        // An idle read can have joined a request that began before its ACK.
        // Follow that new revision after a valid or locally obsolete response,
        // without looping server failures or repeatedly stale reads or
        // bypassing a queued write's backoff.
        if(task.canFollowAck&&generation===this.generation&&this.pendingRevision!==null&&this.pendingRevision>this.fetchedRevision&&this.pendingRevision>(task.pendingAtStart??0))this.scheduleIdleRefresh();
      }
    });
    if(force)this.emit();
    return task.promise;
  }
  async refreshOnce(force,generation) {
    let next,parts,guestWire,forceLegacy=force;
    if(this.guestKey277){
      const guest=await this.readGuest277(force,generation);
      if(!guest)return false;
      ({next,guestWire}=guest);
    }
    if(this.cacheKey256&&!this.syncUnavailable256){
      try{({next,parts}=await this.readParts256(force,generation));}
      catch(error){
        if(generation!==this.generation)return;
        if(!error?.syncTransport256){
          this.syncSnapshot256=null;this.syncUnavailable256=true;forceLegacy=true;
          void this.clearCachedRead256(this.cacheKey256);
        }
      }
    }
    if(generation!==this.generation||this.stopped)return;
    if(!next){
      const result=await this.client.rpc('poc_bootstrap039',{p_view:'authoring',p_known_revision:forceLegacy||this.cacheEditRevoked256?null:this.fetchedRevision});
      if(generation!==this.generation)return;
      if(result.error)throw result.error;
      next=await normalizeBootstrap039(result.data,this.crypto);
      if(generation!==this.generation)return;
      if(this.cacheKey256&&next.unchanged&&!equal(this.bootstrap?.permissions,next.permissions)){
        this.revokeCachedEdit256(next.permissions);
        const fresh=await this.client.rpc('poc_bootstrap039',{p_view:'authoring',p_known_revision:null});
        if(generation!==this.generation)return;
        if(fresh.error)throw fresh.error;
        next=await normalizeBootstrap039(fresh.data,this.crypto);
      }
    }
    if(generation!==this.generation||this.stopped)return;
    const firstRead=!this.bootstrap;
    let changed=!next.unchanged||this.readError083!==null;
    if(!next.unchanged) {
      if(this.bootstrap&&next.project_revision<this.bootstrap.project_revision){const error=Error('이전 DB 개정이 도착했어. 다시 확인할게.');error.code='authoring039_stale_read';throw error;}
      if(!parts&&this.cacheKey256)this.revokeCachedEdit256(next.permissions);
      this.bootstrap=next;this.fetchedRevision=next.project_revision;this.cacheEditRevoked256=false;
    }
    else {
      need(this.bootstrap,'DB가 첫 응답을 생략했어. 다시 연결해줘.');
      if(!equal(this.bootstrap.permissions,next.permissions)){
        this.bootstrap.permissions=clone(next.permissions);changed=true;
      }
      if(next.mapRules052){
        need(!this.bootstrap.mapRules052||next.mapRules052.revision>=this.bootstrap.mapRules052.revision,'이전 맵 분포가 도착했습니다. 다시 불러와 주세요.');
        if(!equal(this.bootstrap.mapRules052,next.mapRules052)||!equal(this.bootstrap.map_rules052,next.map_rules052)){
          this.bootstrap.mapRules052=clone(next.mapRules052);this.bootstrap.map_rules052=clone(next.map_rules052);changed=true;
        }
      }
    }
    if(parts){this.syncSnapshot256=parts;void this.cacheRead256(parts,generation,this.cacheKey256);}
    if(guestWire&&this.snapshotCache256)void this.cacheGuest277(guestWire,next,generation,this.guestKey277);
    if(this.pendingRevision!==null&&this.fetchedRevision>=this.pendingRevision) this.pendingRevision=null;
    if(!this.queue.length) { changed||=this.phase!=='ready'||this.error!==null;this.phase='ready'; this.error=null; }
    this.checkedAt083=Date.now();this.readError083=null;
    // The first authorized read can succeed on retry or manual reload after
    // start() failed. Restore once, before exposing an empty editable queue.
    if(firstRead&&this.canEdit083()){
      this.restore();
      await this.archiveLegacy();
      if(generation===this.generation&&this.queue.length)this.schedule(0);
    }
    if(firstRead&&generation===this.generation)this.startPolling170();
    return changed;
  }
  async readGuest277(force,generation){
    const key=this.guestKey277;
    let record=force||this.bootstrap||!this.snapshotCache256?null:await readAuthoringCache256(this.snapshotCache256,key);
    if(generation!==this.generation||this.stopped)return;
    if(record&&(record.schema!==1||!integer(record.revision)||typeof record.body!=='string'||
       record.body.length>16000000||!HASH.test(record.checksum))){
      void this.clearCachedRead256(key);record=null;
    }
    const known=force?null:record?.revision??this.fetchedRevision;
    // Verify the cache while the server checks this revision and access.
    const request=this.client.rpc('poc_bootstrap039',{p_view:'authoring',p_known_revision:known});
    const cached=record?decodeGuest277(key,record,this.crypto):null;
    const result=await request;
    if(generation!==this.generation||this.stopped)return;
    if(result.error)throw result.error;
    if(!guestWire277(result.data)){
      // A session transition must never display or cache an editor reply.
      this.readError083='공개 자료를 확인하지 못했습니다. 다시 불러와 주세요.';
      this.setError(Error(this.readError083));return;
    }
    const next=await normalizeBootstrap039(result.data,this.crypto);
    if(!next.unchanged){
      // A corrupted high revision would otherwise block the IndexedDB
      // guard against an older tab replacing a newer snapshot.
      if(cached&&known>next.project_revision&&!(await cached)&&generation===this.generation&&!this.stopped)
        void this.clearCachedRead256(key);
      return {next,guestWire:result.data};
    }
    need(next.project_revision===known,'개정 확인 응답이 올바르지 않습니다.');
    if(!cached)return {next};
    const restored=await cached;
    if(generation!==this.generation||this.stopped)return;
    if(!restored){
      void this.clearCachedRead256(key);
      return this.readGuest277(true,generation);
    }
    if(next.map_rules052){restored.map_rules052=next.map_rules052;restored.mapRules052=next.mapRules052;}
    return {next:restored};
  }
  async cacheGuest277(raw,next,generation,key){
    const current=()=>!this.stopped&&generation===this.generation&&key===this.guestKey277&&next===this.bootstrap;
    try{
      if(typeof globalThis.requestIdleCallback==='function')
        await new Promise(resolve=>globalThis.requestIdleCallback(resolve,{timeout:500}));
      if(!current()||!cacheableGuest277(raw))return;
      const body=JSON.stringify([key,raw]);
      if(body.length>16000000)return;
      const record={schema:1,revision:raw.project_revision,body,checksum:await digest(body,this.crypto)};
      if(current())await this.snapshotCache256.write(key,record,current);
    }catch{/* A valid public response remains usable if storage is full. */}
  }
  async readParts256(force,generation){
    const base=this.syncSnapshot256,revision=base?.revision??null;
    const read=async manifest=>{
      let result;
      try{result=await this.client.rpc('poc_authoring_sync256',{p_known_revision:revision,p_known_parts:manifest});}
      catch(error){throw Object.assign(Error(error.message,{cause:error}),{syncTransport256:true});}
      if(result.error){
        const {code,message}=result.error;
        if(['42501','42883','PGRST202'].includes(code)||message?.includes('unified039_invalid_authoring_cache'))throw result.error;
        throw Object.assign(Error(message),{code,syncTransport256:true});
      }
      return result.data;
    };
    // A successful save already tells us that this revision is outdated.
    // Skip the redundant probe in that case. The delta RPC authorizes the
    // account again, and both paths still verify the complete game hash.
    if(base&&!force&&!(this.pendingRevision>revision)){
      const check=read(null);
      // Validate the cached snapshot while waiting for the live revision.
      // Keep it private until both permissions and revision are confirmed.
      const cached=!this.bootstrap?normalizeBootstrap039(base.raw,this.crypto).catch(()=>null):null;
      const probe=await check;
      if(generation!==this.generation)return {};
      if(probe?.kind==='unified039-bootstrap'){
        const live=await normalizeBootstrap039(probe,this.crypto);
        if(generation!==this.generation)return {};
        need(live.unchanged&&live.project_revision===revision,'개정 확인 응답이 올바르지 않습니다.');
        if(live.permissions.can_edit===base.raw.permissions.can_edit){
          if(this.bootstrap)return {next:live};
          const next=await cached;
          need(next,'저장된 제작 자료를 다시 받아야 합니다.');
          next.permissions=live.permissions;
          if(live.map_rules052){next.map_rules052=live.map_rules052;next.mapRules052=live.mapRules052;}
          return {next};
        }
      }else{
        need(probe?.schema===1&&probe.kind==='unified039-authoring-probe256'&&integer(probe.project_revision)&&
          typeof probe.permissions?.can_edit==='boolean','개정 확인 응답이 올바르지 않습니다.');
      }
      this.revokeCachedEdit256(probe.permissions);
    }
    const delta=await read(knownAuthoringParts256(base));
    if(generation!==this.generation)return {};
    this.revokeCachedEdit256(delta?.permissions);
    const parts=await mergeAuthoringParts256(delta,base,this.crypto);
    return {next:await normalizeBootstrap039(parts.raw,this.crypto),parts};
  }
  revokeCachedEdit256(permissions){
    if(permissions?.can_edit!==false||this.cacheEditRevoked256||(!this.bootstrap?.permissions.can_edit&&!this.syncSnapshot256?.raw.permissions.can_edit))return;
    this.syncSnapshot256=null;void this.clearCachedRead256(this.cacheKey256);
    if(this.bootstrap?.permissions.can_edit){this.cacheEditRevoked256=true;this.renderView276=null;this.rowCopies276=null;this.emit();}
  }
  async cacheRead256(parts,generation,key){
    try{
      // JSON encoding a fresh cache can take a frame on a phone. Let the
      // first editor frame paint first, and avoid serializing obsolete data.
      if(typeof globalThis.requestIdleCallback==='function')
        await new Promise(resolve=>globalThis.requestIdleCallback(resolve,{timeout:500}));
      if(this.stopped||generation!==this.generation||key!==this.cacheKey256||parts!==this.syncSnapshot256)return;
      const record=await encodeAuthoringParts256(key,parts,this.crypto);
      await this.snapshotCache256.write(key,record,()=>generation===this.generation&&key===this.cacheKey256&&parts===this.syncSnapshot256);
    }catch{/* The live DB read succeeded even if this device cannot store it. */}
  }
  async clearCachedRead256(key){try{await this.snapshotCache256.clear(key);}catch{/* The cache can be unavailable. */}}
  patch(type,id,fields,{operation='patch'}={}) {
    need(this.canEdit083(),'편집자로 로그인해줘.'); const snapshot=this.snapshot({readOnlyGame:true,readOnlyEntities:true});need(KINDS.has(type)&&typeof id==='string'&&id.length>0&&id.length<=200&&object(fields)&&['create','patch','delete'].includes(operation),'저장할 항목을 확인해줘.'); safe(fields);
    if(type==='event'&&operation!=='delete')fields=completeEventText066(snapshot.entities.find(row=>row.entity_type===type&&row.entity_id===id)?.content,fields);
    validateAuthoringChange066(snapshot,type,id,fields,{operation});
    if(type==='map_rules'){need(id==='main'&&operation==='patch','맵 분포는 기존 항목에서 변경해 주세요.');parseMapPatch052(fields);}
    if(type==='category_group_order'){need(id==='main'&&operation==='patch','묶음 순서는 기존 설정에서 변경해 주세요.');validEntity({entity_type:type,entity_id:id,version:0,content:fields});}
    const row=this.getRow(type,id),tail=this.queue.at(-1),rejected=this.queue.find(q=>q.rejected&&q.type===type&&q.id===id&&q.operation!=='delete');
    need(operation==='create'||row||this.queue.some(item=>batchChanges068(item).some(q=>q.type===type&&q.id===id&&q.operation==='create')),'수정할 DB 항목을 찾을 수 없어.');
    let q;
    if(operation==='patch'&&rejected) { q=rejected; q.fields={...q.fields,...clone(fields)}; q.rejected=false; delete q.rejectionReason; }
    else if(operation==='patch'&&tail&&tail.type===type&&tail.id===id&&!tail.body&&tail.operation!=='delete') { q=tail; q.fields={...q.fields,...clone(fields)}; }
    else { q={type,id,operation,fields:clone(fields),baseVersion:row?.version??0,baseContent:clone(row?.content??{}),resolve:[]}; this.queue.push(q); }
    if(!Array.isArray(q.resolve)) q.resolve=[];
    const promise=new Promise(resolve=>q.resolve.push(resolve));
    this.error=this.queue[0]?.rejected?validationInfo065(this.queue[0].rejectionReason,batchFields068(this.queue[0])).message:null; if(this.phase!=='conflict') this.phase=this.queue[0]?.rejected?'invalid':'pending'; this.persist(); this.emit(); this.schedule(); return promise;
  }
  patchTogether068(changes){return enqueueBatch068(this,changes,BATCH068);}
  // Explicit manual Save can bypass typing debounce, while schedule still
  // honors an uncertain request's retry backoff and all queue/CAS guards.
  flushPending083(){if(this.queue.length)this.schedule(0);}
  getRejectedBatch068(){return readRejectedBatch068(this,BATCH068);}
  releaseRejectedBatch068(value){return releaseBatch068(this,value,BATCH068);}
  schedule(delay=this.debounceMs) { clearTimeout(this.timer); clearTimeout(this.idleTimer); const head=this.queue[0],retryWait=head?.body&&head.requestId===this.retryRequestId?Math.max(0,this.retryNotBefore-Date.now()):0; if(!this.stopped&&!['conflict','invalid'].includes(this.phase)) this.timer=setTimeout(()=>this.drain(),Math.max(delay,retryWait)); this.timer?.unref?.(); }
  scheduleIdleRefresh() {
    clearTimeout(this.idleTimer);
    if(this.stopped||this.busy||this.queue.length||this.pendingRevision===null) return;
    const generation=this.generation;
    this.idleTimer=setTimeout(()=>{
      if(this.stopped||this.busy||this.queue.length||this.pendingRevision===null) return;
      this.refresh().catch(e=>{if(!this.stopped&&generation===this.generation&&!this.queue.length)this.setError(e);});
    },this.idleRefreshMs);
    this.idleTimer?.unref?.();
  }
  readFailure083(error) {
    return explain(error,{saved:!this.queue.length&&this.savedAt083!==null&&this.pendingRevision!==null});
  }
  setError(error) {
    this.phase='error';
    this.error=this.queue[0]?.body?explain(error,{writing:true}):this.readFailure083(error);
    this.emit();
  }
  async drain() {
    if(this.busy||!this.queue.length||!this.canEdit083()||['conflict','invalid'].includes(this.phase)||this.stopped) return;
    if(this.queue[0].batch068===true)return drainBatch068(this,BATCH068);
    const q=this.queue[0],generation=this.generation; this.busy=true; this.emit();
    try {
      if(!q.body) { q.requestId=this.crypto.randomUUID(); q.body={schema:1,project_id:PROJECT039,request_id:q.requestId,expected_project_revision:this.bootstrap.project_revision,changes:[{entity_type:q.type,entity_id:q.id,expected_entity_version:q.baseVersion,operation:q.operation,fields:clone(q.fields)}]}; this.persist(); }
      const result=await this.client.rpc('poc_apply_intent039',{p_intent:clone(q.body)});
      if(generation!==this.generation) return;
      if(result.error) {
        if(result.error.code==='P0001'&&/^unified039_conflict(?:$|\b)/.test(result.error.message??'')) {
          await this.refresh(true); const row=this.getRow(q.type,q.id);
          const fields=Object.keys(q.fields),alreadyCurrent=q.operation==='patch'?row&&fields.every(f=>equal(row.content[f],q.fields[f])):q.operation==='delete'&&!row;
          if(alreadyCurrent){
            this.queue.shift();
            // A copied/restored predecessor may already be current. Advance
            // only its own field baselines; retain the old version so later
            // edits still check unrelated changes against their own baseline.
            if(q.operation==='patch')for(const waiting of this.queue)if(waiting.type===q.type&&waiting.id===q.id&&!waiting.body&&waiting.baseVersion===q.baseVersion)for(const field of fields)waiting.baseContent[field]=clone(row.content[field]);
            const outcome={kind:'already-current',alreadyCurrent:true,entityType:q.type,entityId:q.id,observedProjectRevision:this.bootstrap.project_revision,entity:row?clone(row):null};
            for(const resolve of Array.isArray(q.resolve)?q.resolve:[])resolve(outcome);
            this.phase=this.queue.length?'pending':'ready';this.error=null;this.failures=0;this.retryRequestId=null;this.retryNotBefore=0;this.conflictInfo=null;this.persist();return;
          }
          const compatible=q.operation==='create'?!row:q.operation==='delete'?row?.version===q.baseVersion:row&&fields.every(f=>equal(row.content[f],q.baseContent[f])||equal(row.content[f],q.fields[f]));
          if(compatible) { q.baseVersion=row?.version??0; q.baseContent=clone(row?.content??{}); delete q.body; delete q.requestId; this.phase='pending'; this.conflictInfo=null; this.persist(); }
          else { this.phase='conflict'; this.error='저장 기준과 현재 DB의 같은 항목이 달라졌습니다. 저장 대기분은 보관되어 있습니다.'; this.conflictInfo={baselineVersion:q.baseVersion,currentVersion:row?.version??null,currentMissing:!row,fields:fields.map(field=>({field,changedSinceBase:!row||!equal(row.content[field],q.baseContent[field]),alreadyDesired:!!row&&equal(row.content[field],q.fields[field])}))}; this.persist(); }
          return;
        }
        if(/unified039_(validation|invalid|forbidden|unauthorized|editor_required)/.test(result.error.message??'')) {
          // A typed server rejection certifies no mutation; a timeout does not.
          delete q.body; delete q.requestId; q.rejected=true; q.rejectionReason=rejectionReason065(result.error); this.phase='invalid'; this.error=validationInfo065(q.rejectionReason,Object.keys(q.fields)).message; this.persist(); return;
        }
        throw result.error;
      }
      const ack=result.data;
      need(ack?.schema===1&&ack.kind==='unified039-write-ack'&&ack.request_id===q.requestId&&integer(ack.applied_revision)&&integer(ack.observed_project_revision)&&Array.isArray(ack.entities),'저장 완료 응답을 확인하지 못했어. 같은 요청으로 다시 확인할게.');
      const ackRows=[...ack.entities,...categoryGroupRows055(ack.category_groups055),...categoryGroupOrderRows056(ack.category_group_order056)],ackKeys=new Set();
      for(const row of ackRows){validEntity(row);const id=key(row.entity_type,row.entity_id);need(!ackKeys.has(id),'저장 완료 항목이 중복되었습니다.');ackKeys.add(id);}
      const original=ackRows.find(row=>row.entity_type===q.type&&row.entity_id===q.id),renamed=categoryRename039(q);
      const confirmed=renamed===null?original:ackRows.find(row=>row.entity_type==='category'&&row.entity_id===renamed);
      const matched=renamed===null
        ? confirmed&&(q.operation==='delete'?confirmed.deleted===true:!confirmed.deleted)
        : original?.deleted===true&&original.version===ack.applied_revision&&confirmed&&!confirmed.deleted&&
          confirmed.version===ack.applied_revision&&confirmed.content.name===renamed&&confirmed.content.archived===false;
      need(matched,'저장한 항목을 확인하지 못했습니다. 같은 요청으로 다시 확인합니다.');
      if((HASH.test(ack.game_source_fingerprint)&&ack.game_source_fingerprint!==this.bootstrap.game?.source_fingerprint)||(Array.isArray(ack.issues)&&ack.issues.length)) this.pendingRevision=Math.max(this.pendingRevision??0,ack.applied_revision);
      if(renamed!==null&&ack.observed_project_revision>this.bootstrap.project_revision)
        this.pendingRevision=Math.max(this.pendingRevision??0,ack.observed_project_revision);
      if(ack.applied_revision>=this.bootstrap.project_revision) {
        for(const row of ackRows) {
          const rows=this.bootstrap.authoring.entities,i=rows.findIndex(e=>key(e.entity_type,e.entity_id)===key(row.entity_type,row.entity_id));
          if(row.deleted) { if(i>=0)rows.splice(i,1); } else if(i<0)rows.push(clone(row)); else rows[i]=clone(row);
        }
        this.bootstrap.project_revision=ack.applied_revision;
      }
      this.queue.shift();
      this.savedAt083=Date.now();
      if(renamed!==null)this.followCategoryRename039(q,confirmed,ackRows);
      else for(const waiting of this.queue)if(waiting.type===q.type&&waiting.id===q.id&&!waiting.body){
        const row=this.getRow(q.type,q.id);
        if(waiting.baseVersion===q.baseVersion&&(confirmed.deleted||row?.version===confirmed.version)){
          waiting.baseVersion=row?.version??0;waiting.baseContent=clone(row?.content??{});
        }else if(!confirmed.deleted&&waiting.operation==='patch'&&waiting.baseVersion<=confirmed.version){
          // A predecessor may have rebased after this edit was queued, or a
          // later snapshot may already contain unrelated changes. Carry only
          // our committed fields forward and let CAS check the other fields.
          for(const field of Object.keys(q.fields))waiting.baseContent[field]=clone(confirmed.content[field]);
        }
      }
      for(const resolve of Array.isArray(q.resolve)?q.resolve:[]) resolve(ack);
      this.phase=this.queue.length?'pending':'ready'; this.error=null; this.failures=0; this.retryRequestId=null; this.retryNotBefore=0; this.conflictInfo=null; this.persist();
    } catch(e) { if(generation===this.generation) { this.failures++; if(q.body){this.retryRequestId=q.requestId;this.retryNotBefore=Date.now()+Math.min(30000,1000*2**Math.min(this.failures,5));} this.setError(e); } }
    finally {
      if(generation===this.generation){
        this.busy=false; this.emit();
        if(this.queue.length&&this.phase!=='conflict') this.schedule(this.phase==='error'?Math.min(30000,1000*2**Math.min(this.failures,5)):0);
        else this.scheduleIdleRefresh();
      }
    }
  }
  followCategoryRename039(sent,confirmed,rows){
    const from=sent.id,to=confirmed.entity_id;
    // A newer snapshot may have renamed this category again. The receipt
    // settles the old operation but cannot identify the new destination.
    if(!this.getRow('category',to))return;
    for(const waiting of this.queue){
      if(waiting.body)continue;
      if(waiting.type==='category'&&waiting.id===from&&waiting.operation==='patch'&&waiting.baseVersion===sent.baseVersion){
        waiting.id=to;
        waiting.baseVersion=confirmed.version;
        waiting.baseContent=clone(confirmed.content);
        continue;
      }
      const field=waiting.type==='category_group'?'categories':waiting.type==='card_annotation'?'tags':null;
      if(!field||waiting.operation==='delete')continue;
      for(const content of [waiting.fields,waiting.baseContent]){
        if(Array.isArray(content[field]))content[field]=renameCategoryReferences039(content[field],from,to);
      }
      const acknowledged=rows.find(row=>row.entity_type===waiting.type&&row.entity_id===waiting.id);
      const current=this.getRow(waiting.type,waiting.id);
      if(acknowledged&&!acknowledged.deleted&&current?.version===acknowledged.version&&equal(current.content,waiting.baseContent)){
        waiting.baseVersion=current.version;
        waiting.baseContent=clone(current.content);
      }
    }
  }
  getRejected065(){
    const q=this.queue[0];
    need(this.canEdit083()&&this.phase==='invalid'&&!this.busy&&q?.batch068!==true&&q?.rejected===true&&!q.body&&!q.requestId,'서버가 거절한 요청만 초안으로 돌릴 수 있습니다. 저장 결과를 확인 중인 요청은 유지됩니다.');
    return clone({type:q.type,id:q.id,fields:q.fields,operation:q.operation,baseVersion:q.baseVersion,baseContent:q.baseContent});
  }
  releaseRejected065({type,id}={}){
    const record=this.getRejected065();need(record.type===type&&record.id===id,'수정할 저장 요청이 바뀌었습니다. 다시 확인해 주세요.');
    const q=this.queue.shift();for(const resolve of Array.isArray(q.resolve)?q.resolve:[])resolve({discarded:true});
    this.phase=this.queue[0]?.rejected?'invalid':this.queue.length?'pending':'ready';this.error=this.phase==='invalid'?validationInfo065(this.queue[0].rejectionReason,batchFields068(this.queue[0])).message:null;
    this.persist();this.emit();this.schedule(0);return record;
  }
  retry() {
    if(this.phase==='conflict'||this.phase==='invalid')return;
    const generation=this.generation;
    const failed=e=>{if(generation===this.generation&&!this.stopped&&!this.queue.length)this.setError(e);};
    if(!this.started)return this.start().catch(failed);
    // A read failure has no frozen write to resend. Keep the error visible
    // and saving blocked until a real server response passes validation.
    if(!this.bootstrap||!this.queue.length)return this.refresh(!this.bootstrap).catch(failed);
    this.retryNotBefore=0;this.error=null;this.phase='pending';this.schedule(0);this.emit();
  }
  resolveConflict(choice) {
    need(this.phase==='conflict'&&this.queue.length,'충돌한 수정이 없어.'); const q=this.queue[0];
    if(q.batch068===true)return resolveBatchConflict068(this,choice,BATCH068);
    if(choice==='remote') { this.queue.shift(); for(const resolve of Array.isArray(q.resolve)?q.resolve:[]) resolve({discarded:true}); }
    else { need(choice==='retry','충돌 처리 방법을 확인해줘.'); const row=this.getRow(q.type,q.id); q.baseVersion=row?.version??0; q.baseContent=clone(row?.content??{}); delete q.body; delete q.requestId; }
    this.phase=this.queue.length?'pending':'ready'; this.error=null; this.conflictInfo=null; this.persist(); this.emit(); this.schedule(0);
  }
  async archiveLegacy() {
    for(const source_key of LEGACY_CREATION_KEYS039) {
      let raw_json; try { raw_json=this.storage?.getItem(source_key); } catch { continue; }
      if(!raw_json||new TextEncoder().encode(raw_json).length>4194304) continue;
      const sha256=await digest(raw_json,this.crypto),id=await digest(source_key+'\n'+raw_json,this.crypto);
      if(this.getRow('recovery_archive',id)||this.queue.some(q=>q.type==='recovery_archive'&&q.id===id))continue;
      this.patch('recovery_archive',id,{source_key,sha256,raw_json,origin:'browser'},{operation:'create'});
    }
  }
  async login(email) { const result=await this.client.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:false,emailRedirectTo:this.redirectUrl}}); if(result.error)throw result.error; }
  async readRecovery(id) {
    need(this.canEdit083()&&HASH.test(id),'복구 자료를 열 권한을 확인해줘.');
    const result=await this.client.rpc('poc_read_recovery039',{p_id:id}); if(result.error)throw result.error;
    const row=result.data;need(object(row)&&LEGACY_CREATION_KEYS039.includes(row.source_key)&&typeof row.raw_json==='string'&&new TextEncoder().encode(row.raw_json).length<=4194304&&await digest(row.raw_json,this.crypto)===row.sha256&&await digest(row.source_key+'\n'+row.raw_json,this.crypto)===id,'복구 자료의 검증값이 다릅니다.');return row;
  }
  async loadHistory039({before=null,limit=50}={}) {
    need(this.canEdit083()&&(before===null||Number.isSafeInteger(before))&&Number.isSafeInteger(limit)&&limit>0&&limit<=200,'편집자로 로그인해야 저장 기록을 볼 수 있어.');
    const result=await this.client.rpc('poc_load_history039',{p_before:before,p_limit:limit}); if(result.error)throw result.error;
    need(object(result.data)&&Array.isArray(result.data.rows),'저장 기록 응답을 확인하지 못했어.'); return result.data.rows;
  }
  async loadHistoryRevision039(revision) {
    need(this.canEdit083()&&Number.isSafeInteger(revision)&&revision>0,'편집자로 로그인해야 저장 기록을 볼 수 있어.');
    const result=await this.client.rpc('poc_load_history_revision039',{p_revision:revision}); if(result.error)throw result.error;
    need(object(result.data),'저장 기록 응답을 확인하지 못했어.'); return result.data;
  }
  async logout() { this.persist(); const result=await this.client.auth.signOut(); if(result.error)throw result.error; await this.acceptSession(null); }
  stop() { this.stopped=true; clearTimeout(this.timer); clearTimeout(this.idleTimer); clearInterval(this.poll); this.events.removeEventListener?.('online',this.online); this.visibility?.removeEventListener?.('visibilitychange',this.visible170); for(const type of ['pointerdown','keydown'])this.events.removeEventListener?.(type,this.activity203,{capture:true}); this.authSubscription?.data?.subscription?.unsubscribe(); }
}
