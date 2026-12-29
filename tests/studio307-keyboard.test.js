import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createKeyboard307} from '../studio307-keyboard.js';

const target=()=>{const on=new Map();return {addEventListener(name,fn){(on.get(name)??on.set(name,new Set()).get(name)).add(fn);},removeEventListener(name,fn){on.get(name)?.delete(fn);},fire(name,event={}){for(const fn of [...on.get(name)??[]])fn(event);},count:()=>[...on.values()].reduce((n,set)=>n+set.size,0)};};
// A phone of 390x844: open(height) is a keyboard, laid over the page (iOS) or taking its room (Chrome).
function phone({over=false,width=390}={}){
  let now=1000;const timers=[],view=Object.assign(target(),{height:844,width,scale:1,offsetTop:0}),doc=Object.assign(target(),{activeElement:null}),style=new Map(),shell={dataset:{},style:{setProperty:(k,v)=>style.set(k,v)}},bar=target();
  const win={innerWidth:width,innerHeight:844,visualViewport:view,setTimeout:(run,ms)=>timers.push({run,at:now+ms}),clearTimeout:id=>{if(timers[id-1])timers[id-1].run=null;}};
  const node=(type,tag='INPUT')=>({tagName:tag,type,blurs:0,blur(){this.blurs++;doc.activeElement=null;doc.fire('focusout');},closest:()=>null,matches:()=>!['checkbox','radio','file'].includes(type)&&['INPUT','TEXTAREA'].includes(tag)});
  const keyboard=createKeyboard307({window:win,document:doc,shell,bars:[bar],clock:()=>now}),m={win,doc,view,bar,shell,node,keyboard,up:()=>shell.dataset.keyboard==='true',cover:()=>style.get('--s307-cover')??'',
    open(height=360){view.height=844-height;if(!over)win.innerHeight=view.height;view.fire('resize');},shut(){view.height=844;win.innerHeight=844;view.fire('resize');},
    focus(field){doc.activeElement=field;doc.fire('focusin',{target:field});},pass(ms){now+=ms;for(const timer of [...timers])if(timer.run&&timer.at<=now){const run=timer.run;timer.run=null;run();}}};
  return m;
}

test('307 the menu leaves with the keyboard, not with the focus: choosing a field with a hardware keyboard keeps it',()=>{
  const m=phone();m.focus(m.node('number'));assert.equal(m.up(),false);m.open();assert.equal(m.up(),true);assert.equal(m.cover(),'0px','the page itself became shorter');
  m.doc.activeElement.blur();m.shut();assert.equal(m.up(),false);
});
test('307 the save line stands on top of a keyboard that only covers the page',()=>{
  const m=phone({over:true});m.focus(m.node('text'));m.open(336);assert.equal(m.up(),true);assert.equal(m.cover(),'336px');
  m.view.offsetTop=120;m.view.fire('scroll');assert.equal(m.cover(),'216px','the page was pushed up under the keyboard');
  m.view.scale=2;m.view.height/=2;m.view.fire('resize');assert.equal(m.cover(),'0px','a page that is zoomed by hand is left alone');
});
test('307 a browser bar that slides away, a turned phone or a chosen switch is no keyboard',()=>{
  const m=phone();m.focus(m.node('number'));m.view.height=788;m.win.innerHeight=788;m.view.fire('resize');assert.equal(m.up(),false);
  m.win.innerWidth=844;m.win.innerHeight=m.view.height=390;m.view.fire('resize');assert.equal(m.up(),false,'each width has its own full height');
  const n=phone();n.focus(n.node('checkbox'));n.open();assert.equal(n.up(),false);
});
test('307 the save line does not move under a tap: the keyboard closing by that tap waits until it is over',()=>{
  const m=phone({over:true});m.focus(m.node('number'));m.open(336);assert.equal(m.cover(),'336px');
  m.bar.fire('pointerdown');m.doc.activeElement.blur();m.shut();assert.equal(m.cover(),'336px');m.pass(300);assert.equal(m.cover(),'336px');m.pass(600);assert.equal(m.up(),false);assert.equal(m.cover(),'0px');
});
test('307 Enter or a swipe over the results ends a search; Korean being composed and other fields are not interrupted',()=>{
  const m=phone(),search=m.node('search'),price=m.node('number');m.focus(search);m.doc.fire('keydown',{key:'Enter',isComposing:true,target:search});assert.equal(search.blurs,0);
  m.doc.fire('keydown',{key:'Enter',target:search});assert.equal(search.blurs,1);m.focus(search);m.doc.fire('touchmove',{target:search});assert.equal(search.blurs,1);m.doc.fire('touchmove',{target:{}});assert.equal(search.blurs,2);
  m.focus(price);m.doc.fire('keydown',{key:'Enter',target:price});m.doc.fire('touchmove',{target:{}});assert.equal(price.blurs,0);
});
test('307 without a visual viewport nothing is guessed, and everything is let go again',()=>{
  const doc=Object.assign(target(),{activeElement:null}),shell={dataset:{}},none=createKeyboard307({window:{innerWidth:390,innerHeight:844},document:doc,shell});doc.fire('focusin');assert.equal(shell.dataset.keyboard,undefined);none.destroy();assert.equal(doc.count(),0);
  const m=phone();m.focus(m.node('text'));m.keyboard.destroy();assert.equal(m.doc.count()+m.view.count()+m.bar.count(),0);
});
test('307 the styles follow the keyboard and nothing else',async()=>{
  const css=await readFile(new URL('../studio307.css',import.meta.url),'utf8');
  assert.match(css,/\.au-app\[data-keyboard=true\] \.s307-nav\{visibility:hidden\}/);assert.match(css,/\.au-app\[data-keyboard=true\] \.s307-save\{bottom:var\(--s307-cover,0px\)\}/);
  const rules=css.replace(/\/\*[\s\S]*?\*\//g,'').match(/[^{}]+(?=\{)/g).filter(rule=>/\.s307-(?:nav|save)\b/.test(rule)&&/:focus(?!-)/.test(rule));assert.deepEqual(rules,[],'the menu and the save line do not follow the focus');
});
