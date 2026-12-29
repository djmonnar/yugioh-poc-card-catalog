// The panels alone on synthetic rows: one opponent, one starter deck or one character, and the shared trait editor in it.
import {createAuthoringPanels039,normalizeCatalog039} from '../authoring039-panels.js';
import {validateAuthoringChange066} from '../authoring066-validation.js';
import {Document041,fixture041,button041,named041} from './authoring041-test-dom.js';
const copy=structuredClone;
export const tick307=()=>new Promise(resolve=>setImmediate(resolve));
export const typed307=(kind,value=0)=>({kind,value,threshold:0,sourceId:-1,position:0,entries:[]});
export const encounter307=(over={})=>({name:'테스트 유희',deck_name:'상대 덱',profile_id:'yugi',art_key:'CharacterPresentation012/images/yugi/start',banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[],shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false,...over});
// Decks of the fixture all hold the same twenty cards; a deck here differs from the others by one card, as real ones do.
export function distinctDecks307(state,count){
  const decks=state.entities.filter(row=>row.entity_type==='deck').slice(0,count),used=new Set(decks[0].content.main.map(row=>row.source_id)),spare=normalizeCatalog039(state).filter(card=>!used.has(card.source_id)&&card.source_id&&card.playable!==false&&!card.special&&(card.normal_limit??3)===3&&card.speed_limit==null&&!((card.native_type??0)&(0x40|0x2000|0x800000|0x4000000)));
  decks.forEach((deck,i)=>{deck.content.main=copy(deck.content.main);if(i)deck.content.main[0]={source_id:spare[i].source_id,identity_key:spare[i].identity_key,count:1};});return decks;
}
// zones: {'1:battle':[{entry_id,deck,encounter,...}]}; a deck is given by its number.
export function placements307(state,zones,{decks:count=3,lp={}}={}){
  const decks=distinctDecks307(state,count);state.bootstrap.capabilities.deck_compositions044=true;state.user??={id:'studio307-owner'};
  state.entities=state.entities.filter(row=>!['deck','chapter_role'].includes(row.entity_type));state.entities.push(...decks);
  const starters=state.entities.find(row=>row.entity_type==='starter_list');starters.content.entries=[{starter_id:'fixture-starter-0',name:'테스트 시작 덱 1',deck_id:decks[0].entity_id}];decks[0].content.banlist_enabled=true;
  for(const chapter of [1,2,3])for(const role of ['battle','elite','boss']){
    const id=`${chapter}:${role}`,rows=zones[id]??[{entry_id:`filler-${id}`,deck:count-1,encounter:{name:'테스트 메이',profile_id:'mai',art_key:'CharacterPresentation012/images/mai/start'}}];
    state.entities.push({entity_type:'chapter_role',entity_id:id,version:1,state:'saved',issues:[],content:{chapter,role,lp_bonus:lp[id]??0,entries:rows.map(({deck=0,encounter,...row})=>({weight:1,...row,deck_id:decks[deck].entity_id,encounter:encounter307(encounter)}))}});
  }
  return decks;
}
export function character307(state,{id='fixture-character-yugi',name='테스트 유희',skills=[],skill_profiles=[]}={}){
  const row={entity_type:'character',entity_id:id,version:3,state:'saved',issues:[],content:{name,portrait:'',skills,skill_profiles}};state.entities.push(row);return row;
}

