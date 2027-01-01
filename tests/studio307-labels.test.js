import test from 'node:test';
import assert from 'node:assert/strict';
import {TYPE_LABELS307,OPERATION_LABELS307,ROLE_LABELS307,fieldKnown307,fieldLabel307,paramKnown307,paramLabel307,typeLabel307,withParticle307} from '../studio307-labels.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {studio307,seed307,flush307,bar307,follow307,link307} from './studio307-harness.js';
import {button041,field041} from './authoring041-test-dom.js';

// Numbers the live DB gained after the capability fixture was frozen (relic lp_thrift203, event hot_spring193).
const LATER_PARAMS=['percent','minimum',
  'slots','uses','cards','damage','gold_choices','sr_choices','r_cards','sr_cards','ur_cards','ur_gold','ur_max_lp','theme_gold','theme_cards','staple_gold','staple_cards','mystery_gold','mystery_cards',
  'rewards','max_gold','sr_turns','ur_turns'];
const hangul=/[가-힣]/;
// A key that could leak: everything the DB calls a field, an effect number, an item type, a trait or a chapter role.
function rawKeys(seed){
  const keys=new Set([...Object.keys(TYPE_LABELS307),...Object.keys(OPERATION_LABELS307),...Object.keys(ROLE_LABELS307),...LATER_PARAMS]);
  const collect=value=>{if(Array.isArray(value))value.forEach(collect);else if(value&&typeof value==='object')for(const [key,entry] of Object.entries(value)){keys.add(key);collect(entry);}};
  for(const definition of Object.values(seed.capabilities.entities))for(const key of Object.keys(definition.fields??{}))keys.add(key);
  for(const group of ['relics','events'])for(const item of seed.capabilities.form[group])for(const key of Object.keys(item.bounds))keys.add(key);
  for(const kind of seed.capabilities.trait_form.kinds){keys.add(kind.kind);for(const key of Object.keys(kind.fields??{}))keys.add(key);}
  for(const row of seed.rows)if(!row.entity_type.startsWith('card_'))collect(row.content);
  for(const type of ['card_display','card_setting','card_annotation','card_limit'])collect(seed.rows.find(row=>row.entity_type===type).content);
  return keys;
}
function visibleText(node,out=[]){
  if(node.hidden)return out;
  if(node._text)out.push(node._text);
  for(const name of ['aria-label'])if(node.attributes?.[name])out.push(node.attributes[name]);
  for(const name of ['placeholder','title','alt'])if(typeof node[name]==='string'&&node[name])out.push(node[name]);
  for(const child of node.children)visibleText(child,out);
  return out;
}
function assertKorean(node,keys,where){
  const found=[];
  for(const text of Array.isArray(node)?node:visibleText(node))for(const word of text.match(/[A-Za-z][A-Za-z0-9_]*/g)??[])if(keys.has(word)||/[a-z]_[a-z0-9]/i.test(word))found.push(`${word} <- ${text.slice(0,60)}`);
  assert.deepEqual([...new Set(found)],[],`${where}: raw field names are visible`);
}
async function audited(){
  const seed=await seed307(seed=>{
    for(const row of seed.rows)if(['relic','event'].includes(row.entity_type)){
      Object.assign(row.content,{name:'시험 항목',title:'시험 항목'});if(row.entity_type==='relic')delete row.content.title;
    }
    const relic=seed.capabilities.form.relics[0],event=seed.capabilities.form.events[0];
    relic.bounds.minimum={min:0,max:100};event.bounds.percent={min:0,max:100};
    for(const [type,form,key] of [['relic',relic,'minimum'],['event',event,'percent']])seed.rows.find(row=>row.entity_type===type&&row.entity_id===form.id).content.params[key]=1;
  });
  return {seed,keys:rawKeys(seed)};
}

