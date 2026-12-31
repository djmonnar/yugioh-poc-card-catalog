// 변경 이력: days, names, Korean fields, old and new values where they are known, and links that open the item.
import test from 'node:test';
import assert from 'node:assert/strict';
import {dayLabel307,earlierSave307,publicNames307,saveBlocks307,shorten307} from '../studio307-history.js';
import {button041} from './authoring041-test-dom.js';
import {bar307,flush307,rowOf307,seed307,studio307,until307} from './studio307-harness.js';

const change=(entity_type,entity_id,fields,operation='patch')=>({entity_type,entity_id:String(entity_id),operation,fields}),save=(revision,created_at,changes,over={})=>({revision,created_at,actor:'preview@localhost',kind:'studio',changes,...over});
const listed=({changes,...row})=>({...row,items:changes.map(({fields,...item})=>({...item,fields:Object.keys(fields)}))}),at=(day,hour=3)=>new Date(2026,10,day,hour,0,5).toISOString();
const links307=node=>node.querySelectorAll('.s307-log-name').filter(name=>name.tagName==='A'),log307=m=>m.root.querySelector('.s307-log'),saves307=m=>log307(m).querySelectorAll('.s307-log-save'),items307=node=>node.querySelectorAll('.s307-log-item').map(item=>item.children[0].textContent),pairs307=node=>node.querySelectorAll('.s307-log-change').map(row=>[row.querySelector('span').textContent,...['del','ins'].map(tag=>row.querySelector(tag)?.textContent??null)]);
const values307=async(m,node)=>{button041(node,'바뀐 값 보기').click();await flush307();};
async function open307(t,history,{change:edit=()=>{},...options}={}){const seed=await seed307(edit);seed.history=history(seed);seed.revision=Math.max(1,...seed.history.map(row=>row.revision));return studio307(t,{seed,search:'?section=history',...options});}

test('307 the log is grouped by day and one press of 저장 by the same person reads as one',async t=>{
  const m=await open307(t,seed=>[save(1,at(17),[change('relic',seed.rows.find(row=>row.entity_type==='relic').entity_id,{price:90})],{actor:'other@example.invalid'}),save(2,at(18),[change('card_setting',1,{rarity:'R'})]),save(3,at(18),[change('card_limit',1,{speed_limit:1}),change('shop_rules','main',{relic_count:3})]),save(4,at(19,4),[],{kind:'management-additive-websync161',actor:null})]);
  assert.deepEqual(log307(m).querySelectorAll('.s307-log-day').map(day=>[day.querySelector('h2').textContent.replace(/^2026년 /,'').replace(/ .요일$/,''),day.querySelectorAll('.s307-log-save').length]),[['11월 19일',1],['11월 18일',1],['11월 17일',1]]);
  const [management,mine,other]=saves307(m),card=m.store.snapshot().bootstrap.catalog.cards.find(row=>row.source_id===1).name;
  assert.match(management.textContent,/관리 작업으로 반영/);assert.deepEqual(items307(mine),[card+'카드','상점'],'the two card rows are one card');assert.match(mine.textContent,/스피드 제한, 등급/);assert.doesNotMatch(mine.textContent,/preview@localhost|rarity|speed_limit/);assert.match(other.textContent,/other@example\.invalid/);
  assert.equal(mine.querySelector('time').textContent,'03:00');assert.equal(m.writes.length,0);
});

test('307 values come on request: the old one from the save before, none when something else could have changed it',async t=>{
  const m=await open307(t,()=>[save(1,at(10),[change('card_setting',1,{rarity:'N'}),change('card_setting',2,{rarity:'N'})]),save(2,at(11),[],{kind:'management-content',actor:null}),save(3,at(12),[change('card_setting',1,{rarity:'R'})]),save(4,at(13),[change('card_setting',1,{rarity:'UR',stock:false})])]);
  const calls=[],rpc=m.client.rpc;m.client.rpc=async(name,args)=>{calls.push([name,args.p_revision??null]);return rpc(name,args);};
  assert.deepEqual(pairs307(log307(m)),[],'only field names until asked');await values307(m,saves307(m)[0]);
  assert.deepEqual(calls.map(call=>call[1]),[4,3],'the save and the one before it, nothing else');assert.deepEqual(pairs307(saves307(m)[0]),[['등급','R','UR'],['상점 판매',null,'아니요']]);
  await values307(m,saves307(m)[1]);assert.deepEqual(pairs307(saves307(m)[1]),[['등급',null,'R']],'work outside the studio lies in between');assert.equal(button041(saves307(m)[0],'바뀐 값 보기'),undefined);
});

