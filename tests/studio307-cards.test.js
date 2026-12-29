import test from 'node:test';
import assert from 'node:assert/strict';
import {cardValue307,cardChange307} from '../studio307-cards.js';
import {normalizeCatalog039} from '../authoring039-panels.js';
import {studio307,seed307,flush307,bar307,rowOf307} from './studio307-harness.js';
import {button041,field041,named041,filter307} from './authoring041-test-dom.js';

const rows=m=>m.root.querySelectorAll('.s307-row'),row=(m,id)=>rows(m).find(node=>node.dataset.source===String(id));
const list=m=>named041(m.root,'표로 보고 고치기').click();
const cell=(m,id,key)=>row(m,id).querySelectorAll('.s307-cell').find(node=>node.dataset.cell===key);
const set=(control,value)=>{if(control.type==='checkbox')control.checked=value;else control.value=value;control.fire('change');};
const pick=(m,id,key,value)=>set(cell(m,id,key).children.at(-1),value);
const drafts=m=>Object.fromEntries(m.shell.drafts060.summary().items.map(item=>[`${item.type}:${item.id}`,item.fields]));
const undo=m=>button041(bar307(m),'되돌리기');
const rules={rarities:['N','R','SR','UR'].map(value=>({value,disabled:false})),token:false,limits:{normal:[null,0,1,2,3].map(value=>({value,label:String(value)})),speed:[null,-1,0,1,2,3].map(value=>({value,label:String(value)}))}};
const base={source_id:3000,name_ko:'시험',rarity:'R',stock:true,draw_enabled:true,deck_limit:3,speed_limit:null,normal_limit_setting:null,speed_limit_setting:null};

test('307 one value of one card shows its state and becomes exactly the patch the card window writes',()=>{
  assert.deepEqual([cardValue307(base,'normal',rules).text,cardValue307(base,'normal',rules).set],['3장',false]);
  assert.deepEqual([cardValue307({...base,deck_limit:0,normal_limit_setting:0},'normal',rules).text,cardValue307({...base,normal_limit_setting:0},'normal',rules).set],['금지',true]);
  assert.equal(cardValue307({...base,speed_limit_setting:-1},'speed',rules).text,'없음');
  assert.deepEqual(cardChange307(base,'normal','1',rules).fields,{normal_limit:1});assert.deepEqual(cardChange307({...base,normal_limit_setting:1},'normal','',rules).fields,{normal_limit:null},'기본값 clears the setting');
  assert.deepEqual(cardChange307(base,'speed','-1',rules).fields,{speed_limit:-1});assert.equal(cardChange307(base,'speed','',rules),null);
  assert.deepEqual(cardChange307(base,'stock',false,rules).fields,{stock:false});assert.deepEqual(cardChange307(base,'draw','0',rules).fields,{draw_enabled:false});assert.equal(cardChange307(base,'stock','1',rules),null);
  assert.deepEqual(cardChange307({...base,source_id:5},'rarity','L',rules,{allowedRarities:['L','N']}).fields,{rarity:'L',stock:false,draw_enabled:false});
  for(const [card,key,raw,why] of [[base,'rarity','L',/L 등급을 쓸 수 없는/],[{...base,rarity:'L'},'stock','1',/L 등급은/],[base,'normal','9',/쓸 수 없는 제한/]])assert.match(cardChange307(card,key,raw,rules,{allowedRarities:['L','N']}).reason,why);
  assert.match(cardChange307(base,'normal','1',{...rules,token:true}).reason,/토큰/);assert.equal(cardValue307(base,'normal',{...rules,token:true}).readOnly,true);
});

test('307 the edit list changes grade, limits, sale and reward in place as drafts, one undo step each',async t=>{
  const m=await studio307(t);list(m);assert.equal(rows(m).length,24);const card=normalizeCatalog039(m.store.snapshot()).find(item=>String(item.source_id)===rows(m)[0].dataset.source),id=card.source_id,node=row(m,id);
  assert.equal(cell(m,id,'rarity').querySelector('b').textContent,card.rarity);assert.equal(cell(m,id,'normal').dataset.state,'default');
  const grade=card.rarity==='SR'?'UR':'SR';pick(m,id,'rarity',grade);await flush307();pick(m,id,'normal','1');await flush307();pick(m,id,'stock',!card.stock);await flush307();
  assert.deepEqual(drafts(m),{[`card_setting:${id}`]:{rarity:grade,stock:!card.stock},[`card_limit:${id}`]:{normal_limit:1}});assert.equal(m.writes.length,0,'nothing is written before 저장');
  assert.equal(row(m,id),node,'the row and its open picker stay in place');assert.equal(cell(m,id,'rarity').querySelector('b').textContent,grade);assert.equal(cell(m,id,'normal').querySelector('b').textContent,'1장');assert.equal(cell(m,id,'normal').dataset.state,'set');
  undo(m).click();await flush307();assert.equal(cell(m,id,'stock').querySelector('input').checked,Boolean(card.stock));undo(m).click();await flush307();assert.equal(cell(m,id,'normal').querySelector('b').textContent,'3장');
  assert.deepEqual(drafts(m),{[`card_setting:${id}`]:{rarity:grade}});button041(bar307(m),'변경 사항 저장').click();for(let n=0;n<40&&m.writes.length<1;n++)await new Promise(resolve=>setTimeout(resolve,5));
  assert.deepEqual(m.writes.flatMap(write=>write.changes).map(row=>[row.entity_type,row.entity_id,row.fields]),[['card_setting',String(id),{rarity:grade}]]);
});

