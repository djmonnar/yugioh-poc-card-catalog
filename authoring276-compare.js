import {traitLines203,sharedTraitSource203} from './authoring203-trait-summary.js';
import {routeLabel071} from './authoring071-route-model.js?v=20261103-071';
import {encounterPreview276} from './authoring276-encounter.js';

const controls=new WeakMap();
const key=(type,id)=>type+'\n'+id;
const list=value=>Array.isArray(value)?value:[];
const labels={main:'메인 덱',extra:'엑스트라 덱',entries:'편성',skills:'기본 특성',name:'이름',deck_name:'덱 이름',
  skill_profiles:'특성 묶음',weight:'등장 비중',profile_id:'캐릭터',art_key:'캐릭터 이미지',representative_source_id:'대표 카드',
  shared_character_id:'공용 특성 연결',shared_skill_profile_id:'특성 묶음',use_shared_skills:'공용 특성 사용',lp_bonus:'추가 LP',
  opening_draw_bonus:'추가 첫패',description:'설명',traits:'시작 특성',relic_ids:'시작 유물',gold:'시작 골드',lp:'시작 LP'};
const types={deck:'덱',chapter_role:'장별 적 편성',character:'캐릭터',starter_list:'시작 덱'};
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const pending=summary=>list(summary?.items).filter(item=>item.dirty!==false);
const title=value=>value?.management_title||value?.deck_name||value?.name||value?.title;