test('307 a save of this browser shows its old values at once and can be taken back from the log',async t=>{
  const seed=await seed307(),m=await studio307(t,{seed,search:'?section=relics'}),field=m.root.querySelectorAll('[data-edit-key]').find(node=>/^list\.relic:.+\.price$/.test(node.dataset.editKey)),id=/relic:(.+)\.price/.exec(field.dataset.editKey)[1],old=rowOf307(seed,'relic',id).content.price;
  field.value=String(old+25);field.fire('input');field.fire('change');await flush307();button041(bar307(m),'변경 사항 저장').click();await until307(()=>bar307(m).hidden,'the save did not finish');
  m.shell.navigate('history');await flush307();const [row]=saves307(m);assert.equal(log307(m).querySelectorAll('h2')[0].textContent,'오늘');assert.deepEqual(pairs307(row),[['가격',old.toLocaleString('ko-KR'),(old+25).toLocaleString('ko-KR')]]);assert.equal(button041(row,'바뀐 값 보기'),undefined);
  row.querySelector('.s307-log-back').click();await flush307();assert.deepEqual(m.shell.drafts060.summary().items.map(item=>[item.id,item.fields]),[[id,{price:old}]]);assert.equal(m.writes.length,1);assert.match(bar307(m).textContent,/변경 1개/);
  m.client.remoteEdit170('relic',id,{price:7});await m.store.refresh(true);await flush307();assert.equal(saves307(m)[0].querySelector('.s307-log-back'),null,'someone else saved this one');assert.match(saves307(m)[0].textContent,/other@localhost/);
});

test('307 each name is a link: a plain press opens the item, a new tab gets the same address, what is gone has none',async t=>{
  const m=await open307(t,seed=>{const pick=type=>seed.rows.find(row=>row.entity_type===type).entity_id;return [save(1,at(10),[change('deck',pick('deck'),{name:'x'}),change('chapter_role','2:elite',{lp_bonus:5}),change('relic',pick('relic'),{price:1}),change('card_display',1,{name:'y'}),change('deck','deck-gone',{},'delete'),change('character',pick('character'),{name:'z'})])];}),links=()=>links307(log307(m)),relic=links().find(node=>node.href.includes('section=relics'));
  const card=m.store.snapshot().bootstrap.catalog.cards.find(row=>row.source_id===1),[deck,person]=['deck','character'].map(type=>m.store.snapshot().entities.find(row=>row.entity_type===type).entity_id);assert.deepEqual(links().map(node=>node.href.replace(/^.*\?/,'')),['section=decks&deck='+deck,'section=chapters&zone=2%3Aelite',relic.href.replace(/^.*\?/,''),`section=cards#card-${card.web_slot}`,'section=characters&item='+person]);
  assert.match(log307(m).textContent,/지금 목록에 없는 항목덱 삭제/);
  const event={button:0,ctrlKey:true,prevented:false,preventDefault(){this.prevented=true;}};relic.fire('click',event);await flush307();assert.equal(new URL(m.window.location.href).searchParams.get('section'),'history','Ctrl+click is left to the browser');
  relic.click();await flush307();const url=new URL(m.window.location.href);assert.equal(url.searchParams.get('section'),'relics');assert.ok(m.root.querySelector('.s307-detail'));m.window.back();await flush307();assert.equal(log307(m).querySelectorAll('.s307-log-save').length,1,'the way back needs no new download');
});

test('307 the same change to many cards is one line and long lists open on request',async t=>{
  const m=await open307(t,()=>[save(1,at(10),Array.from({length:12},(_,i)=>change('card_setting',i,{rarity:'SR'})))]),[row]=saves307(m);assert.equal(row.querySelectorAll('.s307-log-item').length,1);assert.match(row.textContent,/카드 12개/);assert.equal(links307(row).length,8);
  button041(row,'이름 4개 더').click();await flush307();assert.equal(links307(saves307(m)[0]).length,12);await values307(m,saves307(m)[0]);assert.deepEqual(pairs307(saves307(m)[0]),[['등급',null,'SR']]);
});

test('307 older saves come page by page and a failure offers another try',async t=>{
  const m=await open307(t,()=>Array.from({length:60},(_,i)=>save(i+1,new Date(2026,9,1+i%28,5,i).toISOString(),[change('card_setting',1,{rarity:'N'})])).sort((a,b)=>a.revision-b.revision)),rpc=m.client.rpc;let refuse=true;
  assert.equal(saves307(m).length,50);m.client.rpc=async(name,args)=>name==='poc_load_history039'&&refuse?{error:{message:'poc_history_forbidden'}}:rpc(name,args);
  button041(log307(m),'이전 기록 더 보기').click();await flush307();assert.equal(saves307(m).length,50);assert.match(log307(m).textContent,/poc_history_forbidden/);refuse=false;button041(log307(m),'다시 불러오기').click();await flush307();
  assert.equal(saves307(m).length,60);assert.equal(button041(log307(m),'이전 기록 더 보기'),undefined);
});