test('every field, effect number and item type the DB can send has its own Korean name',async()=>{
  const {seed}=await audited(),missing=[];
  for(const [type,definition] of Object.entries(seed.capabilities.entities)){
    if(!TYPE_LABELS307[type])missing.push(type);
    for(const key of Object.keys(definition.fields??{}))if(!fieldKnown307(key,type))missing.push(`${type}.${key}`);
  }
  for(const row of seed.rows)for(const key of Object.keys(row.content))if(!fieldKnown307(key,row.entity_type))missing.push(`${row.entity_type}.${key}`);
  for(const group of ['relics','events'])for(const item of seed.capabilities.form[group])for(const key of Object.keys(item.bounds))if(!paramKnown307(key))missing.push(`${item.id}.${key}`);
  for(const key of LATER_PARAMS)if(!paramKnown307(key))missing.push(key);
  assert.deepEqual([...new Set(missing)],[]);
  for(const label of [...Object.values(TYPE_LABELS307),...LATER_PARAMS.map(key=>paramLabel307(key))])assert.match(label,hangul);
  // A field added later is still never shown by its key.
  for(const label of [fieldLabel307('brand_new_field'),paramLabel307('brand_new_param'),typeLabel307('brand_new_type')]){assert.match(label,hangul);assert.doesNotMatch(label,/brand/);}
});

test('no screen of the editor shows a raw field name',async t=>{
  const {seed,keys}=await audited(),m=await studio307(t,{seed});
  for(const section of ['decks','chapters','map','starters','characters','shop','packs','balance','recovery']){
    m.shell.navigate(section);await flush307();
    for(const fold of m.root.querySelectorAll('details')){fold.open=true;fold.fire('toggle',{bubbles:false});}
    assertKorean(m.root,keys,section);
  }
  const placed=seed.rows.find(row=>row.entity_type==='chapter_role'&&row.content.entries.length),starter=seed.rows.find(row=>row.entity_type==='starter_list').content.entries[0].deck_id,used=placed.content.entries[0];
  for(const place of [{deck:used.deck_id},{deck:used.deck_id,part:'place'},{deck:starter,part:'starter'},{deck:starter,part:'name'}]){m.shell.navigate('decks',place);await flush307();assertKorean(m.root,keys,`deck ${place.part??'cards'}`);}
  m.shell.navigate('chapters',{zone:placed.entity_id,entry:used.entry_id});await flush307();assert.ok(m.root.querySelector('.s307-place'));for(const fold of m.root.querySelectorAll('details')){fold.open=true;fold.fire('toggle',{bubbles:false});}assertKorean(m.root,keys,'placement form');
  for(const [section,type] of [['relics','relic'],['events','event'],['characters','character'],['packs','meta_pack']]){
    const ids=seed.rows.filter(row=>row.entity_type===type).map(row=>row.entity_id);if(type==='relic'||type==='event')assert.ok(ids.length>20);
    for(const id of ids){m.shell.navigate(section,{item:id});await flush307();assert.equal(m.root.querySelectorAll('.s307-item-open').find(node=>node.dataset.id===id)?.getAttribute('aria-current')??'true','true');assert.ok(m.root.querySelector('.s307-detail'),id);assertKorean(m.root,keys,`${section} ${id}`);}
  }
  m.shell.navigate('cards');await flush307();assertKorean(m.root,keys,'cards');
  m.root.querySelectorAll('button').find(node=>/카드 정보$/.test(node.getAttribute('aria-label')??'')).click();await flush307();
  const dialog=m.document.querySelector('.au-card-dialog');assert.ok(dialog.open);
  for(const label of ['일반 제한','스피드 제한'])assert.ok(field041(dialog,label),label);
  assertKorean(dialog,keys,'card information');
});

