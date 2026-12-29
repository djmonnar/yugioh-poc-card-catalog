import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuthoringPanels039,normalizeCatalog039} from '../authoring039-panels.js';
import {categoryWrite307,saveRank307,withCategories307} from '../studio307-categories.js';
import {studio307,seed307,flush307,until307,bar307,conflicts307} from './studio307-harness.js';
import {Document041,fixture041,button041,field041,named041} from './authoring041-test-dom.js';

const SUPPORT='category-group-support',RACE='category-group-race',OLD='category-group-old',wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const row=(entity_type,entity_id,content)=>({entity_type,entity_id,version:1,content,state:'saved',issues:[]});
const seeded=change=>seed307(seed=>{
  seed.rows.push(row('category_group',SUPPORT,{name:'지원',categories:['지원-공용','드래곤'],archived:false}),row('category_group',RACE,{name:'종족',categories:['드래곤','전사','마법사'],archived:false}),row('category_group',OLD,{name:'옛 묶음',categories:['기계'],archived:true}),
    row('category_group_order','main',{group_ids:[SUPPORT,OLD,RACE]}),row('category','옛 분류',{name:'옛 분류',archived:true}));change?.(seed);});
const screen=async(t,change)=>studio307(t,{search:'?section=categories',seed:await seeded(change)});
const groups=m=>m.root.querySelectorAll('.s307-group').filter(node=>node.dataset.group!=='loose').sort((a,b)=>a.style.order-b.style.order).map(node=>node.dataset.group);
const group=(m,id)=>m.root.querySelectorAll('.s307-group').find(node=>node.dataset.group===id);
const chips=node=>node.querySelectorAll('.s307-cat').map(chip=>chip.querySelector('span').textContent).filter(name=>name!=='추가');
const expand=async(m,id)=>{group(m,id).querySelector('.s307-group-open').click();await flush307();return group(m,id);};
const sheet=m=>{const box=m.document.querySelector('.s307-sheet');return box?.open?box:null;};
const drafts=m=>Object.fromEntries(m.shell.drafts060.summary().items.map(item=>[`${item.type}:${item.id}`,item.fields]));
const type=async(input,value)=>{input.focus();input.value=value;input.fire('input');await flush307();};
const openGroup=async(m,name)=>{named041(m.root,`${name} 묶음 고치기`).click();await flush307();return sheet(m);};
const openCategory=async(m,id,name)=>{if(!group(m,id).querySelector('.s307-cat-chips'))await expand(m,id);group(m,id).querySelectorAll('.s307-cat').find(chip=>chip.getAttribute('aria-label').startsWith(name+',')).click();await flush307();return sheet(m);};
const undo=async m=>{button041(bar307(m),'되돌리기').click();await flush307();};
const save=async(m,count)=>{const before=m.writes.length;button041(bar307(m),'변경 사항 저장').click();await until307(()=>m.writes.length>=before+count&&!m.shell.drafts060.summary().saving&&!m.store.snapshot().pending,'the drafts are saved');await flush307();return m.writes.slice(before).flatMap(write=>write.changes).map(change=>[change.entity_type,change.entity_id,change.operation,change.fields]);};
const stored=(m,kind,id)=>m.store.snapshot().entities.find(item=>item.entity_type===kind&&item.entity_id===id)?.content;

test('307 categories: groups in the saved order, one line each; what is in no group comes last',async t=>{
  const m=await screen(t);assert.deepEqual(groups(m),[SUPPORT,RACE]);assert.equal(m.root.querySelectorAll('.s307-cat').length,0,'Groups start closed.');
  assert.deepEqual(chips(await expand(m,SUPPORT)),['공용','드래곤'],'The name of the group is not repeated on every category.');assert.deepEqual(chips(await expand(m,'loose')),['기계','융합 소재','의식','함정 견제']);
  const dragons=normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('드래곤')).length,chip=group(m,SUPPORT).querySelectorAll('.s307-cat')[1];assert.equal(chip.querySelector('small').textContent,dragons.toLocaleString('ko-KR'));
  const search=field041(m.root,'카테고리 목록 검색');search.value='마법';search.fire('input');assert.deepEqual(m.root.querySelectorAll('.s307-group').map(node=>node.dataset.group),[RACE]);assert.deepEqual(chips(group(m,RACE)),['마법사']);assert.equal(m.root.querySelectorAll('.s307-grip').length,0,'A filtered list is not put in order.');
  assert.equal(m.writes.length,0);
});

