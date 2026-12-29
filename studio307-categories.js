// Categories and their groups in one list. Names, membership, order and putting away are ordinary drafts:
// the common save bar saves, compares and undoes them with everything else.
import {effectiveCategoryGroupOrder056,categoryGroupOrderIds056} from './authoring056-group-order.js?v=20261031-056';
import {canonicalPositionCategory212} from './authoring131-category-aliases.js?v=20261126-position-taxonomy212';
import {icon307,withIcon307} from './studio307-ui.js';
import {sortable307,moveItem307} from './studio307-sort.js';

const MAX_GROUPS=64,n307=value=>value.toLocaleString('ko-KR');
const fold307=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s+/g,'');

// What must be written before what: a new category before the cards and groups that name it, renames and
// putting away last, because the DB then follows every reference by itself.
export function saveRank307(record){
  if(record.type==='category')return record.operation==='create'||record.fields?.archived===false?0:record.fields?.archived===true?5:6;
  return record.type==='category_group'?1:record.type==='category_group_order'?2:3;
}
// Saving one card or one group also saves the unsaved categories it names.
export function withCategories307(keys,items){
  const chosen=[...keys],has=key=>chosen.some(row=>row.type===key.type&&row.id===key.id);
  for(const key of keys){
    const item=items.find(row=>row.type===key.type&&row.id===key.id),names=key.type==='card_annotation'?item?.fields?.tags:key.type==='category_group'?item?.fields?.categories:null;
    for(const name of names??[])for(const row of items)if(row.type==='category'&&row.id===name&&(row.operation==='create'||row.fields?.archived===false)&&!has(row))chosen.push({type:row.type,id:row.id});
  }
  return chosen;
}
// The store writes these kinds in its own way: putting a category away is its delete operation.
export function categoryWrite307(type,fields,options,{groups=[]}={}){
  if(type==='category'&&fields?.archived===true)return {fields:{},options:{...options,operation:'delete'}};
  if(type==='category_group_order'){const known=new Set(groups);return {fields:{group_ids:(fields.group_ids??[]).filter(id=>known.has(id))},options:{...options,operation:'patch'}};}
  return {fields,options};
}

