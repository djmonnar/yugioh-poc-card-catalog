import {AUTHORING_SECTIONS039,createAuthoringPanels039,entities039,normalizeCatalog039} from './authoring039-panels.js?v=20261110-101';
import {createAuthoringDrafts060} from './authoring060-drafts.js?v=20261103-071';
import {completeCharacterTraits065} from './authoring065-errors.js?v=20261101-065';
import {completeMapPatch307} from './authoring052-map.js?v=20261030-052';
import {validateAuthoringChange066} from './authoring066-validation.js?v=20261101-066';
import {createDraftCheck307,createTyped307,itemKey307,waitingItems307} from './studio307-check.js';
import {createSaveBar307} from './studio307-savebar.js';
import {changeUnits307,savePlan307} from './studio307-save-plan.js';
import {createSavedLog307,refusedText307,reverseSave307} from './studio307-undo-save.js';
import {draftScope068} from './authoring068-scope.js?v=20261103-071';
import {categoryWrite307,saveRank307,withCategories307} from './studio307-categories.js';
import {draftLabel083,syncDetail083} from './authoring083-status.js?v=20261105-083';
import {fieldLabel307,roleName307,typeLabel307} from './studio307-labels.js';
import {cardNamer307,contentTitle307,entityName307,stateText307} from './studio307-values.js';
import {createScroll307,opened307,readPlace307,samePlace307,targetPlace307,writePlace307} from './studio307-place.js';
import {createNav307} from './studio307-nav.js';
import {PACK_RULE_FIELDS307} from './studio307-items.js';
import {createKeyboard307} from './studio307-keyboard.js';
import {createSearch307} from './studio307-search.js';
import {createSheet307,withIcon307} from './studio307-ui.js';
import {preferences276} from './authoring276-studio.js';
import {editableControl041} from './authoring041-editing.js?v=20261031-060';
import {CATALOG_PARAMS170,readCatalogParams170,writeCatalogParams170} from './authoring170-catalog.js';
import {conflictRows170,renderConflictTable170} from './authoring170-conflict.js';
import {createUndoStack170} from './authoring170-drafts.js';

const MANUAL_KINDS060=['card_display','card_setting','card_annotation','card_limit','category','category_group','category_group_order','deck','chapter_role','starter_list','character','relic','event','shop_rules','map_rules','meta_pack','meta_score'];
export function writeSubject060(snapshot,{type,id,fields=[]}={}){
  const row=(snapshot.entities??[]).find(e=>e.entity_type===type&&e.entity_id===id),card=type?.startsWith('card_')?normalizeCatalog039(snapshot).find(c=>String(c.source_id)===String(id)):null;
  const name=type?.startsWith('card_')?card?.name_ko:type==='chapter_role'?row?roleName307(row.content,id):'':contentTitle307(row?.content,type);
  return {title:[typeLabel307(type),name].filter(Boolean).join(' '),fields:[...new Set(fields.map(key=>fieldLabel307(key,type)))].join(', ')};
}