test('307 a new name waits for 저장 through deletions, Korean composition and blur; cards and groups then follow it',async t=>{
  const m=await screen(t),box=await openCategory(m,RACE,'드래곤'),name=field041(box,'카테고리 이름');assert.equal(name.value,'드래곤');
  name.focus();name.fire('compositionstart');name.value='드래고';name.fire('input',{isComposing:true});await flush307();assert.deepEqual(drafts(m),{},'An unfinished syllable is not a name.');
  name.value='드래곤족';name.fire('compositionend');await flush307();assert.deepEqual(drafts(m),{'category:드래곤':{name:'드래곤족'}});assert.equal(name.isConnected,true,'The field being typed in keeps its caret.');
  name.blur();await wait(5);await flush307();assert.equal(m.writes.length,0);sheet(m).close();await flush307();
  assert.deepEqual(chips(group(m,RACE)),['드래곤족','전사','마법사']);assert.deepEqual(chips(await expand(m,SUPPORT)),['공용','드래곤족']);
  const before=normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('드래곤')).length;
  assert.deepEqual(await save(m,1),[['category','드래곤','patch',{name:'드래곤족'}]]);
  assert.equal(normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('드래곤족')).length,before);assert.deepEqual(stored(m,'category_group',RACE).categories,['드래곤족','전사','마법사']);assert.deepEqual(drafts(m),{});
});

test('307 names already taken, put away or empty are refused beside the field and never become a draft',async t=>{
  const m=await screen(t),box=await openCategory(m,RACE,'전사'),name=field041(box,'카테고리 이름'),error=()=>name.closest('.au-field').querySelector('.au-field-error').textContent;
  for(const [value,why] of [['마법사',/같은 이름의 카테고리/],['옛 분류',/보관한 카테고리와 이름이 같습니다/],['  ',/이름을 입력해 주세요/]]){await type(name,value);assert.match(error(),why);assert.deepEqual(drafts(m),{});}
  await type(name,'전사 지원');assert.equal(error(),'');assert.deepEqual(drafts(m),{'category:전사':{name:'전사 지원'}});sheet(m).close();
  const other=await openGroup(m,'지원'),title=field041(other,'묶음 이름');await type(title,' 종 족 ');assert.match(title.closest('.au-field').querySelector('.au-field-error').textContent,/같은 이름의 묶음/);await type(title,'옛 묶음');assert.match(title.closest('.au-field').querySelector('.au-field-error').textContent,/같은 이름의 묶음/);
  assert.equal(drafts(m)[`category_group:${SUPPORT}`],undefined);assert.equal(m.writes.length,0);
});

test('307 a name is as long as the DB allows, also when something else fills the field',async t=>{
  const m=await screen(t);assert.equal(m.store.snapshot().bootstrap.capabilities.entities.category.fields.name.max,40);named041(m.root,'새 카테고리').click();await flush307();const input=field041(sheet(m),'새 카테고리 이름');assert.equal(input.maxLength,40);
  await type(input,'가'.repeat(41));button041(sheet(m),'만들기').click();await flush307();assert.match(sheet(m).querySelector('.au-field-error').textContent,/40자/);assert.deepEqual(drafts(m),{});
  await type(input,'가'.repeat(40));button041(sheet(m),'만들기').click();await flush307();assert.deepEqual(Object.keys(drafts(m)),['category:'+'가'.repeat(40)]);
  const name=field041(await openCategory(m,RACE,'전사'),'카테고리 이름');assert.equal(name.maxLength,40);await type(name,'나'.repeat(41));assert.match(name.closest('.au-field').querySelector('.au-field-error').textContent,/40자/);assert.equal(drafts(m)['category:전사'],undefined);
});