// Build the two projections only on request. The left side is the latest
// database snapshot, the right side includes the other unsaved links too.
export function compareRows276({base=[],state={},summary,cards,fieldNames={},typeNames={}}){
  const items=pending(summary),before=new Map();
  const needed=new Set(['deck','chapter_role','character','starter_list','relic','category_group',...items.map(item=>item.type)]);
  for(const row of base)if(!row.deleted&&needed.has(row.entity_type))before.set(key(row.entity_type,row.entity_id),row.content);
  const after=new Map(before);
  for(const item of items){
    const k=key(item.type,item.id);
    if(item.operation==='delete')after.delete(k);
    else after.set(k,item.content??{...before.get(k),...item.fields});
  }
  let index;
  function cardName(id){
    index??=new Map((cards?.()??[]).map(c=>[String(c.source_id),c.name_ko||c.name]));
    return index.get(String(id));
  }
  const options={definitions:state.bootstrap?.capabilities?.trait_form?.kinds??[],cardName};
  const skills=rows=>traitLines203(rows,options).join('\n');
  const field=k=>fieldNames[k]??labels[k]??k;
  const people=state.bootstrap?.characters??state.gamePayload?.characters??state.bootstrap?.game?.characters??[];
  function side(data){
    const find=(type,id)=>data.get(key(type,id));
    const characters=list(people.characters??people).map(c=>({...c,profile:{...c.profile,...find('character',c.id)}}));
    const deckName=id=>title(find('deck',id))||id;
    const card=id=>cardName(id)||('카드 '+id);
    const profile=id=>characters.find(c=>c.profile_id===id)?.profile?.name??id;
    function display(k,value){
      if(value==null||value==='')return '없음';
      if(k==='skills'||k==='traits')return skills(value)||'없음';
      if(k==='profile_id')return profile(value);
      if(k==='shared_character_id')return characters.find(c=>c.id===value)?.profile?.name??value;
      if(k==='shared_skill_profile_id')return characters.flatMap(c=>c.profile.skill_profiles??[]).find(p=>p.profile_id===value)?.name??value;
      if(k==='representative_source_id')return card(value);
      if(k==='fixed_source_ids'||k==='sourceIds')return list(value).map(card).join(', ')||'없음';
      if(k==='relic_ids')return list(value).map(id=>title(find('relic',id))||id).join(', ')||'없음';
      if(k==='group_ids')return list(value).map(id=>title(find('category_group',id))||id).join(', ')||'없음';
      if(Array.isArray(value))return value.map(item=>display('',item)).join(', ')||'없음';
      if(typeof value==='object')return Object.entries(value).map(([name,v])=>field(name)+' '+display(name,v)).join('\n')||'없음';
      if(typeof value==='boolean')return value?'사용':'사용 안 함';
      if(typeof value==='number')return value.toLocaleString('ko-KR');
      if(String(value).startsWith('data:'))return '등록한 이미지';
      return String(value);
    }
    function placement(entry,role){
      if(!entry)return '미배치';
      const encounter=entry.encounter??{};
      const {label,stats,effective}=encounterPreview276(encounter,{content:role},characters);
      const source=sharedTraitSource203(encounter,characters);
      return [deckName(entry.deck_id),label===encounter.name?label:[encounter.name,label].filter(Boolean).join(' · '),
        stats,entry.weight!=null?'등장 비중 '+entry.weight:'',source?.missing||source?.profileName,
        skills(effective.skills)].filter(Boolean).join('\n');
    }
    function starter(entry){
      if(!entry)return '미등록';
      return [entry.name,deckName(entry.deck_id),entry.start_loadout?display('',entry.start_loadout):'기본 시작 설정'].filter(Boolean).join('\n');
    }
    return {card,placement,starter,display,deckName};
  }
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
          targets.push(routeLabel071({content:value})+' · '+(type==='deck'?e?.name||next.deckName(id):next.deckName(entry.deck_id)));
      }
      if(type==='deck'&&k.startsWith('starter_list\n'))for(const entry of list(value.entries))
        if(entry.deck_id===id)targets.push('시작 덱 · '+entry.name);
    }
    return targets.length?'연결된 편성 '+targets.length+'곳\n'+targets.slice(0,4).join('\n')+(targets.length>4?' 외 '+(targets.length-4)+'곳':''):'';
  }
  return items.map(item=>{
    const {type,id}=item,k=key(type,id),from=before.get(k)??{},to=after.get(k)??{},changes=[];
    const name=type==='chapter_role'?routeLabel071({content:after.get(k)??from}):type.startsWith('card_')?next.card(id):title(to)||title(from);
    const action=item.operation==='delete'?'삭제':item.operation==='create'?'추가':'';
    const heading=[typeNames[type]??types[type]??type,name,action].filter(Boolean).join(' · ');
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
          if(left.get(id)!==right.get(id))line(field(prop)+' · '+next.card(id),(left.get(id)??0)+'장',(right.get(id)??0)+'장');
        }
        if(start===changes.length)line(field(prop)+' 순서',[...left.keys()].map(old.card).join(', ')||'없음',[...right.keys()].map(next.card).join(', ')||'없음');
      }else if(prop==='skill_profiles'||prop==='entries'&&['chapter_role','starter_list'].includes(type)){
        const profile=prop==='skill_profiles',starter=type==='starter_list';
        const identity=r=>profile?r.profile_id:(starter?r.starter_id:r.entry_id)??r.deck_id;
        const values=rows=>new Map(list(rows).map(r=>[identity(r),r]));
        const left=values(a),right=values(b);
        const text=(s,r,role)=>profile?r?[r.name,skills(r.skills)||'특성 없음'].join('\n'):'없음':starter?s.starter(r):s.placement(r,role);
        for(const id of new Set([...left.keys(),...right.keys()])){
          const x=left.get(id),y=right.get(id);
          if(same(x,y))continue;
          line(field(prop)+' '+(!x?'추가':!y?'제외':'변경'),text(old,x,from),text(next,y,to));
        }
        if(start===changes.length){
          const order=(s,values)=>[...values.values()].map(r=>profile?r.name:starter?r.name:s.deckName(r.deck_id)).join(', ')||'없음';
          line(field(prop)+' 순서',order(old,left),order(next,right));
        }
      }else line(field(prop),old.display(prop,a),next.display(prop,b));
    }
    return {heading,changes,related:related(type,id,from,to),conflict:!!(item.conflicts?.length||item.structuralConflict)};
  });
}

function draw(view){
  const {el,hasLocal}=view.options,sections=compareRows276(view.options);
  const position=view.content.scrollTop;
  view.content.replaceChildren();
  if(hasLocal)view.content.append(el('p','편집 중인 배치는 배치 설정에서 확인해 주세요. 아래에는 초안으로 등록한 변경만 표시됩니다.'));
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
    const dialog=el('dialog',null,'au-compare-dialog276'),header=el('header'),content=el('div',null,'au-compare-content276');
    dialog.setAttribute('aria-label','저장 전 변경 비교');
    const close=button('닫기',()=>dialog.close());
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
    draw(view);
    host.append(dialog);dialog.showModal();close.focus();
  },'au-compare-trigger276');
  trigger.setAttribute('aria-haspopup','dialog');
  host.append(trigger);
}
