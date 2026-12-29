// 덱: one list and one workspace. Everything about a deck is in its workspace: 카드, 편성, 시작 덱, 이름과 제한.
import {copiedDeckName} from './ai-deck-core.js?v=20261115-deck-copy';
import {deckChecker041,deckManagementTitle041,deckReadiness041,withReason307} from './authoring041-decks.js?v=20261028-043';
import {deckExport170,deckFileName170,deckImport170,gameStatus170} from './authoring170-decks.js';
import {duplicateRoutes276,preferences276,studioIndex276} from './authoring276-studio.js';
import {traitLines203} from './authoring203-trait-summary.js';
import {deckLineups307,fold307,lineups307} from './studio307-lineup.js';
import {icon307,withIcon307} from './studio307-ui.js';
const n307=value=>value.toLocaleString('ko-KR'),total=rows=>(rows??[]).reduce((n,row)=>n+row.count,0);
export const DECK_PARTS307=Object.freeze([['cards','카드'],['place','편성'],['starter','시작 설정'],['name','이름과 제한']]);
const EMPTY_LOADOUT=Object.freeze({lp:4000,gold:0,traits:[],relic_ids:[]});

// What tells decks of one name apart: who uses them, and when that is not enough a card only one of them has.
export function tellDecks307(decks,{usersOf=()=>[],cardName=()=>null}={}){
  const groups=new Map(),out=new Map();
  for(const deck of decks){const name=fold307(deckManagementTitle041(deck.content));if(!groups.has(name))groups.set(name,[]);groups.get(name).push(deck);}
  for(const peers of groups.values()){
    if(peers.length<2)continue;
    const who=new Map(peers.map(deck=>[deck.entity_id,usersOf(deck.entity_id).join(', ')||'쓰는 곳 없음'])),many=new Map();for(const text of who.values())many.set(text,(many.get(text)??0)+1);
    for(const deck of peers){
      let text=who.get(deck.entity_id);
      if(many.get(text)>1){
        const others=new Set(peers.filter(row=>row!==deck).flatMap(row=>[...(row.content.main??[]),...(row.content.extra??[])].map(card=>card.source_id))),own=[...(deck.content.extra??[]),...(deck.content.main??[])].filter(card=>!others.has(card.source_id)).sort((a,b)=>b.count-a.count).map(card=>cardName(card.source_id)).find(Boolean);
        text+=own?` (${own} 있음)`:` (메인 ${total(deck.content.main)}장)`;
      }
      out.set(deck.entity_id,text);
    }
  }
  return out;
}