test('307 a new category and its places are one undo step and are written before the cards that use it',async t=>{
  const m=await screen(t);named041(m.root,'새 카테고리').click();await flush307();let box=sheet(m),input=field041(box,'새 카테고리 이름'),make=button041(box,'만들기');assert.equal(make.disabled,true);
  await type(input,'드래곤');make.click();assert.match(box.querySelector('.au-field-error').textContent,/같은 이름/);assert.equal(input.value,'드래곤','The typed name stays to be corrected.');assert.deepEqual(drafts(m),{});
  await type(input,'지원-시험');named041(box,'묶음 지원').click();button041(box,'만들기').click();await flush307();assert.equal(sheet(m),null);
  assert.deepEqual(drafts(m),{'category:지원-시험':{name:'지원-시험'},[`category_group:${SUPPORT}`]:{categories:['지원-공용','드래곤','지원-시험']}});assert.deepEqual(chips(group(m,SUPPORT)),['공용','드래곤','시험']);
  await undo(m);assert.deepEqual(drafts(m),{});named041(m.root,'새 카테고리').click();await flush307();await type(field041(sheet(m),'새 카테고리 이름'),'지원-시험');named041(sheet(m),'묶음 지원').click();button041(sheet(m),'만들기').click();await flush307();
  const card=normalizeCatalog039(m.store.snapshot()).find(item=>item.tags.length&&item.playable),id=String(card.source_id);m.shell.drafts060.stage('category','전사',{name:'전사단'});m.shell.drafts060.stage('card_annotation',id,{tags:[...card.tags,'지원-시험']});await flush307();
  const written=await save(m,4);assert.deepEqual(written.map(([kind,key,operation])=>[kind,key,operation]),[['category','지원-시험','create'],['category_group',SUPPORT,'patch'],['card_annotation',id,'patch'],['category','전사','patch']]);
  assert.ok(stored(m,'card_annotation',id).tags.includes('지원-시험'));assert.deepEqual(stored(m,'category_group',SUPPORT).categories,['지원-공용','드래곤','지원-시험']);
});

test('307 an unsaved category can be taken back, together with every draft that names it',async t=>{
  const m=await screen(t);await expand(m,SUPPORT);named041(m.root,'지원에 새 카테고리 추가').click();await flush307();assert.equal(field041(sheet(m),'새 카테고리 이름').value,'','Only a habit of most categories in the group is filled in.');
  await type(field041(sheet(m),'새 카테고리 이름'),'잘못 만든 이름');button041(sheet(m),'만들기').click();await flush307();
  const card=normalizeCatalog039(m.store.snapshot()).find(item=>item.playable),id=String(card.source_id);m.shell.drafts060.stage('card_annotation',id,{tags:[...card.tags,'잘못 만든 이름']});await flush307();
  const box=await openCategory(m,SUPPORT,'잘못 만든 이름');assert.equal(field041(box,'카테고리 이름'),undefined);button041(box,'만들기 취소').click();await flush307();assert.deepEqual(drafts(m),{});assert.equal(sheet(m),null);assert.equal(m.writes.length,0);
});

test('307 putting a category away names what it costs, waits for 저장 and can be brought back with its cards',async t=>{
  const m=await screen(t),count=normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('마법사')).length,box=await openCategory(m,RACE,'마법사');
  assert.ok(box.textContent.includes(`카드 ${count.toLocaleString('ko-KR')}장에서 이 카테고리가 빠집니다`));button041(box,'카테고리 보관').click();await flush307();
  assert.deepEqual(drafts(m),{'category:마법사':{archived:true}});assert.deepEqual(chips(group(m,RACE)),['드래곤','전사']);named041(m.root,'마법사 복원').click();await flush307();assert.deepEqual(drafts(m),{},'Bringing it back before saving leaves nothing to save.');
  button041(await openCategory(m,RACE,'마법사'),'카테고리 보관').click();await flush307();assert.deepEqual(await save(m,1),[['category','마법사','delete',{}]]);
  await m.store.refresh(true);await flush307();assert.equal(normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('마법사')).length,0);assert.deepEqual(stored(m,'category_group',RACE).categories,['드래곤','전사','마법사'],'A group remembers what was put away.');
  named041(m.root,'마법사 복원').click();await flush307();assert.deepEqual(await save(m,1),[['category','마법사','patch',{archived:false}]]);await m.store.refresh(true);await flush307();assert.equal(normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('마법사')).length,count);
});

