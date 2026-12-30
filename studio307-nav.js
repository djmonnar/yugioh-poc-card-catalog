// Six places. Every older ?section= value still opens; it is a tab inside one of them.
import {icon307} from './studio307-ui.js';
export const NAV307=Object.freeze([
  {key:'card',label:'카드',icon:'card',items:[['cards','카드'],['categories','카테고리'],['packs','카드팩']]},
  {key:'deck',label:'덱',icon:'deck',items:[['decks','덱'],['starters','시작 덱']]},
  {key:'chapter',label:'장별 편성',icon:'route',items:[['chapters','편성'],['map','맵 분포']]},
  {key:'character',label:'캐릭터',icon:'person',items:[['characters','캐릭터']]},
  {key:'content',label:'유물·이벤트',icon:'relic',items:[['relics','유물'],['events','이벤트'],['shop','상점'],['balance','점수·보상']]},
  {key:'record',label:'기록',icon:'history',items:[['history','변경 이력'],['recovery','이전 자료']]}
]);
export const navGroup307=section=>NAV307.find(group=>group.items.some(([key])=>key===section))??NAV307[0];

// bar: the bottom bar on a phone, the sidebar on a desktop. tabs: the same sub-items above a phone screen.
export function createNav307({document:doc=globalThis.document,el,button,navigate}){
  const bar=el('nav',null,'au-navigation s307-nav'),tabs=el('nav',null,'s307-tabs'),last=new Map(),groups=new Map();let drawn=null,current=null;
  bar.setAttribute('aria-label','원정 제작 영역');tabs.setAttribute('aria-label','하위 메뉴');
  const item=([key,label])=>{const b=button(label,()=>navigate(key));b.dataset.section=key;return b;};
  for(const group of NAV307){
    const box=el('div',null,'s307-nav-group'),subs=el('div',null,'s307-nav-subs'),main=button('',()=>navigate(navGroup307(current)===group?current:last.get(group.key)??group.items[0][0]),'s307-nav-main');
    main.dataset.group=group.key;main.append(icon307(doc,group.icon),el('span',group.label));box.dataset.group=group.key;box.append(main);
    if(group.items.length>1){subs.append(...group.items.map(item));box.append(subs);}
    groups.set(group,{box,main,subs});bar.append(box);
  }
  const mark=(b,on)=>{b.classList.toggle('active',on);b.setAttribute('aria-current',on?'page':'false');};
  function sync(section){
    const open=navGroup307(section);current=section;last.set(open.key,section);
    for(const [group,{box,main,subs}] of groups){
      box.classList.toggle('s307-open',group===open);main.classList.toggle('active',group===open);
      main.setAttribute('aria-current',group!==open?'false':group.items.length>1?'true':'page');
      for(const b of subs.children)mark(b,b.dataset.section===section);
    }
    if(drawn!==open){drawn=open;tabs.replaceChildren(...(open.items.length>1?open.items.map(item):[]));tabs.hidden=open.items.length<2;}
    for(const b of tabs.children)mark(b,b.dataset.section===section);
  }
  return {bar,tabs,sync};
}
