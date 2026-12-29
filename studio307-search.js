// One search over everything the studio edits. It opens the thing itself: a card in its dialog, the rest in its screen.
import {cardQueryTokens091,cardQueryMatches091,sortCards091} from './authoring091-search.js?v=20261106-091';
import {thumbnailUrl170} from './authoring170-catalog.js';
import {portraitUrl081} from './authoring081-assets.js?v=20261105-082';
import {deckManagementTitle041} from './authoring041-decks.js?v=20261028-043';
import {contentTitle307} from './studio307-values.js';
import {ROLE_LABELS307} from './studio307-labels.js';
import {icon307,withIcon307} from './studio307-ui.js';
const fold=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');
const PER_KIND=5;

// Where a deck is used, short enough for one line: 1장 일반 전투, 2장 보스, 시작 덱.
export function deckPlaces307(entities){
  const places=new Map(),add=(id,text)=>{if(!places.has(id))places.set(id,new Set());places.get(id).add(text);};
  for(const row of entities){
    if(row.deleted)continue;
    if(row.entity_type==='chapter_role')for(const entry of row.content.entries??[])add(entry.deck_id,`${row.content.chapter}장 ${ROLE_LABELS307[row.content.role]??''}`.trim());
    if(row.entity_type==='starter_list')for(const entry of row.content.entries??[])add(entry.deck_id,'시작 덱');
  }
  return id=>[...places.get(id)??[]].join(', ')||'쓰는 곳 없음';
}
export function zoneRows307(entities){
  const order=['battle','elite','boss'];
  return entities.filter(row=>row.entity_type==='chapter_role'&&!row.deleted).map(row=>({id:row.entity_id,chapter:Number(row.content.chapter),role:row.content.role,name:`${row.content.chapter}장 ${ROLE_LABELS307[row.content.role]??''}`.trim(),count:(row.content.entries??[]).length}))
    .sort((a,b)=>a.chapter-b.chapter||order.indexOf(a.role)-order.indexOf(b.role));
}
export function findStudio307(query,{entities=[],cards=[],limit=PER_KIND}={}){
  const wanted=fold(query);if(!wanted)return [];
  const words=String(query).normalize('NFKC').toLocaleLowerCase('ko').trim().split(/\s+/u).filter(Boolean),hit=text=>{const value=fold(text);return words.every(word=>value.includes(fold(word)));};
  const rank=name=>{const value=fold(name);return value===wanted?0:value.startsWith(wanted)?1:value.includes(wanted)?2:3;};
  const pick=rows=>rows.sort((a,b)=>rank(a.name)-rank(b.name)||a.name.localeCompare(b.name,'ko'));
  const live=type=>entities.filter(row=>row.entity_type===type&&!row.deleted),groups=[],put=(kind,label,rows)=>{if(rows.length)groups.push({kind,label,total:rows.length,rows:rows.slice(0,limit)});};
  const tokens=cardQueryTokens091(query),found=cards.filter(card=>cardQueryMatches091(card,query,tokens));
  const cardGroup=found.length?{kind:'card',label:'카드',total:found.length,rows:sortCards091(found,'relevance',query).slice(0,limit).map(card=>({id:card.source_id,name:card.name_ko,note:card.type,side:card.rarity,image:thumbnailUrl170(card.image)??card.image,card}))}:null;
  const places=deckPlaces307(entities),art=new Map(cards.map(card=>[card.source_id,card]));
  put('deck','덱',pick(live('deck').map(row=>{const value=row.content,name=deckManagementTitle041(value),cover=art.get(value.representative_source_id??value.main?.[0]?.source_id);return {id:row.entity_id,name,note:places(row.entity_id),image:cover?thumbnailUrl170(cover.image)??cover.image:'',text:[name,value.deck_name,value.name].join(' ')};}).filter(row=>hit(row.text))));
  put('character','캐릭터',pick(live('character').map(row=>({id:row.entity_id,name:row.content.name??'',image:row.content.portrait?portraitUrl081(row.content.portrait):'',round:true})).filter(row=>hit(row.name))));
  const text=row=>[contentTitle307(row.content,row.entity_type),row.content.description,row.content.text].filter(value=>typeof value==='string').join(' ');
  for(const [type,label] of [['relic','유물'],['event','이벤트']])put(type,label,pick(live(type).filter(row=>hit(text(row))).map(row=>({id:row.entity_id,name:contentTitle307(row.content,type),note:type==='relic'?row.content.description??'':''}))));
  put('zone','구역',zoneRows307(entities).filter(row=>hit(row.name)).map(row=>({id:row.id,name:row.name,note:`상대 ${row.count}`})));
  if(cardGroup){
    // A name that starts with the query beats a card whose text only mentions it.
    const best=Math.min(...groups.filter(group=>group.kind!=='zone').map(group=>rank(group.rows[0].name)),9),own=rank(cardGroup.rows[0].name);
    if(own<=best)groups.unshift(cardGroup);else groups.splice(groups.findIndex(group=>rank(group.rows[0].name)===best)+1,0,cardGroup);
  }
  return groups;
}