test('307 one category in two groups: each group keeps its own list and order',async t=>{
  const m=await screen(t);let box=await openGroup(m,'종족');const inside=()=>sheet(m).querySelectorAll('.s307-sort-row').sort((a,b)=>a.style.order-b.style.order).map(node=>node.querySelector('span:not(.s307-word)')?.textContent??node.children[1].textContent);
  assert.deepEqual(inside(),['드래곤','전사','마법사']);named041(box,'드래곤 빼기').click();await flush307();assert.deepEqual(inside(),['전사','마법사']);assert.deepEqual(drafts(m),{[`category_group:${RACE}`]:{categories:['전사','마법사']}});
  named041(sheet(m),'마법사 순서 옮기기').fire('keydown',{key:'ArrowUp'});await flush307();assert.deepEqual(drafts(m)[`category_group:${RACE}`].categories,['마법사','전사']);
  const search=field041(sheet(m),'묶음에 넣을 카테고리 검색');search.focus();search.value='용';search.fire('input');assert.deepEqual(sheet(m).querySelectorAll('.s307-add').map(node=>node.textContent),['지원-공용']);
  // Safari does not move the focus to a tapped button.
  named041(sheet(m),'지원-공용 넣기').fire('click');await flush307();assert.deepEqual(inside(),['마법사','전사','지원-공용'],'The sheet follows although its search box still holds the focus.');assert.equal(m.document.activeElement.getAttribute('aria-label'),'묶음에 넣을 카테고리 검색');
  assert.equal(drafts(m)[`category_group:${SUPPORT}`],undefined);for(let n=0;n<3;n++)await undo(m);assert.deepEqual(drafts(m),{});
  sheet(m).close();box=await openCategory(m,RACE,'전사');const choice=named041(box,'묶음 지원');assert.equal(choice.getAttribute('aria-pressed'),'false');choice.click();await flush307();assert.equal(named041(sheet(m),'묶음 지원').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await save(m,1),[['category_group',SUPPORT,'patch',{categories:['지원-공용','드래곤','전사']}]]);assert.deepEqual(stored(m,'category_group',RACE).categories,['드래곤','전사','마법사']);
});

test('307 older spellings of one category are one entry and leave a group together',async t=>{
  const m=await screen(t,seed=>{seed.rows.find(item=>item.entity_id===RACE).content.categories=['전사','발동-표시형식 변경','드래곤'];});const old=(await openGroup(m,'종족')).querySelectorAll('.s307-sort-row');assert.equal(old.length,3);
  named041(sheet(m),`${old[1].children[1].textContent} 빼기`).click();await flush307();assert.deepEqual(drafts(m)[`category_group:${RACE}`].categories,['전사','드래곤']);
});

test('307 the order of the groups is one draft; groups put away keep their place in it',async t=>{
  const m=await screen(t),grip=named041(m.root,'종족 순서 옮기기');grip.focus();grip.fire('keydown',{key:'ArrowUp'});await flush307();
  assert.deepEqual(groups(m),[RACE,SUPPORT]);assert.deepEqual(drafts(m),{'category_group_order:main':{group_ids:[RACE,OLD,SUPPORT]}});assert.equal(m.document.activeElement.getAttribute('aria-label'),'종족 순서 옮기기','The next arrow key moves the same group.');
  await undo(m);assert.deepEqual(groups(m),[SUPPORT,RACE]);const box=await openGroup(m,'지원');assert.equal(named041(box,'지원 위로 이동').disabled,true);named041(box,'지원 아래로 이동').click();await flush307();assert.equal(named041(sheet(m),'지원 아래로 이동').disabled,true);sheet(m).close();
  assert.deepEqual(await save(m,1),[['category_group_order','main','patch',{group_ids:[RACE,OLD,SUPPORT]}]]);
  named041(m.root,'옛 묶음 복원').click();await flush307();assert.deepEqual(groups(m),[RACE,OLD,SUPPORT],'It comes back to where it stood.');assert.deepEqual(await save(m,1),[['category_group',OLD,'patch',{archived:false}]]);
});

test('307 a new group opens to be filled, and putting a group away leaves its categories alone',async t=>{
  const m=await screen(t);named041(m.root,'새 묶음').click();await flush307();await type(field041(sheet(m),'새 묶음 이름'),'즐겨 쓰는 것');button041(sheet(m),'만들기').click();await flush307();
  const id=Object.keys(drafts(m))[0].slice('category_group:'.length);assert.match(id,/^category-group-[\da-f-]{36}$/);assert.equal(field041(sheet(m),'묶음 이름').value,'즐겨 쓰는 것');named041(sheet(m),'기계 넣기').click();await flush307();named041(sheet(m),'즐겨 쓰는 것 위로 이동').click();await flush307();sheet(m).close();
  assert.deepEqual(groups(m).indexOf(id),1);const written=await save(m,2);assert.deepEqual(written,[['category_group',id,'create',{name:'즐겨 쓰는 것',categories:['기계'],archived:false}],['category_group_order','main','patch',{group_ids:[SUPPORT,OLD,id,RACE]}]]);
  button041(await openGroup(m,'즐겨 쓰는 것'),'묶음 보관').click();await flush307();assert.deepEqual(groups(m),[SUPPORT,RACE]);assert.ok(chips(await expand(m,'loose')).includes('기계'));assert.deepEqual(await save(m,1),[['category_group',id,'patch',{archived:true}]]);assert.equal(stored(m,'category','기계').archived,false);
});