export function createCategoriesScreen307(kit){
  const {document:doc,el,button,sheet,onError}=kit;
  const open=new Set();let query='',owner=null,creating=null,redraw=null,archiveOpen=false;
  const mine=key=>typeof key==='string'&&/^(category|group|new-category|new-group):?/.test(key);
  const groups=()=>effectiveCategoryGroupOrder056(kit.groups(),kit.order()?.content?.group_ids??[]);
  const active=()=>groups().filter(row=>!row.content.archived);
  const rows=()=>kit.categories();
  // A group keeps the names the DB knows; a renamed draft is still found by its old name.
  function finder(){const map=new Map();for(const row of rows())for(const key of [row.name,row.id,...(row.aliases??[])])if(key&&!map.has(key))map.set(key,row);return reference=>map.get(reference)??map.get(canonicalPositionCategory212(reference))??null;}
  // Older spellings of one category may stand side by side in a group; they are one entry here and move together.
  function members(group){
    const find=finder(),found=new Map();
    for(const reference of group.content.categories??[]){const row=find(reference),key=row?.id??reference;if(found.has(key))found.get(key).references.push(reference);else found.set(key,{reference,references:[reference],row});}
    return [...found.values()];
  }
  const short=(name,group)=>group&&name.startsWith(`${group.content.name}-`)&&name.length>group.content.name.length+1?name.slice(group.content.name.length+1):name;
  const stageGroup=(group,fields)=>kit.stage('category_group',group.entity_id,fields);
  const include=(group,row,on)=>stageGroup(group,{categories:on?[...(group.content.categories??[]).filter(name=>finder()(name)!==row),kit.stored(row)]:(group.content.categories??[]).filter(name=>finder()(name)?.id!==row.id)});
  const orderIds=()=>categoryGroupOrderIds056(kit.groups(),kit.order()?.content?.group_ids??[]);
  function moveGroups(next){
    // Archived groups keep their slot, so bringing one back does not shuffle the rest.
    const shown=new Set(next);let index=0;const ids=orderIds().map(id=>shown.has(id)?next[index++]:id);
    return kit.stage('category_group_order','main',{group_ids:ids});
  }
  const dot=()=>{const mark=el('i',null,'s307-draft-dot');mark.setAttribute('role','img');mark.setAttribute('aria-label','저장 전');return mark;};
  const grip=(label,key)=>{const handle=button('',()=>{},'s307-plain s307-grip');withIcon307(doc,handle,'grip',label);handle.dataset.editKey=key;handle.disabled=!kit.canEdit();return handle;};
  const section=(title,count)=>{const head=el('h3',`${title} `);if(count!=null)head.append(el('small',n307(count)+'개'));return head;};

  function checkName(value,row){
    const name=canonicalPositionCategory212(String(value).trim());if(!name)throw Error('카테고리 이름을 입력해 주세요.');if(name.length>kit.nameLimit())throw Error(`카테고리 이름은 ${kit.nameLimit()}자까지 쓸 수 있습니다.`);
    const taken=rows().find(other=>other.id!==row?.id&&(other.name===name||other.id===name));
    if(taken)throw Error(taken.archived?'보관한 카테고리와 이름이 같습니다. 보관한 항목에서 복원해 주세요.':'같은 이름의 카테고리가 있습니다.');return name;
  }
  function checkGroupName(value,group){
    const name=String(value).trim();if(!name||name.length>40||/[\u0000-\u001f\u007f]/.test(name))throw Error('묶음 이름은 1~40자로 입력해 주세요.');
    if(kit.groups().some(other=>other.entity_id!==group?.entity_id&&fold307(other.content.name)===fold307(name)))throw Error('같은 이름의 묶음이 있습니다. 다른 이름을 입력해 주세요.');return name;
  }

  // ---- one category
  function openCategory(id){sheet.open({key:`category:${id}`,title:'카테고리',render:body=>{
    const row=rows().find(item=>item.id===id);if(!row){body.append(el('p','저장한 뒤 이름이 바뀌었거나 보관한 카테고리입니다.','au-hint'));return;}
    const count=kit.counts().get(row.name)??0;
    if(row.created)body.append(el('p',row.name,'s307-sheet-name'));
    else body.append(kit.field('카테고리 이름',row.name,{type:'string',minLength:1,maxLength:kit.nameLimit()},value=>kit.stage('category',id,{name:checkName(value,row)}),`category.${id}.name`));
    if(count){const show=button(`카드 ${n307(count)}장 보기`,()=>{sheet.close();return kit.openCards(row.name);},'s307-sheet-link');body.append(show);}
    if(kit.canGroup()){
      const box=el('fieldset',null,'s307-facet');box.append(el('legend','들어갈 묶음'));const choices=el('div',null,'s307-choices');
      for(const group of active()){const on=members(group).some(item=>item.row?.id===id),choice=button(group.content.name,()=>include(group,row,!on),'s307-choice');choice.setAttribute('aria-pressed',String(on));choice.setAttribute('aria-label',`묶음 ${group.content.name}`);choice.dataset.editKey=`category.${id}.group.${group.entity_id}`;choices.append(choice);}
      if(!choices.children.length)choices.append(el('p','아직 만든 묶음이 없습니다.','au-hint'));box.append(choices);body.append(box);
    }
    const end=el('div',null,'s307-sheet-end');
    if(row.created)end.append(button('만들기 취소',()=>{sheet.close();return dropCategory(row);},'s307-danger'));
    else{end.append(button('카테고리 보관',()=>{sheet.close();return kit.stage('category',id,{name:kit.stored(row),archived:true});},'s307-danger'),el('p',count?`저장하면 카드 ${n307(count)}장에서 이 카테고리가 빠집니다. 복원하면 다시 붙습니다.`:'복원하면 다시 쓸 수 있습니다.','au-hint'));}
    body.append(end);
  }});}
  function dropCategory(row){return kit.group(()=>{for(const group of kit.groups())if((group.content.categories??[]).includes(row.id))stageGroup(group,{categories:group.content.categories.filter(name=>name!==row.id)});kit.untag(row.id);kit.cancel([{type:'category',id:row.id}]);});}

  // ---- one group
  function openGroup(id){let find='';sheet.open({key:`group:${id}`,title:'묶음',render:body=>{
    const group=kit.groups().find(row=>row.entity_id===id);if(!group){body.append(el('p','목록에 없는 묶음입니다.','au-hint'));return;}
    const list=active(),at=list.findIndex(row=>row.entity_id===id),name=group.content.name,move=(label,delta)=>{const node=button(label,()=>moveGroups(moveItem307(list.map(row=>row.entity_id),id,list[at+delta].entity_id,delta>0)),'s307-step');node.disabled=!list[at+delta];node.setAttribute('aria-label',`${name} ${label} 이동`);node.dataset.editKey=`group.${id}.${delta}`;return node;};
    body.append(kit.field('묶음 이름',name,{type:'string',minLength:1,maxLength:40},value=>stageGroup(group,{name:checkGroupName(value,group)}),`group.${id}.name`));
    if(kit.canOrder()){const steps=el('div',null,'s307-steps');steps.append(el('span',`${list.length}개 중 ${at+1}번째`),move('위로',-1),move('아래로',1));body.append(steps);}
    const inside=members(group),box=el('ol',null,'s307-sort-list'),items=new Map();box.setAttribute('aria-label','묶음에 든 카테고리 순서');body.append(section('카테고리',inside.length));
    for(const {reference,references,row} of inside){
      const label=row?.name??reference,item=el('li',null,'s307-sort-row'),handle=grip(`${label} 순서 옮기기`,`group.${id}.member.${reference}`),out=button('',()=>stageGroup(group,{categories:group.content.categories.filter(value=>!references.includes(value))}),'s307-plain');
      withIcon307(doc,out,'close',`${label} 빼기`);item.append(handle,el('span',short(label,group)),el('small',!row||row.archived?'보관됨':n307(kit.counts().get(row.name)??0)+'장'),out);items.set(reference,{item,grip:handle});box.append(item);
    }
    const search=el('input'),found=el('div',null,'s307-add-list');search.type='search';search.placeholder='넣을 카테고리 찾기';search.value=find;search.setAttribute('aria-label','묶음에 넣을 카테고리 검색');search.dataset.editKey=`group.${id}.search`;kit.bind(search);
    const draw=()=>{
      const held=new Set(inside.map(item=>item.row?.id)),word=fold307(find),loose=looseIds(),free=rows().filter(row=>!row.archived&&!held.has(row.id)&&(word?fold307(row.name).includes(word):loose.has(row.id))),shown=free.slice(0,40);
      found.replaceChildren(...shown.map(row=>{const add=button(row.name,()=>include(group,row,true),'s307-add');withIcon307(doc,add,'plus',row.name);add.setAttribute('aria-label',`${row.name} 넣기`);return add;}));
      if(!shown.length&&word)found.append(el('p','맞는 카테고리가 없습니다.','au-hint'));else if(free.length>shown.length)found.append(el('p',`${n307(free.length-shown.length)}개 더 있습니다. 이름으로 찾아 주세요.`,'au-hint'));
    };
    search.oninput=search.oncompositionend=search.onsearch=()=>{find=search.value;draw();};draw();body.append(search,found);
    if(inside.length){body.append(box);sortable307({rows:items,order:inside.map(item=>item.reference),onMove:next=>stageGroup(group,{categories:next.flatMap(value=>inside.find(item=>item.reference===value).references)}),scroller:()=>sheet.root?.querySelector('.s307-sheet-body')});}
    const end=el('div',null,'s307-sheet-end');
    if(kit.created('category_group',id))end.append(button('만들기 취소',()=>{sheet.close();return kit.group(()=>{const order=kit.order();if(kit.drafted('category_group_order','main')&&order?.content.group_ids.includes(id))kit.stage('category_group_order','main',{group_ids:order.content.group_ids.filter(value=>value!==id)});kit.cancel([{type:'category_group',id}]);});},'s307-danger'));
    else end.append(button('묶음 보관',()=>{sheet.close();return stageGroup(group,{archived:true});},'s307-danger'),el('p','카테고리와 카드의 분류는 그대로 남습니다.','au-hint'));
    body.append(end);
  }});}
  function looseIds(){const held=new Set(active().flatMap(group=>members(group).map(item=>item.row?.id)));return new Set(rows().filter(row=>!row.archived&&!held.has(row.id)).map(row=>row.id));}

  // ---- something new
  function openNew(kind,groupId=null){
    const group=groupId&&active().find(row=>row.entity_id===groupId),names=group?members(group).map(item=>item.row?.name??''):[];
    // Most groups name their categories "묶음-이름"; the first half is filled in where that is the habit.
    creating={name:group&&names.filter(name=>name.startsWith(`${group.content.name}-`)).length*2>names.length?`${group.content.name}-`:'',groups:new Set(group?[groupId]:[]),error:''};
    const category=kind==='category';
    sheet.open({key:`new-${kind}`,title:category?'새 카테고리':'새 묶음',focus:'input',render:(body,foot)=>{
      const wrap=el('label',null,'au-field'),input=el('input'),error=el('p',creating.error,'au-field-error');input.type='text';input.maxLength=category?kit.nameLimit():40;input.value=creating.name;input.placeholder=category?'예: 지원-드래곤족':'예: 지원';input.setAttribute('aria-label',category?'새 카테고리 이름':'새 묶음 이름');input.dataset.editKey=`new-${kind}.name`;kit.bind(input);error.setAttribute('role','alert');
      wrap.append(el('span','이름'),input);body.append(wrap,error);
      if(category&&kit.canGroup()&&active().length){
        const box=el('fieldset',null,'s307-facet'),choices=el('div',null,'s307-choices');box.append(el('legend','들어갈 묶음'),choices);
        for(const row of active()){const choice=button(row.content.name,()=>{if(!creating.groups.delete(row.entity_id))creating.groups.add(row.entity_id);choice.setAttribute('aria-pressed',String(creating.groups.has(row.entity_id)));},'s307-choice');choice.setAttribute('aria-pressed',String(creating.groups.has(row.entity_id)));choice.setAttribute('aria-label',`묶음 ${row.content.name}`);choices.append(choice);}
        body.append(box);
      }
      const make=button('만들기',()=>{try{if(category)createCategory(input.value);else createGroup(input.value);}catch(failure){creating.error=failure.message;error.textContent=failure.message;input.focus?.({preventScroll:true});}},'au-primary'),sync=()=>{creating.name=input.value;creating.error=error.textContent='';make.disabled=!input.value.trim();};
      input.oninput=input.oncompositionend=sync;input.onkeydown=event=>{if(event.key==='Enter'&&!event.isComposing&&!make.disabled){event.preventDefault();make.click();}};make.disabled=!input.value.trim();foot.append(make);
    }});
  }
  function createCategory(value){
    const name=checkName(value,null);
    kit.group(()=>{kit.stage('category',name,{name},'create');for(const id of creating.groups){const group=kit.groups().find(row=>row.entity_id===id);if(group){stageGroup(group,{categories:[...(group.content.categories??[]),name]});open.add(id);}}});
    if(!creating.groups.size)open.add('loose');creating=null;sheet.close();
  }
  function createGroup(value){
    const name=checkGroupName(value,null);if(kit.groups().length>=MAX_GROUPS)throw Error(`묶음은 보관한 항목을 포함해 ${MAX_GROUPS}개까지 만들 수 있습니다.`);
    const id=kit.newId();kit.stage('category_group',id,{name,categories:[],archived:false},'create');creating=null;open.add(id);openGroup(id);
  }

  // ---- the list
  function chip(row,group){
    const count=kit.counts().get(row.name)??0,node=button('',()=>kit.canEdit()?openCategory(row.id):kit.openCards(row.name),'s307-cat');node.append(el('span',short(row.name,group)),el('small',n307(count)));if(row.draft)node.append(dot());
    node.setAttribute('aria-label',`${row.name}, 카드 ${n307(count)}장${row.draft?', 저장 전':''}`);node.dataset.editKey=`categories.${group?.entity_id??'loose'}.${row.id}`;return node;
  }
  function render(host){
    if(owner!==kit.owner()){if(owner!==null&&mine(sheet.key))sheet.close();owner=kit.owner();open.clear();query='';creating=null;}
    const editable=kit.canEdit(),canGroup=kit.canGroup(),canOrder=kit.canOrder(),page=el('div',null,'s307-cats'),bar=el('div',null,'s307-find'),box=el('div',null,'s307-find-box'),search=el('input'),list=el('ol',null,'s307-groups');
    search.type='search';search.placeholder='카테고리 찾기';search.value=query;search.setAttribute('aria-label','카테고리 목록 검색');search.dataset.editKey='categories.search';kit.bind(search);box.append(icon307(doc,'search',20),search);bar.append(box);
    if(editable){const add=button('카테고리',()=>openNew('category'),'s307-tool s307-new');withIcon307(doc,add,'plus','카테고리');add.setAttribute('aria-label','새 카테고리');bar.append(add);if(canGroup){const more=button('묶음',()=>openNew('group'),'s307-tool s307-new');withIcon307(doc,more,'plus','묶음');more.setAttribute('aria-label','새 묶음');more.disabled=kit.groups().length>=MAX_GROUPS;bar.append(more);}}
    page.append(bar);if(editable&&!canGroup)page.append(el('p','묶음 편집 기능을 불러오지 못했습니다. 화면을 새로고침해 주세요.','au-hint'));
    list.setAttribute('aria-label','카테고리 묶음');page.append(list);
    const draw=()=>{
      const word=fold307(query),shown=active(),loose=looseIds(),items=new Map();list.replaceChildren();
      const add=(group,cats)=>{
        const id=group?.entity_id??'loose',label=group?.content.name??'묶음 없음',hit=word&&fold307(label).includes(word),found=word&&!hit?cats.filter(row=>[row.name,...(row.aliases??[])].some(name=>fold307(name).includes(word))):cats;if(word&&!hit&&!found.length)return;
        const item=el('li',null,'s307-group'),head=el('div',null,'s307-group-head'),toggle=button('',()=>{if(!open.delete(id))open.add(id);draw();[...list.querySelectorAll('[data-edit-key]')].find(node=>node.dataset.editKey===`categories.${id}.open`)?.focus({preventScroll:true});},'s307-group-open'),shownNow=Boolean(word)||open.has(id);item.dataset.group=id;
        toggle.append(el('span',label),el('small',n307(cats.length)));if(group?.localDraft060)toggle.append(dot());toggle.setAttribute('aria-expanded',String(shownNow));toggle.dataset.editKey=`categories.${id}.open`;
        if(group&&canOrder&&editable&&!word){const handle=grip(`${label} 순서 옮기기`,`categories.${id}.grip`);head.append(handle);items.set(id,{item,grip:handle});}
        head.append(toggle);if(group&&canGroup&&editable){const edit=button('',()=>openGroup(id),'s307-plain');withIcon307(doc,edit,'edit',`${label} 묶음 고치기`);head.append(edit);}
        item.append(head);
        if(shownNow){const chips=el('div',null,'s307-cat-chips');chips.append(...found.map(row=>chip(row,group)));if(editable&&!word){const more=button('새 카테고리',()=>openNew('category',group?id:null),'s307-cat s307-cat-new');withIcon307(doc,more,'plus','추가');more.setAttribute('aria-label',`${label}에 새 카테고리 추가`);chips.append(more);}item.append(chips);}
        list.append(item);
      };
      for(const group of shown)add(group,members(group).map(item=>item.row).filter(row=>row&&!row.archived));
      const rest=rows().filter(row=>loose.has(row.id)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));if(rest.length)add(null,rest);
      if(!list.children.length)list.append(el('li',word?'맞는 카테고리가 없습니다.':'아직 만든 카테고리가 없습니다.','au-hint'));
      // 묶음 없음 stays last whatever the order becomes.
      for(const item of list.children)if(item.dataset.group==='loose')item.style.order='999';
      if(items.size)sortable307({rows:items,order:[...items.keys()],onMove:ids=>moveGroups(ids),scroller:()=>doc.scrollingElement});
    };
    search.oninput=search.oncompositionend=search.onsearch=()=>{query=search.value;draw();};draw();redraw=draw;
    const away=[...groups().filter(row=>row.content.archived).map(row=>[row.content.name,'묶음',()=>stageGroup(row,{archived:false})]),...rows().filter(row=>row.archived).map(row=>[row.name,'카테고리',()=>kit.stage('category',row.id,{archived:false})])];
    if(away.length&&editable){
      const box=el('details',null,'s307-fold s307-away'),head=el('summary','보관한 항목 ');head.append(el('small',n307(away.length)+'개'));box.append(head);box.open=archiveOpen;box.ontoggle=()=>{archiveOpen=box.open;};
      for(const [name,kind,restore] of away){const line=el('div',null,'s307-away-row'),back=button('복원',restore);back.setAttribute('aria-label',`${name} 복원`);line.append(el('span',name),el('small',kind),back);box.append(line);}page.append(box);
    }
    host.append(page);if(mine(sheet.key)&&!sheet.key.startsWith('new-'))sheet.refresh();
  }
  return {render,
    // While a search box keeps the focus the page is not rebuilt; its list and the open sheet still follow every change.
    refresh(){
      const at=doc.activeElement;if(kit.busy(at)||at?.tagName==='INPUT'&&!['search','checkbox'].includes(at.type))return;
      redraw?.();if(mine(sheet.key)&&!sheet.key.startsWith('new-'))sheet.refresh();
    },
    open(type,id){if(type==='category_group')openGroup(id);else if(type==='category')openCategory(id);},leave(){redraw=null;if(mine(sheet.key))sheet.close();}};
}