export function createSearch307({document:doc=globalThis.document,getEntities,getCards,recentDecks=()=>[],onOpen,onAllCards,onError=()=>{}}={}){
  let dialog=null,input=null,list=null,rows=[],at=-1;
  const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
  const run=fn=>{dialog?.close();try{Promise.resolve(fn()).catch(onError);}catch(error){onError(error);}};
  function option(row,kind){
    const b=el('button',null,'s307-hit'),words=el('span',null,'s307-hit-words');b.type='button';b.dataset.kind=kind;b.dataset.id=String(row.id);
    const blank=()=>el('i',null,row.round?'s307-hit-blank s307-hit-face':'s307-hit-blank');
    if(row.image){const img=el('img',null,row.round?'s307-hit-face':'s307-hit-card');img.src=row.image;img.alt='';img.loading='lazy';img.onerror=()=>img.replaceWith(blank());b.append(img);}else b.append(blank());
    words.append(el('b',row.name));if(row.note)words.append(el('small',row.note));b.append(words);if(row.side)b.append(el('em',row.side));
    b.onclick=()=>run(()=>onOpen(kind,row.id,row));return b;
  }
  function draw(){
    const query=input.value.trim(),entities=getEntities();list.replaceChildren();rows=[];at=-1;
    if(!query){
      const recent=recentDecks().map(id=>entities.find(row=>row.entity_type==='deck'&&row.entity_id===id&&!row.deleted)).filter(Boolean).slice(0,4);
      if(recent.length){const places=deckPlaces307(entities),art=new Map(getCards().map(card=>[card.source_id,card]));list.append(el('h3','최근에 연 덱'));for(const row of recent){const cover=art.get(row.content.representative_source_id??row.content.main?.[0]?.source_id);list.append(option({id:row.entity_id,name:deckManagementTitle041(row.content),note:places(row.entity_id),image:cover?thumbnailUrl170(cover.image)??cover.image:''},'deck'));}}
      const zones=zoneRows307(entities);if(zones.length){const grid=el('div',null,'s307-zones');list.append(el('h3','구역'),grid);for(const zone of zones){const b=el('button',zone.name);b.type='button';b.dataset.kind='zone';b.dataset.id=zone.id;b.onclick=()=>run(()=>onOpen('zone',zone.id,zone));grid.append(b);}}
    }else{
      const groups=findStudio307(query,{entities,cards:getCards()});
      for(const group of groups){
        list.append(el('h3',group.label));for(const row of group.rows)list.append(option(row,group.kind));
        if(group.kind==='card'&&group.total>group.rows.length){const all=el('button',`카드 ${group.total.toLocaleString('ko-KR')}종 모두 보기`,'s307-hit-all');all.type='button';all.onclick=()=>run(()=>onAllCards(query));list.append(all);}
        else if(group.total>group.rows.length)list.append(el('p',`${group.total-group.rows.length}개 더 있습니다. 이름을 더 입력해 보세요.`,'s307-hit-more'));
      }
      if(!groups.length)list.append(el('p','찾은 항목이 없습니다. 이름의 일부만 입력해 보세요.','s307-hit-more'));
    }
    rows=[...list.querySelectorAll('button')];
  }
  function move(step){if(!rows.length)return;at=(at+step+rows.length)%rows.length;rows[at].focus?.({preventScroll:false});}
  function build(){
    dialog=el('dialog',null,'s307-search');dialog.setAttribute('aria-label','전체 검색');dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    const head=el('div',null,'s307-search-head'),close=el('button',null,'s307-plain');input=el('input');input.type='search';input.placeholder='카드, 덱, 캐릭터, 유물, 이벤트';input.enterKeyHint='search';input.setAttribute('aria-label','전체 검색어');
    close.type='button';close.onclick=()=>dialog.close();withIcon307(doc,close,'close','닫기');head.append(icon307(doc,'search',22),input,close);list=el('div',null,'s307-search-list');list.setAttribute('aria-live','polite');
    input.oninput=draw;input.addEventListener('compositionend',draw);
    dialog.onkeydown=event=>{
      if(event.isComposing)return;if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault?.();if(event.key==='ArrowUp'&&at<=0){at=-1;input.focus();}else move(event.key==='ArrowDown'?1:-1);}
      else if(event.key==='Enter'&&event.target===input&&rows.length){event.preventDefault?.();rows[0].click();}
    };
    dialog.append(head,list);doc.body.append(dialog);
  }
  return {open(){if(!dialog)build();input.value='';draw();if(!dialog.open)dialog.showModal();input.focus();},close(){if(dialog?.open)dialog.close();},get root(){return dialog;},destroy(){dialog?.remove();dialog=null;}};
}