test('307 a group changed elsewhere meanwhile is a conflict to decide, not something to overwrite',async t=>{
  const m=await screen(t);named041(await openGroup(m,'종족'),'전사 빼기').click();await flush307();sheet(m).close();
  const now=m.store.snapshot(),live=now.entities.find(item=>item.entity_id===RACE);await m.client.rpc('poc_apply_intent039',{p_intent:{schema:1,request_id:'other-tab',expected_project_revision:now.bootstrap.project_revision,changes:[{entity_type:'category_group',entity_id:RACE,expected_entity_version:live.version,operation:'patch',fields:{categories:['드래곤']}}]}});
  await m.store.refresh(true);await flush307();const item=m.shell.drafts060.summary().items[0];assert.deepEqual(item.conflicts.map(field=>field.field??field),['categories']);assert.deepEqual(drafts(m)[`category_group:${RACE}`].categories,['드래곤','마법사'],'The local choice stays until it is decided.');assert.equal(button041(bar307(m),'변경 사항 저장').disabled,true);
  button041(await conflicts307(m),'DB 내용 사용').click();await flush307();assert.deepEqual(drafts(m),{});assert.deepEqual(chips(group(m,RACE).querySelector('.s307-cat-chips')?group(m,RACE):await expand(m,RACE)),['드래곤']);
});

test('307 a refused write returns to the drafts; an unanswered one is asked again with the same request',async t=>{
  const m=await screen(t),rpc=m.client.rpc;let answer=null;m.client.rpc=async(name,args)=>{if(name==='poc_apply_intent039'&&answer){const reply=answer;answer=null;m.writes.push(structuredClone(args.p_intent));return reply;}return rpc(name,args);};
  await type(field041(await openGroup(m,'지원'),'묶음 이름'),'보조');field041(sheet(m),'묶음 이름').blur();sheet(m).close();await wait(5);await flush307();
  answer={error:{code:'P0001',message:'unified039_validation'}};button041(bar307(m),'변경 사항 저장').click();await until307(()=>m.store.phase==='invalid','the refusal arrives');await flush307();
  button041(m.root,'초안으로 돌려 수정').click();await until307(()=>m.store.phase==='ready','the queue is free again');await flush307();assert.deepEqual(drafts(m),{[`category_group:${SUPPORT}`]:{name:'보조'}});assert.equal(field041(sheet(m),'묶음 이름').value,'보조','It opens where the name is corrected.');sheet(m).close();
  answer={error:{code:'57014',message:'canceling statement due to statement timeout'}};m.writes.length=0;button041(bar307(m),'변경 사항 저장').click();await until307(()=>m.store.phase==='error','the answer is missing');await flush307();assert.equal(m.shell.drafts060.summary().submittedCount,1);
  await m.store.retry();await until307(()=>!m.store.snapshot().pending&&!m.shell.drafts060.summary().items.length,'the same request is confirmed');assert.equal(m.writes.length,2);assert.equal(m.writes[0].request_id,m.writes[1].request_id);assert.equal(stored(m,'category_group',SUPPORT).name,'보조');
});

test('307 a refresh in the middle of a tap keeps what is under the finger; a drag is not cut off either',async t=>{
  const m=await screen(t),box=await openCategory(m,RACE,'전사'),choice=named041(box,'묶음 지원');choice.fire('pointerdown',{pointerId:1,button:0,pointerType:'touch'});
  const now=m.store.snapshot(),relic=now.entities.find(item=>item.entity_type==='relic');await m.client.rpc('poc_apply_intent039',{p_intent:{schema:1,request_id:'other-edit',expected_project_revision:now.bootstrap.project_revision,changes:[{entity_type:'relic',entity_id:relic.entity_id,expected_entity_version:relic.version,operation:'patch',fields:{price:7}}]}});
  await m.store.refresh(true);await flush307();assert.equal(choice.isConnected,true);choice.fire('pointerup',{pointerId:1,pointerType:'touch'});choice.click();await flush307();await wait(140);await flush307();assert.equal(named041(sheet(m),'묶음 지원').getAttribute('aria-pressed'),'true');assert.deepEqual(drafts(m)[`category_group:${SUPPORT}`].categories,['지원-공용','드래곤','전사']);assert.equal(m.writes.length,1,'Only the other editor wrote.');
});