test('307 the public record is asked for only when it is chosen, and is all a visitor sees',async t=>{
  const calls=[],source={links:{branch:'https://github.com/x/y/commits/b',compare:(a,b)=>`https://github.com/x/y/compare/${a}...${b}`},peekCommits:()=>null,peekChanged:()=>null,changedCards:async()=>({ok:false,message:'-'}),commits:async()=>{calls.push('commits');return {ok:true,commits:[{sha:'a',parent:'b',date:at(18),url:'https://github.com/x/y/commit/a',sections:[{label:'카드',section:'game/catalog',parts:[{kind:'추가',count:20,names:'1 합성 카드, 2 …'}]},{label:'game/opponents',section:'game/opponents',parts:[{kind:'변경',count:1,names:'_rest'}]},{label:'연습 덱',section:'practice-decks',parts:[{kind:'변경',count:1,names:'_rest'}]}]}]};}};
  const m=await open307(t,()=>[],{history:source});assert.deepEqual(calls,[]);assert.match(log307(m).textContent,/아직 저장 기록이 없습니다/);button041(log307(m),'공개 기록').click();await flush307();assert.deepEqual(calls,['commits']);
  assert.match(log307(m).textContent,/카드 추가 20합성 카드, .+ 외 18개/);assert.doesNotMatch(log307(m).textContent,/_rest|opponents|연습 덱/);
  await m.client.auth.signOut();await until307(()=>log307(m)&&!m.store.snapshot().canEdit,'the visitor page did not appear');assert.equal(log307(m).querySelector('.s307-segment'),null);assert.match(log307(m).textContent,/카드 추가 20/);assert.doesNotMatch(log307(m).textContent,/저장 기록/);
});

test('307 how days, minutes, sources of old values and long texts are told apart',()=>{
  const now=new Date(2026,10,18,1,0);assert.equal(dayLabel307(new Date(2026,10,18,0,1),now),'오늘');assert.equal(dayLabel307(new Date(2026,10,17,23,59),now),'어제');assert.match(dayLabel307(new Date(2026,10,16),now),/^11월 16일 월요일$/);assert.match(dayLabel307(new Date(2025,10,16),now),/^2025년/);assert.equal(dayLabel307('nonsense',now),'날짜 없음');
  const rows=[save(9,at(3),[change('relic','a',{price:3})]),save(8,at(2),[change('relic','b',{price:2})]),save(7,at(1),[change('relic','a',{name:'가'})]),save(6,at(1),[change('relic','a',{price:1})])].map(listed),find=(list,field='price')=>earlierSave307(list,{revision:9,type:'relic',id:'a',field});
  assert.equal(find(rows),6);assert.equal(find(rows,'name'),7);assert.equal(find(rows,'weight'),null);assert.equal(find([rows[0],{...rows[1],kind:'management'},...rows.slice(2)]),null);
  assert.deepEqual(saveBlocks307(rows).map(block=>block.rows.map(row=>row.revision)),[[9],[8],[7,6]]);assert.deepEqual(saveBlocks307(rows,[{items:[{revision:9,type:'relic',id:'a',fields:{},before:{}},{revision:8,type:'relic',id:'b',fields:{},before:{}}]}]).map(block=>[block.rows.length,Boolean(block.save)]),[[2,true],[2,false]]);
  assert.deepEqual(shorten307({label:'편성 변경',previous:'용의 숨결\nLP 8,000\n특성 없음',current:'용의 숨결\nLP 9,000\n특성 없음'}),{label:'편성 변경 용의 숨결',previous:'LP 8,000',current:'LP 9,000'});assert.deepEqual(shorten307({label:'이름',previous:'가',current:'나'}),{label:'이름',previous:'가',current:'나'});
  const text={card:id=>`카드 ${id}`,name:()=>'지금 목록에 없는 항목'};assert.deepEqual(publicNames307('enc-1a 카이바, enc-2b 카이바, unified039:deck-1a-2b 용, deck-9 …',text),{rows:[{type:null,id:'enc-1a',name:'카이바'},{type:'deck',id:'deck-1a-2b',name:'용'}],more:true});
});
