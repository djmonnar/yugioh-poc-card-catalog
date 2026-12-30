import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuthoringPanels039,normalizeCatalog039} from '../authoring039-panels.js';
import {Document041,fixture041,field041} from './authoring041-test-dom.js';

const clone=structuredClone,pause=()=>new Promise(resolve=>setTimeout(resolve,20));
function mounted(t,{onChange}={}){
  const state=fixture041(),document=new Document041(),main=document.createElement('main'),root=document.createElement('div'),errors=[],writes=[];
  state.user={id:'scroll-editor056'};state.entities.push({entity_type:'category',entity_id:'지원-공용',version:1,content:{name:'지원-공용',archived:false},state:'saved',issues:[]});
  document.scrollingElement=document.body;document.body.scrollTop=0;document.body.scrollLeft=0;main.scrollTop=0;main.scrollLeft=0;document.body.append(main);main.append(root);
  const panels=createAuthoringPanels039({document,onChange:(...args)=>{writes.push(clone(args));return onChange?.(...args,{state,document,main,root,panels});},onError:error=>errors.push(error)});
  const replace=root.replaceChildren.bind(root);root.replaceChildren=(...nodes)=>{replace(...nodes);document.scrollingElement.scrollTop=0;main.scrollTop=0;};
  panels.render('categories',root,state);t.after(()=>panels.destroy());
  return {state,document,main,root,panels,errors,writes};
}

test('card category toggles keep the current modal and document scroll when their metadata is redrawn',async t=>{
  const m=mounted(t,{onChange:(type,id,fields,_options,{state,panels,root})=>{
    state.entities.push({entity_type:type,entity_id:id,version:2,content:fields,state:'saved',issues:[]});panels.render('categories',root,state);return {applied_revision:2};
  }});
  m.panels.openCard(normalizeCatalog039(m.state).find(card=>card.source_id===0));
  const dialog=m.document.body.querySelector('.au-card-detail');assert.ok(dialog);dialog.scrollTop=1400;dialog.scrollLeft=0;m.document.body.scrollTop=4100;
  const replace=dialog.replaceChildren.bind(dialog);dialog.replaceChildren=(...nodes)=>{replace(...nodes);dialog.scrollTop=0;};
  const checkbox=field041(dialog,'지원-공용');assert.ok(checkbox);checkbox.checked=true;checkbox.fire('change');await pause();
  assert.equal(dialog.scrollTop,1400);assert.equal(m.document.body.scrollTop,4100);assert.equal(field041(dialog,'지원-공용').checked,true);
});