test('307 leaving the place closes its sheet; coming back finds the same groups open',async t=>{
  const m=await screen(t);await openCategory(m,RACE,'전사');button041(sheet(m),`카드 ${normalizeCatalog039(m.store.snapshot()).filter(card=>card.tags.includes('전사')).length}장 보기`).click();await flush307();
  assert.equal(sheet(m),null);assert.equal(new URL(m.window.location.href).searchParams.get('section'),'cards');assert.ok(named041(m.root,'카테고리 전사 해제'),'The card list shows this category only.');
  await m.shell.navigate('categories');await flush307();assert.deepEqual(chips(group(m,RACE)),['드래곤','전사','마법사']);
});

test('307 viewers read the categories and open their cards; without the group permission groups are not offered for editing',async t=>{
  const mount=change=>{const document=new Document041(),root=document.createElement('main'),state=fixture041(),writes=[],places=[];document.body.append(root);state.entities.push(row('category','전사',{name:'전사',archived:false}),row('category_group',RACE,{name:'종족',categories:['전사'],archived:false}));change(state);
    const panels=createAuthoringPanels039({document,onChange:(...args)=>writes.push(args),onNavigate:(...args)=>places.push(args),onError:error=>{throw error;}});t.after(()=>panels.destroy());panels.render('categories',root,state);return {document,root,writes,places};};
  const viewer=mount(state=>{state.canEdit=false;});assert.equal(named041(viewer.root,'새 카테고리'),undefined);assert.equal(viewer.root.querySelectorAll('.s307-grip').length,0);viewer.root.querySelector('.s307-group-open').click();viewer.root.querySelector('.s307-cat').click();assert.deepEqual(viewer.places.map(place=>place[0]),['cards']);assert.equal(viewer.writes.length,0);
  const partial=mount(state=>{state.canEdit=true;state.bootstrap.capabilities={entities:{category:{operations:['create','patch','delete'],fields:{name:{type:'text',max:40}}}}};});assert.ok(named041(partial.root,'새 카테고리'));assert.equal(named041(partial.root,'새 묶음'),undefined);assert.equal(named041(partial.root,'종족 묶음 고치기'),undefined);assert.match(partial.root.textContent,/묶음 편집 기능을 불러오지 못했습니다/);
});

test('307 names are text, never markup',async t=>{
  const evil='<img src=x onerror=alert(1)>',m=await screen(t,seed=>{seed.rows.push(row('category',evil,{name:evil,archived:false}));seed.rows.find(item=>item.entity_id===RACE).content.categories.push(evil);});
  assert.ok(chips(await expand(m,RACE)).includes(evil));assert.equal(m.root.querySelector('.s307-cats').querySelectorAll('img').length,0);
});

test('307 a card tagged with a renamed draft keeps the name the DB knows; saving one card takes its new category along',async t=>{
  const m=await screen(t);await type(field041(await openCategory(m,RACE,'전사'),'카테고리 이름'),'전사단');field041(sheet(m),'카테고리 이름').blur();sheet(m).close();await wait(5);await flush307();await m.shell.navigate('cards');await flush307();
  const card=normalizeCatalog039(m.store.snapshot()).find(item=>item.playable&&!item.tags.length),id=String(card.source_id),search=field041(m.root,'카드 검색');search.value=card.name_ko;search.fire('input');await wait(30);named041(m.root,`${card.name_ko} 카드 정보`).click();await flush307();
  const dialog=()=>m.document.querySelector('.au-card-dialog'),tick=async name=>{const box=field041(dialog(),name);assert.ok(box,name);box.checked=true;box.fire('change');await flush307();};await tick('전사단');assert.deepEqual(drafts(m)[`card_annotation:${id}`],{tags:['전사']});
  m.shell.drafts060.stage('category','새로운 것',{name:'새로운 것'},{operation:'create'});await flush307();await tick('새로운 것');button041(dialog(),'이 카드 저장').click();await until307(()=>m.writes.length>=2&&!m.shell.drafts060.summary().saving,'the card is saved');
  assert.deepEqual(m.writes.flatMap(write=>write.changes).map(change=>[change.entity_type,change.entity_id,change.operation]),[['category','새로운 것','create'],['card_annotation',id,'patch']]);await flush307();assert.deepEqual(drafts(m),{'category:전사':{name:'전사단'}},'The rename still waits.');
});