test('the save bar, the comparison and a refused save name the edited fields in Korean',async t=>{
  const {seed,keys}=await audited(),m=await studio307(t,{seed,search:'?section=relics'}),relic=seed.capabilities.form.relics[0];
  const drafts=m.shell.drafts060,card=String(seed.catalog.find(card=>card.rarity==='N'&&card.normal_limit===3&&!card.token&&card.playable).source_id);
  drafts.stage('relic',relic.id,{price:123,params:{...Object.fromEntries(Object.keys(relic.bounds).map(key=>[key,2]))}});
  drafts.stage('card_setting',card,{rarity:'UR'});drafts.stage('card_limit',card,{normal_limit:1,speed_limit:2});
  drafts.stage('meta_score','main',{urWeight:6});await flush307();
  button041(bar307(m),'변경 비교').click();await flush307();
  const text=bar307(m).textContent;for(const word of ['가격','등급','일반 제한','스피드 제한','UR 확률'])assert.match(text,new RegExp(word));
  assertKorean(bar307(m),keys,'comparison');
  button041(bar307(m),'닫기').click();assert.match(link307(m),/^확인 필요 \d개$/);await follow307(m);
  const form=m.root.querySelector('.s307-form');assert.match(form.querySelector('.s307-issue').textContent,/합계는 100이어야/);assertKorean(form,keys,'wrong field');
});

test('the change log names items and fields, for every field of every item type',async t=>{
  const {seed,keys}=await audited(),samples=new Map();for(const row of seed.rows)if(!samples.has(row.entity_type)||row.entity_type==='deck'||row.entity_type==='chapter_role')samples.set(`${row.entity_type}:${row.entity_id}`,row);
  const items=[...samples.values()].slice(0,80).map(row=>({entity_type:row.entity_type,entity_id:row.entity_id,operation:'patch',fields:row.content}));
  seed.history=[{revision:3,created_at:'2026-11-20T03:00:00Z',actor:null,kind:'management-additive-websync161',changes:[]},{revision:2,created_at:'2026-11-19T03:00:00Z',actor:'editor@example.invalid',kind:'studio',changes:[{entity_type:'deck',entity_id:'deck-gone',operation:'delete',fields:{deck_name:'x'}}]},{revision:1,created_at:'2026-11-18T03:00:00Z',actor:'editor@example.invalid',kind:'studio',changes:items}];
  const m=await studio307(t,{seed,search:'?section=history'}),log=()=>m.root.querySelector('.s307-log'),more=async label=>{let node;while((node=log().querySelectorAll('.s307-log-more').find(node=>label.test(node.textContent)))){node.click();await flush307();}};
  await more(/^(항목|이름) .*개 더$/);assertKorean(log(),keys,'closed log');assert.equal(new Set(log().querySelectorAll('.s307-log-name').map(node=>node.textContent)).size>20,true);
  await more(/바뀐 값 보기/);await more(/개 더$/);assert.ok(log().querySelectorAll('.s307-log-change').length>40);
  // What people wrote themselves may be anything; the names around it may not.
  for(const row of log().querySelectorAll('.s307-log-change'))if(['설명','영문 이름','아이콘','종류','관리 번호'].includes(row.children[0].textContent))row.children[1].replaceChildren();
  assertKorean(log(),keys,'open log');
});

test('validation messages use the same names and read naturally',()=>{
  const snapshot={entities:[{entity_type:'shop_rules',entity_id:'main',content:{relic_count:3}}],bootstrap:{capabilities:{entities:{shop_rules:{fields:{relic_count:{type:'integer',min:0,max:6}}},relic:{fields:{name:{type:'text',min:1,max:5}}}}}}};
  assert.throws(()=>validateAuthoringChange066(snapshot,'shop_rules','main',{relic_count:9,fixed_source_ids:[],regular_card_count:1}),/유물 진열 수의 허용 범위 0~6을/);
  assert.throws(()=>validateAuthoringChange066({...snapshot,entities:[{entity_type:'relic',entity_id:'a',content:{name:'가'}}]},'relic','a',{name:''}),/이름을 입력해 주세요/);
  assert.equal(withParticle307('유물 진열 수','을/를'),'유물 진열 수를');assert.equal(withParticle307('UR 확률 (%)','은/는'),'UR 확률 (%)은');
});
