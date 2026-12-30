// The card screen: one search row, the filter sheet, pictures or an edit list, and one bar for many cards.
// The deck builder mounts the same search and filters as its card pool, one short row per card with − and ＋. Every change goes through the
// panel's own per-card patch, so drafts, undo, conflicts and saving work exactly as in the card window.
import {CARD_SORTS091,filterValues091,cardQueryTokens091,cardFiltersMatch091,sortCards091} from './authoring091-search.js?v=20261106-091';
import {pageNumber170,createCardProblems170,cardFlagsMatch170,bulkCardPatches170,selectRange170} from './authoring170-catalog.js';
import {catalogAdditions049,catalogAdditionMatches049} from './authoring049-recent.js?v=20261030-049';
import {additionThemes067,additionThemeMatches067} from './authoring067-themes.js?v=20261102-067';
import {categoryMatcher054} from './authoring054-categories.js?v=20261031-060';
import {createStatFilters} from './card-filters.js?v=20261007-44';
import {icon307,withIcon307} from './studio307-ui.js';
import {facets307,activeFilters307,createFilterView307,renderChips307} from './studio307-filters.js';

const PAGE=24,BULK_MAX=200,SEARCH_DELAY=120,QUICK_DRAW=100,VIEW_KEY='studio307:card-view';
const n307=value=>value.toLocaleString('ko-KR');
const raw307=value=>value==null?'':String(value);

// The five values an editor changes most. `short` is what fits in a list cell, `label` what is read out.
export const CARD_VALUES307=Object.freeze([
  {key:'rarity',label:'등급',short:'등급'},{key:'normal',label:'일반 제한',short:'일반'},{key:'speed',label:'스피드 제한',short:'스피드'},
  {key:'stock',label:'상점 판매',short:'판매'},{key:'draw',label:'전투 보상',short:'보상'}
]);
const LIMIT_FIELD={normal:'normal_limit',speed:'speed_limit'},LIMIT_SETTING={normal:'normal_limit_setting',speed:'speed_limit_setting'};
const limitText=value=>value==null||value===-1?'없음':value===0?'금지':`${value}장`;

// What one value of one card shows and allows. rules: {rarities:[{value,disabled}],token,limits:{normal:[{value,label}],speed:[…]}}
export function cardValue307(card,key,rules){
  if(key==='rarity')return {value:raw307(card.rarity),text:card.rarity??'',set:true,options:rules.rarities.map(row=>({value:row.value,label:row.value,disabled:row.disabled}))};
  if(key==='stock'||key==='draw')return {toggle:true,value:key==='stock'?Boolean(card.stock):card.draw_enabled!==false,readOnly:rules.token||card.rarity==='L'};
  const setting=card[LIMIT_SETTING[key]],options=rules.limits[key];if(rules.token||!options)return {value:'',text:'없음',set:false,options:[],readOnly:true};
  return {value:raw307(setting),text:limitText(setting??(key==='normal'?card.deck_limit:card.speed_limit)),set:setting!=null,options:options.map(row=>({value:raw307(row.value),label:row.label}))};
}
// Turns a chosen value into the same patch the card window writes: null when nothing changes, {reason} when this card cannot take it.
export function cardChange307(card,key,raw,rules,{allowedRarities}={}){
  const name=card.name_ko??String(card.source_id),id=String(card.source_id);
  if(key==='rarity'){const {patches,skipped}=bulkCardPatches170([card],{rarity:raw,allowedRarities});return skipped.length?{reason:skipped[0].reason}:patches[0]??null;}
  if(key==='stock'||key==='draw'){
    if(rules.token||card.rarity==='L')return {reason:`${name}: ${rules.token?'토큰은':'L 등급은'} 판매와 보상에 넣지 않습니다.`};
    const next=raw===true||raw==='1',now=key==='stock'?Boolean(card.stock):card.draw_enabled!==false;
    return next===now?null:{type:'card_setting',id,card,fields:key==='stock'?{stock:next}:{draw_enabled:next}};
  }
  if(rules.token)return {reason:`${name}: 토큰은 제한을 바꾸지 않습니다.`};
  const option=rules.limits[key]?.find(row=>raw307(row.value)===raw307(raw));if(!option)return {reason:`${name}: 이 카드에 쓸 수 없는 제한입니다.`};
  return (card[LIMIT_SETTING[key]]??null)===(option.value??null)?null:{type:'card_limit',id,card,fields:{[LIMIT_FIELD[key]]:option.value??null}};
}
export const catalogDefaults307=()=>({query:'',type:[],tier:[],race:[],attribute:[],subtype:[],page:1,tags:[],categoryMatch:'all',statConditions:[],status:[],limit:[],speedLimit:[],browse:'all',addition:'latest',additionTheme:'all',sort:null,flags170:[],recent170:null});