const elsewhere=async(m,entity_type,entity_id,fields,request_id='other-editor')=>{const now=m.store.snapshot(),row=now.entities.find(item=>item.entity_type===entity_type&&item.entity_id===entity_id);await m.client.rpc('poc_apply_intent039',{p_intent:{schema:1,request_id,expected_project_revision:now.bootstrap.project_revision,changes:[{entity_type,entity_id,expected_entity_version:row.version,operation:'patch',fields}]}});m.writes.pop();await m.store.refresh(true);await flush307();};
const relic=m=>m.store.snapshot().entities.find(item=>item.entity_type==='relic').entity_id;

test('307 a refresh while a new name is being composed keeps the field, its text and the open groups',async t=>{
  const m=await screen(t);await expand(m,RACE);named041(m.root,'새 카테고리').click();await flush307();const input=field041(sheet(m),'새 카테고리 이름');input.focus();input.fire('compositionstart');input.value='새 분류';input.fire('input',{isComposing:true});
  await elsewhere(m,'relic',relic(m),{price:7});assert.equal(field041(sheet(m),'새 카테고리 이름'),input);assert.equal(m.document.activeElement,input);
  input.fire('compositionend');input.blur();await wait(20);await flush307();assert.equal(field041(sheet(m),'새 카테고리 이름').value,'새 분류');assert.equal(chips(group(m,RACE)).length,3);assert.deepEqual(drafts(m),{});assert.equal(m.writes.length,0);
});

test('307 the search inside a group keeps its composition and never hides or resets the saved order',async t=>{
  const m=await screen(t),box=await openGroup(m,'종족'),search=field041(box,'묶음에 넣을 카테고리 검색');search.focus();search.fire('compositionstart');search.value='기계';search.setSelectionRange(2,2);search.fire('input',{isComposing:true});
  await elsewhere(m,'relic',relic(m),{price:7});assert.equal(field041(sheet(m),'묶음에 넣을 카테고리 검색'),search);assert.equal(search.selectionStart,2);assert.equal(sheet(m).querySelectorAll('.s307-sort-row').length,3);search.fire('compositionend');
  named041(sheet(m),'기계 넣기').fire('click');await flush307();assert.deepEqual(drafts(m)[`category_group:${RACE}`].categories,['드래곤','전사','마법사','기계']);
});

test('307 staging and saving keep the place on the page and the groups that were open',async t=>{
  const m=await screen(t);await expand(m,RACE);await expand(m,SUPPORT);m.window.scrollY=640;named041(m.root,'새 카테고리').click();await flush307();await type(field041(sheet(m),'새 카테고리 이름'),'자리 확인');named041(sheet(m),'묶음 종족').click();button041(sheet(m),'만들기').click();await flush307();
  assert.equal(m.window.scrollY,640);assert.deepEqual([RACE,SUPPORT].map(id=>chips(group(m,id)).length),[4,2]);await save(m,2);assert.equal(m.window.scrollY,640);assert.deepEqual([RACE,SUPPORT].map(id=>chips(group(m,id)).length),[4,2]);
});

test('307 a cancelled tap lets the waiting refresh through without choosing anything',async t=>{
  const m=await screen(t),box=await openCategory(m,RACE,'전사'),choice=named041(box,'묶음 지원');choice.fire('pointerdown',{pointerId:2,button:0,pointerType:'touch'});
  await elsewhere(m,'category_group',SUPPORT,{name:'도움'});assert.equal(choice.isConnected,true);choice.fire('pointercancel',{pointerId:2,pointerType:'touch'});await wait(140);await flush307();
  assert.equal(choice.isConnected,false);assert.equal(named041(sheet(m),'묶음 도움').getAttribute('aria-pressed'),'false');assert.deepEqual(drafts(m),{});assert.equal(m.writes.length,0);
});

