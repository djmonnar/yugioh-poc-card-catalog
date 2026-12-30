// Taking the last save back: an ordinary draft with the old values, never a write of its own, and never over what
// someone else changed in the meantime.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createSavedLog307,refusedText307,reverseSave307} from '../studio307-undo-save.js';
import {button041} from './authoring041-test-dom.js';
import {Storage307,bar307,flush307,rowOf307,seed307,studio307,until307} from './studio307-harness.js';

const row=(type,id,content)=>({entity_type:type,entity_id:id,content}),item=(over={})=>({type:'relic',id:'r1',operation:'patch',revision:5,fields:{price:180},before:{price:150},...over}),save=(...items)=>({at:1,items});
const done307=m=>m.root.querySelector('.s307-save-done'),saved307=m=>until307(()=>done307(m).hidden===false&&bar307(m).hidden,'the save did not finish');
const price307=(m,id)=>m.root.querySelectorAll('[data-edit-key]').find(node=>node.dataset.editKey===`list.relic:${id}.price`);
const relics307=async t=>{const seed=await seed307(),m=await studio307(t,{seed,search:'?section=relics'}),ids=m.root.querySelectorAll('[data-edit-key]').map(node=>/^list\.relic:(.+)\.price$/.exec(node.dataset.editKey)?.[1]).filter(Boolean).slice(0,2);assert.equal(ids.length,2);return {m,ids,old:ids.map(id=>rowOf307(seed,'relic',id).content.price)};};
const type307=async(node,value)=>{node.value=String(value);node.fire('input');node.fire('change');await flush307();},save307=async m=>{button041(bar307(m),'변경 사항 저장').click();await saved307(m);},back307=async m=>{button041(done307(m),'방금 저장한 내용 되돌리기').click();await flush307();};
const content307=(m,type,id)=>m.store.snapshot().entities.find(row=>row.entity_type===type&&row.entity_id===id).content;

test('307 the last save comes back as a draft: nothing is written until 저장 is pressed again',async t=>{
  const {m,ids:[a,b],old}=await relics307(t);assert.equal(done307(m).hidden,true,'nothing to take back yet');
  await type307(price307(m,a),old[0]+30);await type307(price307(m,b),old[1]+40);await save307(m);const writes=m.writes.length;assert.equal(content307(m,'relic',a).price,old[0]+30);
  await back307(m);assert.equal(m.writes.length,writes,'the reverse is a draft');assert.equal(done307(m).hidden,true);assert.match(bar307(m).textContent,/변경 2개/);assert.deepEqual(m.shell.drafts060.summary().items.map(item=>[item.type,item.id,item.fields]),[['relic',b,{price:old[1]}],['relic',a,{price:old[0]}]]);
  assert.equal(price307(m,a).value,String(old[0]),'the screen shows the old value');
  await save307(m);assert.equal(content307(m,'relic',a).price,old[0]);assert.equal(content307(m,'relic',b).price,old[1]);
  await back307(m);assert.equal(m.shell.drafts060.summary().items.find(item=>item.id===a).fields.price,old[0]+30,'taking the reverse back is the first save again');
});

test('307 an item someone else changed meanwhile is refused by name and the rest comes back',async t=>{
  const {m,ids:[a,b],old}=await relics307(t);await type307(price307(m,a),old[0]+30);await type307(price307(m,b),old[1]+40);await save307(m);
  m.client.remoteEdit170('relic',a,{price:999});await m.store.refresh(true);await flush307();await back307(m);
  assert.deepEqual(m.shell.drafts060.summary().items.map(item=>[item.id,item.fields]),[[b,{price:old[1]}]]);assert.equal(content307(m,'relic',a).price,999);
  const name=content307(m,'relic',a).name;assert.match(m.root.querySelector('.au-toast').textContent,new RegExp(`「${name}」[은는] 저장한 뒤 다른 곳에서 바뀌어`));
});

test('307 another field of the same item changed elsewhere is no reason to refuse, and it stays',async t=>{
  const {m,ids:[a],old}=await relics307(t);await type307(price307(m,a),old[0]+30);await save307(m);m.client.remoteEdit170('relic',a,{weight:9});await m.store.refresh(true);await flush307();
  await back307(m);assert.deepEqual(m.shell.drafts060.summary().items.map(item=>item.fields),[{price:old[0]}]);await save307(m);assert.equal(content307(m,'relic',a).weight,9);assert.equal(content307(m,'relic',a).price,old[0]);
});

test('307 the offer goes with the next edit, with × and with another screen, and the record outlives a reload',async t=>{
  const {m,ids:[a,b],old}=await relics307(t);await type307(price307(m,a),old[0]+30);await save307(m);await type307(price307(m,b),old[1]+1);assert.equal(done307(m).hidden,true);assert.equal(bar307(m).hidden,false);
  await save307(m);done307(m).querySelector('[aria-label="닫기"]').click();await flush307();assert.equal(done307(m).hidden,true);
  await type307(price307(m,b),old[1]+2);await save307(m);m.shell.navigate('events');await flush307();assert.equal(done307(m).hidden,true);
  await m.reload();const log=createSavedLog307({storage:m.local}),owner=m.store.snapshot().user.id;assert.deepEqual(log.last(owner).items.map(item=>[item.id,item.before,item.fields]),[[b,{price:old[1]+1},{price:old[1]+2}]]);assert.equal(log.last(owner).items[0].revision,m.store.snapshot().bootstrap.project_revision,'the DB log can be matched to it');assert.equal(log.last('someone-else'),null,'one account never sees the saves of another');
});

