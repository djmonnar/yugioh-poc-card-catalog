import {fieldLabel307,operationLabel307,paramLabel307,roleName307,typeLabel307} from './studio307-labels.js';
import {withIcon307} from './studio307-ui.js';
import {cardNamer307,contentTitle307,valueText307} from './studio307-values.js';

const controls=new WeakMap();
const key=(type,id)=>type+'\n'+id;
const list=value=>Array.isArray(value)?value:[];
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const pending=summary=>list(summary?.items).filter(item=>item.dirty!==false);

// Build the two projections only on request. The left side is the latest
// database snapshot, the right side includes the other unsaved links too.
export function compareRows276({base=[],state={},summary,cards}){
  const items=pending(summary),before=new Map();
  const needed=new Set(['deck','chapter_role','character','starter_list','relic','category_group',...items.map(item=>item.type)]);
  for(const row of base)if(!row.deleted&&needed.has(row.entity_type))before.set(key(row.entity_type,row.entity_id),row.content);
  const after=new Map(before);
  for(const item of items){
    const k=key(item.type,item.id);
    if(item.operation==='delete')after.delete(k);
    else after.set(k,item.content??{...before.get(k),...item.fields});
  }
  const cardName=cardNamer307(cards);
  const people=state.bootstrap?.characters??state.gamePayload?.characters??state.bootstrap?.game?.characters??[];
  const side=data=>valueText307({find:(type,id)=>data.get(key(type,id)),characters:people,cardName,definitions:state.bootstrap?.capabilities?.trait_form?.kinds??[]});
  const old=side(before),next=side(after);
  // List only the character presets being edited, not every appearance
  // of the same character. A deck's cards can be shared by several roles.
  function related(type,id,from,to){
    if(!['deck','character'].includes(type))return '';
    const changed=new Set();
    if(type==='character'){
      if(!same(from.skills,to.skills))changed.add(null);
      for(const p of list(from.skill_profiles).concat(list(to.skill_profiles))){
        const match=r=>r.profile_id===p.profile_id;
        if(!same(list(from.skill_profiles).find(match),list(to.skill_profiles).find(match)))changed.add(p.profile_id);
      }
      if(!changed.size)return '';
    }
    const targets=[];
    for(const [k,value] of after){
      if(k.startsWith('chapter_role\n'))for(const entry of list(value.entries)){
        const e=entry.encounter;
        if(type==='deck'?entry.deck_id===id:e?.use_shared_skills&&e.shared_character_id===id&&changed.has(e.shared_skill_profile_id??null))
          targets.push(roleName307(value)+' '+(type==='deck'?e?.name||next.deckName(id):next.deckName(entry.deck_id)));
      }
      if(type==='deck'&&k.startsWith('starter_list\n'))for(const entry of list(value.entries))
        if(entry.deck_id===id)targets.push('시작 덱 '+entry.name);
    }
    return targets.length?'연결된 편성 '+targets.length+'곳\n'+targets.slice(0,4).join('\n')+(targets.length>4?' 외 '+(targets.length-4)+'곳':''):'';
  }
  return items.map(item=>{
    const {type,id}=item,k=key(type,id),from=before.get(k)??{},to=after.get(k)??{},changes=[];
    const name=type==='chapter_role'?roleName307(after.get(k)??from,id):type.startsWith('card_')?next.card(id):contentTitle307(to,type)||contentTitle307(from,type);
    const action=['delete','create'].includes(item.operation)?operationLabel307(item.operation):'';
    const heading=[typeLabel307(type),name,action].filter(Boolean).join(' ');
    const field=prop=>fieldLabel307(prop,type);
    function line(label,previous,current){changes.push({label,previous,current});}
    const keys=item.operation==='delete'?Object.keys(from):Object.keys(item.fields??to);
    for(const prop of keys){
      const a=from[prop],b=to[prop];
      if(same(a,b))continue;
      const start=changes.length;
      if(type==='deck'&&['main','extra'].includes(prop)){
        const counts=rows=>new Map(list(rows).map(row=>[row.source_id,row.count]));
        const left=counts(a),right=counts(b);
        for(const id of new Set([...left.keys(),...right.keys()])){
          if(left.get(id)!==right.get(id))line(field(prop)+' '+next.card(id),(left.get(id)??0)+'장',(right.get(id)??0)+'장');
        }
        if(start===changes.length)line(field(prop)+' 순서',[...left.keys()].map(old.card).join(', ')||'없음',[...right.keys()].map(next.card).join(', ')||'없음');
      }else if(prop==='skill_profiles'||prop==='entries'&&['chapter_role','starter_list'].includes(type)){
        const profile=prop==='skill_profiles',starter=type==='starter_list';
        const identity=r=>profile?r.profile_id:(starter?r.starter_id:r.entry_id)??r.deck_id;
        const values=rows=>new Map(list(rows).map(r=>[identity(r),r]));
        const left=values(a),right=values(b);
        const text=(s,r,role)=>profile?r?[r.name,s.skills(r.skills)||'특성 없음'].join('\n'):'없음':starter?s.starter(r):s.placement(r,role);
        for(const id of new Set([...left.keys(),...right.keys()])){
          const x=left.get(id),y=right.get(id);
          if(same(x,y))continue;
          line(field(prop)+' '+(!x?'추가':!y?'제외':'변경'),text(old,x,from),text(next,y,to));
        }
        if(start===changes.length){
          const order=(s,values)=>[...values.values()].map(r=>profile?r.name:starter?r.name:s.deckName(r.deck_id)).join(', ')||'없음';
          line(field(prop)+' 순서',order(old,left),order(next,right));
        }
      }else if(prop==='params'){
        for(const param of new Set([...Object.keys(a??{}),...Object.keys(b??{})]))
          if(!same(a?.[param],b?.[param]))line(paramLabel307(param,id),old.display('',a?.[param]),next.display('',b?.[param]));
      }else line(field(prop),old.display(prop,a,{type,itemId:id}),next.display(prop,b,{type,itemId:id}));
    }
    return {heading,changes,related:related(type,id,from,to),conflict:!!(item.conflicts?.length||item.structuralConflict)};
  });
}

