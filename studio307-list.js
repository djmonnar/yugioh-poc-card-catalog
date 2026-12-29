// The one list of the editor: decks, starter decks, 편성, characters, relics, events and packs all stand in it.
// A row is a picture, a name, up to two facts and where it is used; a screen may add cells that are edited in place.
import {icon307,withIcon307} from './studio307-ui.js';
const fold=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');
const n307=value=>value.toLocaleString('ko-KR');
const PAGE=40,FIRST=14;

// kit: document, el, button, memory (a Map that outlives a redraw), bind (keeps a field while Korean is composed)
export function createList307({document:doc,el,button,memory,bind=()=>{},onRest=()=>{}}){
  const rest=new Set();let arriving=false;
  function stateOf(key){const id=`list307:${key}`;if(!memory.has(id))memory.set(id,{query:'',scope:'',choices:{},limit:PAGE,top:0,picking:false,picked:new Set(),held:new Set()});return memory.get(id);}
  const image=(src,cls)=>{const img=el('img',null,cls);img.src=src;img.alt='';img.loading='lazy';img.decoding='async';img.onerror=()=>img.remove();return img;};

  // spec: key, label, rows, search {label,placeholder} (left out for a short list), scopes [{key,label,test,sort}], choices [{key,label,icon,options,test}],
  // open(id), current, tools (nodes beside the search), star {has,toggle}, pick {label,max,actions:[{label,run,primary}]}, empty, side (own scroll beside a detail)
  function render(host,spec){
    const state=stateOf(spec.key),scopes=spec.scopes??[],choices=spec.choices??[],root=el('section',null,'s307-list');root.setAttribute('aria-label',spec.label);if(spec.side)root.dataset.side='true';
    if(!scopes.some(row=>row.key===state.scope))state.scope=scopes[0]?.key??'';
    for(const id of [...state.picked])if(!spec.rows.some(row=>row.id===id))state.picked.delete(id);if(!spec.pick)state.picking=false;
    const find=el('div',null,'s307-find'),box=el('div',null,'s307-find-box'),search=el('input');search.type='search';search.placeholder=spec.search?.placeholder??'';search.setAttribute('aria-label',spec.search?.label??'');search.setAttribute('enterkeyhint','search');search.value=state.query;search.dataset.editKey=`list.${spec.key}.search`;
    const restart=()=>{state.limit=PAGE;state.held.clear();draw();};
    const clear=withIcon307(doc,button('',()=>{search.value='';state.query='';restart();search.focus({preventScroll:true});},'s307-plain'),'close','검색 지우기');box.append(icon307(doc,'search',20),search,clear);
    const typed=()=>{if(state.query===search.value)return;state.query=search.value;restart();};search.oninput=event=>{if(!event.isComposing)typed();};search.addEventListener('compositionend',typed);search.onsearch=typed;search.onchange=typed;if(spec.search)find.append(box);
    for(const choice of choices){
      const wrap=el('label',null,'s307-tool s307-sort'),select=el('select'),word=el('span',choice.label,'s307-word');select.setAttribute('aria-label',choice.label);select.dataset.editKey=`list.${spec.key}.${choice.key}`;bind(select);
      for(const [value,label] of choice.options){const option=el('option',label);option.value=value;select.append(option);}
      if(!choice.options.some(([value])=>value===(state.choices[choice.key]??'')))state.choices[choice.key]='';select.value=state.choices[choice.key]??'';
      const mark=()=>{wrap.dataset.on=String(Boolean(select.value));word.textContent=select.value?choice.options.find(([value])=>value===select.value)?.[1]:choice.label;};select.onchange=()=>{state.choices[choice.key]=select.value;mark();restart();};mark();
      wrap.append(icon307(doc,choice.icon??'filter'),word,select);find.append(wrap);
    }
    if(spec.pick&&spec.rows.length){const pick=withIcon307(doc,button('',()=>{state.picking=!state.picking;state.picked.clear();draw();},'s307-tool s307-pick'),'select','고르기');pick.setAttribute('aria-label',spec.pick.label);find.append(pick);root.pick307=pick;}
    find.append(...(spec.tools??[]).filter(Boolean));if(find.children.length)root.append(find);
    const strip=el('div',null,'s307-strip s307-scopes');strip.setAttribute('role','group');strip.setAttribute('aria-label',`${spec.label} 범위`);if(scopes.length>1)root.append(strip);
    if(spec.above)root.append(...[spec.above].flat().filter(Boolean));
    const bar=spec.pick?bulkBar():null;if(bar)root.append(bar.node);
    const line=el('p',null,'s307-list-count');line.setAttribute('role','status');const list=el('ul',null,'s307-items'),more=button('',()=>{state.limit+=PAGE;draw();},'s307-more');list.setAttribute('aria-label',`${spec.label} 목록`);
    root.append(line,list,more);host.append(root);

    function bulkBar(){
      const node=el('section',null,'s307-bulk s307-list-bulk'),head=el('div',null,'s307-bulk-head'),count=el('strong'),acts=el('div',null,'s307-bulk-acts'),note=el('p',null,'s307-bulk-note');note.setAttribute('role','status');node.setAttribute('aria-label',spec.pick.label);
      const all=button('결과 모두',()=>{state.note='';for(const row of matches())if(state.picked.size<(spec.pick.max??Infinity))state.picked.add(row.id);draw();}),none=button('해제',()=>{state.note='';state.picked.clear();draw();}),close=withIcon307(doc,button('',()=>{state.picking=false;state.picked.clear();state.note='';draw();},'s307-plain'),'close','고르기 끝내기');
      head.append(count,all,none,close);
      const buttons=spec.pick.actions.map(action=>{const b=button(action.label,async()=>{if(state.busy)return;const ids=[...state.picked];state.busy=true;update();try{const result=await action.run(ids);if(result!==false){state.picked.clear();state.note=typeof result==='string'?result:'';}}finally{state.busy=false;state.redraw();}},action.primary?'au-primary':'');acts.append(b);return b;});
      node.append(head,acts,note);
      function update(){node.hidden=!state.picking;count.textContent=`${n307(state.picked.size)}개`;none.disabled=!state.picked.size;for(const b of buttons)b.disabled=state.busy===true||!state.picked.size;note.textContent=state.note??'';note.hidden=!state.note;}
      return {node,update};
    }
    function matches({scope=state.scope}={}){
      const query=fold(state.query),active=scopes.find(row=>row.key===scope),fits=row=>(!active?.test||active.test(row)||state.held.has(row.id))&&(!query||(row.search??fold(row.title)).includes(query))&&choices.every(choice=>!state.choices[choice.key]||choice.test(row,state.choices[choice.key]));
      const rows=spec.rows.filter(fits);if(active?.sort)return [...rows].sort(active.sort);if(!query)return rows;
      // The row that carries the typed name itself comes before rows that only mention it.
      const near=row=>{const name=fold(row.title);return name===query?0:name.startsWith(query)?1:name.includes(query)?2:3;},order=new Map(rows.map(row=>[row,near(row)]));return [...rows].sort((a,b)=>order.get(a)-order.get(b));
    }
    function item(row){
      const li=el('li',null,'s307-item'),open=button('',()=>{if(state.picking){toggle(row.id,!state.picked.has(row.id));return;}return spec.open(row.id);},'s307-item-open'),art=el('span',null,'s307-item-art'),words=el('span',null,'s307-item-words'),name=el('strong',row.title);
      li.dataset.id=row.id;open.dataset.id=row.id;open.setAttribute('aria-current',String(row.id===spec.current&&!state.picking));if(row.dim)li.classList.add('s307-dim');
      if(row.art)art.append(image(row.art,'s307-item-card'));if(row.face)art.append(image(row.face,'s307-item-face'));if(row.badge)art.append(el('em',row.badge.text,`s307-badge s307-badge-${row.badge.kind}`));if(!art.children.length&&row.icon)art.append(icon307(doc,row.icon,26));
      words.append(name);if(row.sub)words.append(el('span',row.sub,'s307-item-sub'));
      const facts=(row.facts??[]).filter(Boolean);if(facts.length){const list=el('span',null,'s307-item-facts');for(const fact of facts)list.append(Array.isArray(fact)?(()=>{const pair=el('span',fact[0]+' ');pair.append(el('b',fact[1]));return pair;})():el('span',fact));words.append(list);}
      if(row.uses?.length){const uses=el('span',null,'s307-uses');for(const use of row.uses)uses.append(typeof use==='string'?el('i',use):el('i',use.text,use.on?'s307-use-on':''));words.append(uses);}
      if(row.warn)words.append(el('span',row.warn,'s307-warn'));if(row.hint)words.append(el('span',row.hint,'s307-item-hint'));
      if(art.children.length)open.append(art);open.append(words);
      if(state.picking){const check=el('input',null,'au-bulk-check170');check.type='checkbox';check.checked=state.picked.has(row.id);check.setAttribute('aria-label',`${row.title} 고르기`);check.onchange=()=>toggle(row.id,check.checked);li.append(check);li.classList.toggle('s307-picked',check.checked);}
      li.append(open);
      if(spec.star&&!state.picking){const on=spec.star.has(row.id),star=button('',()=>{spec.star.toggle(row.id);state.held.add(row.id);draw();},'s307-plain s307-star');star.append(icon307(doc,'star',22));star.setAttribute('aria-label',`${row.title} 즐겨찾기`);star.setAttribute('aria-pressed',String(on));li.append(star);}
      if(row.cells&&!state.picking){const cells=el('div',null,'s307-item-cells');row.cells(cells);if(cells.children.length)li.append(cells);}
      return li;
    }
    function toggle(id,on){
      state.note='';if(on&&state.picked.size>=(spec.pick.max??Infinity)){state.note=`한 번에 ${spec.pick.max}개까지 고를 수 있습니다.`;}else if(on)state.picked.add(id);else state.picked.delete(id);
      const focus=doc.activeElement?.closest?.('.s307-item')?.dataset.id;draw();if(focus)[...list.children].find(node=>node.dataset.id===focus)?.querySelector('input')?.focus?.({preventScroll:true});
    }
    let drawn=0;
    function draw(){
      const rows=matches(),shown=rows.slice(0,state.limit);clear.hidden=!state.query;
      strip.replaceChildren(...scopes.map(scope=>{const count=matches({scope:scope.key}).length,b=button(scope.label,()=>{state.scope=scope.key;restart();spec.onScope?.(scope.key);},'s307-choice');b.dataset.scope=scope.key;b.append(el('small',n307(count)));b.setAttribute('aria-pressed',String(scope.key===state.scope));return b;}));
      line.textContent=rows.length===spec.rows.length?'':rows.length?`${n307(rows.length)}개`:'';line.hidden=!line.textContent;
      // On arriving at a section what fits on the screen comes with the tap; the rows below follow once that is painted.
      const view=doc.defaultView,first=arriving&&view?.requestAnimationFrame&&shown.length>FIRST?FIRST:shown.length,mine=++drawn;
      list.replaceChildren(...(rows.length?shown.slice(0,first).map(item):[(()=>{
        const none=el('li',null,'s307-none'),lost=spec.rows.length>0;none.append(el('p',lost?'조건에 맞는 항목이 없습니다.':spec.empty??'아직 항목이 없습니다.'));
        if(lost)none.append(button(state.query?'검색 지우기':'모두 보기',()=>{search.value='';state.query='';state.choices={};for(const select of find.querySelectorAll('select')){select.value='';select.onchange?.();}state.scope=scopes[0]?.key??'';restart();}));else if(spec.emptyTool)none.append(spec.emptyTool());return none;
      })()]));
      if(first<shown.length){const go=()=>{if(!rest.delete(go)||mine!==drawn||!list.isConnected)return;list.append(...shown.slice(first).map(item));if(spec.side&&state.top)root.scrollTop=state.top;onRest();};rest.add(go);view.requestAnimationFrame(()=>view.setTimeout(go,0));}
      more.hidden=shown.length>=rows.length;more.textContent=`${n307(Math.min(PAGE,rows.length-shown.length))}개 더 보기`;root.pick307?.setAttribute('aria-pressed',String(state.picking));root.dataset.picking=String(state.picking);bar?.update();
    }
    // An action may end after the screen was drawn again: the newest list shows its result.
    state.redraw=draw;draw();root.onscroll=()=>{state.top=root.scrollTop;};if(spec.side&&state.top)root.scrollTop=state.top;
    return {root,draw,state};
  }
  return {render,stateOf,
    // While run draws a section that was just navigated to, long lists may complete themselves a moment later;
    // finish() completes them now, before the page is scrolled to a place further down.
    arrive(run){arriving=true;try{return run();}finally{arriving=false;}},finish(){for(const go of [...rest])go();}};
}
