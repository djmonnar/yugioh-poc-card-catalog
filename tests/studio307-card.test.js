import test from 'node:test';
import assert from 'node:assert/strict';
import {cardFacts307,reflow307} from '../studio307-card.js';
import {normalizeCatalog039} from '../authoring039-panels.js';
import {studio307,flush307} from './studio307-harness.js';
import {button041,field041,named041} from './authoring041-test-dom.js';

const drafts=m=>Object.fromEntries(m.shell.drafts060.summary().items.map(item=>[`${item.type}:${item.id}`,item.fields]));
const cards=m=>normalizeCatalog039(m.store.snapshot());
const open=async(m,card)=>{const search=field041(m.root,'카드 검색');search.value=card.name_ko;search.fire('input');await flush307();for(let n=0;n<20&&!named041(m.root,`${card.name_ko} 카드 정보`);n++)await new Promise(resolve=>setTimeout(resolve,20));named041(m.root,`${card.name_ko} 카드 정보`).click();await flush307();return m.document.querySelector('.au-card-dialog');};
const all=(root,label)=>root.querySelectorAll('input,select,textarea').filter(node=>node.getAttribute('aria-label')===label);

test('307 card facts leave out what a card does not have',()=>{
  assert.deepEqual(cardFacts307({type:'효과 몬스터',race:'마법사족',attribute:'어둠',level:7,atk:2500,def:2100}),{line:['효과 몬스터','레벨 7','어둠','마법사족'],values:[['공격력',2500],['수비력',2100]]});
  assert.deepEqual(cardFacts307({type:'속공 마법',race:'',attribute:null,level:0,atk:0,def:0}),{line:['속공 마법'],values:[]});
});

test('307 printed line ends are joined for reading; effects and long modern texts keep their lines',()=>{
  assert.equal(reflow307('마법사 중에서 공격력 /\n수비력이 동시에 가장 높은\n계급.'),'마법사 중에서 공격력 / 수비력이 동시에 가장 높은 계급.');
  assert.equal(reflow307('패를 1장 버린다.\n①: 카드를 1장\n파괴한다.'),'패를 1장 버린다.\n①: 카드를 1장 파괴한다.');
  const modern='"블랙 매지션" + 마법사족 몬스터\n이 카드의 카드명의 ①②의 효과는 각각 1턴에 1번밖에 사용할 수 없다.\n①: 이 카드는 상대 효과의 대상이 되지 않는다.';assert.equal(reflow307(modern),modern);
  assert.equal(reflow307('한 줄'),'한 줄');assert.equal(reflow307(null),'');
});

test('307 the card window starts with the edit fields and shows every value once',async t=>{
  const m=await studio307(t),card=cards(m).find(item=>item.playable&&!item.token&&/몬스터/.test(item.type)&&item.tags.length>0),dialog=await open(m,card),body=dialog.querySelector('.au-card-detail');
  const at=name=>body.children.findIndex(node=>node.classList.contains(name)),order=['s307-card-bar','au-card-heading','s307-card-values','s307-card-tags','s307-card-text','s307-card-related','au-card-decks172','au-card-save060'].map(at);
  assert.deepEqual(order,[0,1,2,3,4,5,6,7]);
  for(const label of ['등급','일반 제한','스피드 제한','상점 판매','전투 보상','카드 이름','영문 이름','카드 설명'])assert.equal(all(dialog,label).length,1,label);
  assert.equal(dialog.querySelectorAll('h2').length,1);assert.equal(Boolean(dialog.querySelector('.au-card-categories')),false);assert.equal(Boolean(dialog.querySelector('.au-limit-badges')),false,'The limits stand in their own fields.');
  assert.equal(all(dialog,'카드 이름')[0].closest('details').open,false,'Names and text open when they are to be changed.');
  const speed=all(dialog,'스피드 제한')[0];assert.match(speed.selectedOptions[0].textContent,card.speed_limit_setting==null?/^기본 /:/./);
});

test('307 the window and the edit list share one draft, one undo and one save',async t=>{
  const m=await studio307(t),card=cards(m).find(item=>item.playable&&!item.token&&item.rarity==='N'&&item.normal_limit_setting==null),id=card.source_id;let dialog=await open(m,card);
  const set=async(label,value)=>{const control=all(dialog,label)[0];if(control.type==='checkbox')control.checked=value;else control.value=value;control.fire('change');await flush307();dialog=m.document.querySelector('.au-card-dialog');};
  await set('일반 제한','1');await set('등급','SR');await set('전투 보상',!(card.draw_enabled!==false));
  assert.deepEqual(drafts(m),{[`card_limit:${id}`]:{normal_limit:1},[`card_setting:${id}`]:{rarity:'SR',draw_enabled:card.draw_enabled===false}});assert.equal(m.writes.length,0);
  await set('일반 제한','');assert.equal(drafts(m)[`card_limit:${id}`],undefined,'Back to the default leaves no draft.');
  assert.equal(button041(dialog,'이 카드 저장').disabled,false);button041(dialog,'이 카드 저장').click();for(let n=0;n<60&&!m.writes.length;n++)await new Promise(resolve=>setTimeout(resolve,5));
  assert.deepEqual(m.writes.flatMap(write=>write.changes).map(row=>[row.entity_type,row.entity_id,row.fields]),[['card_setting',String(id),{rarity:'SR',draw_enabled:card.draw_enabled===false}]]);
});

test('307 tokens have no copy limits and L cards no sale or reward to change',async t=>{
  const m=await studio307(t),token=cards(m).find(item=>item.token),legend=cards(m).find(item=>item.rarity==='L');
  if(token){const dialog=await open(m,token);assert.equal(all(dialog,'일반 제한').length,0);assert.equal(all(dialog,'상점 판매')[0].disabled,true);}
  if(legend){const dialog=await open(m,legend);assert.equal(all(dialog,'상점 판매')[0].disabled,true);assert.equal(all(dialog,'전투 보상')[0].disabled,true);assert.equal(all(dialog,'등급')[0].disabled,false);}
  assert.ok(token||legend);
});

test('307 direct links are removed one by one and the category picker stays open while choosing',async t=>{
  const m=await studio307(t),[card,...others]=cards(m).filter(item=>item.playable&&/몬스터/.test(item.type)),id=card.source_id,links=others.slice(0,2).map(item=>({slot:item.slot,identity_key:item.identity_key}));m.shell.drafts060.stage('card_annotation',String(id),{links});await flush307();let dialog=await open(m,card);
  const own=dialog.querySelector('.s307-own-links').querySelectorAll('button');assert.equal(own.length,2);own[0].click();await flush307();
  assert.deepEqual(drafts(m)[`card_annotation:${id}`],{links:links.slice(1)});
  dialog=m.document.querySelector('.au-card-dialog');const pick=()=>m.document.querySelector('.au-card-dialog').querySelector('.s307-card-pick-tags'),shown=()=>m.document.querySelector('.au-card-dialog').querySelector('.au-category-picker054').dataset.shown;
  assert.equal(shown(),'false');pick().click();assert.equal(shown(),'true');
  const box=dialog.querySelectorAll('input').find(node=>node.type==='checkbox'&&node.dataset.editKey?.includes('.categories.tag.')&&!node.checked),name=box.getAttribute('aria-label');box.checked=true;box.fire('change');await flush307();
  assert.equal(shown(),'true');assert.ok(drafts(m)[`card_annotation:${id}`].tags.includes(name));assert.equal(m.writes.length,0);
});