function draw(view){
  const {el}=view.options,sections=compareRows276(view.options);
  const position=view.content.scrollTop;
  view.content.replaceChildren();
  for(const {heading,changes,related,conflict} of sections){
    const section=el('section');
    section.append(el('h3',heading));
    if(related)section.append(el('p',related,'au-compare-links276'));
    if(conflict)section.append(el('p','같은 항목이 DB에서도 변경되었습니다.','au-compare-warning276'));
    if(!changes.length)section.append(el('p','현재 DB와 같은 내용입니다.'));
    for(const {label,previous,current} of changes){
      const row=el('div',null,'au-compare-row276'),pair=el('dl');
      if([previous,current].every(value=>String(value).length<=10&&!String(value).includes('\n')))pair.className='au-compare-short276';
      for(const [caption,value] of [['기존',previous],['변경 후',current]]){
        const cell=el('div');cell.append(el('dt',caption),el('dd',value));pair.append(cell);
      }
      row.append(el('strong',label),pair);section.append(row);
    }
    view.content.append(section);
  }
  view.content.scrollTop=position??0;
}

export function renderCompare276(options){
  const {host,el,button,state,summary}=options;
  let view=controls.get(host);
  host.hidden=!state?.canEdit||!pending(summary).length;
  if(view&&(host.hidden||view.options.state.user?.id!==state.user?.id)){
    if(view.dialog?.open)view.dialog.close();
    controls.delete(host);host.replaceChildren();view=null;
  }
  if(host.hidden)return;
  if(view){
    view.options=options;
    if(view.dialog?.open)draw(view);
    return;
  }
  view={options};
  controls.set(host,view);
  const trigger=button('변경 비교',()=>{
    if(controls.get(host)!==view||view.dialog?.open)return;
    const dialog=el('dialog',null,'s307-sheet au-compare-dialog276'),header=el('div',null,'s307-sheet-head'),content=el('div',null,'s307-sheet-body au-compare-content276');
    dialog.setAttribute('aria-label','저장 전 변경 비교');
    const close=withIcon307(host.ownerDocument,button('',()=>dialog.close(),'s307-plain'),'close','닫기');dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    header.append(el('h2','저장 전 변경 비교'),close);
    content.tabIndex=0;
    dialog.append(header,content);
    dialog.addEventListener('keydown',event=>{
      if((event.ctrlKey||event.metaKey)&&['s','z'].includes(event.key?.toLowerCase())){event.preventDefault();event.stopPropagation();}
    });
    dialog.addEventListener('close',()=>{
      dialog.remove();
      if(view.dialog===dialog){view.dialog=null;view.content=null;if(!host.hidden)trigger.focus();}
    });
    view.dialog=dialog;view.content=content;
    // (307) Throwing everything away sits next to the list of what would be lost.
    if(options.onCancel){const foot=el('div',null,'s307-sheet-foot');foot.append(button('모두 취소',()=>{dialog.close();view.options.onCancel();},'s307-danger'));dialog.append(foot);}
    draw(view);
    host.append(dialog);dialog.showModal();close.focus();
  },'au-compare-trigger276');
  trigger.setAttribute('aria-haspopup','dialog');options.icon?.(trigger);
  host.append(trigger);
}