export function route039(url){const parsed=url instanceof URL?url:new URL(url,'https://example.invalid/'),section=parsed.searchParams.get('section');return {section:AUTHORING_SECTIONS039.some(([key])=>key===section)?section:'cards',deck:parsed.searchParams.get('deck'),card:/^#card-(\d+)$/.exec(parsed.hash)?.[1]??null};}
export function saveLabel039(snapshot){if(!snapshot.bootstrap&&snapshot.error)return '연결 확인 필요';if(snapshot.phase==='loading'||!snapshot.bootstrap)return '자료를 불러오는 중…';if(snapshot.phase==='conflict')return '저장 기준 확인 필요';if(snapshot.phase==='invalid')return '입력 확인 필요';if(snapshot.error)return '연결 확인 필요';if(snapshot.pending>0||snapshot.phase==='saving')return '저장 중…';if(snapshot.manualDrafts060?.dirtyCount)return draftLabel083(snapshot.manualDrafts060);if(snapshot.localValidation066)return '입력 확인 필요';return snapshot.canEdit?'저장됨':'열람 중';}

export function mountAuthoringShell039({root,store,uploadAsset=null,manualSave=false,draftStorage=null,manualKinds=MANUAL_KINDS060,draftBackup170=null,savedStorage307=null,history170=null,preview170=false,document:doc=globalThis.document,window:win=globalThis.window}={}){
  if(!root||!store)throw Error('제작 화면을 준비하지 못했습니다.');
  const el=(tag,value,cls)=>{const n=doc.createElement(tag);if(value!=null)n.textContent=String(value);if(cls)n.className=cls;return n;};
  const button=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=()=>{try{Promise.resolve(fn()).catch(notify);}catch(e){notify(e);}};return b;};
  const undo170=createUndoStack170(),restoreDismissed170=new Set();
  const readView039=()=>store.snapshot({readOnlyGame:true,readOnlyEntities:true});
  let lastFrozenEntities276=null;
  // (307) place307 is what the address says is open. wanted307 waits for rows the current account cannot see yet.
  const scroll307=createScroll307(win);let place307=readPlace307(new URL(win.location.href),route039(win.location.href).section),wanted307=place307;
  let state=readView039(),route=route039(win.location.href),toastTimer,lastCardHash='',lastContentSignature='',lastReadOnlyCatalog=null,observedDraftSnapshot=null,forceRenderNext=true,destroyed060=false,draftRenderQueued060=false,latestSnapshot060=state,refused307=null,issues307=[],offer307=null,arriving307=false,sending307=null,reloadBusy083=false;
  // What is wrong in the drafts and in the fields; the save bar counts it and leads there. A refusal the store finds
  // on its own joins the list until its item changes.
  const check307=createDraftCheck307(),typed307=createTyped307({onChange:()=>{if(!destroyed060)renderDraftBar060({mark:true});}}),saved307=createSavedLog307({storage:savedStorage307});
  function refuse307(error){
    const issue=error.authoringIssue066;if(issue)refused307={type:issue.entityType,id:issue.entityId,fields:issue.fields??[],message:issue.message,...(issue.entryId?{entryId:issue.entryId}:{}),owner:state.user?.id??null};
    throw error;
  }
  function savePatch066(type,id,fields,options){
    if(type==='map_rules')fields=completeMapPatch307((readView039().entities??[]).find(row=>row.entity_type===type&&row.entity_id===id)?.content,fields);
    if(type==='category'||type==='category_group_order')({fields,options}=categoryWrite307(type,fields,options,{groups:(readView039().entities??[]).filter(row=>row.entity_type==='category_group').map(row=>row.entity_id)}));
    try{return store.patch(type,id,fields,options);}catch(error){return refuse307(error);}
  }
  function saveBatch068(changes){try{return store.patchTogether068(changes);}catch(error){return refuse307(error);}}
  const valueText307=()=>stateText307(state,{cards:()=>normalizeCatalog039(state)});
  function renderNotice066(){
    if(!state.error)return;
    notice.hidden=false;
    const invalid=state.phase==='invalid',head=state.writeState;
    if(head?.batch068&&head.changes?.every(change=>change.operation==='delete')){
      notice.append(el('strong',state.phase==='conflict'?'덱을 다시 확인해 주세요.':'덱을 삭제하지 못했습니다.'));
      for(const change of head.changes)notice.append(el('p',writeSubject060(state,change).title,'au-write-subject060'));
      notice.append(el('p',state.error?.message??state.error));
      if(state.phase==='conflict')notice.append(button('삭제 요청 취소',()=>store.resolveConflict('remote')));
      else if(head.rejected)notice.append(button('삭제 요청 취소',()=>store.releaseRejectedBatch068({batchId:head.batchId})));
      else notice.append(button('다시 연결',()=>store.retry()));
      return;
    }
    notice.append(el('strong',state.phase==='conflict'?'DB 내용과 저장 대기분이 다릅니다.':invalid?'변경 내용을 저장하지 못했습니다.':!head&&!state.pending?'자료를 불러오지 못했습니다.':'DB에 저장하지 못했습니다.'));
    if(head){const changes=head.batch068?head.changes??[]:[{type:head.entityType,id:head.entityId,fields:head.validation?.fields??head.conflict?.fields?.filter(field=>field.changedSinceBase&&!field.alreadyDesired).map(field=>field.field)??head.fields??[]}];for(const change of changes){const subject=writeSubject060(state,{type:change.type??change.entityType,id:change.id??change.entityId,fields:Array.isArray(change.fields)?change.fields:Object.keys(change.fields??{})});notice.append(el('p',subject.title+(subject.fields?` (${subject.fields})`:''),'au-write-subject060'));}if(head.batch068)notice.append(el('p','덱과 출현 설정을 함께 저장하지 못했습니다. 아래 항목 전체가 초안으로 유지됩니다.','au-hint'));}
    notice.append(el('p',head?.validation?.message??state.error?.message??state.error));
    if(state.phase==='conflict'&&head?.conflict&&!head.batch068){const fields=(head.conflict.fields??[]).filter(field=>field.changedSinceBase&&!field.alreadyDesired).map(field=>field.field);const mine=(latestSnapshot060.entities??[]).find(row=>row.entity_type===head.entityType&&row.entity_id===head.entityId)?.content??{},db=(latestSnapshot060.bootstrap?.authoring?.entities??[]).find(row=>row.entity_type===head.entityType&&row.entity_id===head.entityId)?.content??{};if(fields.length)notice.append(renderConflictTable170(doc,conflictRows170({type:head.entityType,id:head.entityId,fields,mine,db,text:valueText307()}),{caption:head.conflict.currentMissing?'DB에서 이 항목이 사라졌습니다':'저장 대기분과 현재 DB 비교'}));}
    if(invalid&&head){
      notice.append(button('수정할 항목 열기',()=>openWrite065(head)));
      if(drafts060&&head.rejected&&(head.batch068?store.getRejectedBatch068&&store.releaseRejectedBatch068:manualSet060.has(head.entityType)&&(['patch','create'].includes(head.operation)||head.entityType==='category')&&store.getRejected065&&store.releaseRejected065))notice.append(button('초안으로 돌려 수정',recoverWrite065,'au-primary'));
    }else if(state.phase!=='conflict')notice.append(button('다시 연결',()=>store.retry()));
    if(state.phase==='conflict'&&store.resolveConflict)notice.append(button('DB 내용 사용',()=>store.resolveConflict('remote')),button('내 수정 적용',()=>store.resolveConflict('retry')));
  }
  const manualSet060=new Set(manualKinds),drafts060=manualSave?createAuthoringDrafts060({storage:draftStorage,allowedKinds:manualKinds,saveRank:saveRank307,onSave:(...args)=>{const result=savePatch066(...args);store.flushPending083?.();return result;},onSaveBatch:(...args)=>{const result=saveBatch068(...args);store.flushPending083?.();return result;},onConfirmed:change=>saved307.add(change),onChange:()=>{if(destroyed060||draftRenderQueued060)return;draftRenderQueued060=true;queueMicrotask(()=>{draftRenderQueued060=false;if(!destroyed060)render(latestSnapshot060);});}}):null;
  const shell=el('div',null,'au-app'),header=el('header',null,'au-top'),brand=el('a',null,'au-brand');brand.href='index.html';const icon=el('img');icon.src='assets/icon.svg';icon.alt='';icon.width=35;icon.height=43;brand.append(icon,el('span','원정 제작소'));brand.setAttribute('aria-label','원정 제작소 처음 화면');
  const saveStatus=el('span',null,'au-save-status');saveStatus.setAttribute('role','status');saveStatus.setAttribute('aria-live','polite');
  // One line: what is saved, search over everything, and a menu that a desktop shows opened out.
  const syncText083=el('span',null,'au-sync-detail083'),reload083=button('새로 불러오기',reloadLatest083,'au-reload083');
  reload083.title='최신 저장 내용을 확인합니다. 편집 중인 변경은 유지됩니다.';
  const authButton=button('로그인',()=>{closeMenu307();return state.user?store.logout():login.showModal();},'au-auth');
  const search307=createSearch307({document:doc,getEntities:()=>entities039(state),getCards:()=>normalizeCatalog039(state),recentDecks:()=>preferences276(doc,state.user?.id).recent,onError:notify,
    onOpen:(kind,id,row)=>{if(kind==='card'){panels.openCard(row.card);return;}return navigate({deck:'decks',character:'characters',relic:'relics',event:'events',zone:'chapters'}[kind],kind==='zone'?{zone:id}:id);},
    onAllCards:query=>{panels.openCatalog307({query});return navigate('cards',null,{top:true});}});
  const searchButton307=button('카드, 덱, 캐릭터 찾기',()=>search307.open(),'s307-search-open'),menu307=el('div',null,'s307-menu'),menuButton307=button('메뉴',()=>{const open=menu307.dataset.open!=='true';menu307.dataset.open=String(open);menuButton307.setAttribute('aria-expanded',String(open));},'s307-menu-toggle'),menuPanel307=el('div',null,'s307-menu-panel');
  function closeMenu307(){menu307.dataset.open='false';menuButton307.setAttribute('aria-expanded','false');}
  withIcon307(doc,searchButton307,'search');searchButton307.setAttribute('aria-keyshortcuts','Control+K Meta+K');withIcon307(doc,menuButton307,'menu');closeMenu307();
  const records307=[['history','변경 이력'],['recovery','이전 자료']].map(([key,label])=>{const b=button(label,()=>{closeMenu307();return navigate(key);},'s307-menu-record');b.dataset.section=key;return b;});
  menuPanel307.append(syncText083,reload083,...records307);menu307.append(menuButton307,menuPanel307);header.append(brand,saveStatus,searchButton307,authButton,menu307);
  const saveBar307=createSaveBar307({document:doc,el,button,onSave:()=>saveDrafts060(),onUndo:()=>undoLast170(),onCancel:cancelAll307,onOpen:openBar307,onReverse:()=>reverseSaved307(saved307.last(state.user?.id)),onDismiss:()=>{offer307=null;renderDraftBar060();}}),conflictSheet307=createSheet307({document:doc,onError:notify});
  if(manualSave)shell.append(saveBar307.root,saveBar307.done);
  const keyboard307=createKeyboard307({window:win,document:doc,shell,bars:[saveBar307.root,saveBar307.done]});
  const layout=el('div',null,'au-layout'),nav307=createNav307({document:doc,el,button,navigate:section=>navigate(section,section===route.section?panels.listPlace307(section):null,{top:section===route.section})});const view=el('main',null,'au-main');view.id='authoring-main';view.setAttribute('tabindex','-1');const notice=el('section',null,'au-notice');notice.setAttribute('role','status');const content=el('div',null,'au-content');view.append(notice,content);layout.append(nav307.bar,nav307.tabs,view);const restore170=el('section',null,'au-restore170');restore170.hidden=true;restore170.setAttribute('aria-label','보관한 초안 복원');
  const previewBanner170=preview170?el('p','로컬 미리보기입니다. 실제 DB와 연결되지 않습니다.','au-preview170'):null;
  shell.append(header,...(previewBanner170?[previewBanner170]:[]),restore170,layout);root.replaceChildren(shell);
  const login=el('dialog',null,'au-login');login.setAttribute('aria-label','편집 계정 로그인');const form=el('form',null,'s307-sheet-body'),email=el('input');email.type='email';email.autocomplete='email';email.required=true;email.placeholder='편집 계정 이메일';email.setAttribute('aria-label','편집 계정 이메일');const loginStatus=el('p',null,'au-hint'),send=el('button','로그인 메일 받기','au-primary');send.type='submit';const loginClose=withIcon307(doc,button('',()=>login.close(),'s307-plain'),'close','닫기'),loginHead=el('div',null,'s307-sheet-head');loginHead.append(el('h2','편집 계정 로그인'),loginClose);form.append(email,send,loginStatus);login.append(loginHead,form);doc.body.append(login);form.onsubmit=async e=>{e.preventDefault();if(!email.reportValidity())return;send.disabled=true;try{await store.login(email.value.trim());loginStatus.textContent='이메일의 로그인 링크를 열어 주세요. 같은 제작 화면으로 돌아옵니다.';}catch(e){loginStatus.textContent=e.message;}finally{send.disabled=false;}};
  const toast=el('div',null,'au-toast');toast.setAttribute('role','status');toast.hidden=true;shell.append(toast);
  function notify(error){
    toast.textContent=error?.message??String(error);toast.hidden=false;win.clearTimeout(toastTimer);toastTimer=win.setTimeout(()=>toast.hidden=true,6500);}
  function undoLast170(){
    if(!drafts060)return 0;const summary=drafts060.summary();if(summary.saving)throw Error('저장 결과를 확인한 뒤 되돌려 주세요.');
    // Text that was no value yet is the latest thing typed: it goes back to what the field held.
    if(typed307.size){typed307.clear();redraw307();return 1;}
    const count=undo170.undo((type,id)=>drafts060.canUndo(type,id),(type,id)=>drafts060.undo(type,id));
    if(!count)notify('되돌릴 저장 전 변경이 없습니다.');return count;
  }
  function redraw307(){lastContentSignature='';forceRenderNext=true;render(latestSnapshot060);}
  function cancelAll307(){if(!drafts060)return;drafts060.cancel();if(typed307.size){typed307.clear();redraw307();}}
  // The one link of the save bar: to the wrong field, to the two versions of an item, or to the message at the top.
  function openBar307({action,detail}){
    if(action==='issue')return openIssue307();
    if(action==='conflict')return openConflicts307();
    if(action==='notice'){scroll307.top();notice.setAttribute('tabindex','-1');notice.focus?.({preventScroll:true});return;}
    notify(detail);
  }
  function openIssue307(issue=issues307[0]){if(!issue||panels.showIssue307(issue))return;openWrite065({entityType:issue.type,entityId:issue.id,entryId:issue.entryId,deckId:issue.deckId,fields:issue.fields,issue});}
  function openConflicts307(){
    conflictSheet307.open({key:'conflicts',title:'DB에서 바뀐 항목',render(body){
      const rows=new Map((latestSnapshot060.bootstrap?.authoring?.entities??[]).map(row=>[`${row.entity_type}\n${row.entity_id}`,row])),text=valueText307();
      for(const item of drafts060.summary().items.filter(item=>item.conflicts?.length)){
        const subject=writeSubject060(state,{type:item.type,id:item.id}),box=el('section',null,'s307-conflict'),pick=(label,choice)=>button(label,()=>{drafts060.resolveConflicts({keys:[{type:item.type,id:item.id}],choice});});
        box.append(el('h3',subject.title),renderConflictTable170(doc,conflictRows170({type:item.type,id:item.id,fields:item.conflicts,mine:item.fields,db:rows.get(`${item.type}\n${item.id}`)?.content??{},text}),{caption:null}),pick('내 수정 유지','local'),pick('DB 내용 사용','remote'));body.append(box);
      }
    }});
  }
  // A save of this browser, put back as drafts. Nothing is written until 저장 is pressed again.
  async function reverseSaved307(save){
    if(!save||!drafts060)return;const busy=()=>{if(drafts060.summary().saving)throw Error('저장 결과를 확인한 뒤 되돌려 주세요.');},owner=state.user?.id;busy();
    // A category that was put away is no longer among the rows until they are read again.
    if(save.items.some(item=>item.type==='category'&&item.fields.archived===true&&!savedContent307('category',item.id))){await store.refresh(true);if(destroyed060||state.user?.id!==owner)return;busy();}
    const summary=drafts060.summary();
    const canonical=latestSnapshot060.entities??latestSnapshot060.bootstrap?.authoring?.entities??[],plan=reverseSave307({save,rows:canonical,drafts:summary.items,definitions:state.bootstrap?.capabilities?.entities??{}}),cardName=cardNamer307(()=>normalizeCatalog039(state));
    const named=({type,id})=>{const name=entityName307(type,id,{find:(kind,key)=>canonical.find(row=>row.entity_type===kind&&row.entity_id===key)?.content??null,cardName});return name?`「${name}」`:typeLabel307(type);};
    undo170.group(()=>{for(const change of plan.changes)change060(change.type,change.id,change.fields,{operation:'patch'});});offer307=null;renderDraftBar060();
    if(plan.refused.length)notify(refusedText307(plan.refused,named));return plan;
  }
  const catalogUrl170={
    read(){try{return readCatalogParams170(new URL(win.location.href).searchParams);}catch{return {};}},
    write(catalog){if(route.section!=='cards')return;try{const url=new URL(win.location.href),before=url.search;writeCatalogParams170(url,catalog);if(url.search!==before)win.history.replaceState?.(win.history.state??null,'',url.pathname+url.search+url.hash);}catch{/* The address bar is a convenience only. */}}
  };
  function renderRestore170(){
    restore170.replaceChildren();restore170.hidden=true;
    const owner=state.user?.id;if(!draftBackup170||!drafts060||!state.canEdit||!owner||!state.bootstrap||restoreDismissed170.has(owner))return;
    const summary=drafts060.summary();if(summary.items.length||summary.saving)return;
    let pending=null;try{pending=draftBackup170.pending(owner);}catch{pending=null;}if(!pending)return;
    const when=new Date(pending.savedAt).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
    restore170.hidden=false;restore170.append(el('strong','저장하지 않은 변경이 이 기기에 남아 있습니다.'),el('p',`${when}에 보관한 항목 ${pending.count.toLocaleString('ko-KR')}개입니다. 복원하면 저장 전 변경으로만 돌아오며, 변경 사항 저장을 눌러야 DB에 반영됩니다. 다른 창에서 아직 편집 중이라면 그 창에서 저장해 주세요.`,'au-hint'),
      button('초안 복원',()=>{drafts060.adoptBackup170(pending.text);draftBackup170.discard(pending.key);restoreDismissed170.add(owner);render(latestSnapshot060);},'au-primary'),
      button('버리기',()=>{draftBackup170.discard(pending.key);restoreDismissed170.add(owner);render(latestSnapshot060);}));
  }
  function download170(name,text){const url=win.URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'})),link=el('a');link.href=url;link.download=name;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),10000);}
  function change060(kind,id,fields,options={}){
    if(drafts060&&manualSet060.has(kind)){
      if(options.operation==='delete'){
        const draft=drafts060.summary().items.find(item=>item.type===kind&&item.id===id);
        if(draft?.operation==='create'){drafts060.cancel({keys:[{type:kind,id}]});return {discarded:true};}
        if(draft)throw Error('이 항목의 변경을 저장하거나 취소한 뒤 삭제해 주세요.');
      }else{const result=drafts060.stage(kind,id,fields,options);undo170.record({type:kind,id});if(refused307?.type===kind&&refused307.id===id)refused307=null;offer307=null;return result;}
    }
    return savePatch066(kind,id,fields,options);
  }
  function latestState068(){const snapshot=readView039();return drafts060?{...drafts060.overlay(snapshot,{shareUntouched:true}),manualSave060:true,manualDrafts060:drafts060.summary(),canonicalEntities068:snapshot.entities??snapshot.bootstrap?.authoring?.entities??[]}:snapshot;}
  function stageMany071(changes){
    if(!drafts060)throw Error('수동 저장 화면에서 여러 구역을 편집해 주세요.');
    const state276=latestState068(),preview={...state276,entities:state276.entities.slice()};
    for(const change of changes){
      validateAuthoringChange066(preview,change.type,change.id,change.fields,{operation:change.operation??'patch'});
      const index=preview.entities.findIndex(row=>row.entity_type===change.type&&row.entity_id===change.id);
      if(index>=0){const row=preview.entities[index];preview.entities[index]={...row,content:{...row.content,...structuredClone(change.fields)}};}
      else if(change.operation==='create')preview.entities.push({entity_type:change.type,entity_id:change.id,version:0,content:structuredClone(change.fields)});
    }
    const result=drafts060.stageTogether071(changes);undo170.group(()=>{for(const change of changes)undo170.record({type:change.type,id:change.id});});offer307=null;return result;
  }
  // Sends everything that is right. A wrong item stays behind with what leans on it; when nothing else is left to
  // send, the press leads to it.
  async function saveDrafts060(scope={}){
    if(!drafts060)return;
    const items=drafts060.summary().items,wanted=withCategories307(draftScope068({scope,items}),items),issues=findIssues307(items),held=waitingItems307(issues,items),keys=wanted.filter(row=>!held.has(itemKey307(row)));
    if(!keys.length&&issues.length)return openIssue307(issues.find(issue=>wanted.some(row=>itemKey307(row)===itemKey307(issue)))??issues[0]);
    // A second press while the rows are on their way is the same save.
    if(sending307)return sending307.promise;
    const plan=savePlan307(keys,items,{before:savedContent307}),taken=new Set(keys.map(itemKey307)),left=()=>units307(drafts060.summary().items.filter(item=>taken.has(itemKey307(item))).map(item=>({...item,dirty:true}))).size,total=left(),owner=state.user?.id??null;
    saved307.begin(owner);sending307={left,total,many:plan.groups.length+plan.single.length>1,promise:null};
    return sending307.promise=sendPlan307(plan).catch(error=>{
      if(error.authoringIssue066&&refused307){renderDraftBar060();openIssue307(refused307);return;}
      throw error;
    }).finally(()=>{
      sending307=null;if(saved307.end())offer307={owner,count:Math.max(0,total-left())};if(!destroyed060)renderDraftBar060();
    });
  }
  // A linked trait set, a new deck and its placements share one request: never half a link. What has nothing to do
  // with a group that could not go is still sent, and the first error is told at the end.
  async function sendPlan307({groups,single}){
    let saved=0,failure=null;const lost=new Set(),ready=()=>!drafts060.summary().saving&&!state.error&&!['error','conflict','invalid'].includes(state.phase);
    for(const group of groups){
      if(group.needs&&lost.has(group.needs)){lost.add(group);continue;}
      try{const result=await drafts060.saveTogether068({keys:group.rows});if(result.success!==true)return result;saved+=result.saved;}
      catch(error){lost.add(group);failure??=error;if(!ready())throw error;}
    }
    // The list of starting decks cannot name a deck the DB does not have yet.
    const missing=new Set(drafts060.summary().items.filter(item=>item.type==='deck'&&item.operation==='create').map(item=>item.id)),rest=single.filter(row=>row.type!=='starter_list'||!drafts060.summary().items.find(item=>itemKey307(item)===itemKey307(row))?.content.entries?.some(entry=>missing.has(entry.deck_id)));
    if(rest.length){const result=await drafts060.saveAll({keys:rest});if(result.ownerChanged||result.discarded)return result;saved+=result.saved;}
    if(failure)throw failure;return {success:true,saved};
  }
  const savedRows307=()=>latestSnapshot060.entities??latestSnapshot060.bootstrap?.authoring?.entities??[],savedContent307=(type,id)=>savedRows307().find(row=>row.entity_type===type&&row.entity_id===id&&!row.deleted)?.content??null;
  function units307(items){
    if(!items.length)return new Set();const rows=new Map(savedRows307().map(row=>[`${row.entity_type}\n${row.entity_id}`,row])),decks=new Map(entities039(state).filter(row=>row.entity_type==='deck').map(row=>[row.entity_id,row]));
    return changeUnits307(items,{before:(type,id)=>rows.get(`${type}\n${id}`)?.content??null,deck:id=>decks.get(id)??null,characters:panels.characters307()});
  }
  function renderSync083(){
    const checking=reloadBusy083||state.sync083?.checking===true;
    syncText083.textContent=syncDetail083({...state,sync083:{...state.sync083,checking}});
    reload083.textContent=checking?'불러오는 중…':'새로 불러오기';
    reload083.disabled=checking||state.phase==='loading'||Boolean(state.pending)||Boolean(drafts060?.summary().saving);
    reload083.setAttribute('aria-busy',String(checking));
  }
  async function reloadLatest083(){
    if(reload083.disabled||typeof store.refresh!=='function')return;
    reloadBusy083=true;renderSync083();
    // (203) A conditional read: an unchanged DB answers without the 3~4MB payload. A full read only when the
    // last read failed or nothing is loaded yet.
    let changed;
    try{changed=await store.refresh(!state.bootstrap||Boolean(state.sync083?.readError)||state.phase==='error');}
    finally{
      reloadBusy083=false;
      if(!destroyed060&&typeof store.snapshot==='function'){
        const latest=readView039();
        // An unchanged revision only advances the check timestamp. Keep the
        // current editing controls, draft overlay and focus exactly as they are.
        if(changed===false&&latest.bootstrap===latestSnapshot060?.bootstrap){
          state={...state,sync083:latest.sync083};renderSync083();
        }else render(latest);
      }else renderSync083();
    }
  }
  function openWrite065(head=state.writeState){
    if(!head)return;const issue=head.issue??null;
    const type=head.entityType,id=head.entityId,fields=head.validation?.fields??head.fields??[],section=type.startsWith('card_')?'cards':type==='meta_score'&&fields.length&&fields.every(key=>PACK_RULE_FIELDS307.includes(key))?'packs':({deck:'decks',chapter_role:'chapters',starter_list:'starters',character:'characters',relic:'relics',event:'events',shop_rules:'shop',map_rules:'map',meta_pack:'packs',meta_score:'balance',category:'categories',category_group:'categories',category_group_order:'categories'})[type];
    if(!section)return;
    // A starting deck is edited on the page of its deck.
    if(head.deckId)navigate('decks',{deck:head.deckId,part:'starter'},{top:true});else{panels.selectEntity065(section,id,head.entryId,fields);navigate(section,null,{top:true});}
    if(type.startsWith('card_')){const card=normalizeCatalog039(state).find(card=>String(card.source_id)===String(id));if(card)panels.openCard(card);}
    const found=panels.revealFields065(type,id,fields,{entryId:head.entryId,issue});
    // The field is gone (its trait was removed, for one): what was typed there holds nothing back any more.
    if(issue?.typed&&!found)typed307.delete(issue.key);
    panels.mark307(issues307);
  }
  function recoverWrite065(){
    if(state.writeState?.batch068){const record=store.getRejectedBatch068();drafts060.recoverRejectedBatch068(record);store.releaseRejectedBatch068({batchId:record.batchId});const first=record.changes[0];openWrite065({entityType:first.type,entityId:first.id,fields:Object.keys(first.fields)});return;}
    const record=store.getRejected065();
    if(record.type==='character'){
      const row=state.entities?.find(row=>row.entity_type===record.type&&row.entity_id===record.id);
      record.fields=completeCharacterTraits065(row?.content??record.baseContent,record.fields);
    }
    if(record.type==='category'&&record.operation==='delete')Object.assign(record,{operation:'patch',fields:{archived:true}});
    // Persist the recoverable input before releasing a certified non-write.
    drafts060.recoverRejected065(record);store.releaseRejected065({type:record.type,id:record.id});
    openWrite065({entityType:record.type,entityId:record.id,fields:Object.keys(record.fields)});
  }
  // The bar counts what a person changed, not the rows of the DB; while several requests run it says how far they are.
  function counted307(summary){
    const sending=sending307?.many?{done:Math.max(0,sending307.total-sending307.left()),total:sending307.total}:null;
    return {...summary,saving:summary.saving||Boolean(sending307),units307:summary.dirtyCount?[...units307(summary.items)].filter(key=>!key.startsWith('card\n')).length:0,...(sending?{progress307:sending}:{})};
  }
  function findIssues307(items){return check307(state,items,{typed:typed307.entries(),refused:refused307,zonesOf:id=>panels.lineupZones307(id)});}
  function renderDraftBar060({mark=false}={}){
    if(!drafts060)return;const summary=counted307(drafts060.summary());issues307=state.canEdit?findIssues307(summary.items):[];
    const held=waitingItems307(issues307,summary.items),offered=offer307?.owner===state.user?.id?offer307:null;
    const idle=!summary.dirtyCount&&!summary.saving&&!summary.submittedCount&&!state.pending&&!state.error&&!issues307.length&&!summary.storageError&&!summary.error&&!summary.blockedReason;
    state={...state,localValidation066:issues307[0]??null};
    saveBar307.sync({state,summary,issues:issues307,base:savedRows307(),cards:()=>normalizeCatalog039(state),canUndo:!summary.saving&&(typed307.size>0||undo170.available((type,id)=>drafts060.canUndo(type,id))),offer:Boolean(offered),said:offered?.count??0,sendable:summary.items.some(item=>item.dirty!==false&&!held.has(itemKey307(item))),idle});
    saveStatus.textContent=saveLabel039({...state,manualDrafts060:summary});saveStatus.dataset.state=state.error||issues307.length?'error':state.pending?'saving':summary.dirtyCount?'draft':'saved';
    renderSync083();if(conflictSheet307.key){if(summary.items.some(item=>item.conflicts?.length))conflictSheet307.refresh();else conflictSheet307.close();}
    if(mark)panels.mark307(issues307);
  }

  function navigate(section,target=null,{top=false}={}){
    const url=new URL(win.location.href),same=section===route.section,wanted=targetPlace307(section,target),next=wanted??panels.place307(section),back=same&&!top&&opened307(place307)&&wanted&&!opened307(wanted),opening=opened307(next)&&!(same&&opened307(place307));
    scroll307.remember(route.section,place307);if(!same)offer307=null;
    url.searchParams.set('section',section);writePlace307(url,section,next);if(section!=='cards')for(const key of CATALOG_PARAMS170)url.searchParams.delete(key);url.hash='';
    if(url.href!==win.location.href)win.history.pushState(null,'',url.pathname+url.search);
    route=route039(url);place307=next;wanted307=wanted;lastContentSignature='';forceRenderNext=arriving307=true;render(readView039());
    // A link opens its target at the top. The arrow of an open item puts its list back where it was left, as the back
    // button does; the menu returns to where the section was left, and pressing it again goes up.
    view.focus?.({preventScroll:true});if(opening)settle307();if(back)scrollTo307(section,place307);else if(wanted||top||same)scroll307.top();else scrollTo307(section,place307,{section:true});
  }
  // A place further down needs all of its rows first.
  function scrollTo307(...place){panels.finishLists307();scroll307.show(...place);}
  // The second tap of a double tap on a row belongs to the row, not to what has just been drawn under the finger.
  let settling307=null;
  function settle307(){if(settling307!=null)win.clearTimeout(settling307);content.dataset.settling='true';settling307=win.setTimeout(()=>{settling307=null;delete content.dataset.settling;},350);}
  // The open item, zone or placement changed inside a section: keep the address in step without a new history entry.
  function showPlace307(section,{chosen=false}={}){
    if(section!==route.section)return;if(chosen)wanted307=null;if(wanted307)return;
    const next=panels.place307(section);if(samePlace307(section,next,place307))return;
    place307=next;const url=writePlace307(new URL(win.location.href),section,next);win.history.replaceState?.(win.history.state??null,'',url.pathname+url.search+url.hash);
  }
  const historyDb171=typeof store.loadHistory039==='function'?{list:before=>store.loadHistory039({before}),detail:revision=>store.loadHistoryRevision039(revision)}:null;
  const panels=createAuthoringPanels039({document:doc,typed307,saved307,onReverse307:drafts060?reverseSaved307:null,onOpenItem307:({type,id,fields})=>openWrite065({entityType:type,entityId:id,fields}),history170,historyDb171,catalogUrl170,onGroup170:run=>undo170.group(run),onDownload170:download170,getLatestState068:latestState068,onStageMany071:stageMany071,onDeleteDecks153:changes=>{const request=saveBatch068(changes);store.flushPending083?.();return request;},onCancelDrafts174:drafts060?keys=>drafts060.cancel({keys}):null,onSaveDrafts060:manualSave?saveDrafts060:null,onResolveDrafts060:manualSave?(scope,choice)=>drafts060.resolveConflicts({keys:drafts060.summary().items.filter(item=>item.id===String(scope.id)&&(!scope.types||scope.types.includes(item.type))).map(item=>({type:item.type,id:item.id})),choice}):null,onChange:change060,onNavigate:navigate,onPlace307:showPlace307,onError:notify,onEditingChange:editing=>{shell.classList.toggle('au-editing',editing);renderDraftBar060({mark:true});},onUpload:uploadAsset??(store.uploadAsset?file=>store.uploadAsset(file):null),onRecoveryRead:async id=>{const row=await store.readRecovery(id),url=win.URL.createObjectURL(new Blob([row.raw_json],{type:'application/json;charset=utf-8'})),link=el('a');link.href=url;link.download=`이전자료_${row.source_key.replace(/[^A-Za-z0-9_-]/g,'_')}.json`;link.click();win.setTimeout(()=>win.URL.revokeObjectURL(url),10000);}});
  function render(snapshot){
    // Nothing of the editor stays open for someone who may no longer edit.
    if((state.user?.id??null)!==(snapshot.user?.id??null)||state.canEdit&&!snapshot.canEdit)panels.closeSheets307();
    if((state.user?.id??null)!==(snapshot.user?.id??null)){toast.hidden=true;toast.textContent='';win.clearTimeout(toastTimer);}if((state.user?.id??null)!==(snapshot.user?.id??null)){typed307.clear();conflictSheet307.close();}latestSnapshot060=snapshot;if(refused307&&refused307.owner!==(snapshot.user?.id??null))refused307=null;if(drafts060){if(!snapshot.gamePayload||!Object.isFrozen(snapshot.gamePayload)||observedDraftSnapshot!==snapshot){drafts060.observe(snapshot);observedDraftSnapshot=snapshot;}state={...drafts060.overlay(snapshot,{shareUntouched:true}),manualSave060:true,manualDrafts060:drafts060.summary(),canonicalEntities068:snapshot.entities??snapshot.bootstrap?.authoring?.entities??[]};}else state=snapshot;saveStatus.textContent=saveLabel039(state);saveStatus.dataset.state=state.error?'error':state.pending?'saving':'saved';authButton.textContent=state.user?'로그아웃':'로그인';authButton.title=state.user?.email??'편집 계정으로 로그인';notice.replaceChildren();notice.hidden=true;notice.dataset.quiet='false';renderDraftBar060();renderRestore170();
    renderSync083();renderNotice066();
    nav307.sync(route.section);shell.dataset.section=route.section;for(const b of records307)b.setAttribute('aria-current',b.dataset.section===route.section?'page':'false');
    // Signing in is one tap; signing out waits in the menu.
    if(state.user&&authButton.parentElement!==menuPanel307)menuPanel307.append(authButton);else if(!state.user&&authButton.parentElement!==header)header.insertBefore(authButton,menu307);
    if(!state.bootstrap){
      if(state.error){content.replaceChildren();content.setAttribute('aria-busy','false');return;}
      content.replaceChildren(el('section','카드와 원정 제작 자료를 DB에서 불러오고 있습니다.','au-loading'));content.setAttribute('aria-busy','true');return;}
    content.setAttribute('aria-busy','false');
    // Public snapshots omit private deck rows. Keep a direct link intact across login.
    if(route.section==='decks'&&!state.canEdit&&!entities039(state).some(row=>row.entity_type==='deck'&&!row.deleted)){
      panels.closeSheets307({card:true});
      content.replaceChildren(el('h1','덱'),el('p',state.user?'덱을 보려면 편집 권한이 있는 계정으로 로그인해 주세요.':'로그인하면 기존 덱과 연결된 캐릭터, 특성, 편성을 확인할 수 있습니다.','au-empty'));
      return;
    }
    if(!state.canEdit){notice.hidden=false;notice.dataset.quiet=String(!notice.children.length);notice.append(el('p','저장된 자료를 보고 있습니다. 편집하려면 로그인해 주세요.'));}
    if(wanted307&&(panels.openPlace307(route.section,wanted307,state)||state.canEdit))wanted307=null;
    const catalog=state.bootstrap.catalog??state.gamePayload?.catalog??state.bootstrap.game?.catalog;
    const readOnlyCatalog=catalog&&Object.isFrozen(catalog)?catalog:null;
    const baseEntities=state.canonicalEntities068??state.entities??state.bootstrap.authoring?.entities;
    const frozenRows=Array.isArray(baseEntities)&&Object.isFrozen(baseEntities)?baseEntities:null;
    const signature=JSON.stringify([route.section,frozenRows?null:baseEntities,readOnlyCatalog?null:catalog,state.bootstrap.game?.source_fingerprint,state.canEdit,state.recoveries,state.phase,state.error,state.writeState,state.manualDrafts060,state.user?.id]);
    if(lastFrozenEntities276!==frozenRows||signature!==lastContentSignature||readOnlyCatalog!==lastReadOnlyCatalog){lastFrozenEntities276=frozenRows;lastContentSignature=signature;lastReadOnlyCatalog=readOnlyCatalog;panels.render(route.section,content,state,{force:forceRenderNext,arriving:arriving307});forceRenderNext=false;arriving307=false;}
    panels.mark307(issues307);
    if(route.card&&lastCardHash!==route.card){const card=normalizeCatalog039(state).find(c=>String(c.slot??c.legacy_slot)===route.card);if(card){lastCardHash=route.card;panels.openCard(card);}}
  }
  const unsubscribe=store.subscribe(render,{readOnlyGame:true,readOnlyEntities:true});const pop=()=>{
    const from=route.section,left=place307,url=new URL(win.location.href);scroll307.remember(from,left);
    route=route039(url);place307=readPlace307(url,route.section);wanted307=place307;const moved=route.section!==from||!samePlace307(from,left,place307);
    if(route.section==='cards')panels.restoreCatalog170(catalogUrl170.read());lastContentSignature='';forceRenderNext=arriving307=true;render(readView039());
    if(route.section!==from)view.focus?.({preventScroll:true});if(moved)scrollTo307(route.section,place307);
  };
  // The browser restores a position before the DB rows are drawn; the editor puts the page back itself.
  const restoration307=win.history?.scrollRestoration;if(restoration307)win.history.scrollRestoration='manual';
  win.addEventListener('popstate',pop);win.addEventListener('hashchange',pop);
  const beforeUnload060=event=>{if(drafts060?.summary().dirtyCount){event.preventDefault?.();event.returnValue='';}};if(manualSave)win.addEventListener('beforeunload',beforeUnload060);
  const saveShortcut083=event=>{if(!manualSave||event.isComposing||event.altKey||!(event.ctrlKey||event.metaKey)||String(event.key).toLowerCase()!=='s')return;event.preventDefault?.();if(state.canEdit&&!saveBar307.save.disabled)Promise.resolve(saveDrafts060()).catch(notify);};
  if(manualSave)win.addEventListener('keydown',saveShortcut083);
  const undoShortcut170=event=>{if(!manualSave||event.isComposing||event.altKey||event.shiftKey||!(event.ctrlKey||event.metaKey)||String(event.key).toLowerCase()!=='z')return;const target=event.target??doc.activeElement;if(editableControl041(target)||target?.isContentEditable===true)return;event.preventDefault?.();if(state.canEdit&&!saveBar307.undo.disabled)try{undoLast170();}catch(error){notify(error);}};
  if(manualSave)win.addEventListener('keydown',undoShortcut170);
  const searchShortcut307=event=>{if(event.isComposing||event.altKey||event.shiftKey||!(event.ctrlKey||event.metaKey)||String(event.key).toLowerCase()!=='k'||doc.querySelector('dialog[open]'))return;event.preventDefault?.();search307.open();};
  win.addEventListener('keydown',searchShortcut307);
  const outsideMenu307=event=>{if(menu307.dataset.open==='true'&&(event.type==='keydown'?event.key==='Escape':!menu307.contains(event.target)))closeMenu307();};
  doc.addEventListener?.('pointerdown',outsideMenu307);doc.addEventListener?.('keydown',outsideMenu307);
  return {navigate,render,drafts060,undo170:()=>undoLast170(),destroy(){destroyed060=true;if(restoration307)win.history.scrollRestoration=restoration307;unsubscribe?.();panels.destroy();login.remove();win.removeEventListener('popstate',pop);win.removeEventListener('hashchange',pop);win.removeEventListener('beforeunload',beforeUnload060);win.removeEventListener('keydown',saveShortcut083);win.removeEventListener('keydown',undoShortcut170);win.removeEventListener('keydown',searchShortcut307);doc.removeEventListener?.('pointerdown',outsideMenu307);doc.removeEventListener?.('keydown',outsideMenu307);search307.destroy();conflictSheet307.destroy();keyboard307.destroy();if(settling307!=null)win.clearTimeout(settling307);root.replaceChildren();}};
}
