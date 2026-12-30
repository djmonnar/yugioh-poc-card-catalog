// 변경 이력: what was saved, by day, with the names, Korean fields and links of the studio. The DB log keeps the new
// values only, so the old ones come from this browser's own record of a save, or from the save before it.
import {compareRows276} from './authoring276-compare.js';
import {deckHref172} from './authoring172-card-decks.js';
import {cardHref198} from './authoring198-card-relations.js';
import {CATALOG_PARAMS170} from './authoring170-catalog.js';
import {fieldLabel307,operationLabel307,sectionLabel307,typeLabel307} from './studio307-labels.js';
import {contentTitle307} from './studio307-values.js';
import {writePlace307,ITEM_TYPES307} from './studio307-place.js';
import {icon307,withIcon307} from './studio307-ui.js';

const list=value=>Array.isArray(value)?value:[],own=(value,key)=>Object.prototype.hasOwnProperty.call(value??{},key),n307=value=>value.toLocaleString('ko-KR'),isCard=type=>String(type).startsWith('card_');
const SINGLE307=new Set(['starter_list','shop_rules','map_rules','meta_score','category_group_order']),SECTIONS307={deck:'decks',chapter_role:'chapters',starter_list:'starters',character:'characters',relic:'relics',event:'events',shop_rules:'shop',map_rules:'map',meta_pack:'packs',meta_score:'balance',category:'categories',category_group:'categories',category_group_order:'categories'};
const ITEMS_SHOWN307=6,CHANGES_SHOWN307=5,NAMES_SHOWN307=8,COMMITS_SHOWN307=10,LOOKUPS307=6,PAGE307=50;