test('307 going elsewhere supersedes a waiting refresh; an old finger does not bring the place back',async t=>{
  const m=await screen(t),box=await openCategory(m,RACE,'전사'),choice=named041(box,'묶음 지원');choice.fire('pointerdown',{pointerId:3,button:0,pointerType:'touch'});await elsewhere(m,'relic',relic(m),{price:7});
  await m.shell.navigate('decks');await flush307();assert.equal(sheet(m),null);assert.equal(m.root.querySelector('.s307-cats'),null);m.document.fire('pointercancel',{pointerId:3,pointerType:'touch'});await wait(140);await flush307();
  assert.equal(m.root.querySelector('.s307-cats'),null);assert.equal(sheet(m),null);assert.deepEqual(drafts(m),{});assert.equal(m.writes.length,0);
});

test('307 another account finds neither the typed name nor the drafts of the one before',async t=>{
  const m=await screen(t);named041(await openGroup(m,'종족'),'전사 빼기').click();await flush307();sheet(m).close();named041(m.root,'새 카테고리').click();await flush307();await type(field041(sheet(m),'새 카테고리 이름'),'이전 계정의 이름');
  await m.store.acceptSession({user:{id:'another-editor'}});await flush307();await until307(()=>m.root.querySelector('.s307-cats'),'the new account sees the place');
  assert.equal(sheet(m),null);assert.deepEqual(drafts(m),{});assert.equal(m.root.textContent.includes('이전 계정의 이름'),false);named041(m.root,'새 카테고리').click();await flush307();assert.equal(field041(sheet(m),'새 카테고리 이름').value,'');assert.equal(m.writes.length,0);
});

test('307 only the field that was changed is sent: a name from elsewhere stays, a newer version alone is no conflict',async t=>{
  const m=await screen(t);named041(await openGroup(m,'종족'),'전사 빼기').click();await flush307();sheet(m).close();await elsewhere(m,'category_group',RACE,{name:'겨레'});
  assert.deepEqual(m.shell.drafts060.summary().items[0].conflicts,[]);assert.ok(group(m,RACE).textContent.includes('겨레'));assert.deepEqual(await save(m,1),[['category_group',RACE,'patch',{categories:['드래곤','마법사']}]]);assert.deepEqual([stored(m,'category_group',RACE).name,stored(m,'category_group',RACE).categories],['겨레',['드래곤','마법사']]);
});

test('307 one save after another keeps every choice',async t=>{
  const m=await screen(t);for(const [name,list] of [['기계',['드래곤','전사','마법사','기계']],['의식',['드래곤','전사','마법사','기계','의식']]]){named041(await openGroup(m,'종족'),`${name} 넣기`).click();await flush307();sheet(m).close();assert.deepEqual(await save(m,1),[['category_group',RACE,'patch',{categories:list}]]);}
  await m.store.refresh(true);await flush307();assert.deepEqual(stored(m,'category_group',RACE).categories,['드래곤','전사','마법사','기계','의식']);assert.deepEqual(drafts(m),{});
});

test('307 what is written first, and how the store wants it',()=>{
  const items=[['category','patch',{name:'나'}],['category','patch',{archived:true}],['card_annotation','patch',{tags:[]}],['category_group_order','patch',{}],['category_group','create',{}],['category','patch',{archived:false}],['category','create',{name:'가'}]].map(([type,operation,fields])=>({type,operation,fields}));
  assert.deepEqual(items.map(saveRank307),[6,5,3,2,1,0,0]);
  assert.deepEqual(categoryWrite307('category',{archived:true},{operation:'patch'}),{fields:{},options:{operation:'delete'}});assert.deepEqual(categoryWrite307('category',{archived:false},{operation:'patch'}),{fields:{archived:false},options:{operation:'patch'}});
  assert.deepEqual(categoryWrite307('category_group_order',{group_ids:['a','gone','b']},{},{groups:['a','b']}),{fields:{group_ids:['a','b']},options:{operation:'patch'}});
  const drafts=[{type:'card_annotation',id:'1',fields:{tags:['새것','헌것']}},{type:'category',id:'새것',operation:'create',fields:{name:'새것'}},{type:'category',id:'헌것',operation:'patch',fields:{name:'이름'}}];assert.deepEqual(withCategories307([{type:'card_annotation',id:'1'}],drafts).map(key=>key.id),['1','새것']);
});
