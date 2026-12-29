// The whole editor (store, drafts, shell) on synthetic rows with a server that checks versions and applies a request
// completely or not at all. Nothing here reaches a network, a session or a DB.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto,createHash} from 'node:crypto';
import {AuthoringStore039,PROJECT039,IDENTITY039} from '../authoring039-store.js';
import {mountAuthoringShell039} from '../authoring039-shell.js';
import {Document041,field041,button041} from './authoring041-test-dom.js';
export const copy=structuredClone,hash307=value=>createHash('sha256').update(value).digest('hex');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
export const flush307=async()=>{await tick();await tick();};
class Memory307{constructor(){this.values=new Map();}getItem(key){return this.values.get(key)??null;}setItem(key,value){this.values.set(key,String(value));}removeItem(key){this.values.delete(key);}}
export const ZONES307=['1:battle','1:elite','1:boss','2:battle','2:elite','2:boss','3:battle','3:elite','3:boss'];
export const row307=(type,id,content,version=1)=>({entity_type:type,entity_id:id,version,state:'saved',issues:[],content:copy(content)});
export const cards307=Array.from({length:9},(_,i)=>({source_id:i+1,code:10001+i,alias:0,identity_key:hash307('synthetic307-card-'+i),web_slot:i+1,native_type:17,playable:true,token:false,name:'합성 카드 '+(i+1),name_english:'Synthetic '+i,description:'검증 전용 카드',rarity:'N',stock:true,draw_enabled:true,normal_limit:3,speed_limit:null,attack:1000,defense:1000,level:4,race:1,attribute:1,type_name:'일반 몬스터'}));
export const deck307=(id='deck-a',offset=0,over={})=>row307('deck',id,{name:id,deck_name:id,main:cards307.slice(offset,offset+7).map((card,i)=>({source_id:card.source_id,identity_key:card.identity_key,count:i===6?2:3})),extra:[],banlist_enabled:false,profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false,...over});
const lp=value=>[{kind:'lp_bonus',value}],face=id=>({profile_id:id,art_key:`CharacterPresentation012/images/${id}/start`});
export const people307=[
  {id:'character-yugi',...face('yugi'),profile:{name:'합성 유희',skills:[],skill_profiles:[]}},
  {id:'character-kaiba',...face('kaiba'),profile:{name:'합성 카이바',skills:lp(500),skill_profiles:[{profile_id:'kaiba-one',name:'같은 이름 특성',skills:lp(1200)},{profile_id:'kaiba-two',name:'같은 이름 특성',skills:lp(2400)}]}},
  {id:'character-yugi-alt',...face('yugi'),profile:{name:'합성 다른 유희',skills:lp(700),skill_profiles:[{profile_id:'alt-profile',name:'다른 유희 특성',skills:lp(1400)}]}}
];
export const encounter307=(who='character-yugi',over={})=>{const person=people307.find(item=>item.id===who);return {name:person.profile.name,deck_name:'표시 덱',profile_id:person.profile_id,art_key:person.art_key,banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:who,shared_skill_profile_id:null,use_shared_skills:false,...copy(over)};};
export const entry307=(id,{deck='deck-a',who,weight=1,...over}={})=>({entry_id:id,deck_id:deck,weight,encounter:encounter307(who,over)});