test('307 a failed save leaves nothing to take back',async t=>{
  const {m,ids:[a],old}=await relics307(t),rpc=m.client.rpc;m.client.rpc=async(name,args)=>name==='poc_apply_intent039'?{data:null,error:{code:'P0001',message:'unified039_invalid_fields'}}:rpc(name,args);
  await type307(price307(m,a),old[0]+30);button041(bar307(m),'변경 사항 저장').click();await until307(()=>m.store.snapshot().phase==='invalid','the save was not refused');await flush307();
  assert.equal(done307(m).hidden,true);assert.equal(createSavedLog307({storage:m.local}).last(m.store.snapshot().user.id),null);
});

test('307 what a draft can and cannot take back',()=>{
  const rows=[row('relic','r1',{price:180,name:'하나'})];
  assert.deepEqual(reverseSave307({save:save(item()),rows}),{changes:[{type:'relic',id:'r1',fields:{price:150}}],refused:[]});
  assert.deepEqual(reverseSave307({save:save(item()),rows,drafts:[{type:'relic',id:'r1',fields:{price:10}}]}).refused,[{type:'relic',id:'r1',reason:'draft'}]);
  assert.deepEqual(reverseSave307({save:save(item()),rows,drafts:[{type:'relic',id:'r1',fields:{name:'둘'}}]}).changes.length,1,'a draft of another field is not in the way');
  assert.deepEqual(reverseSave307({save:save(item()),rows:[]}).refused,[{type:'relic',id:'r1',reason:'gone'}]);assert.deepEqual(reverseSave307({save:save(item()),rows:[{...rows[0],deleted:true}]}).refused[0].reason,'gone');
  assert.deepEqual(reverseSave307({save:save(item({type:'deck',id:'d1',operation:'create',fields:{name:'새 덱'},before:{}})),rows:[row('deck','d1',{name:'새 덱'})]}).refused,[{type:'deck',id:'d1',reason:'created'}],'a new deck is not deleted by itself');
  assert.deepEqual(reverseSave307({save:save(item({type:'category',id:'지원-새것',operation:'create',fields:{name:'지원-새것'},before:{}})),rows:[row('category','지원-새것',{name:'지원-새것'})]}).changes,[{type:'category',id:'지원-새것',fields:{name:'지원-새것',archived:true}}],'a new category is put away');
  assert.deepEqual(reverseSave307({save:save(item({type:'category',id:'옛 이름',fields:{name:'새 이름'},before:{name:'옛 이름'}})),rows:[row('category','새 이름',{name:'새 이름'})]}).changes,[{type:'category',id:'새 이름',fields:{name:'옛 이름'}}],'a renamed category is looked up by its new name');
  assert.deepEqual(reverseSave307({save:save(item({fields:{tags:['b','a']},before:{tags:['a']}})),rows:[row('relic','r1',{tags:['a','b']})]}).refused[0].reason,'changed','the order of a list counts');
  assert.deepEqual(reverseSave307({save:save(item({fields:{note:'x'},before:{}})),rows:[row('relic','r1',{note:'x'})],definitions:{relic:{fields:{note:{type:'text'}}}}}).changes[0].fields,{note:''},'a field that did not exist goes back to empty');
});

test('307 the record keeps the newest saves within its size and one press of 저장 is one save',()=>{
  const storage=new Storage307(),log=createSavedLog307({storage,now:()=>7,maxSaves:3}),add=(id,revision)=>log.add({owner:'me',type:'relic',id,operation:'patch',fields:{price:2},before:{price:1,name:'이름'},revision});
  log.begin('me');add('a',10);add('b',11);assert.equal(log.end().items.length,2);assert.deepEqual(log.last('me').items[0].before,{price:1},'only the fields that changed are kept');
  for(const id of ['c','d','e'])add(id,12);assert.deepEqual(createSavedLog307({storage}).last('me').items.map(item=>item.id),['e']);assert.deepEqual(log.saves('me').map(save=>save.items.map(item=>item.id)),[['c'],['d'],['e']],'the oldest save made room');
  const small=createSavedLog307({storage:new Storage307(),maxChars:400});for(let n=0;n<9;n++)small.add({owner:'me',type:'relic',id:'r'+n,operation:'patch',fields:{price:n},before:{price:0},revision:n});assert.equal(small.last('me').items[0].id,'r8');assert.ok(small.saves('me').length<9);assert.deepEqual(small.saves(null),[]);
  const broken=new Storage307();broken.setItem('poc-authoring307-saved:me','{oops');assert.equal(createSavedLog307({storage:broken}).last('me'),null);
  const full={getItem:()=>null,setItem(){throw Error('quota');}},inMemory=createSavedLog307({storage:full});inMemory.add({owner:'me',type:'relic',id:'a',operation:'patch',fields:{price:2},before:{price:1},revision:1});assert.equal(inMemory.last('me').items.length,1,'a full storage does not break saving');
});

