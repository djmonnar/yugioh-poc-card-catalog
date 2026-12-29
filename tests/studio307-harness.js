// The whole signed-in editor on synthetic data: preview client, store and shell exactly as app.js wires them.
import {fileURLToPath} from 'node:url';
import {webcrypto} from 'node:crypto';
import {AuthoringStore039} from '../authoring039-store.js';
import {mountAuthoringShell039} from '../authoring039-shell.js';
import {createDraftBackup170} from '../authoring170-drafts.js';
import {createPreviewClient170} from '../authoring170-preview.js';
import {previewSeed170} from '../scripts/preview170-seed.mjs';
import {Document041,button041} from './authoring041-test-dom.js';

const repo=fileURLToPath(new URL('../',import.meta.url)),copy=structuredClone;
const tick=()=>new Promise(resolve=>setImmediate(resolve));
export const flush307=async()=>{for(let n=0;n<5;n++)await tick();};
export async function until307(done,message){for(let n=0;n<400;n++){if(done())return;await new Promise(resolve=>setTimeout(resolve,2));}throw Error(message);}
export class Storage307{constructor(){this.map=new Map();}get length(){return this.map.size;}key(i){return [...this.map.keys()][i]??null;}getItem(k){return this.map.get(k)??null;}setItem(k,v){this.map.set(k,String(v));}removeItem(k){this.map.delete(k);}}

let base=null;
export async function seed307(change=()=>{}){base??=await previewSeed170(repo);const seed=copy(base);change(seed);return seed;}
export const rowOf307=(seed,type,id)=>seed.rows.find(row=>row.entity_type===type&&row.entity_id===id);

function window307(href){
  const listeners=new Map(),entries=[href];let at=0;
  const win={location:{href},scrollY:0,scrolls:[],pushed:0,replaced:0,
    history:{state:null,pushState(_s,_t,url){entries.splice(++at);entries.push(win.location.href=new URL(url,win.location.href).href);win.pushed++;},replaceState(_s,_t,url){entries[at]=win.location.href=new URL(url,win.location.href).href;win.replaced++;}},
    back(){if(at>0){win.location.href=entries[--at];win.fire('popstate',{});}},
    addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn);},removeEventListener(name,fn){listeners.get(name)?.delete(fn);},
    fire(name,event){for(const fn of listeners.get(name)??[])fn(event);},
    setTimeout:(fn,ms)=>{const timer=setTimeout(fn,ms);timer.unref?.();return timer;},clearTimeout,
    scrollTo(where){win.scrollY=typeof where==='object'?where.top??0:arguments[1]??0;win.scrolls.push(win.scrollY);},
    URL:{createObjectURL:()=>'blob:studio307',revokeObjectURL(){}}};
  return win;
}

export async function studio307(t,{search='?section=cards',seed=null,session=new Storage307(),local=new Storage307(),history=null}={}){
  const client=createPreviewClient170({seed:seed??await seed307(),crypto:webcrypto,storage:null}),writes=[],rpc=client.rpc;
  client.rpc=async(name,args)=>{if(name==='poc_apply_intent039')writes.push(copy(args.p_intent));return rpc(name,args);};
  const store=new AuthoringStore039({client,storage:new Storage307(),crypto:webcrypto,events:{},debounceMs:2,idleRefreshMs:100000,pollMs:0});await store.start();
  const document=new Document041(),root=document.createElement('main');document.body.append(root);
  const window=window307('https://example.test/index.html'+search),backup=createDraftBackup170({session,local});
  const mount=()=>mountAuthoringShell039({root,store,document,window,manualSave:true,draftStorage:backup.storage,draftBackup170:backup,savedStorage307:local,history170:history});
  let shell=mount();await flush307();
  t.after(async()=>{shell?.destroy();store.stop();await flush307();});
  return {client,store,document,root,window,backup,session,local,writes,get shell(){return shell;},
    // What a reload does: the page starts again from its address and its own storage.
    async reload(){shell.destroy();shell=mount();await flush307();}};
}
export const bar307=m=>m.root.querySelector('.s307-save');
// What the one line of the save bar leads to: a wrong field, two versions of an item, or the list of all changes.
export const link307=m=>{const node=bar307(m).querySelector('.s307-save-link');return node.hidden?'':node.textContent;};
export const follow307=async m=>{bar307(m).querySelector('.s307-save-link').click();await flush307();};
export const conflicts307=async m=>{await follow307(m);return m.document.querySelectorAll('.s307-sheet').find(node=>node.open&&node.dataset.sheet==='conflicts');};
export const discard307=async m=>{const bar=bar307(m);bar.querySelector('.au-compare-trigger276').click();await flush307();button041(bar.querySelector('.au-compare-dialog276'),'모두 취소').click();await flush307();};
export const status307=m=>m.root.querySelector('.au-save-status').textContent;