// zones: {'1:battle':[entry307(...)]}; change(rows): last say on the rows of the DB; able(capabilities): what the DB offers.
export async function studio307(t,{zones={},decks=[deck307(),deck307('deck-b',2)],change=()=>{},able=()=>{},search='?section=chapters',guest=false}={}){
  const capabilities=JSON.parse(fs.readFileSync(new URL('./fixtures/authoring-capabilities066.json',import.meta.url),'utf8'));capabilities.deck_compositions044=true;able(capabilities);
  const rows=[...decks,...ZONES307.map(id=>{const [chapter,role]=id.split(':');return row307('chapter_role',id,{chapter:Number(chapter),role,lp_bonus:0,entries:zones[id]??[]});}),...people307.map(item=>row307('character',item.id,{...item.profile,portrait:''}))];change(rows);
  const remote={rows,revision:1,writes:[],commits:0,requests:new Map(),rejectOnce:null,offlineOnce:false},memory=new Memory307(),bank=new Memory307();
  const payload=JSON.stringify({catalog:cards307,deck_rules035:{rows:[]},opponents:{opponents:[],chapters:[]},starters:{starters:[]},content022:{relics:[],events:[]},meta017:{},characters:people307,shop_rules:{}});
  const wire=()=>({schema:1,kind:'unified039-bootstrap',project_id:PROJECT039,view:'authoring',project_revision:remote.revision,unchanged:false,permissions:{can_edit:!guest},capabilities:copy(capabilities),catalog:{cards:copy(cards307)},characters:copy(people307),authoring:guest?null:{entities:copy(remote.rows)},game:{schema:1,kind:'poc-unified-game039',authoring_revision:remote.revision,game_revision:1,metadata_revision:'1',identity:IDENTITY039,source_fingerprint:hash307(payload),payload_json:payload}});
  const client={auth:{getSession:async()=>({data:{session:guest?null:{user:{id:'studio307-editor'}}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args)=>{
    if(name==='poc_bootstrap039')return {data:wire()};
    assert.equal(name,'poc_apply_intent039');const intent=copy(args.p_intent);remote.writes.push(intent);
    if(remote.offlineOnce){remote.offlineOnce=false;throw new TypeError('synthetic offline');}
    if(remote.requests.has(intent.request_id))return {data:copy(remote.requests.get(intent.request_id))};
    if(remote.rejectOnce){const error=remote.rejectOnce;remote.rejectOnce=null;return {error};}
    const error=remote.check?.(intent);if(error)return {error};
    if(intent.expected_project_revision!==remote.revision||intent.changes.some(item=>item.expected_entity_version!==(remote.rows.find(row=>row.entity_type===item.entity_type&&row.entity_id===item.entity_id)?.version??0)))return {error:{code:'P0001',message:'unified039_conflict'}};
    const next=copy(remote.rows),revision=remote.revision+1,changed=[];
    for(const item of intent.changes){
      const at=next.findIndex(row=>row.entity_type===item.entity_type&&row.entity_id===item.entity_id);
      if(item.operation==='delete'){next.splice(at,1);changed.push({entity_type:item.entity_type,entity_id:item.entity_id,deleted:true,version:revision});continue;}
      const value=row307(item.entity_type,item.entity_id,{...(next[at]?.content??{}),...item.fields},revision);if(at<0)next.push(value);else next[at]=value;changed.push(copy(value));
    }
    remote.rows=next;remote.revision=revision;remote.commits++;
    const ack={schema:1,kind:'unified039-write-ack',request_id:intent.request_id,applied_revision:revision,observed_project_revision:revision,entities:changed,game_revision:1,game_source_fingerprint:hash307(payload),issues:[]};remote.requests.set(intent.request_id,copy(ack));return {data:ack};
  }};
  const m={remote,writes:remote.writes,canonical:(type,id)=>remote.rows.find(row=>row.entity_type===type&&row.entity_id===id),entries:id=>m.canonical('chapter_role',id).content.entries};
  async function mount(href){
    const store=new AuthoringStore039({client,storage:memory,crypto:webcrypto,events:{},debounceMs:100000,idleRefreshMs:100000,pollMs:0});await store.start();store.flushPending083=()=>{}; // A request waits in the outbox until the test sends it.
    const document=new Document041(),root=document.createElement('main');document.body.append(root);
    const go=url=>{window.location.href=new URL(url,window.location.href).href;},window={location:{href},history:{replaceState:(_state,_title,url)=>go(url),pushState:(_state,_title,url)=>go(url)},addEventListener(){},removeEventListener(){},setTimeout(fn,ms){const timer=setTimeout(fn,ms);timer.unref?.();return timer;},clearTimeout,scrollTo(){}};
    const shell=mountAuthoringShell039({root,store,manualSave:true,draftStorage:bank,document,window});Object.assign(m,{store,document,root,window,shell});await flush307();
  }
  await mount(`https://example.test/index.html${search}`);
  t.after(()=>{m.shell.destroy();m.store.stop();});
  return Object.assign(m,{
    bar:()=>m.root.querySelector('.s307-save'),link:()=>{const node=m.root.querySelector('.s307-save-link');return node.hidden?'':node.textContent;},sheet:()=>m.document.querySelectorAll('.s307-sheet').filter(node=>node.open).at(-1)??null,form:()=>m.root.querySelector('.s307-place'),notice:()=>m.root.querySelector('.au-notice'),
    param:name=>new URL(m.window.location.href).searchParams.get(name),drafts:()=>m.shell.drafts060.summary(),view:(type,id)=>m.shell.drafts060.overlay(m.store.snapshot()).entities.find(row=>row.entity_type===type&&row.entity_id===id),
    async go(section,place={}){m.shell.navigate(section,place);await flush307();},
    async press(label,root=m.root){const node=button041(root,label);assert.ok(node,'Missing button '+label);node.click();await flush307();return node;},
    async type(label,value,{root=m.root,event='input'}={}){const control=field041(root,label);assert.ok(control,'Missing field '+label);control.focus();control.value=String(value);control.fire(event);control.blur();await flush307();return control;},
    async choose(label,text,root=m.root){const control=field041(root,label);assert.ok(control,'Missing choice '+label);const option=control.options.find(row=>row.textContent.includes(text));assert.ok(option,`${label}: ${control.options.map(row=>row.textContent)}`);return m.type(label,option.value,{root,event:'change'});},
    async zone(id,root=m.form()){const node=root.querySelectorAll('.s307-zone').find(item=>item.dataset.zone===id);assert.ok(node,'Missing zone '+id);node.click();await flush307();},
    async save(){await m.press('변경 사항 저장',m.bar());},
    // Sends what waits; everything pressed together must wait as one request.
    async send(){await flush307();assert.equal(m.store.queue.length,1,'one complete request: '+m.root.querySelector('.au-toast')?.textContent);await m.store.drain();await flush307();},
    async refresh(){await m.store.refresh(true);await flush307();},
    async reload(){m.shell.destroy();m.store.stop();await mount(m.window.location.href);}
  });
}