test('307 what stays behind is said once per reason, with names',()=>{
  const names=item=>`「${item.id}」`;assert.equal(refusedText307([],names),'');
  assert.equal(refusedText307([{id:'가시 갑옷',reason:'changed'}],names),'「가시 갑옷」은 저장한 뒤 다른 곳에서 바뀌어 그대로 두었습니다.');
  assert.match(refusedText307(['하나','둘','셋','넷'].map(id=>({id,reason:'changed'})),names),/^「하나」, 「둘」 외 2개는 저장한 뒤/);assert.match(refusedText307([{id:'새 덱',reason:'created'}],names),/새로 만든 항목이라 남아 있습니다/);
});

test('307 a category renamed in the same save is no reason to refuse the cards and groups that name it',()=>{
  const rename=item({type:'category',id:'전사',fields:{name:'전사족'},before:{name:'전사'}}),tagged=item({type:'card_annotation',id:'7',fields:{tags:['드로우','전사']},before:{tags:['전사','회복']}}),group=item({type:'category_group',id:'g',fields:{categories:['전사','드로우']},before:{categories:['드로우','전사']}});
  const rows=[row('category','전사족',{name:'전사족'}),row('card_annotation','7',{tags:['드로우','전사족']}),row('category_group','g',{categories:['전사족','드로우']})];
  // The rename goes back last; until then the drafts have to use the name the DB knows.
  assert.deepEqual(reverseSave307({save:save(tagged,group,rename),rows}),{changes:[{type:'category',id:'전사족',fields:{name:'전사'}},{type:'category_group',id:'g',fields:{categories:['드로우','전사족']}},{type:'card_annotation',id:'7',fields:{tags:['전사족','회복']}}],refused:[]});
  assert.deepEqual(reverseSave307({save:save(tagged,rename),rows:[rows[0],row('card_annotation','7',{tags:['전사족']})]}).refused,[{type:'card_annotation',id:'7',reason:'changed'}],'a card someone else touched is still refused');
});

test('307 a category put away in the same save comes back; the card it stood on is left to the DB and named',()=>{
  const away=item({type:'category',id:'옛것',fields:{archived:true},before:{archived:false}}),on=item({type:'card_annotation',id:'7',fields:{tags:['드로우','옛것']},before:{tags:['옛것']}}),off=item({type:'card_annotation',id:'8',fields:{tags:['드로우']},before:{tags:['드로우','옛것']}});
  const rows=[row('category','옛것',{name:'옛것',archived:true}),row('card_annotation','7',{tags:['드로우']}),row('card_annotation','8',{tags:['드로우']})];
  assert.deepEqual(reverseSave307({save:save(on,off,away),rows}),{changes:[{type:'category',id:'옛것',fields:{archived:false}},{type:'card_annotation',id:'8',fields:{tags:['드로우','옛것']}}],refused:[{type:'card_annotation',id:'7',reason:'archived'}]});
  assert.match(refusedText307([{id:'7',reason:'archived'}],()=>'「카드」'),/^「카드」[은는] 함께 보관한 카테고리가 붙어 있던 카드라/);
});

test('307 renaming and tagging, and putting away, are taken back through the whole editor',async t=>{
  const m=await studio307(t,{search:'?section=relics'}),rows=()=>m.store.snapshot().entities,names=rows().filter(item=>item.entity_type==='category'&&!item.content.archived&&!item.localDraft060).map(item=>item.entity_id),card=rows().find(item=>item.entity_type==='card_annotation'&&item.content.tags?.length&&names.includes(item.content.tags[0])),name=card.content.tags[0],other=names.find(item=>!card.content.tags.includes(item)),tags=[...card.content.tags];
  const drafts=m.shell.drafts060;drafts.stage('category',name,{name:`${name} 새`});drafts.stage('card_annotation',card.entity_id,{tags:[...tags,other]});await flush307();await save307(m);assert.deepEqual(content307(m,'card_annotation',card.entity_id).tags,[`${name} 새`,...tags.slice(1),other]);
  await back307(m);assert.equal(m.root.querySelector('.au-toast').hidden,true,m.root.querySelector('.au-toast').textContent);await save307(m);assert.deepEqual(content307(m,'card_annotation',card.entity_id).tags,tags);assert.ok(rows().some(item=>item.entity_type==='category'&&item.entity_id===name&&!item.content.archived));
  drafts.stage('category',other,{archived:true});await flush307();await save307(m);await back307(m);await until307(()=>drafts.summary().items.length===1,'the category did not come back');await save307(m);assert.equal(content307(m,'category',other).archived,false);
});