// options.apply: a change is checked, lands in the rows and the panel is drawn again, as the store does.
export function panels307(t,state,section,place={},{apply=false,...given}={}){
  const document=new Document041(),root=document.createElement('main'),writes=[],errors=[];document.body.append(root);let ui;
  const land=(type,id,fields)=>{const row=state.entities.find(item=>item.entity_type===type&&item.entity_id===id);if(row)row.content={...row.content,...copy(fields)};};
  const panels=createAuthoringPanels039({document,onChange:(type,id,fields,options)=>{writes.push(copy([type,id,fields,options]));if(apply){validateAuthoringChange066(state,type,id,fields);land(type,id,fields);ui.draw();}return Promise.resolve();},onError:error=>errors.push(error),onNavigate:()=>{},...given});
  ui={state,document,root,panels,writes,errors,draw:()=>panels.render(section,root,state,{force:true}),sheet:()=>document.querySelectorAll('.s307-sheet').filter(node=>node.open).at(-1)??null};
  panels.openPlace307(section,place,state);panels.render(section,root,state);t.after(()=>panels.destroy());return ui;
}
// One opponent (deck 0) with these traits beside another one (deck 1) that must never change.
export function opponent307(t,state,{encounter={},options}={}){
  const decks=placements307(state,{'1:battle':[{entry_id:'enc-main',deck:0,encounter},{entry_id:'enc-other',deck:1}]}),before=JSON.stringify(state),ui=panels307(t,state,'chapters',{entry:'enc-main'},options);
  return Object.assign(ui,{decks,before,box:()=>ui.root.querySelector('.s307-place'),
    // The settings the last write gives to the opponent; every other row must be as it was.
    written(){
      const [type,id,fields]=ui.writes.at(-1)??[];if(type!=='chapter_role'||id!=='1:battle')throw Error(`Unexpected write ${type} ${id}`);
      const [mine,...rest]=fields.entries,old=JSON.parse(before).entities.find(row=>row.entity_id==='1:battle').content.entries;if(JSON.stringify(rest)!==JSON.stringify(old.slice(1)))throw Error('Another opponent changed.');
      return mine.encounter;
    }});
}

// The four places a trait can stand. skills() are the rows as they are now, box() the editor that shows them.
export const TRAIT_PLACES307=['opponent','starter','character','profile'];
export function traitPlace307(t,state,where,{skills=[],apply=true}={}){
  if(where==='opponent'){const ui=opponent307(t,state,{encounter:{skills},options:{apply}});return Object.assign(ui,{skills:()=>state.entities.find(row=>row.entity_id==='1:battle').content.entries[0].encounter.skills});}
  if(where==='starter'){
    state.bootstrap.capabilities.starter_loadout={lp_max:1000000,gold_max:1000000,relics_max:70};const row=state.entities.find(item=>item.entity_type==='starter_list'),entry=row.content.entries[0];if(skills.length)entry.start_loadout={lp:4000,gold:0,relic_ids:[],traits:skills};
    const ui=panels307(t,state,'decks',{deck:entry.deck_id,part:'starter'},{apply});return Object.assign(ui,{box:()=>ui.root,skills:()=>row.content.entries.find(item=>item.starter_id===entry.starter_id).start_loadout?.traits??[]});
  }
  const profile=where==='profile',row=character307(state,{id:'trait-place307',name:'특성 확인 캐릭터',skills:profile?[]:skills,skill_profiles:[{profile_id:'set307',name:'확인 묶음',skills:profile?skills:[]}]}),ui=panels307(t,state,'characters',{item:row.entity_id},{apply});
  return Object.assign(ui,{box:()=>ui.root.querySelector(profile?'.s307-set':'.s307-own-traits'),skills:()=>profile?row.content.skill_profiles[0].skills:row.content.skills});
}

// ---- the trait editor, wherever it stands ----
export const traits307=root=>root.querySelectorAll('.s307-trait');
export const traitName307=node=>node.querySelector('strong').textContent;
export const trait307=(root,name)=>traits307(root).find(node=>traitName307(node)===name)??null;
export const help307=node=>node.querySelector('.s307-help')?.textContent??'';
export const adders307=root=>root.querySelectorAll('.s307-traits').map(box=>({box,open:()=>button041(box,'특성 추가')})).filter(row=>row.open());
// Presses 특성 추가 and reads the kinds on offer.
export function offers307(ui,root=ui.root,at=0){
  adders307(root)[at].open().click();const sheet=ui.sheet();
  return {sheet,kinds:sheet.querySelectorAll('.s307-kind').map(node=>({kind:node.dataset.trait,label:node.querySelector('strong').textContent,help:node.querySelector('small')?.textContent??'',node})),close:()=>named041(sheet,'닫기').click()};
}
export async function addTrait307(ui,kind,root=ui.root,at=0){const {kinds}=offers307(ui,root,at),row=kinds.find(item=>item.kind===kind);if(!row)throw Error('Not offered: '+kind);row.node.click();await tick307();await tick307();return row;}