export function createDecks307(kit){
  const {document:doc,el,button,field,list,sheet,traits,selected,memory,onError}=kit,entities=()=>kit.entities(),row307=(type,id)=>entities().find(row=>row.entity_type===type&&row.entity_id===id&&!row.deleted)??null;
  const liveDeck=id=>row307('deck',id),starterList=()=>entities().find(row=>row.entity_type==='starter_list'&&!row.deleted)??null,prefs=()=>preferences276(doc,kit.owner()||undefined);
  const deckNow=id=>{const deck=liveDeck(id);if(!deck)throw Error('덱을 찾을 수 없습니다. 덱 목록에서 다시 열어 주세요.');return deck;};
  let facts=null,factsFor=null,refreshCards=null,refreshNote=null,importNotice=null,openedFrom=null;

  // Everything the lists say about decks, read once per state.
  function book(){
    if(facts&&factsFor===kit.version())return facts;
    const rows=entities().filter(row=>row.entity_type==='deck'&&!row.deleted),people=kit.characters(),lineups=lineups307(entities(),people),users=new Map(),zones=new Map(),faces=new Map(),starters=new Map((starterList()?.content.entries??[]).map(entry=>[entry.deck_id,entry]));
    for(const lineup of lineups)for(const item of lineup.rows){
      if(!users.has(item.deckId)){users.set(item.deckId,new Set());zones.set(item.deckId,new Set());}
      users.get(item.deckId).add(lineup.name);zones.get(item.deckId).add(item.zoneRow.name);if(lineup.character&&!faces.has(item.deckId))faces.set(item.deckId,lineup.character);
    }
    const byCards=new Map();for(const deck of rows){if(!(deck.content.main?.length||deck.content.extra?.length))continue;const key=kit.cardsKey(deck);if(!byCards.has(key))byCards.set(key,[]);byCards.get(key).push(deck);}
    const cardName=id=>kit.cardById(id)?.name_ko??null,tell=tellDecks307(rows,{cardName,usersOf:id=>[...users.get(id)??[],...(starters.has(id)?['시작 덱']:[])]}),byId=new Map(rows.map(row=>[row.entity_id,row]));
    factsFor=kit.version();return facts={rows,byId,lineups,users,zones,faces,starters,tell,twins:id=>(byCards.get(byId.get(id)?kit.cardsKey(byId.get(id)):null)??[]).filter(row=>row.entity_id!==id)};
  }
  const title=id=>{const deck=book().byId.get(id);return deck?deckManagementTitle041(deck.content):'없는 덱';},label=id=>{const tell=book().tell.get(id);return tell?`${title(id)} (${tell.replace(/ \((.*)\)$/,', $1')})`:title(id);};
  // The part that still tells decks apart when their users are already named beside them.
  const mark=id=>/\(([^()]*(?:\([^()]*\)[^()]*)*)\)$/.exec(book().tell.get(id)??'')?.[1]??'';
  const cover=deck=>{const value=deck?.content,card=value&&kit.cardById(value.representative_source_id??value.main?.[0]?.source_id);return card?kit.thumb(card):'';};
  // The studio may call a deck by a title of its own; the name the game shows then stands beside it.
  const gameName=value=>{const own=value.management_title?.trim(),game=(value.deck_name||value.name||'').trim();return own&&game&&own!==game?`덱 이름 ${game}`:'';};
  function searchOf(deck){const {users,starters}=book(),value=deck.content;return fold307([deckManagementTitle041(value),value.deck_name,value.name,...users.get(deck.entity_id)??[],starters.get(deck.entity_id)?.name,deck.entity_id].join(' '));}
  const sorted=()=>[...book().rows].sort((a,b)=>title(a.entity_id).localeCompare(title(b.entity_id),'ko')||a.entity_id.localeCompare(b.entity_id));

  // ---- the list ----
  function listRow(deck,check){
    const {users,zones,faces,starters,tell,twins}=book(),id=deck.entity_id,value=deck.content,who=[...users.get(id)??[]],names=who.join(', '),starter=starters.get(id),ready=check(deck,{requireLimits:Boolean(starter)}),same=twins(id),own=tell.get(id);
    return {id,deck,title:title(id),sub:[gameName(value),own&&own!==(names||'쓰는 곳 없음')?mark(id):''].filter(Boolean).join(', ')||null,art:cover(deck),face:kit.face(faces.get(id)),icon:'deck',search:searchOf(deck),dim:!who.length&&!starter,
      facts:[names||(starter?null:'쓰는 곳 없음'),['메인',total(value.main)],['EX',total(value.extra)]],uses:[...starter?[{text:'시작 덱',on:true}]:[],...zones.get(id)??[]],
      warn:ready.ready?'':ready.message,starter,used:who.length>0,hint:same.length?`「${label(same[0].entity_id)}」${same.length>1?` 외 ${same.length-1}개`:''}와 카드가 같습니다`:''};
  }
  function starterRow(entry,index,check){
    const deck=book().byId.get(entry.deck_id),load={...EMPTY_LOADOUT,...entry.start_loadout},relics=new Map(entities().filter(row=>row.entity_type==='relic').map(row=>[row.content.id??row.entity_id,row.content.name])),ready=deck?check(deck):null,extra=[...load.relic_ids.map(id=>relics.get(id)??id),...traitLines203(load.traits,traits.options())];
    return {id:entry.deck_id,index,deck,title:entry.name,sub:deck&&title(entry.deck_id)!==entry.name?title(entry.deck_id):null,art:cover(deck),icon:'deck',search:fold307([entry.name,deck?title(entry.deck_id):'',...extra].join(' ')),
      facts:kit.starterCap()?[['LP',n307(load.lp)],['골드',n307(load.gold)],extra.length?extra.join(', '):null]:[['메인',total(deck?.content.main)],['EX',total(deck?.content.extra)]],warn:!deck?'연결된 덱을 확인해 주세요.':ready.ready?'':withReason307(ready.message,'완성 전에는 기존 시작 덱을 씁니다.')};
  }
  function listScreen(host,section){
    const starting=section==='starters',check=deckChecker041(kit.cards()),pref=prefs(),recent=pref.recent,entries=starterList()?.content.entries??[];
    if(starting&&!starterList()){host.append(el('p','시작 덱 목록을 불러오지 못했습니다. 연결을 확인해 주세요.','au-empty'));return;}
    const tools=[];
    if(kit.canEdit()){
      if(starting)tools.push(withIcon307(doc,button('',()=>openStarterAdd(),'s307-tool s307-new'),'plus','시작 덱 추가'));
      else{
        const file=el('input'),load=withIcon307(doc,button('',()=>file.click?.(),'s307-tool'),'import','덱 파일 가져오기');file.type='file';file.accept='application/json,.json';file.hidden=true;file.setAttribute('aria-label','덱 파일 선택');file.onchange=()=>readFile(file);
        const make=withIcon307(doc,button('',async()=>{if(make.disabled)return;make.disabled=true;try{await createDeck();}finally{make.disabled=!kit.canWrite();}},'s307-tool s307-new'),'plus','새 덱');make.disabled=!kit.canWrite();tools.push(load,file,make);
      }
    }
    const open=id=>{pref.visit(id);openedFrom={id,section};return kit.onNavigate('decks',{deck:id,...(starting?{part:'starter'}:{})});};
    if(starting){
      list.render(host,{key:'starters',label:'시작 덱',rows:entries.map((entry,index)=>starterRow(entry,index,check)),search:{label:'시작 덱 검색',placeholder:'덱, 유물, 특성'},tools,open:id=>{if(book().byId.has(id))return open(id);throw Error('연결된 덱을 찾을 수 없습니다.');},empty:'등록된 시작 덱이 없습니다.'});return;
    }
    const rows=sorted().map(deck=>listRow(deck,check));
    list.render(host,{key:'decks',label:'덱',rows,search:{label:'덱 검색',placeholder:'덱이나 캐릭터 이름'},tools,open,star:{has:id=>pref.favorites.has(id),toggle:id=>pref.toggle(id)},
      scopes:[{key:'',label:'전체'},{key:'star',label:'즐겨찾기',test:row=>pref.favorites.has(row.id)},{key:'recent',label:'최근',test:row=>recent.includes(row.id),sort:(a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id)},{key:'starter',label:'시작 덱',test:row=>Boolean(row.starter)},{key:'unused',label:'편성 없음',test:row=>!row.used&&!row.starter},{key:'issue',label:'확인 필요',test:row=>Boolean(row.warn)}],
      pick:kit.canEdit()?{label:'덱 고르기',max:32,actions:[{label:'편성에 넣기',run:ids=>{kit.addLineups(ids);return false;}},{label:'삭제',run:ids=>{openDeletion(ids);return false;}}]}:null,empty:'아직 덱이 없습니다. 새 덱을 만들어 카드를 넣어 보세요.'});
  }
  function openStarterAdd(){
    let query='';
    sheet.open({key:'starter-add',title:'시작 덱 추가',render(body){
      const check=deckChecker041(kit.cards()),taken=new Set((starterList()?.content.entries??[]).map(entry=>entry.deck_id)),rows=sorted().filter(deck=>!taken.has(deck.entity_id)).map(deck=>({deck,id:deck.entity_id,title:title(deck.entity_id),who:book().tell.get(deck.entity_id)??[...book().users.get(deck.entity_id)??[]].join(', '),search:searchOf(deck),ready:check(limited(deck))})).sort((a,b)=>Number(b.ready.ready)-Number(a.ready.ready));
      const find=el('div',null,'s307-find-box s307-sheet-find'),search=el('input'),found=el('ul',null,'s307-picks');search.type='search';search.placeholder='덱 이름';search.setAttribute('aria-label','시작 덱으로 넣을 덱 찾기');search.value=query;search.dataset.editKey='starter-add.search';kit.bind(search);find.append(icon307(doc,'search',20),search);
      const draw=()=>{
        const q=fold307(query),hits=rows.filter(row=>!q||row.search.includes(q)).slice(0,60);
        found.replaceChildren(...hits.map(row=>{
          const item=el('li'),b=button('',async()=>{sheet.close();await switchStarter(row.id,true,{limit:true});return kit.onNavigate('decks',{deck:row.id,part:'starter'});},'s307-pick-row'),words=el('span'),facts=el('span',null,'s307-item-facts'),art=cover(row.deck);b.dataset.id=row.id;b.disabled=!row.ready.ready;if(art){const img=el('img');img.src=art;img.alt='';img.loading='lazy';img.onerror=()=>img.remove();b.append(img);}
          for(const [zone,name] of [['main','메인'],['extra','EX']]){const pair=el('span',`${name} `);pair.append(el('b',total(row.deck.content[zone])));facts.append(pair);}
          words.append(el('b',row.title));if(row.who)words.append(el('small',row.who));words.append(facts);if(!row.ready.ready)words.append(el('small',row.ready.message,'s307-warn'));b.append(words);if(row.ready.ready)b.append(icon307(doc,'plus',22));item.append(b);return item;}));
        if(!hits.length)found.append(el('li','넣을 수 있는 덱이 없습니다.','au-hint'));
      };
      const off=rows.some(row=>row.ready.ready&&!row.deck.content.banlist_enabled)?el('p','카드 제한이 꺼진 덱은 제한을 켜고 넣습니다.','au-hint'):null;
      search.oninput=event=>{if(event.isComposing)return;query=search.value;draw();};search.addEventListener('compositionend',()=>{query=search.value;draw();});body.append(find,...(off?[off]:[]),found);draw();
    }});
  }

  // ---- making, copying, files ----
  const newId=()=>`deck-${crypto.randomUUID()}`,sameOwner=owner=>{if(kit.owner()!==owner||!kit.canEdit())throw Error('로그인 계정이 바뀌었습니다. 현재 화면에서 다시 시도해 주세요.');};
  const shared=()=>kit.hasDeckField('shared_character_id')?{shared_character_id:null,shared_skill_profile_id:null,use_shared_skills:false}:{};
  async function createDeck(){
    const owner=kit.owner();if(!kit.canWrite())throw Error('다시 연결한 뒤 새 덱을 만들어 주세요.');
    const id=newId(),people=kit.characters(),who=people.find(row=>row.profile_id==='yugi')??people[0];
    await kit.write('deck',id,{name:'새 덱',deck_name:'새 덱',profile_id:who?.profile_id??'yugi',art_key:who?.art_key??'CharacterPresentation012/images/yugi/start',banlist_enabled:false,main:[],extra:[],lp_bonus:0,opening_draw_bonus:0,skills:[],...shared()},'create');
    if(kit.owner()!==owner)return;prefs().visit(id);return kit.onNavigate('decks',{deck:id});
  }
  async function readFile(input){
    const file=input.files?.[0];input.value='';if(!file)return;
    try{
      if(file.size>200000)throw Error('덱 파일이 너무 큽니다.');const owner=kit.owner(),raw=await file.text();sameOwner(owner);
      const result=deckImport170(raw,{cards:kit.cards(),characters:kit.characters(),changeDeckCard:kit.changeDeckCard,composition:true,sharedFields:kit.hasDeckField('shared_character_id')}),id=newId();
      await kit.write('deck',id,result.fields,'create');if(kit.owner()!==owner)return;
      importNotice={id,warnings:result.warnings,main:result.mainCount,extra:result.extraCount};prefs().visit(id);await kit.onNavigate('decks',{deck:id});
    }catch(error){onError(error);}
  }
  async function copyDeck(id,{routes=false,skills=true}={}){
    const owner=kit.owner(),rows=entities().filter(row=>row.entity_type==='deck'&&!row.deleted),source=rows.find(row=>row.entity_id===id);if(!kit.canEdit())throw Error('편집 계정으로 로그인해 주세요.');if(!source)throw Error('복사할 덱을 찾을 수 없습니다. 덱 목록을 확인해 주세요.');
    const content=structuredClone(source.content),rule={maxLength:100,fallback:'덱'},titles=rows.map(row=>deckManagementTitle041(row.content)),names=rows.map(row=>row.content.deck_name||row.content.name||'');
    content.deck_name=copiedDeckName(content.deck_name||content.name||'',[...names,...titles],rule);
    const own=content.management_title?.trim(),mirrored=Boolean(own)&&own===(source.content.deck_name||source.content.name||'').trim();
    if(mirrored)content.management_title=content.deck_name;else if(own)content.management_title=copiedDeckName(content.management_title,titles,rule);content.name=content.deck_name;
    const next=newId(),create={type:'deck',id:next,fields:content,operation:'create'};
    if(routes)await kit.stage([create,...duplicateRoutes276(studioIndex276(entities(),kit.characters()),id,next,content.deck_name,skills,()=>`enc-${crypto.randomUUID()}`)]);else await kit.write('deck',next,content,'create');
    if(kit.owner()!==owner)return;prefs().visit(next);return kit.onNavigate('decks',{deck:next});
  }
  function openDeletion(ids){return kit.openDeletion(ids,sorted().map(deck=>({id:deck.entity_id,title:label(deck.entity_id),version:deck.version})));}
  function openMenu(deck){
    const id=deck.entity_id,places=entities().filter(row=>row.entity_type==='chapter_role'&&!row.deleted).reduce((n,row)=>n+(row.content.entries??[]).filter(entry=>entry.deck_id===id).length,0),choice={routes:false,skills:true};
    sheet.open({key:'deck-menu',title:title(id),render(body){
      const copy=el('section',null,'s307-block'),tick=(text,name)=>{const wrap=el('label',null,'s307-switch'),input=el('input');input.type='checkbox';input.checked=choice[name];input.setAttribute('aria-label',text);input.onchange=()=>{choice[name]=input.checked;sheet.refresh();};wrap.append(el('span',text),input);return wrap;};
      if(places)copy.append(tick(`편성 ${places}곳도 함께 복사`,'routes'));if(places&&choice.routes)copy.append(tick('특성도 함께 복사','skills'));
      const make=button('덱 복사',async()=>{make.disabled=true;try{await copyDeck(id,choice);sheet.close();}finally{make.disabled=false;}});make.disabled=!kit.canEdit();copy.append(make);body.append(copy);
      const save=button('덱 파일 내보내기',()=>kit.download(deckFileName170(deckNow(id)),`${JSON.stringify(deckExport170(deckNow(id),kit.cards()),null,2)}\n`)),remove=button('덱 삭제',()=>{sheet.close();return openDeletion([id]);},'s307-danger');remove.disabled=!kit.canDelete();const rest=el('section',null,'s307-block s307-stack');rest.append(save,remove);body.append(rest);
    }});
  }

  // ---- the workspace ----
  function workspace(host,deck,part){
    const id=deck.entity_id,value=deck.content,pref=prefs(),head=el('header',null,'s307-detail-head s307-deck-head'),words=el('div',null,'s307-detail-words'),{zones,starters,twins}=book();
    head.append(withIcon307(doc,button('',()=>openedFrom?.id===id&&openedFrom.section==='starters'?kit.onNavigate('starters'):kit.onNavigate('decks',{}),'s307-plain s307-back'),'back','덱 목록'));
    const name=el('h1',title(id)),noteLine=el('small');words.append(name,noteLine);head.append(words);
    refreshNote=live=>{const {users,starters,tell}=book(),used=users.has(id)||starters.has(id),game=gameStatus170(live,{state:kit.state(),usages:used?[1]:[]}),stale=game?.kind==='stale';noteLine.textContent=stale?game.detail:[gameName(live.content),tell.get(id)??(used?'':'쓰는 곳 없음')].filter(Boolean).join(', ');noteLine.hidden=!noteLine.textContent;noteLine.className=stale?'s307-warn':'';};refreshNote(deck);
    const star=button('',()=>{pref.toggle(id);star.setAttribute('aria-pressed',String(prefs().favorites.has(id)));},'s307-plain s307-star');star.append(icon307(doc,'star',22));star.setAttribute('aria-label','즐겨찾기');star.setAttribute('aria-pressed',String(pref.favorites.has(id)));
    head.append(star,withIcon307(doc,button('',()=>openMenu(deckNow(id)),'s307-plain'),'more','덱 관리'));host.append(head);
    const tabs=el('div',null,'s307-segment s307-parts');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','덱 편집');
    for(const [key,text] of DECK_PARTS307){const b=button(text,()=>kit.onNavigate('decks',{deck:id,...(key==='cards'?{}:{part:key})}));b.dataset.part=key;b.setAttribute('aria-pressed',String(key===part));if(key==='place'&&zones.get(id)?.size)b.append(el('small',zones.get(id).size));if(key==='starter'&&starters.has(id)){b.append(el('i',null,'s307-dot'));b.setAttribute('aria-label',`${text} 사용 중`);}tabs.append(b);}
    host.append(tabs);
    if(importNotice&&(importNotice.id!==id||!deck.localDraft060&&!deck.pending))importNotice=null;
    if(importNotice){const box=el('section',null,'s307-note');box.setAttribute('role','status');box.append(el('p',`파일에서 가져왔습니다. 메인 ${importNotice.main}장, EX ${importNotice.extra}장.`));for(const warning of importNotice.warnings)box.append(el('p',warning,'au-hint'));host.append(box);}
    const body=el('div',null,`s307-part s307-part-${part}`);host.append(body);
    if(part==='place')kit.lineupsInDeck(body,deck);else if(part==='starter')starterPart(body,deck);else if(part==='name')namePart(body,deck,twins(id));else cardsPart(body,deck);
  }

  // ---- 카드: the deck as it is now stays in view while cards are looked for ----
  function cardsPart(host,deck){
    const id=deck.entity_id,build=el('div',null,'s307-build'),now=el('section',null,'s307-now'),pool=el('section',null,'s307-pool');now.setAttribute('aria-label','내 덱');pool.setAttribute('aria-label','카드 찾기');build.append(now,pool);host.append(build);
    const openKey=`deck-wide:${id}`,pickKey=`deck-card:${id}`;
    function chosenCard(live){
      const card=kit.cardById(memory.get(pickKey)),rows=[...(live.content.main??[]),...(live.content.extra??[])];if(!card||!rows.some(row=>row.source_id===card.source_id))return null;
      const box=el('div',null,'s307-now-card'),words=el('div'),tools=el('div',null,'s307-now-tools');words.append(el('strong',card.name_ko),kit.limitBadges(card));const stats=kit.cardFacts(card);if(stats)words.append(stats);
      if(kit.hasDeckField('representative_source_id')&&card.playable!==false&&!card.special){const wrap=el('label',null,'s307-switch'),input=el('input');input.type='checkbox';input.checked=live.content.representative_source_id===card.source_id;input.disabled=!kit.canEdit();input.setAttribute('aria-label',`${card.name_ko} 대표 카드`);input.dataset.editKey=`deck.${id}.cover.${card.source_id}`;input.onchange=async()=>{try{await kit.write('deck',id,{representative_source_id:input.checked?card.source_id:null});}catch(error){input.checked=liveDeck(id)?.content.representative_source_id===card.source_id;onError(error);}};wrap.append(el('span','대표 카드'),input);tools.append(wrap);}
      tools.append(button('카드 정보',()=>kit.openCard(card)));box.append(words,kit.quantity(card,live),tools);return box;
    }
    function draw(){
      const live=liveDeck(id)??deck,value=live.content,wide=memory.get(openKey)===true,scroll=now.querySelector('.s307-now-cards')?.scrollLeft??memory.get(`${openKey}:left`)??0,top=now.scrollTop,kinds={몬스터:0,마법:0,함정:0};
      for(const row of value.main??[]){const type=kit.cardById(row.source_id)?.native_type??0;kinds[type&1?'몬스터':type&2?'마법':'함정']+=row.count;}
      const head=el('div',null,'s307-now-head'),sum=el('p',null,'s307-now-sum'),main=total(value.main),extra=total(value.extra),count=(label,number,bad,limit)=>{const node=el('span',`${label} `,bad?'s307-short':'');node.append(el('b',number),el('small',`/${limit}`));return node;};
      sum.setAttribute('role','status');sum.setAttribute('aria-label','덱 구성');sum.append(count('메인',main,main<20,main<20?20:30),count('EX',extra,false,15),...Object.entries(kinds).map(([label,number])=>el('small',`${label} ${number}`)));head.append(sum);
      const toggle=button(wide?'접기':'펼치기',()=>{memory.set(openKey,!wide);draw();},'s307-now-toggle');toggle.setAttribute('aria-expanded',String(wide));head.append(toggle);
      const cards=el('div',null,'s307-now-cards');cards.onscroll=()=>memory.set(`${openKey}:left`,cards.scrollLeft);
      for(const [zone,label] of [['main','메인'],['extra','EX']]){
        const rows=value[zone]??[],part=el('ul',null,'s307-now-zone');part.setAttribute('aria-label',`${label} 덱`);part.dataset.zone=zone;if(!rows.length&&zone==='extra')continue;
        for(const row of rows){
          const card=kit.cardById(row.source_id);if(!card)continue;const item=el('li',null,'s307-now-item'),art=button('',()=>{memory.set(pickKey,memory.get(pickKey)===card.source_id?null:card.source_id);draw();},'s307-now-art'),img=kit.picture(card);img.alt='';art.append(img,el('b',row.count));art.setAttribute('aria-label',`${card.name_ko} ${row.count}장`);art.setAttribute('aria-pressed',String(memory.get(pickKey)===card.source_id));if(value.representative_source_id===card.source_id)item.dataset.cover='true';
          const words=el('div',null,'s307-now-words');words.append(el('strong',card.name_ko),kit.limitBadges(card));item.append(art,words,kit.quantity(card,live));part.append(item);
        }
        part.ondragover=event=>event.preventDefault();part.ondrop=event=>{event.preventDefault();try{const dropped=kit.cardById(JSON.parse(event.dataTransfer.getData('application/x-authoring039-card')).source_id);if(!dropped||kit.isExtra(dropped)!==(zone==='extra'))throw Error('카드의 덱 위치를 확인해 주세요.');const next=kit.changeDeckCard(deckNow(id).content,dropped,1,kit.cards());Promise.resolve(kit.write('deck',id,{main:next.main,extra:next.extra})).catch(onError);}catch(error){onError(error);}};
        cards.append(part);
      }
      if(!main&&!extra)cards.append(el('p','아래에서 카드를 찾아 ＋를 누르세요.','au-hint'));
      now.dataset.wide=String(wide);const chosen=chosenCard(live);now.replaceChildren(head,cards,...(chosen?[chosen]:[]));cards.scrollLeft=scroll;now.scrollTop=top;
    }
    draw();const drawPool=kit.cardPool(pool,deck);
    // On a phone the keyboard leaves little room: the search stands at the top of it, its results below.
    pool.addEventListener('focusin',event=>{if(event.target?.type==='search'&&(doc.defaultView?.innerWidth??1280)<=700)event.target.closest('.s307-find')?.scrollIntoView?.({block:'start',behavior:'instant'});});
    refreshCards=live=>{
      const active=doc.activeElement,inside=now.contains(active),at=inside?active.parentElement?.dataset?.quantityId??null:null,name=inside?active.getAttribute?.('aria-label'):null;draw();
      for(const control of pool.querySelectorAll('[data-quantity-id]')){
        const card=kit.cardById(Number(control.dataset.quantityId));if(!card)continue;const next=kit.quantity(card,live);
        for(let i=0;i<3;i++){const from=next.children[i],to=control.children[i];if(from.textContent!==to.textContent)to.textContent=from.textContent;to.disabled=from.disabled;to.title=from.title;to.setAttribute('aria-label',from.getAttribute('aria-label'));}
      }
      if(at){const control=[...now.querySelectorAll('[data-quantity-id]')].find(node=>node.dataset.quantityId===at);[...control?.children??[]].find(node=>node.getAttribute('aria-label')===name)?.focus?.({preventScroll:true});}
    };
    return drawPool;
  }

  // ---- 시작 덱 ----
  // A starting deck obeys the card limits of the game, so a deck is judged as if they were on.
  const limited=deck=>deck.content.banlist_enabled?deck:{...deck,content:{...deck.content,banlist_enabled:true}};
  // Off and on again before saving puts the row back as it was, its edits that were never saved included. When the DB
  // has got another version of it since, that one counts.
  const dropped=new Map(),storedStarter=id=>kit.canonical().find(row=>row.entity_type==='starter_list'&&!row.deleted)?.content.entries?.find(row=>row.deck_id===id)??null;
  function switchStarter(id,on,{limit=false}={}){
    const live=starterList(),deck=deckNow(id);if(!live)throw Error('시작 덱 목록을 불러오지 못했습니다. 연결을 확인해 주세요.');const rows=live.content.entries??[],at=rows.findIndex(row=>row.deck_id===id);
    const place=`${kit.owner()}\n${id}`,saved=JSON.stringify(storedStarter(id));
    if(!on){if(at<0)return;dropped.set(place,{entry:structuredClone(rows[at]),at,saved});return kit.write('starter_list',live.entity_id,{entries:rows.filter(row=>row.deck_id!==id)});}
    if(at>=0)return;const max=kit.starterMax();if(rows.length>=max)throw Error(`시작 덱은 ${max}개까지 등록할 수 있습니다.`);
    const ready=deckReadiness041(limit?limited(deck):deck,kit.cards());if(!ready.ready)throw Error(ready.issues.map(row=>row.message).join(' '));
    const mine=dropped.get(place),again=mine?.saved===saved?mine:null,old=kit.canonical().find(row=>row.entity_type==='starter_list'&&!row.deleted)?.content.entries??[],kept=old.findIndex(row=>row.deck_id===id),before=(live.content.history??[]).find(row=>row.deck_id===id),name=(deck.content.deck_name||deck.content.name||title(id)).trim().slice(0,80);
    const entry=again?again.entry:kept>=0?structuredClone(old[kept]):{starter_id:before?.starter_id??`starter-${id}`.slice(0,100),name,deck_id:id},next=[...rows];next.splice(again?again.at:kept>=0?kept:next.length,0,entry);dropped.delete(place);
    const add=()=>kit.write('starter_list',live.entity_id,{entries:next});if(!limit||deck.content.banlist_enabled)return add();
    let done;kit.group(()=>{done=[kit.write('deck',id,{banlist_enabled:true}),add()];});return Promise.all(done);
  }
  function starterPart(host,deck){
    const id=deck.entity_id,live=starterList();if(!live){host.append(el('p','시작 덱 목록을 불러오지 못했습니다. 연결을 확인해 주세요.','au-empty'));return;}
    const entry=(live.content.entries??[]).find(row=>row.deck_id===id),ready=deckReadiness041(deck,kit.cards()),full=(live.content.entries??[]).length>=kit.starterMax(),wrap=el('label',null,'s307-switch s307-switch-main'),input=el('input');
    // A deck that cannot start yet has no switch to offer: only why, and the one step that is missing.
    if(!entry&&(!ready.ready||full)){
      const why=el('div',null,'s307-why'),judge=()=>deckReadiness041(limited(deckNow(id)),kit.cards()),{ready:fits,issues}=judge(),limitOn=()=>kit.write('deck',id,{banlist_enabled:true});if(full)why.append(el('p',`시작 덱은 ${kit.starterMax()}개까지 등록할 수 있습니다.`,'s307-warn'));for(const issue of issues)why.append(el('p',issue.message,'s307-warn'));
      // The deck may break a limit by the time this is pressed: then the limit alone goes on, and the page says what breaks it.
      if(kit.canEdit()&&!ready.limitsEnabled)why.append(fits&&!full?button('카드 제한을 켜고 시작 덱으로 쓰기',()=>judge().ready?switchStarter(id,true,{limit:true}):limitOn(),'au-primary'):button('카드 제한 켜기',limitOn));host.append(why);return;
    }
    input.type='checkbox';input.checked=Boolean(entry);input.disabled=!kit.canEdit();input.setAttribute('aria-label','시작 덱으로 쓰기');input.dataset.editKey=`starter.${id}.on`;
    input.onchange=async()=>{try{await switchStarter(id,input.checked);}catch(error){input.checked=!input.checked;onError(error);}};wrap.append(el('span','시작 덱으로 쓰기'),input);host.append(wrap);
    if(!ready.ready){
      const why=el('div',null,'s307-why');for(const issue of ready.issues)why.append(el('p',issue.message,'s307-warn'));why.append(el('p','고칠 때까지 게임은 이전 시작 덱을 씁니다.','au-hint'));
      if(!ready.limitsEnabled&&kit.canEdit())why.append(button('카드 제한 켜기',()=>kit.write('deck',id,{banlist_enabled:true})));host.append(why);
    }
    if(!entry)return;
    const starterId=entry.starter_id,read=()=>starterList()?.content.entries?.find(row=>row.starter_id===starterId),save=change=>{const list=starterList(),mine=read();if(!mine)throw Error('시작 덱 목록이 바뀌었습니다. 다시 선택해 주세요.');return kit.write('starter_list',list.entity_id,{entries:list.content.entries.map(row=>row.starter_id===starterId?change(row):row)});};
    const load=fields=>save(row=>({...row,start_loadout:{...EMPTY_LOADOUT,...row.start_loadout,...fields}})),config={...EMPTY_LOADOUT,...entry.start_loadout},cap=kit.starterCap(),key=`starter.${starterId}`,grid=el('div',null,'s307-pairs');
    host.append(field('게임에 보이는 이름',entry.name,{type:'string',minLength:1,maxLength:80},name=>save(row=>({...row,name})),`${key}.name`));if(!cap)return;
    grid.append(field('시작 LP',config.lp,{type:'integer',minimum:1,maximum:cap.lp_max},lp=>load({lp}),`${key}.lp`),field('시작 골드',config.gold,{type:'integer',minimum:0,maximum:cap.gold_max},gold=>load({gold}),`${key}.gold`));host.append(grid);
    const relics=kit.relics(),box=el('section',null,'s307-block'),held=el('ul',null,'s307-held');box.append(el('h3','시작 유물'));
    for(const relicId of config.relic_ids){const relic=relics.find(row=>row.id===relicId)??{name:relicId},item=el('li'),words=el('div'),out=withIcon307(doc,button('',()=>load({relic_ids:(read()?.start_loadout?.relic_ids??[]).filter(value=>value!==relicId)}),'s307-plain'),'close',`${relic.name} 빼기`);out.disabled=!kit.canEdit();words.append(el('strong',relic.name));if(relic.description)words.append(el('small',relic.description));item.append(words,out);held.append(item);}
    if(config.relic_ids.length)box.append(held);if(kit.canEdit()&&(cap.relics_max==null||config.relic_ids.length<cap.relics_max))box.append(withIcon307(doc,button('',()=>openRelics(starterId,read,load,cap),'s307-quiet'),'plus','유물 추가'));host.append(box);
    const skills=el('section',null,'s307-block');skills.append(el('h3','시작 특성'));traits.edit(skills,{rows:config.traits,onEdit:step=>load({traits:step(read()?.start_loadout?.traits??[])}),key:`${key}.traits`,shared:true,getRows:()=>read()?.start_loadout?.traits??[],allowed:kind=>kind!=='lp_bonus',starter:true});host.append(skills);
  }
  function openRelics(starterId,read,load,cap){
    let query='';
    sheet.open({key:'starter-relics',title:'시작 유물',render(body){
      const find=el('div',null,'s307-find-box s307-sheet-find'),search=el('input'),found=el('div',null,'s307-kinds');search.type='search';search.placeholder='유물 이름이나 효과';search.setAttribute('aria-label','시작 유물 찾기');search.value=query;search.dataset.editKey='starter-relics.search';kit.bind(search);find.append(icon307(doc,'search',20),search);
      const draw=()=>{
        const held=read()?.start_loadout?.relic_ids??[],q=fold307(query),rows=kit.relics().filter(row=>(row.enabled||held.includes(row.id))&&(!q||fold307(`${row.name} ${row.description??''}`).includes(q)));
        found.replaceChildren(...rows.map(row=>{const on=held.includes(row.id),b=button('',async()=>{const ids=read()?.start_loadout?.relic_ids??[];if(!on&&cap.relics_max!=null&&ids.length>=cap.relics_max)throw Error(`시작 유물은 ${cap.relics_max}개까지 넣을 수 있습니다.`);await load({relic_ids:on?ids.filter(id=>id!==row.id):[...ids,row.id]});draw();},'s307-kind');b.dataset.relic=row.id;b.setAttribute('aria-pressed',String(on));b.append(el('strong',row.name));if(row.description)b.append(el('small',row.description));return b;}));
        if(!rows.length)found.append(el('p','찾는 유물이 없습니다.','au-hint'));
      };
      search.oninput=event=>{if(event.isComposing)return;query=search.value;draw();};search.addEventListener('compositionend',()=>{query=search.value;draw();});body.append(find,found);draw();
    }});
  }

  // ---- 이름과 제한 ----
  function namePart(host,deck,twins){
    const id=deck.entity_id,value=deck.content;
    host.append(field('덱 이름',value.deck_name,{type:'string',minLength:1,maxLength:100,description:'게임에 보이는 이름입니다.'},deck_name=>{if(!deck_name.trim())throw Error('덱 이름을 입력해 주세요.');const now=deckNow(id).content,follow=Boolean(now.management_title?.trim())&&now.management_title.trim()===(now.deck_name??'').trim()?{management_title:deck_name.trim()}:{};return kit.write('deck',id,{deck_name,name:deck_name,...follow});},`deck:${id}.deck_name`),
      field('관리용 제목',value.management_title,{type:'string',maxLength:100,description:'제작소에서만 보입니다. 비우면 덱 이름을 씁니다.'},text=>kit.write('deck',id,{management_title:text.trim()}),`deck:${id}.management_title`));
    const limit=field('카드 제한 적용',value.banlist_enabled,{type:'boolean'},banlist_enabled=>kit.write('deck',id,{banlist_enabled}),`deck:${id}.banlist_enabled`);limit.classList.add('s307-switch');host.append(limit,el('p','덱을 만들 때 금지와 제한 매수를 검사합니다. 시작 덱은 켜야 합니다. 상대에게 적용할지는 편성에서 정합니다.','au-hint'));
    const game=gameStatus170(deck,{state:kit.state(),usages:book().users.has(id)||book().starters.has(id)?[1]:[]});if(game&&game.kind!=='live')host.append(el('p',game.detail,`s307-game s307-game-${game.kind}`));
    if(twins.length){const box=el('section',null,'s307-block');box.append(el('h3','카드가 같은 덱'));for(const twin of twins)box.append(button(label(twin.entity_id),()=>kit.onNavigate('decks',{deck:twin.entity_id}),'s307-quiet'));host.append(box);}
  }

  return {title,label,mark,cover,book,switchStarter,
    rows:()=>sorted().map(deck=>({id:deck.entity_id,title:title(deck.entity_id),tell:book().tell.get(deck.entity_id)??[...book().users.get(deck.entity_id)??[]].join(', '),search:searchOf(deck),art:cover(deck)})),
    screen(host,section){refreshCards=null;refreshNote=null;const deck=section==='decks'?liveDeck(selected.get('decks')):null,part=DECK_PARTS307.some(([key])=>key===selected.get('deck-part'))?selected.get('deck-part'):'cards';if(deck)return workspace(host,deck,part);selected.delete('decks');kit.heading(host,section==='starters'?'시작 덱':'덱');listScreen(host,section);},
    refresh:live=>{if(!refreshCards)return false;facts=null;refreshNote?.(live);refreshCards(live);return true;},lineups:deckLineups307};
}
