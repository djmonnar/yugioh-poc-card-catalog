// The one line that saves: how much waits, what it is, one step back, and 저장. It stands above the menu of a phone
// and in the corner of a desktop. After a save the same place offers to take that save back.
import {draftLabel083} from './authoring083-status.js?v=20261105-083';
import {renderCompare276} from './authoring276-compare.js';
import {issueCount307} from './studio307-check.js';
import {withIcon307} from './studio307-ui.js';

const n307=value=>value.toLocaleString('ko-KR');
// Short words for the line; what they mean in full is one tap away.
// said: how many changes the last press saved while others stayed behind.
export function saveText307({summary,state={},issues=[],said=0}){
  const conflicts=summary.items.filter(item=>item.conflicts?.length).length,rejected=state.phase==='invalid'&&state.writeState?.rejected===true,count=draftLabel083(summary);
  if(summary.storageError)return {text:count||'저장 전 변경',link:'이 기기에 보관 안 됨',action:'detail',detail:summary.storageError,error:true};
  if(rejected)return {text:'저장이 거절됐습니다',link:'내용 보기',action:'notice',error:true};
  if(summary.saving&&!summary.error){const run=summary.progress307;return {text:run?`저장하는 중 ${n307(run.done)}/${n307(run.total)}`:'저장하는 중'};}
  if(summary.error||state.error)return {text:count||'저장 결과 확인 필요',link:state.error?'연결 확인 필요':'내용 보기',action:state.error?'notice':'detail',detail:summary.error,error:true};
  if(conflicts)return {text:count,link:`DB와 다름 ${n307(conflicts)}개`,action:'conflict',error:true};
  if(issues.length)return {text:said?`${n307(said)}개 저장했습니다`:count,link:`확인 필요 ${n307(issueCount307(issues))}개`,action:'issue',error:true};
  if(summary.blockedReason)return {text:count||'저장 확인 중',link:'내용 보기',action:'detail',detail:summary.blockedReason,error:true};
  return {text:count};
}

export function createSaveBar307({document:doc,el,button,onSave,onUndo,onCancel,onOpen,onReverse,onDismiss}){
  const bar=el('section',null,'s307-save'),text=el('p',null,'s307-save-text'),link=button('',()=>onOpen(action),'s307-save-link'),compare=el('div',null,'s307-save-compare'),undo=button('되돌리기',onUndo,'s307-save-tool'),save=button('변경 사항 저장',onSave,'au-primary');
  const done=el('section',null,'s307-save s307-save-done'),back=button('방금 저장한 내용 되돌리기',onReverse,'s307-save-tool'),close=button('닫기',onDismiss,'s307-save-tool');let action=null,shown=null;
  bar.setAttribute('aria-label','제작소 저장');text.setAttribute('role','status');withIcon307(doc,undo,'undo');undo.setAttribute('aria-keyshortcuts','Control+Z Meta+Z');save.setAttribute('aria-keyshortcuts','Control+S Meta+S');save.title='변경 사항 저장 (Ctrl+S / ⌘S)';
  bar.append(text,link,compare,undo,save);bar.hidden=true;
  done.setAttribute('aria-label','저장 결과');const said=el('p','저장했습니다','s307-save-text');said.setAttribute('role','status');withIcon307(doc,back,'undo');withIcon307(doc,close,'close');done.append(said,back,close);done.hidden=true;
  return {root:bar,done,save,undo,
    // sendable: something of what waits can go now. Without it the way on is the wrong field, not 저장.
    sync({state,summary,issues,base,cards,canUndo,offer,said=0,sendable=true,idle}){
      const rejected=state.phase==='invalid'&&state.writeState?.rejected===true,busy=summary.saving&&!rejected,now=saveText307({summary,state,issues,said:offer?said:0}),stuck=!busy&&issues.length>0&&!sendable;
      bar.hidden=!state.canEdit||idle;done.hidden=!state.canEdit||!bar.hidden||!offer;bar.setAttribute('aria-busy',String(busy));
      // The words are replaced only when they change: leaving a field redraws this line, and a tap whose first target is
      // taken away never becomes a click.
      const mark=JSON.stringify([now.text,now.link??null,now.error===true]);action=now;
      if(mark!==shown){shown=mark;const cut=/^저장 전 /.test(now.text)?5:0;text.replaceChildren(...(cut?[el('span',now.text.slice(0,cut),'s307-long'),el('span',now.text.slice(cut))]:[el('span',now.text)]));link.textContent=now.link??'';link.hidden=!now.link;bar.dataset.linked=String(Boolean(now.link));}
      const word=busy?'저장 확인 중…':'변경 사항 저장';if(save.dataset.word!==word){save.dataset.word=word;save.setAttribute('aria-label',word);if(busy)save.textContent=word;else save.replaceChildren(el('span','변경 사항 ','s307-long'),el('span','저장'));}
      bar.dataset.stuck=String(stuck);save.setAttribute('aria-disabled',String(stuck));save.disabled=!state.canEdit||summary.saving||Boolean(summary.blockedReason)||!summary.dirtyCount&&!issues.length;
      undo.disabled=!state.canEdit||!canUndo;undo.title=canUndo?'마지막 변경 1단계를 되돌립니다 (Ctrl+Z / ⌘Z). 저장한 내용은 바뀌지 않습니다.':'되돌릴 저장 전 변경이 없습니다.';
      renderCompare276({host:compare,el,button,state,summary,base,cards,icon:trigger=>withIcon307(doc,trigger,'compare'),onCancel});
    }};
}
