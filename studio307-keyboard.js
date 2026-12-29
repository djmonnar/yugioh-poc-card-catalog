// The keyboard of a phone. The menu leaves while the keyboard is really up, not while a field merely has the focus, and
// the save line then stands on top of the keyboard. What a finger is tapping does not move: a tap on the save line often
// ends the typing, and its next tap must land on the same button.
const TALL=140,HOLD=800,SHUT=500;
const typing=node=>Boolean(node?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea'));
export function createKeyboard307({window:win,document:doc,shell,bars=[],clock=()=>Date.now()}){
  const view=win.visualViewport??null,tallest=new Map(),undo=[];let shown={up:false,cover:0},held=0,left=0,timer=null;
  const on=(target,name,run,options)=>{target?.addEventListener?.(name,run,options);undo.push(()=>target?.removeEventListener?.(name,run,options));};
  function read(){
    // Some browsers make the page shorter, others only lay the keyboard over it. Both show less than this width once had.
    const width=Math.round(win.innerWidth??0),page=win.innerHeight??0,zoom=view.scale||1,seen=view.height*zoom,full=Math.max(tallest.get(width)??0,page,seen);tallest.set(width,full);
    const up=full-seen>TALL&&(typing(doc.activeElement)||clock()-left<SHUT);return {up,cover:up&&zoom<1.05?Math.max(0,Math.round(page-(view.offsetTop||0)-view.height)):0};
  }
  function later(wait){if(timer!=null)win.clearTimeout(timer);timer=win.setTimeout(()=>{timer=null;sync();},Math.max(16,wait));}
  function sync(){
    const next=read(),now=clock();if(next.up===shown.up&&next.cover===shown.cover)return;
    if(now<held){later(held-now);return;}
    shown=next;if(next.up)shell.dataset.keyboard='true';else delete shell.dataset.keyboard;shell.style?.setProperty?.('--s307-cover',`${next.cover}px`);
  }
  if(view){
    on(view,'resize',sync);on(view,'scroll',sync);on(doc,'focusin',sync);on(doc,'focusout',()=>{left=clock();sync();later(SHUT);});
    for(const bar of bars)on(bar,'pointerdown',()=>{if(shown.up)held=clock()+HOLD;},{passive:true});
  }
  // A search is over with Enter, or when its results are swiped: the keyboard makes room for them.
  const narrow=()=>(win.innerWidth??1280)<=700||win.matchMedia?.('(pointer:coarse)')?.matches===true;
  on(doc,'keydown',event=>{const field=event.target;if(event.key==='Enter'&&!event.isComposing&&field?.type==='search'&&!field.closest?.('.s307-search')&&narrow())field.blur?.();});
  on(doc,'touchmove',event=>{const field=doc.activeElement;if(field?.type==='search'&&field!==event.target)field.blur?.();},{passive:true});
  return {sync,destroy(){if(timer!=null)win.clearTimeout(timer);for(const off of undo)off();}};
}