const dayKey=date=>`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
export function dayLabel307(value,now=new Date()){
  const date=new Date(value);if(!Number.isFinite(date.getTime()))return '날짜 없음';
  const yesterday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
  if(dayKey(date)===dayKey(now))return '오늘';if(dayKey(date)===dayKey(yesterday))return '어제';
  return date.toLocaleDateString('ko-KR',{...(date.getFullYear()===now.getFullYear()?{}:{year:'numeric'}),month:'long',day:'numeric',weekday:'long'});
}
const clock307=value=>{const date=new Date(value);return Number.isFinite(date.getTime())?`${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`:'';};

// One press of 저장 can be several revisions. They read as one line of the log: by this browser's own record, or by the
// same person within the same minute.
export function saveBlocks307(rows,saves=[]){
  const mine=new Map(),blocks=[];for(const save of saves)for(const item of save.items)if(Number.isSafeInteger(item.revision))mine.set(item.revision,save);
  for(const row of rows){
    const save=mine.get(row.revision)??null,studio=row.kind==='studio',key=save??(studio?`${row.actor}\n${String(row.created_at).slice(0,16)}`:row),last=blocks.at(-1);
    if(last?.key===key)last.rows.push(row);else blocks.push({key,save,studio,rows:[row],at:row.created_at,actor:row.actor??null});
  }
  for(const block of blocks){
    const items=new Map();
    for(const row of block.rows)for(const change of list(row.items)){
      const type=change.entity_type,id=String(change.entity_id??''),key=isCard(type)?`card\n${id}`:`${type}\n${id}`,known=block.save?.items.find(item=>item.revision===row.revision&&item.type===type&&item.id===id)??null;
      if(!items.has(key))items.set(key,{type,id,parts:[]});items.get(key).parts.push({revision:row.revision,type,id,operation:change.operation,fields:list(change.fields).map(String),known});
    }
    block.items=[...items.values()];
  }
  return blocks;
}
// Where the value before a save can be read: the save before it that set the same field. A change made outside the
// studio in between could have set it too, so the search ends there.
export function earlierSave307(rows,{revision,type,id,field}){
  for(const row of rows){
    if(row.revision>=revision)continue;if(row.kind!=='studio')return null;
    if(list(row.items).some(item=>item.entity_type===type&&String(item.entity_id)===id&&list(item.fields).includes(field)))return row.revision;
  }
  return null;
}
// Two long texts, told by the lines that differ. A first line both share names what is meant.
export function shorten307({label,previous,current}){
  if(previous===undefined||!/\n/.test(previous)||!/\n/.test(current))return {label,previous,current};
  const a=previous.split('\n'),b=current.split('\n'),left=a.filter(line=>!b.includes(line)),right=b.filter(line=>!a.includes(line));
  if(!left.length&&!right.length)return {label,previous,current};
  return {label:a[0]===b[0]?`${label} ${a[0]}`:label,previous:left.join('\n')||'없음',current:right.join('\n')||'없음'};
}

// "4030 가가가 실드" -> the card and its name; a key that names nothing for a person is left out.
export function publicNames307(names,text){
  let more=false;const found=[];
  for(let part of String(names??'').split(', ')){
    if(/\s*…$/.test(part)){more=true;part=part.replace(/\s*…$/,'');}
    const [,id,name='']=/^(\S+)(?:\s+(.+))?$/.exec(part.trim())??[];if(!id||id.startsWith('_'))continue;
    if(/^\d{1,6}$/.test(id)){found.push({type:'card_display',id,name:name||text.card(id)});continue;}
    const deck=/deck-[0-9a-z-]+$/i.exec(id)?.[0],type=deck?'deck':/^character-/.test(id)?'character':null,known=type?text.name(type,deck??id):'';
    const said=name||(type&&known!=='지금 목록에 없는 항목'?known:'');if(said)found.push({type,id:deck??id,name:said});
  }
  return {rows:found.filter((row,i)=>found.findIndex(other=>other.name===row.name)===i),more};
}

export function createHistoryScreen307({document:doc=globalThis.document,el,button,db=null,source=null,saved=null,text,getState,getCards,getHref,open,onReverse=null,onShowCards=null,onError=()=>{},now=()=>new Date()}){
  let owner=null,view=null,rows=[],oldest=null,ended=false,asked=-1,busy=false,failed='',root=null,publicResult=null,publicBusy=false,publicShown=COMMITS_SHOWN307;
  const details=new Map(),opened=new Set(),shownItems=new Set(),shownChanges=new Set(),shownNames=new Set(),reading=new Set(),wrong=new Map();
  let indexed=null,byKey=null,linked=null;
  const state=()=>getState()??{};
  // The saved rows by key, and the few thousand fewer that a value can point to.
  function find(type,id){
    const entities=state().canonicalEntities068??state().entities??[];
    if(entities!==indexed){indexed=entities;byKey=new Map();linked=[];for(const row of entities)if(!row.deleted){byKey.set(`${row.entity_type}\n${row.entity_id}`,row);if(!isCard(row.entity_type))linked.push(row);}}
    return byKey.get(`${type}\n${id}`)??null;
  }
  function reset(){rows=[];oldest=null;ended=false;asked=-1;busy=false;failed='';for(const store of [details,opened,shownItems,shownChanges,shownNames,reading,wrong])store.clear();}

  async function load(before=null){
    if(!db||busy)return;const who=owner;busy=true;failed='';draw();
    try{
      const page=(await db.list(before)).map(row=>({...row,revision:Number(row.revision)}));if(who!==owner)return;
      if(before!==null)rows=[...rows,...page];
      // The newest page again: joined with what is already here, or in its place when something is missing in between.
      else{const newest=rows[0]?.revision??null,joined=newest!==null&&page.some(row=>row.revision===newest);rows=joined?[...page,...rows.filter(row=>row.revision<page.at(-1).revision)]:page;}
      oldest=rows.at(-1)?.revision??null;if(before!==null||rows.length===page.length)ended=page.length<PAGE307;
    }catch(error){if(who===owner)failed=error?.message??'저장 기록을 불러오지 못했습니다.';}
    finally{if(who===owner){busy=false;draw();}}
  }
  function loadPublic(force=false){
    if(!source||publicBusy)return;publicBusy=true;publicResult??=source.peekCommits?.()??null;
    Promise.resolve(source.commits({force})).then(result=>{publicResult=result;},error=>{publicResult={ok:false,message:error?.message};}).finally(()=>{publicBusy=false;draw();});
  }
  const revision307=async revision=>{if(!details.has(revision))details.set(revision,await db.detail(revision));return details.get(revision);};
  const setIn=(revision,part)=>list(details.get(revision)?.changes).find(change=>change.entity_type===part.type&&String(change.entity_id)===part.id)?.fields??null;
  async function read(block){
    const key=block.rows[0].revision,who=owner;if(reading.has(key))return;reading.add(key);wrong.delete(key);draw();
    try{
      for(const row of block.rows)await revision307(row.revision);
      const before=new Set(block.items.flatMap(item=>item.parts).filter(part=>!part.known&&part.operation==='patch').flatMap(part=>part.fields.map(field=>earlierSave307(rows,{...part,field}))).filter(Number.isSafeInteger));
      for(const revision of [...before].slice(0,LOOKUPS307))await revision307(revision);
      if(who===owner)opened.add(key);
    }catch(error){if(who===owner)wrong.set(key,error?.message??'저장 내용을 불러오지 못했습니다.');}
    finally{if(who===owner){reading.delete(key);draw();}}
  }

  // What one part of a save changed: [label, before (when known), after].
  function changesOf(part,writer,read){
    if(part.operation==='delete'||part.operation==='create')return [];
    const after=part.known?.fields??(read?setIn(part.revision,part):null);if(!after)return null;
    const before={...part.known?.before};
    if(!part.known)for(const field of Object.keys(after)){const revision=earlierSave307(rows,{...part,field}),value=revision===null?null:setIn(revision,part);if(own(value,field))before[field]=value[field];}
    const known=Object.keys(after).filter(field=>part.known||own(before,field)),live=find(part.type,part.id)?.content??{};
    const old={...live};for(const field of Object.keys(after))delete old[field];Object.assign(old,before);
    const pairs=known.length?compareRows276({base:[...linked,{entity_type:part.type,entity_id:part.id,content:old}],state:state(),summary:{items:[{type:part.type,id:part.id,operation:'patch',fields:Object.fromEntries(known.map(field=>[field,after[field]]))}]},cards:getCards})[0]?.changes??[]:[];
    return [...pairs.map(shorten307),...Object.keys(after).filter(field=>!known.includes(field)).map(field=>({label:fieldLabel307(field,part.type),current:writer.display(field,after[field],{type:part.type,itemId:part.id})}))];
  }
  const alive=(type,id)=>isCard(type)?getCards().some(card=>String(card.source_id)===id):SINGLE307.has(type)||Boolean(find(type,id));
  function hrefOf(type,id){
    const here=getHref();if(isCard(type)){const url=new URL(cardHref198(here,getCards().find(card=>String(card.source_id)===id)),here);url.searchParams.set('section','cards');return url.pathname+writePlace307(url,'cards').search+url.hash;}
    if(type==='deck')return deckHref172(here,id,CATALOG_PARAMS170);
    const url=new URL(here),section=SECTIONS307[type];for(const key of CATALOG_PARAMS170)url.searchParams.delete(key);url.searchParams.set('section',section);url.hash='';
    writePlace307(url,section,type==='chapter_role'?{zone:id}:ITEM_TYPES307[section]===type?{item:id}:{});return url.pathname+url.search;
  }
  // A real link, so a new tab works too; a plain press opens it in place.
  function link(type,id,name,fields=[]){
    if(!type||!alive(type,id)||!isCard(type)&&!own(SECTIONS307,type))return el('span',name,'s307-log-name');
    const node=el('a',name,'s307-log-name');node.href=hrefOf(type,id);
    node.addEventListener('click',event=>{if((event.button??0)!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();try{open({type,id,fields});}catch(error){onError(error);}});return node;
  }
  function changeLine(change){
    const line=el('div',null,'s307-log-change'),long=[change.previous,change.current].some(value=>String(value??'').includes('\n')||String(value??'').length>28);line.append(el('span',change.label));if(long)line.dataset.long='true';
    const pair=el('p');if(change.previous!==undefined)pair.append(el('del',change.previous),icon307(doc,'next',16));pair.append(el('ins',change.current));line.append(pair);return line;
  }
  const joined=(node,links)=>links.forEach((item,i)=>node.append(...(i?[', ']:[]),item));
  // Items that were changed in the same way (a rarity for ten cards, one trait in five zones) read as one.
  function groupsOf(block,writer){
    const groups=new Map();
    for(const item of block.items){
      const single=SINGLE307.has(item.type),part=item.parts.find(part=>part.operation!=='patch')??item.parts[0],kind=single?'':isCard(item.type)?'카드':typeLabel307(item.type),action=part.operation==='patch'?'':operationLabel307(part.operation),changes=[],names=[];
      for(const row of item.parts){const found=changesOf(row,writer,opened.has(block.rows[0].revision));if(found)changes.push(...found);else names.push(...row.fields.map(field=>fieldLabel307(field,row.type)));}
      const key=JSON.stringify([kind||item.type,action,changes.map(change=>[change.label,change.previous??null,change.current]),names]);if(!groups.has(key))groups.set(key,{key,kind,action,changes,names,items:[]});groups.get(key).items.push(item);
    }
    return [...groups.values()];
  }
  function groupNode(block,{key,kind,action,changes,names,items},writer){
    const node=el('div',null,'s307-log-item'),head=el('p'),mark=`${block.rows[0].revision}\n${key}`,nameOf=item=>{const known=item.parts.find(part=>part.known)?.known;return SINGLE307.has(item.type)?typeLabel307(item.type):!alive(item.type,item.id)&&contentTitle307({...known?.before,...known?.fields},item.type)||writer.name(item.type,item.id);};
    const wide=shownNames.has(mark)||items.length<=NAMES_SHOWN307+1,links=(wide?items:items.slice(0,NAMES_SHOWN307)).map(item=>link(item.type,item.id,nameOf(item),item.parts.flatMap(part=>part.fields)));
    if(links.length>1){const all=el('span');joined(all,links);head.append(all);}else head.append(...links);
    const said=[items.length>1?`${kind} ${n307(items.length)}개`:kind,action].filter(Boolean).join(' ');if(said)head.append(el('small',said));node.append(head);
    if(!wide)node.append(button(`이름 ${n307(items.length-NAMES_SHOWN307)}개 더`,()=>{shownNames.add(mark);draw();},'s307-log-more'));
    const all=shownChanges.has(mark)||changes.length<=CHANGES_SHOWN307+1;node.append(...(all?changes:changes.slice(0,CHANGES_SHOWN307)).map(changeLine));
    if(!all)node.append(button(`변경 ${n307(changes.length-CHANGES_SHOWN307)}개 더`,()=>{shownChanges.add(mark);draw();},'s307-log-more'));
    if(names.length)node.append(el('p',[...new Set(names)].join(', '),'s307-log-fields'));return node;
  }
  function entry(at){const node=el('li',null,'s307-log-save'),time=el('time',clock307(at)),body=el('div',null,'s307-log-body');time.setAttribute('datetime',String(at??''));node.append(time,body);return {node,body};}
  function blockNode(block,writer){
    const {node,body}=entry(block.at),key=block.rows[0].revision;
    if(!block.studio){body.append(el('p','관리 작업으로 반영','s307-log-fields'));return node;}
    if(block.actor&&block.actor!==state().user?.email)body.append(el('p',block.actor,'s307-log-who'));
    const groups=groupsOf(block,writer),all=shownItems.has(key)||groups.length<=ITEMS_SHOWN307+1;body.append(...(all?groups:groups.slice(0,ITEMS_SHOWN307)).map(group=>groupNode(block,group,writer)));
    if(!all)body.append(button(`항목 ${n307(groups.slice(ITEMS_SHOWN307).reduce((sum,group)=>sum+group.items.length,0))}개 더`,()=>{shownItems.add(key);draw();},'s307-log-more'));
    if(!opened.has(key)&&block.items.some(item=>item.parts.some(part=>!part.known&&part.operation==='patch'&&part.fields.length))){
      const more=button(reading.has(key)?'불러오는 중…':'바뀐 값 보기',()=>read(block),'s307-log-more');more.disabled=reading.has(key);if(wrong.has(key))body.append(el('p',wrong.get(key),'au-field-error'));body.append(more);
    }
    if(block.save&&onReverse){const back=withIcon307(doc,button('이 저장 되돌리기',()=>onReverse(block.save),'s307-log-back'),'undo');back.title='이전 값을 저장 전 변경으로 되돌립니다.';node.append(back);}
    return node;
  }
  function days(entries,at,make){
    const box=[];let day=null,ol=null;
    for(const item of entries){const label=dayLabel307(at(item),now());if(label!==day){day=label;const section=el('section',null,'s307-log-day');ol=el('ol');section.append(el('h2',label),ol);box.push(section);}ol.append(make(item));}
    return box;
  }
  const again=run=>button('다시 불러오기',run);
  function drawStudio(){
    const nodes=[];
    if(rows.length){const writer=text();nodes.push(...days(saveBlocks307(rows,saved?.saves(owner)??[]),block=>block.at,block=>blockNode(block,writer)));}
    if(failed)nodes.push(el('p',failed,'s307-log-note au-field-error'),again(()=>load(rows.length?oldest:null)));
    else if(busy&&!rows.length)nodes.push(el('p','저장 기록을 불러오는 중…','s307-log-note'));
    else if(!rows.length)nodes.push(el('p','아직 저장 기록이 없습니다.','s307-log-note'));
    else if(!ended){const more=button(busy?'불러오는 중…':'이전 기록 더 보기',()=>load(oldest));more.disabled=busy;nodes.push(more);}
    return nodes;
  }
  function commitNode(commit,writer){
    const {node,body}=entry(commit.date),sections=commit.sections.filter(row=>row.section!=='revision'&&!(row.label===row.section&&/^game(\/|$)/.test(row.section)));
    const url=commit.parent&&source.links?.compare?source.links.compare(commit.parent,commit.sha):commit.url;
    const item=el('div',null,'s307-log-item');
    for(const section of sections)for(const part of section.parts){
      const {rows:names,more}=publicNames307(part.names,writer);if(!names.length&&/^_\S+$/.test(String(part.names).trim()))continue;
      const line=el('p',null,'s307-log-names'),words=el('span');joined(words,names.map(row=>link(row.type,row.id,row.name)));if(more&&part.count>names.length)words.append(` 외 ${n307(part.count-names.length)}개`);
      line.append(el('small',`${sectionLabel307(section.section,section.label)} ${part.kind} ${n307(part.count)}`),words);item.append(line);
    }
    if(item.children.length)body.append(item);
    if(!body.children.length)body.append(el('p','공통 설정만 바뀌었습니다.','s307-log-fields'));
    const foot=el('div',null,'s307-log-foot');
    if(onShowCards&&commit.sections.some(row=>row.section==='game/catalog'))foot.append(button('바뀐 카드 보기',()=>onShowCards(commit.sha),'s307-log-more'));
    if(url){const raw=el('a','원본 비교');raw.href=url;raw.target='_blank';raw.rel='noopener noreferrer';foot.append(raw);}
    body.append(foot);return node;
  }
  function drawPublic(){
    if(!source)return [el('p','변경 기록을 불러올 연결이 없습니다.','s307-log-note')];
    const nodes=[],result=publicResult;
    if(!result)return [el('p','변경 기록을 불러오는 중…','s307-log-note')];
    if(!result.ok)nodes.push(el('p',result.message??'변경 기록을 불러오지 못했습니다.','s307-log-note au-field-error'));
    else{if(result.stale)nodes.push(el('p',`${result.message} 전에 받은 기록입니다.`,'s307-log-note'));if(!result.commits.length)nodes.push(el('p','아직 기록이 없습니다.','s307-log-note'));const writer=text();nodes.push(...days(result.commits.slice(0,publicShown),commit=>commit.date,commit=>commitNode(commit,writer)));if(result.commits.length>publicShown)nodes.push(button('이전 기록 더 보기',()=>{publicShown+=COMMITS_SHOWN307;draw();}));}
    const foot=el('div',null,'s307-log-end'),more=again(()=>loadPublic(true));more.disabled=publicBusy;foot.append(more);
    if(source.links?.branch){const all=el('a','GitHub에서 전체 기록 보기');all.href=source.links.branch;all.target='_blank';all.rel='noopener noreferrer';foot.append(all);}
    nodes.push(foot);return nodes;
  }
  function draw(){
    if(!root)return;const nodes=[];
    if(db&&state().canEdit){
      const pick=el('div',null,'s307-segment');pick.setAttribute('role','group');pick.setAttribute('aria-label','기록 종류');
      for(const [key,label] of [['studio','제작소 저장'],['public','공개 기록']]){const choice=button(label,()=>{view=key;if(key==='public'&&!publicResult)loadPublic();draw();});choice.setAttribute('aria-pressed',String(view===key));pick.append(choice);}
      nodes.push(pick);
    }
    nodes.push(...(view==='studio'?drawStudio():drawPublic()));root.replaceChildren(...nodes);root.setAttribute('aria-busy',String(view==='studio'?busy:publicBusy));
  }
  return {
    render(host){
      const editor=Boolean(db&&state().canEdit),who=editor?state().user?.id??null:null;if(who!==owner){owner=who;reset();view=null;}
      view=editor?view??'studio':'public';root=el('div',null,'s307-log');host.append(root);draw();
      const revision=state().bootstrap?.project_revision??state().projectRevision??0;
      if(view==='studio'){if(asked!==revision){asked=revision;load(null);}}else if(!publicResult)loadPublic();
    },
    leave(){root=null;}
  };
}