// kit: everything the screen needs from the panels closure (see cardKit307 there).
export function createCardsScreen307(kit){
  const {document:doc,el,button,sheet,onError}=kit,states=new Map(),stats=new Map(),views=new Map(),recent=new Map();
  const picked={on:false,ids:new Set(),anchor:null,message:'',add:[],remove:new Set()};
  let pending=null,view=null,mounts=new Map();
  const device=()=>{try{return doc.defaultView?.localStorage??null;}catch{return null;}};
  const viewMode=()=>{if(!view){let saved=null;try{saved=device()?.getItem(VIEW_KEY);}catch{/* private mode */}view=saved==='list'?'list':'grid';}return view;};
  const setView=next=>{view=next;try{device()?.setItem(VIEW_KEY,next);}catch{/* private mode */}};

  function recentFor(sha){
    const key=sha??'latest';let entry=recent.get(key);if(entry)return entry;
    entry={loading:true,result:null};recent.set(key,entry);
    if(!kit.history){entry.loading=false;entry.result={ok:false,message:'변경 기록을 불러올 연결이 없습니다.'};return entry;}
    Promise.resolve().then(()=>kit.history.changedCards(sha)).then(result=>{entry.result=result;}).catch(error=>{entry.result={ok:false,message:error?.message??'변경 기록을 불러오지 못했습니다.'};}).finally(()=>{entry.loading=false;if(recent.get(key)===entry)kit.redraw();});
    return entry;
  }

  // ---- one card in the edit list ----
  function createRow(card){
    const id=card.source_id,row=el('article',null,'s307-row'),check=pickBox(card),press=()=>{if(picked.on)pick(id,!picked.ids.has(id));else kit.openCard(live(id)??card);},open=button('',press,'s307-row-art'),name=button('',press,'s307-row-name'),title=el('strong'),kind=el('small'),tags=el('span',null,'s307-row-tags'),cells=el('div',null,'s307-cells'),parts=new Map();
    row.dataset.source=String(id);open.append(kit.picture(card));name.append(title,kind);row.append(check,open,name,cells,tags);
    for(const spec of CARD_VALUES307){const cell=createCell(spec,`row307.${id}.${spec.key}`,raw=>edit(live(id)??card,spec.key,raw));cells.append(cell.root);parts.set(spec.key,cell);}
    return {node:row,update(next){
      const rules=kit.rules(next);open.setAttribute('aria-label',`${next.name_ko} 카드 정보`);title.textContent=next.name_ko;kind.textContent=next.type;tags.textContent=kit.categoryNames(next).join(', ');
      for(const spec of CARD_VALUES307)parts.get(spec.key).update(cardValue307(next,spec.key,rules),`${next.name_ko} ${spec.label}`,!kit.canEdit());
      markPicked(row,check,next.source_id);
    }};
  }
  // A caption, its value, and the phone's own picker (or a checkbox) laid over both.
  function createCell(spec,editKey,onPick){
    const root=el('label',null,'s307-cell'),caption=el('span',spec.short),toggle=spec.key==='stock'||spec.key==='draw',shown=toggle?null:el('b'),control=el(toggle?'input':'select');let signature='';
    root.dataset.cell=spec.key;if(toggle)control.type='checkbox';control.dataset.editKey=editKey;kit.bind(control);
    control.onchange=()=>{try{onPick(toggle?control.checked:control.value);}catch(error){onError(error);}};root.append(caption,...(shown?[shown]:[]),control);
    return {root,control,update(value,aria,locked){
      control.setAttribute('aria-label',aria);control.disabled=locked||value.readOnly===true;root.dataset.state=control.disabled?'locked':value.set===false?'default':'set';
      if(toggle){control.checked=value.value===true;return;}
      const next=JSON.stringify(value.options);if(next!==signature){signature=next;control.replaceChildren(...value.options.map(row=>{const option=el('option',row.label);option.value=row.value;option.disabled=row.disabled===true;return option;}));}
      control.value=value.value;shown.textContent=value.text;
    }};
  }
  const live=id=>kit.cards().find(card=>card.source_id===id);
  function write(change){const result=kit.cardPatch(change.type,change.card,change.fields);Promise.resolve(result).catch(onError);}
  function edit(card,key,raw){
    const change=cardChange307(card,key,raw,kit.rules(card),{allowedRarities:kit.rarities()});
    if(change?.reason)throw Error(change.reason);if(!change)return;
    // The card stays where it is even when the new value no longer fits the filter; the next filter change settles it.
    mounts.get('cards')?.held.add(card.source_id);write(change);
  }

  // ---- choosing many ----
  function pickBox(card){
    const check=el('input',null,'au-bulk-check170');check.type='checkbox';check.setAttribute('data-bulk-id',String(card.source_id));check.onclick=event=>pick(card.source_id,check.checked,event?.shiftKey===true);return check;
  }
  function markPicked(node,check,id){const on=picked.on&&picked.ids.has(id);check.hidden=!picked.on;check.checked=on;check.setAttribute('aria-label',`${live(id)?.name_ko??id} 선택`);node.classList.toggle('s307-picked',on);}
  function pick(id,on,shift=false){
    const mount=mounts.get('cards'),order=mount?.order??[];
    const next=shift&&picked.anchor!=null?selectRange170(picked.ids,order,picked.anchor,id,on):new Set(picked.ids);if(on)next.add(id);else next.delete(id);
    picked.anchor=id;choose([...next]);
  }
  function choose(ids){picked.message=ids.length>BULK_MAX?`한 번에 ${BULK_MAX}장까지 고를 수 있습니다.`:'';picked.ids=new Set(ids.slice(0,BULK_MAX));mounts.get('cards')?.display();}
  function endPicking(){picked.on=false;picked.ids.clear();picked.anchor=null;picked.message='';picked.add=[];picked.remove.clear();}
  // One choice for every chosen card is one undo step. Cards that cannot take it are named, not silently left out.
  function stage(plan){
    if(!kit.canEdit())throw Error('편집 계정으로 로그인해 주세요.');
    const changes=[],reasons=[];for(const card of kit.cards())if(picked.ids.has(card.source_id))for(const row of plan(card)){if(row?.reason)reasons.push(row.reason);else if(row)changes.push(row);}
    const touched=new Set(),mount=mounts.get('cards');
    if(changes.length)kit.onGroup(()=>{for(const change of changes)try{write(change);touched.add(change.id);mount?.held.add(change.card.source_id);}catch(error){reasons.push(`${change.card.name_ko}: ${error?.message??error}`);}});
    picked.message=[touched.size?`${n307(touched.size)}장을 바꿨습니다.`:reasons.length?'':'이미 같은 값입니다.',reasons.length?`${n307(reasons.length)}장 제외: ${reasons.slice(0,2).join(' ')}`:''].filter(Boolean).join(' ');
    mount?.display();
  }
  const chosen=()=>kit.cards().filter(card=>picked.ids.has(card.source_id));
  function createBulk(){
    const bar=el('section',null,'s307-bulk'),head=el('div',null,'s307-bulk-head'),count=el('strong'),note=el('p',null,'s307-bulk-note'),cells=el('div',null,'s307-cells'),parts=new Map();
    bar.setAttribute('aria-label','고른 카드 한꺼번에 편집');note.setAttribute('role','status');
    const page=button('이 쪽',()=>choose([...new Set([...picked.ids,...(mounts.get('cards')?.listed().page??[])])])),all=button('결과 모두',()=>choose([...new Set([...picked.ids,...(mounts.get('cards')?.listed().order??[])])])),none=button('해제',()=>choose([])),close=withIcon307(doc,button('',()=>{endPicking();mounts.get('cards')?.display();},'s307-plain'),'close','고르기 끝내기');
    page.setAttribute('aria-label','이 쪽 모두 고르기');all.setAttribute('aria-label','검색 결과 모두 고르기');none.setAttribute('aria-label','고른 카드 모두 해제');
    head.append(count,page,all,none,close);
    for(const spec of CARD_VALUES307){
      const root=el('label',null,'s307-cell'),shown=el('b'),control=el('select');root.dataset.cell=spec.key;control.dataset.editKey=`bulk307.${spec.key}`;control.setAttribute('aria-label',`고른 카드 ${spec.label}`);kit.bind(control);
      control.onchange=()=>{const raw=control.value;try{if(raw!=='mixed')stage(card=>[cardChange307(card,spec.key,raw,kit.rules(card),{allowedRarities:kit.rarities()})]);}catch(error){onError(error);}};
      root.append(el('span',spec.short),shown,control);cells.append(root);
      parts.set(spec.key,cards=>{
        const base=kit.baseRules(),options=spec.key==='rarity'?kit.rarities().map(value=>({value,label:value})):spec.key==='stock'?[{value:'1',label:'판매'},{value:'0',label:'판매 안 함'}]:spec.key==='draw'?[{value:'1',label:'보상'},{value:'0',label:'보상 안 함'}]:(base.limits[spec.key]??[]).map(row=>({value:raw307(row.value),label:row.label}));
        const values=new Set(cards.map(card=>{const value=cardValue307(card,spec.key,kit.rules(card));return value.toggle?value.value?'1':'0':value.value;})),same=values.size===1?[...values][0]:null;
        if(same==null||!options.some(row=>row.value===same))options.unshift({value:'mixed',label:cards.length?'서로 다름':'카드를 고르세요'});
        control.replaceChildren(...options.map(row=>{const option=el('option',row.label);option.value=row.value;return option;}));control.value=options[0].value==='mixed'?'mixed':same;control.disabled=!cards.length;
        shown.textContent=!cards.length?'–':control.value==='mixed'?'섞임':spec.key==='rarity'?same:spec.key==='stock'||spec.key==='draw'?same==='1'?'함':'안 함':same===''?'기본':limitText(Number(same));
        root.dataset.state=!cards.length?'locked':control.value==='mixed'||same===''?'default':'set';
      });
    }
    const tagCell=button('',openTags,'s307-cell s307-cell-tags'),tagText=el('b');tagCell.append(el('span','카테고리'),tagText);cells.append(tagCell);bar.append(head,cells,note);
    return {node:bar,update(){
      const cards=chosen(),known=new Set(cards.map(card=>card.source_id));for(const id of [...picked.ids])if(!known.has(id))picked.ids.delete(id);
      bar.hidden=!picked.on;count.textContent=`${n307(cards.length)}장`;none.disabled=!cards.length;tagCell.disabled=!cards.length;tagText.textContent=cards.length?'바꾸기':'–';tagCell.dataset.state=cards.length?'set':'locked';
      note.textContent=picked.message;note.hidden=!picked.message;for(const update of parts.values())update(cards);
    }};
  }
  function openTags(){
    picked.add=[];picked.remove=new Set();let apply=null;
    const cards=chosen(),used=new Map();for(const card of cards)for(const tag of kit.categoryNames(card))used.set(tag,(used.get(tag)??0)+1);
    const refresh=()=>{apply.disabled=!picked.add.length&&!picked.remove.size;};
    sheet.open({key:'bulk-tags',title:`${n307(cards.length)}장 카테고리`,render(body,foot){
      if(used.size){
        const box=el('fieldset',null,'s307-facet'),list=el('div',null,'s307-choices');box.append(el('legend','뺄 카테고리'),list);
        for(const [tag,count] of [...used].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko'))){const chip=button(tag,()=>{if(picked.remove.has(tag))picked.remove.delete(tag);else picked.remove.add(tag);chip.setAttribute('aria-pressed',String(picked.remove.has(tag)));refresh();},'s307-choice s307-choice-remove');chip.setAttribute('aria-pressed',String(picked.remove.has(tag)));chip.setAttribute('aria-label',`${tag} 빼기, ${count}장`);if(count<cards.length)chip.append(el('small',count));list.append(chip);}
        body.append(box);
      }
      const add=el('fieldset',null,'s307-facet');add.append(el('legend','넣을 카테고리'),kit.picker('bulk307.add',picked.add,values=>{picked.add=values;refresh();},'filter').root);body.append(add);
      apply=button(`${n307(cards.length)}장에 적용`,()=>{
        const add=[...picked.add],remove=new Set(picked.remove),maxTags=kit.maxTags();
        stage(card=>{const {patches,skipped}=bulkCardPatches170([card],{addTags:add,removeTags:(card.tags??[]).filter(tag=>remove.has(kit.categoryName(tag))),maxTags});return [...patches,...skipped];});sheet.close();
      },'au-primary');foot.append(apply);refresh();
    }});
  }

  // ---- pictures ----
  function createTile(card){
    const tile=el('article',null,'au-card-tile'),id=card.source_id,art=button('',()=>{if(picked.on)pick(id,!picked.ids.has(id));else kit.openCard(live(id)??card);},'au-card-art');
    art.setAttribute('aria-label',`${card.name_ko} 카드 정보`);art.append(kit.picture(card));tile.dataset.source=String(id);tile.append(art);
    const labels=kit.categoryLabels(card);if(labels)tile.append(labels);tile.append(el('strong',card.name_ko),el('span',card.rarity,'au-rarity'),el('small',card.type,'au-card-kind'),kit.limitBadges(card));
    let check=null;return {node:tile,update(next){if(!picked.on){check?.remove();check=null;tile.classList.toggle('s307-picked',false);return;}if(!check){check=pickBox(next);tile.prepend(check);}markPicked(tile,check,id);}};
  }
  // ---- the card pool of a deck: what a card is and how many of it are in ----
  function createPoolRow(card,deck){
    const row=el('article',null,'s307-pool-row'),id=card.source_id,art=button('',()=>kit.openCard(live(id)??card),'s307-pool-art'),words=el('div',null,'s307-pool-words'),facts=kit.cardFacts(card),picture=kit.picture(card);
    picture.alt='';art.setAttribute('aria-label',`${card.name_ko} 카드 정보`);art.append(picture);row.dataset.source=String(id);words.append(el('strong',card.name_ko),kit.limitBadges(card));words.append(facts??el('small',card.type));
    row.draggable=true;row.ondragstart=event=>event.dataTransfer.setData('application/x-authoring039-card',JSON.stringify({source_id:id,deck_id:deck.entity_id}));
    let count=kit.quantity(card,deck);row.append(art,words,count);return {node:row,update(next,now){const fresh=kit.quantity(next,now);if(fresh.textContent===count.textContent&&[...fresh.children].every((node,i)=>node.disabled===count.children[i].disabled))return;row.replaceChildren(art,words,fresh);count=fresh;}};
  }
  const tileSignature=card=>JSON.stringify([card.name_ko,card.rarity,card.type,card.image,card.deck_limit,card.effective_normal_limit,card.speed_limit,kit.categoryNames(card)]);

  function render(host,{deck=null}={}){
    const key=deck?'deck-cards':'cards';
    if(!states.has(key))states.set(key,{...catalogDefaults307(),...(!deck?kit.readUrl()??{}:{})});
    const state=states.get(key);if(!deck&&pending){Object.assign(state,pending);pending=null;}state.flags170=filterValues091(state.flags170);if(deck)state.flags170=[];
    const mount={key,state,held:mounts.get(key)?.held??new Set(),order:[],page:[],display,listed},nodes=new Map();mounts.set(key,mount);
    const change=()=>{mount.held.clear();state.page=1;display();};
    const facets=facets307(kit.cards());
    if(!stats.has(key)){const root=el('section',null,'stat-filters'),stat={root,onChange(){}};stat.api=createStatFilters(root,()=>stat.onChange());stats.set(key,stat);}
    const stat=stats.get(key);stat.onChange=()=>{for(const node of stat.root.querySelectorAll('input,select'))node.dataset.editKey=`${key}.stat.${node.id||node.getAttribute('aria-label')||node.value}`;state.statConditions=stat.api.values();change();};

    const find=el('div',null,'s307-find'),box=el('div',null,'s307-find-box'),search=el('input');search.type='search';search.placeholder='이름, 효과, 전사족 빛속성';search.setAttribute('aria-label','카드 검색');search.setAttribute('enterkeyhint','search');search.value=state.query;search.dataset.editKey=`${key}.search`;
    const clear=withIcon307(doc,button('',()=>{search.value='';state.query='';change();search.focus({preventScroll:true});},'s307-plain'),'close','검색 지우기');box.append(icon307(doc,'search',20),search,clear);
    // Only the results are drawn again, so a Korean word that is still being composed keeps its input. Every key updates
    // the query at once. Where a redraw is quick (a desktop) it follows each key; elsewhere the results are redrawn when
    // typing rests for a moment. Composing text counts as typing, so results never wait for the end of a composition, and
    // a composition that ends on the text already searched does not start another redraw. Enter and the clear button do not wait.
    let waiting=null,drawTime=null;
    const typed=()=>{if(state.query===search.value)return;state.query=search.value;mount.held.clear();state.page=1;clear.hidden=!state.query;redrawSoon();};
    search.oninput=typed;search.oncompositionend=typed;search.onchange=typed;search.onsearch=()=>{typed();if(waiting!==null)display();};
    const sort=el('label',null,'s307-tool s307-sort'),order=el('select');order.setAttribute('aria-label','카드 정렬');order.dataset.editKey=`${key}.sort`;for(const [value,label] of CARD_SORTS091){const option=el('option',label);option.value=value;order.append(option);}order.onchange=()=>{state.sort=order.value;change();};const sortWord=el('span','정렬','s307-word');sort.append(icon307(doc,'sort'),sortWord,order);
    const filterCount=el('b'),filter=withIcon307(doc,button('',openFilters,'s307-tool s307-filter-open'),'filter','필터');filter.append(filterCount);filter.setAttribute('aria-haspopup','dialog');
    find.append(box,sort,filter);

    const scope=el('div',null,'s307-scope'),modes=el('div',null,'s307-segment');modes.setAttribute('role','group');modes.setAttribute('aria-label','카드 범위');
    const all=button('전체 카드',()=>{state.browse='all';change();}),fresh=button('최근 추가',()=>{state.browse='recent';state.addition=catalogAdditions049(kit.cards()).latest?.key??'latest';state.additionTheme='all';state.sort=null;change();});modes.append(all,fresh);scope.append(modes);
    let choosing=null,grid=null,list=null;
    if(!deck){
      const tools=el('div',null,'s307-scope-tools'),looks=el('div',null,'s307-segment s307-looks');looks.setAttribute('role','group');looks.setAttribute('aria-label','보는 방식');
      choosing=withIcon307(doc,button('',()=>{if(picked.on)endPicking();else picked.on=true;display();},'s307-tool s307-pick'),'select','고르기');choosing.setAttribute('aria-label','여러 장 고르기');
      grid=withIcon307(doc,button('',()=>{setView('grid');display();}),'grid','그림으로 보기');list=withIcon307(doc,button('',()=>{setView('list');display();}),'list',kit.canEdit()?'표로 보고 고치기':'표로 보기');looks.append(grid,list);tools.append(choosing,looks);scope.append(tools);
    }
    const batch=el('label',null,'s307-batch'),batchSelect=el('select');batchSelect.setAttribute('aria-label','추가 묶음');batchSelect.dataset.editKey=`${key}.batch`;batchSelect.onchange=()=>{state.addition=batchSelect.value;state.additionTheme='all';change();};batch.append(batchSelect);
    const themes=el('div',null,'au-addition-themes067 s307-strip');themes.setAttribute('role','group');themes.setAttribute('aria-label','추가 카드 분류');
    const chips=el('div',null,'s307-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label','적용한 필터');
    const results=el('section',null,'au-catalog-results s307-results');results.setAttribute('aria-label','카드 검색 결과');
    const line=el('div',null,'s307-results-line'),summary=el('p',null,'au-card-results-summary'),turner=el('nav',null,'s307-pager');summary.setAttribute('role','status');turner.setAttribute('aria-label','카드 페이지');line.append(...(deck?[modes]:[]),summary,turner);
    const note=el('p',null,'au-hint au-recent-error170'),columns=el('div',null,'s307-rows-head'),body=el('div'),foot=el('div',null,'s307-results-foot');columns.setAttribute('aria-hidden','true');columns.append(...['','','카드',...CARD_VALUES307,'카테고리'].map(word=>{const cell=el('span',word.label??word);if(word.short)cell.dataset.short=word.short;return cell;}));results.append(line,note,columns,body,foot);
    host.append(find,...(deck?[]:[scope]),batch,themes,chips);const bulk=deck?null:createBulk();if(bulk)host.append(bulk.node);host.append(results);

    const flagOff=flag=>{if(flag==='recent'){recent.delete(state.recent170??'latest');state.recent170=null;}};
    const reset=()=>{if(state.flags170.includes('recent'))flagOff('recent');Object.assign(state,catalogDefaults307());search.value='';stat.api.reset();change();};
    let filters=views.get(key);if(!filters){filters={};views.set(key,filters);}
    // The sheet outlives a redraw of the page behind it, so its buttons always talk to the page that is mounted now.
    Object.assign(filters,{change,reset,flagOff});
    if(!filters.view)filters.view=createFilterView307({document:doc,el,button,state,facets,stat,flags:!deck,picker:(values,onPick)=>kit.picker(`${key}.categories`,values,onPick,'filter'),onFlagOff:flag=>filters.flagOff(flag),onChange:()=>filters.change(),onReset:()=>filters.reset(),onClose:()=>sheet.close()});
    function openFilters(){listed();sheet.open({key:`filter:${key}`,title:'필터',render(content,actions){filters.view.render(content,actions);filters.view.refresh(mounts.get(key).total??0);},onClose:()=>filter.focus?.({preventScroll:true})});}
    const sorting=()=>state.sort??(state.browse==='recent'&&!state.query.trim()?'registered':'relevance');

    // A document without a window has no typing bursts (and no timers of its own): draw at once.
    // So does a device whose last redraw kept up with typing; one that cannot be timed waits.
    function redrawSoon(){
      const win=doc.defaultView;if(!win?.setTimeout||drawTime!==null&&drawTime<=QUICK_DRAW){display();return;}
      win.clearTimeout(waiting);waiting=win.setTimeout(()=>{waiting=null;if(results.isConnected)display();},SEARCH_DELAY);
    }
    // The rows of the text in the search box. Buttons that act on the list ask for them here: a waiting redraw is done
    // first, so a press never takes the cards of an older search.
    function listed(){if(waiting!==null)display();return mount;}
    // A page button of the older list only brings the waiting search forward; its page number means nothing there.
    function turn(next,{top=false}={}){if(waiting===null)state.page=next;display();if(top)results.scrollIntoView?.({block:'start'});}
    function pagers(pages){
      turner.replaceChildren();foot.replaceChildren();turner.hidden=pages<2;if(pages<2)return;
      const step=(icon,label,to,off)=>{const b=withIcon307(doc,button('',()=>turn(to),'s307-plain'),icon,label);b.disabled=off;return b;};
      turner.append(step('back','이전',state.page-1,state.page<=1),el('span',`${state.page} / ${pages}`),step('next','다음',state.page+1,state.page>=pages));
      const nav=el('nav',null,'au-pagination'),go=(label,to,off,cls)=>{const b=button(label,()=>turn(to,{top:true}),cls);b.disabled=off;return b;};nav.setAttribute('aria-label','카드 페이지 이동');
      const jump=el('span',null,'au-page-jump170'),input=el('input'),move=button('이동',()=>{const target=pageNumber170(input.value,pages);if(!target){input.setAttribute('aria-invalid','true');throw Error(`1~${pages} 사이의 페이지 번호를 입력해 주세요.`);}turn(target,{top:true});});
      input.type='number';input.min='1';input.max=String(pages);input.step='1';input.inputMode='numeric';input.placeholder='쪽';input.setAttribute('aria-label',`이동할 페이지 (1~${pages})`);input.dataset.editKey=`${key}.page170.bottom`;input.onkeydown=event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault?.();move.click();}};jump.append(input,move);
      nav.append(go('처음',1,state.page<=1,'au-page-edge170'),go('이전',state.page-1,state.page<=1),el('span',`${state.page} / ${pages}`),go('다음',state.page+1,state.page>=pages),go('마지막',pages,state.page>=pages,'au-page-edge170'),jump);foot.append(nav);
    }
    function place(nextBody,rows){
      // Untouched cards keep their nodes: pictures do not flicker and an open picker is not pulled away.
      const wanted=rows.map(row=>row.node);if(nextBody.children.length!==wanted.length||wanted.some((node,i)=>nextBody.children[i]!==node))nextBody.replaceChildren(...wanted);
    }
    function display(){const clock=doc.defaultView?.performance,start=clock?.now();draw();drawTime=clock?clock.now()-start:null;}
    function draw(){
      if(waiting!==null){doc.defaultView.clearTimeout(waiting);waiting=null;}
      const cards=kit.cards(),additions=catalogAdditions049(cards);if(state.sort&&!CARD_SORTS091.some(([value])=>value===state.sort))state.sort=null;if(state.browse==='recent'&&!additions.latest)state.browse='all';
      if(!kit.canEdit()&&picked.on)endPicking();
      const recently=state.browse==='recent';all.setAttribute('aria-pressed',String(!recently));fresh.setAttribute('aria-pressed',String(recently));fresh.disabled=!additions.latest;fresh.title=additions.latest?'':'아직 추가된 카드가 없습니다.';
      batch.hidden=!recently;batchSelect.replaceChildren(...[...additions.groups.map((group,index)=>[group.key,`${group.label}${index===0?' (최근)':''}, ${n307(group.count)}종`]),...(additions.groups.length>1?[['all',`추가 카드 전체, ${n307(additions.count)}종`]]:[])].map(([value,label])=>{const option=el('option',label);option.value=value;return option;}));
      if(state.addition==='latest'||state.addition!=='all'&&!additions.groups.some(group=>group.key===state.addition))state.addition=additions.latest?.key??'latest';batchSelect.value=state.addition;
      const kinds=recently?additionThemes067(cards,state.addition,additions):[];if(!kinds.some(theme=>theme.key===state.additionTheme))state.additionTheme='all';themes.hidden=!recently||kinds.length<2;themes.replaceChildren();
      if(recently)for(const theme of [{key:'all',label:'전체'},...kinds]){const choice=button(theme.label,()=>{state.additionTheme=theme.key;change();},'s307-choice');choice.dataset.theme=theme.key;choice.setAttribute('aria-pressed',String(state.additionTheme===theme.key));if(theme.count!=null)choice.append(el('small',n307(theme.count)));themes.append(choice);}
      order.value=sorting();sort.dataset.on=String(state.sort!=null&&state.sort!=='relevance');sortWord.textContent=CARD_SORTS091.find(([value])=>value===sorting())?.[1]??'정렬';clear.hidden=!state.query;
      const active=activeFilters307(state,facets,{stat,flags:!deck});filterCount.textContent=active.length||'';filterCount.hidden=!active.length;filter.setAttribute('aria-label',active.length?`필터, ${active.length}개 적용`:'필터');
      renderChips307({document:doc,el,button,host:chips,active,onChange:item=>{if(item.flag)flagOff(item.flag);change();filter.focus?.({preventScroll:true});},onReset:reset});
      if(grid){const table=viewMode()==='list';grid.setAttribute('aria-pressed',String(!table));list.setAttribute('aria-pressed',String(table));choosing.hidden=!kit.canEdit();choosing.setAttribute('aria-pressed',String(picked.on));}

      const flags=filterValues091(state.flags170),history=flags.includes('recent')?recentFor(state.recent170):null,flagged={problems:flags.includes('problem')?createCardProblems170({cards,entities:kit.entities(),writeState:kit.writeState(),localIssue:kit.localIssue()}):null,missingImages:kit.missingImages,recent:history?.result?.ok?history.result.ids:null};
      const inCategory=categoryMatcher054(kit.categoryRows()),tokens=cardQueryTokens091(state.query);
      const fits=card=>(!recently||catalogAdditionMatches049(card,state.addition,additions)&&additionThemeMatches067(card,state.additionTheme,additions))&&inCategory(card.tags,state.tags,state.categoryMatch)&&cardFiltersMatch091({...card,special:deck?card.special:false},{...state,tags:[]},tokens)&&cardFlagsMatch170(card,flags,flagged);
      const rows=sortCards091(cards.filter(card=>(!deck||!card.special&&card.playable!==false)&&(mount.held.has(card.source_id)||fits(card))),sorting(),state.query),pages=Math.max(1,Math.ceil(rows.length/PAGE));
      state.page=Math.min(Math.max(1,Number.isSafeInteger(state.page)?state.page:1),pages);if(!deck)kit.writeUrl(state);
      const page=rows.slice((state.page-1)*PAGE,state.page*PAGE);mount.total=rows.length;mount.order=rows.map(card=>card.source_id);mount.page=page.map(card=>card.source_id);
      summary.replaceChildren(el('span',`${n307(rows.length)}종`));if(history)summary.append(el('small',history.loading?'변경 기록 불러오는 중…':history.result?.ok?`${history.result.title??'최근 기록'} 기준${history.result.partial?', 일부 카드만':''}`:''));
      note.hidden=!history||history.loading||history.result?.ok===true;note.replaceChildren();if(!note.hidden)note.append(el('span',`${history.result?.message??'변경 기록을 불러오지 못했습니다.'} ‘최근 변경’ 조건은 적용하지 않았습니다.`),button('다시 시도',()=>{recent.delete(state.recent170??'latest');display();},'au-text-button'));
      pagers(pages);
      columns.hidden=!rows.length||Boolean(deck)||viewMode()!=='list';results.dataset.picking=String(!deck&&picked.on);
      if(!rows.length){nodes.clear();body.className='au-empty';body.replaceChildren(el('p',recently?'추가된 카드 중 조건에 맞는 카드가 없습니다.':'조건에 맞는 카드가 없습니다.'),button(state.query&&!active.length&&!recently?'검색 지우기':'필터 초기화',reset));}
      else{
        const table=!deck&&viewMode()==='list',cls=deck?'s307-pool-rows':table?'s307-rows':'au-card-grid';if(body.className!==cls){nodes.clear();body.className=cls;body.replaceChildren();}
        const liveDeck=deck?kit.liveDeck(deck):null,kept=new Map();
        place(body,page.map(card=>{const signature=table?'row':tileSignature(card);let row=nodes.get(card.source_id);if(!row||row.signature!==signature){row=deck?createPoolRow(card,liveDeck):table?createRow(card):createTile(card);row.signature=signature;}kept.set(card.source_id,row);row.update(card,liveDeck);return row;}));
        nodes.clear();for(const [id,row] of kept)nodes.set(id,row);
      }
      bulk?.update();if(sheet.key===`filter:${key}`)filters.view.refresh(rows.length);
    }
    display();return display;
  }
  return {render,
    // Another place asks for a list of cards; it is applied now, or on the next visit.
    open(partial){const next={...catalogDefaults307(),...partial},state=states.get('cards');if(state)Object.assign(state,next);else pending=next;},
    forgetRecent:sha=>recent.delete(sha),
    leave(section){if(section!=='cards')endPicking();if(sheet.key==='bulk-tags'||sheet.key?.startsWith('filter:')&&section!=='cards'&&section!=='decks')sheet.close();},
    clear(){mounts=new Map();states.clear();}
  };
}