test('307 a card changed in the list keeps its place until the filter itself changes',async t=>{
  const m=await studio307(t);list(m);filter307(m,'등급 N');const first=Number(rows(m)[0].dataset.source),count=()=>Number(m.root.querySelector('.au-card-results-summary').textContent.replace(/\D/g,'')),before=count();
  pick(m,first,'rarity','UR');await flush307();assert.equal(Number(rows(m)[0].dataset.source),first);assert.equal(count(),before);
  filter307(m,'종류 몬스터');filter307(m,'종류 몬스터');assert.equal(row(m,first),undefined);assert.equal(count(),before-1);
});

test('307 many cards take one value in one step; cards that cannot take it are named and left alone',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed});list(m);named041(m.root,'여러 장 고르기').click();await flush307();
  const checks=()=>m.root.querySelectorAll('input').filter(node=>node.classList.contains('au-bulk-check170')),ids=checks().slice(0,3).map(node=>node.getAttribute('data-bulk-id'));
  for(const n of [0,1,2]){const check=checks()[n];check.checked=true;check.fire('click');}
  assert.match(m.root.querySelector('.s307-bulk').textContent,/^3장/);
  set(field041(m.root,'고른 카드 일반 제한'),'1');await flush307();assert.deepEqual(drafts(m),Object.fromEntries(ids.map(id=>[`card_limit:${id}`,{normal_limit:1}])));assert.equal(field041(m.root,'고른 카드 일반 제한').value,'1');
  set(field041(m.root,'고른 카드 전투 보상'),'0');await flush307();assert.equal(Object.keys(drafts(m)).length,6);
  undo(m).click();await flush307();assert.equal(Object.keys(drafts(m)).length,3);undo(m).click();await flush307();assert.deepEqual(drafts(m),{});assert.equal(m.writes.length,0);
  // An L card keeps its own sale and reward rule.
  const locked=ids[0];m.shell.drafts060.stage('card_setting',locked,{rarity:'L',stock:false,draw_enabled:false});await flush307();
  set(field041(m.root,'고른 카드 상점 판매'),'0');await flush307();assert.match(m.root.querySelector('.s307-bulk-note').textContent,/1장 제외: .*L 등급은 판매와 보상에 넣지 않습니다/);
});

test('307 categories of many cards: what they hold can go, others can come, together one step',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed});list(m);const cards=normalizeCatalog039(m.store.snapshot()),byId=new Map(cards.map(card=>[String(card.source_id),card]));
  named041(m.root,'여러 장 고르기').click();await flush307();const ids=rows(m).map(node=>node.dataset.source).filter(id=>byId.get(id).tags.length).slice(0,2);
  for(const id of ids){const check=row(m,id).querySelector('.au-bulk-check170');check.checked=true;check.fire('click');}
  const gone=byId.get(ids[0]).tags[0],names=m.store.snapshot().entities.filter(item=>item.entity_type==='category'&&!item.content.archived).map(item=>item.content.name),fresh=names.find(name=>ids.every(id=>!byId.get(id).tags.includes(name)));
  m.root.querySelector('.s307-cell-tags').click();const sheet=m.document.querySelector('.s307-sheet'),apply=button041(sheet,'2장에 적용');assert.equal(apply.disabled,true);
  sheet.querySelectorAll('.s307-choice-remove').find(node=>node.getAttribute('aria-label').startsWith(gone+' 빼기')).click();const box=field041(sheet,fresh);box.checked=true;box.fire('change');apply.click();await flush307();
  assert.equal(sheet.open,false);for(const id of ids){const tags=drafts(m)[`card_annotation:${id}`].tags;assert.equal(tags.includes(gone),false);assert.equal(tags.at(-1),fresh);assert.deepEqual(tags,[...byId.get(id).tags.filter(tag=>tag!==gone),fresh]);}
  undo(m).click();await flush307();assert.deepEqual(drafts(m),{});assert.equal(m.writes.length,0);
});

test('307 choosing ends when the place is left; a tap on a picture chooses instead of opening while it is on',async t=>{
  const m=await studio307(t),art=()=>m.root.querySelectorAll('.au-card-art')[0],opened=()=>m.document.querySelector('.au-card-dialog')?.open===true;
  named041(m.root,'여러 장 고르기').click();await flush307();art().click();assert.equal(opened(),false);assert.match(m.root.querySelector('.s307-bulk').textContent,/^1장/);art().click();assert.match(m.root.querySelector('.s307-bulk').textContent,/^0장/);
  await m.shell.navigate('decks');await flush307();await m.shell.navigate('cards');await flush307();assert.equal(m.root.querySelector('.s307-bulk').hidden,true);art().click();assert.equal(opened(),true);
});

test('307 a viewer sees the list without being able to change it',async t=>{
  const {createAuthoringPanels039}=await import('../authoring039-panels.js'),{Document041,fixture041}=await import('./authoring041-test-dom.js');
  const document=new Document041(),root=document.createElement('main'),writes=[],state=fixture041();state.canEdit=false;document.body.append(root);const panels=createAuthoringPanels039({document,onChange:(...args)=>writes.push(args),onError:error=>{throw error;}});t.after(()=>panels.destroy());panels.render('cards',root,state);
  assert.equal(named041(root,'표로 보고 고치기'),undefined);named041(root,'표로 보기').click();assert.equal(root.querySelectorAll('.s307-row').length,24);assert.ok(root.querySelectorAll('.s307-row').flatMap(node=>node.querySelectorAll('select,input')).filter(node=>!node.hidden).every(node=>node.disabled));assert.equal(named041(root,'여러 장 고르기').hidden,true);assert.equal(writes.length,0);
});
