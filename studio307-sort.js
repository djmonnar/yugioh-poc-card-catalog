// One way to put a list in order: drag the handle with a finger, pen or mouse, or press the arrow keys on it.
// Rows move on screen while dragging; the new order is handed over once, when the handle is let go.
export function moveItem307(order,source,target,after=false){
  if(source===target||!order.includes(source)||!order.includes(target))return [...order];
  const next=order.filter(id=>id!==source);next.splice(next.indexOf(target)+(after?1:0),0,source);return next;
}
export function sortable307({rows,order,onMove,scroller=()=>null}){
  let ids=[...order],drag=null;
  const paint=()=>{for(const [index,id] of ids.entries())rows.get(id)?.item.style&&(rows.get(id).item.style.order=String(index));};
  const same=(a,b)=>a.length===b.length&&a.every((id,index)=>id===b[index]);
  function step(id,delta){
    if(drag)return;const target=ids[ids.indexOf(id)+delta];if(target==null)return;
    ids=moveItem307(ids,id,target,delta>0);paint();rows.get(id)?.grip.focus?.({preventScroll:true});onMove([...ids],id);
  }
  function finish(accepted){
    if(!drag)return;const {id,start}=drag;drag=null;if(!accepted)ids=start;
    for(const row of rows.values()){row.item.classList.remove('is-dragging');row.grip.setAttribute('aria-pressed','false');}
    paint();if(accepted&&!same(ids,start))onMove([...ids],id);
  }
  function follow(y){
    if(!drag||!Number.isFinite(y))return;
    const box=scroller();if(box){const area=box.getBoundingClientRect?.();if(area?.height>0){const top=Math.max(0,area.top),bottom=Math.min(area.bottom,globalThis.innerHeight??area.bottom);if(y<top+48)box.scrollTop-=14;else if(y>bottom-48)box.scrollTop+=14;}}
    const seen=ids.map(id=>({id,rect:rows.get(id)?.item.getBoundingClientRect?.()})).filter(row=>row.rect?.height>0);if(!seen.length)return;
    const over=seen.find(row=>y<row.rect.bottom)??seen.at(-1);if(over.id===drag.id)return;
    ids=moveItem307(ids,drag.id,over.id,y>=over.rect.top+over.rect.height/2);paint();
  }
  for(const [id,{item,grip}] of rows){
    grip.setAttribute('aria-pressed','false');
    grip.onkeydown=event=>{if(event.key==='Escape'&&drag){event.preventDefault();finish(false);}else if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();step(id,event.key==='ArrowUp'?-1:1);}};
    grip.onpointerdown=event=>{
      if(grip.disabled||drag||event.button!=null&&event.button!==0||event.isPrimary===false)return;event.preventDefault();
      drag={id,pointer:event.pointerId,start:[...ids]};item.classList.add('is-dragging');grip.setAttribute('aria-pressed','true');grip.focus?.({preventScroll:true});grip.setPointerCapture?.(event.pointerId);
    };
    const mine=event=>drag?.id===id&&drag.pointer===event.pointerId;
    grip.onpointermove=event=>{if(mine(event)){event.preventDefault();follow(event.clientY);}};
    grip.onpointerup=event=>{if(mine(event)){event.preventDefault();follow(event.clientY);grip.releasePointerCapture?.(event.pointerId);finish(true);}};
    grip.onpointercancel=event=>{if(mine(event))finish(false);};grip.onlostpointercapture=()=>{if(drag?.id===id)finish(false);};
  }
  paint();return {step,order:()=>[...ids],get dragging(){return drag!==null;}};
}
