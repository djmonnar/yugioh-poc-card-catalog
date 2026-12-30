import test from 'node:test';
import assert from 'node:assert/strict';
import {moveItem307,sortable307} from '../studio307-sort.js';
import {Document041} from './authoring041-test-dom.js';

function mounted(ids=['가','나','다']){
  const document=new Document041(),list=document.createElement('ol'),rows=new Map(),moves=[];document.body.append(list);
  for(const id of ids){const item=document.createElement('li'),grip=document.createElement('button');item.append(grip);list.append(item);rows.set(id,{item,grip});item.getBoundingClientRect=()=>{const top=Number(item.style.order)*50;return {top,bottom:top+50,height:50};};}
  const sorter=sortable307({rows,order:ids,onMove:(next,id)=>moves.push([next,id])}),shown=()=>[...rows].sort((a,b)=>a[1].item.style.order-b[1].item.style.order).map(([id])=>id);
  const press=(id,extra={})=>rows.get(id).grip.fire('pointerdown',{pointerId:1,button:0,isPrimary:true,clientY:0,...extra}),move=(id,clientY,extra={})=>rows.get(id).grip.fire('pointermove',{pointerId:1,clientY,...extra});
  return {document,rows,moves,sorter,shown,press,move};
}

test('307 moving one item keeps its neighbours and never changes the source list',()=>{
  const source=['가','나','다','라'];assert.deepEqual(moveItem307(source,'가','다',true),['나','다','가','라']);assert.deepEqual(moveItem307(source,'라','나'),['가','라','나','다']);
  assert.deepEqual(moveItem307(source,'가','없음'),source);assert.deepEqual(moveItem307(source,'나','나'),source);assert.deepEqual(source,['가','나','다','라']);
});
test('307 arrow keys move the row, keep the handle focused and report one finished order each',()=>{
  const m=mounted(),grip=m.rows.get('가').grip;grip.focus();grip.fire('keydown',{key:'ArrowDown'});
  assert.deepEqual(m.moves,[[['나','가','다'],'가']]);assert.deepEqual(m.shown(),['나','가','다']);assert.equal(m.document.activeElement,grip);
  m.rows.get('나').grip.fire('keydown',{key:'ArrowUp'});assert.equal(m.moves.length,1,'The first row has nowhere to go.');
});
test('307 a drag previews in place and hands the order over once, when it is let go',()=>{
  const m=mounted();for(const pointerType of ['touch','mouse','pen']){const n=mounted();n.press('가',{pointerType});n.move('가',140);assert.deepEqual(n.shown(),['나','다','가']);assert.deepEqual(n.moves,[]);n.rows.get('가').grip.fire('pointerup',{pointerId:1,clientY:140});assert.deepEqual(n.moves,[[['나','다','가'],'가']]);assert.equal(n.sorter.dragging,false);}
  m.press('나');m.move('나',60);m.rows.get('나').grip.fire('pointerup',{pointerId:1,clientY:60});assert.deepEqual(m.moves,[],'Letting go in the same place is no change.');
});
test('307 a cancelled drag, a lost pointer and Escape put the row back',()=>{
  for(const end of ['pointercancel','lostpointercapture','escape']){
    const m=mounted();m.press('다');m.move('다',5);assert.deepEqual(m.shown(),['다','가','나']);
    if(end==='escape')m.rows.get('다').grip.fire('keydown',{key:'Escape'});else m.rows.get('다').grip.fire(end,{pointerId:1});
    assert.deepEqual(m.shown(),['가','나','다'],end);m.rows.get('다').grip.fire('pointerup',{pointerId:1,clientY:5});assert.deepEqual(m.moves,[]);assert.equal(m.rows.get('다').item.classList.contains('is-dragging'),false);
  }
});
test('307 other buttons, second fingers and disabled handles do not start a drag',()=>{
  const m=mounted();m.press('가',{button:2});m.move('가',140);m.press('가',{isPrimary:false});m.move('가',140);m.rows.get('가').grip.disabled=true;m.press('가');m.move('가',140);assert.deepEqual(m.shown(),['가','나','다']);
  m.rows.get('가').grip.disabled=false;m.press('가');m.move('가',140,{pointerId:9});assert.deepEqual(m.shown(),['가','나','다']);
});
