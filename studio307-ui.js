// Small parts the screens share: one icon set on a 24 grid, and one sheet (from the bottom on a phone, from the side on a desktop).
const SVG='http://www.w3.org/2000/svg';
const ICONS307={
  card:['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z','M8.5 7h7v6.5h-7z','M8.5 17h7'],
  deck:['M10.5 7.5h8a1.5 1.5 0 0 1 1.5 1.5v10.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 9 19.5V9a1.5 1.5 0 0 1 1.5-1.5z','M6.5 18V6.5A1.5 1.5 0 0 1 8 5h9','M4 15.5v-11A1.5 1.5 0 0 1 5.5 3H14'],
  route:['M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z','M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z','M18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z','M7.3 17.5l3.4-4','M13.3 10.5l3.4-4'],
  person:['M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4z','M4.5 20.5c.8-3.6 3.7-5.6 7.5-5.6s6.7 2 7.5 5.6'],
  relic:['M12 12.8C9.3 10.6 8 8.6 8 6.7a4 4 0 0 1 8 0c0 1.9-1.3 3.9-4 6.1z','M12 12.8V21','M6.5 14.8h11'],
  history:['M4.2 12a7.8 7.8 0 1 0 2.3-5.5','M4 4.2v3.9h3.9','M12 8v4.3l2.9 1.8'],
  search:['M10.8 17.3a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z','M15.6 15.6L20 20'],
  menu:['M4 7h16','M4 12h16','M4 17h16'],
  sort:['M7 4.5v15','M3.8 16.3L7 19.5l3.2-3.2','M13.5 6.5H20','M13.5 11.5h4.5','M13.5 16.5h2.5'],
  filter:['M4 7h16','M7 12h10','M10 17h4'],
  grid:['M4.5 4.5h6v6h-6z','M13.5 4.5h6v6h-6z','M4.5 13.5h6v6h-6z','M13.5 13.5h6v6h-6z'],
  list:['M4.5 5.5h2v2h-2z','M4.5 11h2v2h-2z','M4.5 16.5h2v2h-2z','M10 6.5h9.5','M10 12h9.5','M10 17.5h9.5'],
  select:['M6.5 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z','M8.5 12.2l2.5 2.5 4.7-5'],
  close:['M6 6l12 12','M18 6L6 18'],
  undo:['M8.5 5L4.5 9l4 4','M4.5 9h9.7a5.3 5.3 0 0 1 0 10.6H11'],
  compare:['M8 4.5L4.5 8 8 11.5','M4.5 8H19','M16 12.5l3.5 3.5-3.5 3.5','M19.5 16H5'],
  trash:['M5 7h14','M9.5 7V4.5h5V7','M7 7l.9 12.5h8.2L17 7'],
  refresh:['M19.5 12a7.5 7.5 0 1 1-2.2-5.3','M19.8 4.2v3.9h-3.9'],
  back:['M14.5 5.5L8 12l6.5 6.5'],
  next:['M9.5 5.5L16 12l-6.5 6.5'],
  plus:['M12 5v14','M5 12h14'],
  edit:['M5 19l.8-3.6L15.7 5.5a1.7 1.7 0 0 1 2.4 0l.4.4a1.7 1.7 0 0 1 0 2.4L8.6 18.2z','M13.6 7.6l2.8 2.8'],
  star:['M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z'],
  more:['M6 12h.01','M12 12h.01','M18 12h.01'],
  import:['M12 4.5v10','M8 10.8l4 4 4-4','M5 16.5v2a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-2'],
  grip:['M9 6.5h.01','M15 6.5h.01','M9 12h.01','M15 12h.01','M9 17.5h.01','M15 17.5h.01']
};
const node=(doc,tag)=>doc.createElementNS?doc.createElementNS(SVG,tag):doc.createElement(tag);
export function icon307(doc,name,size=24){
  const svg=node(doc,'svg');for(const [key,value] of Object.entries({viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor','stroke-width':name==='grip'||name==='more'?2.6:1.7,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'s307-icon'}))svg.setAttribute(key,String(value));
  for(const d of ICONS307[name]??[]){const path=node(doc,'path');path.setAttribute('d',d);svg.append(path);}
  return svg;
}
// A button with an icon keeps its words for everyone who cannot see the picture; CSS decides where the words show.
export function withIcon307(doc,button,name,label=button.textContent){
  const text=doc.createElement('span');text.className='s307-word';text.textContent=label;button.replaceChildren(icon307(doc,name),text);button.setAttribute('aria-label',label);return button;
}

export function createSheet307({document:doc=globalThis.document,onError=()=>{},onClose=()=>{}}={}){
  let dialog=null,view=null;
  const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
  function ensure(){
    if(dialog)return dialog;
    dialog=el('dialog',null,'s307-sheet');dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    // The browser reports a close a moment later; by then the next sheet may already stand here.
    dialog.addEventListener('close',()=>{if(dialog.open)return;const closed=view;view=null;dialog.replaceChildren();closed?.onClose?.();onClose(closed?.key);});
    doc.body.append(dialog);return dialog;
  }
  function draw(){
    const box=ensure(),old=box.querySelector('.s307-sheet-body'),top=old?.scrollTop??0,active=doc.activeElement,key=box.contains(active)?active?.dataset?.editKey:null,range=key&&typeof active.selectionStart==='number'?[active.selectionStart,active.selectionEnd]:null;
    const head=el('div',null,'s307-sheet-head'),body=el('div',null,'s307-sheet-body'),foot=el('div',null,'s307-sheet-foot'),close=el('button');
    box.setAttribute('aria-label',view.title);box.dataset.sheet=view.key;
    close.type='button';close.className='s307-plain';close.onclick=()=>dialog.close();withIcon307(doc,close,'close','닫기');head.append(el('h2',view.title),close);
    try{view.render(body,foot);}catch(error){onError(error);}
    box.replaceChildren(head,body,...(foot.children.length?[foot]:[]));
    body.scrollTop=top;
    if(key){const next=[...box.querySelectorAll('[data-edit-key]')].find(n=>n.dataset.editKey===key);if(next){next.focus({preventScroll:true});if(range&&next.setSelectionRange)try{next.setSelectionRange(...range);}catch{/* number fields have no caret */}}}
  }
  return {
    open(next){if(view&&view!==next)view.onClose?.();view=next;draw();if(!dialog.open)dialog.showModal();if(next.focus)dialog.querySelector(next.focus)?.focus({preventScroll:true});},
    // Drawn again with the newest rows; a field being typed in keeps its caret.
    refresh(){if(dialog?.open&&view)draw();},
    close(){if(dialog?.open)dialog.close();},
    get key(){return dialog?.open?view?.key??null:null;},get root(){return dialog;},
    destroy(){dialog?.remove();dialog=null;view=null;}
  };
}
