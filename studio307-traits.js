// The one trait editor. A placement's own traits, a character's shared traits and a starter deck's traits are the same
// rows; only the kinds on offer, the limit and the shape of a card reference differ.
import {traitCardMatches089} from './authoring089-traits.js?v=20261106-089';
import {traitHelp184,ouijaWithoutNecrofear184} from './authoring184-traits.js';
import {AURA_GROUPS199,AURA_DEFAULT199,auraOptions199,auraSummary199} from './authoring199-traits.js';
import {DESTRUCTION_DEFAULT211,DESTRUCTION_OPTIONS211,destructionAmount211} from './authoring211-traits.js';
import {COUNTER_GAIN253,COUNTER_TYPES253,COUNTER_TRAIT_HELP253,counterTypeValid253} from './authoring253-counter-traits.js';
import {GRAVE_RECOVER259,GRAVE_RECOVER_TYPES259,traitKindOffered259} from './authoring259-grave-recover.js';
import {traitFieldLabel196,traitDefault196} from './authoring196-traits.js';
import {traitLabel203,traitValues203,traitLines203,sharedTraitSource203} from './authoring203-trait-summary.js';
import {traitGroup276} from './authoring276-studio.js';
import {icon307,withIcon307} from './studio307-ui.js';
const clone=structuredClone,fold=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,''),help307=kind=>COUNTER_TRAIT_HELP253[kind.kind]??traitHelp184(kind);
const LISTED=new Set(['start_grave','start_deck']);

// kit: el, button, field, sheet (for the list of kinds), chooseCard, cards(), cardName(id), form(), canEdit(), bindFold, keep(key,open), onError
export function createTraits307(kit){
  const {document:doc,el,button,field,sheet,onError}=kit,openKey=(key,kind)=>`trait-open203:${kit.owner()}:${key}:${kind}`;
  const options=()=>({definitions:kit.form()?.kinds??[],cardName:kit.cardName});
  const kindsFor=(shared,starter,allowed)=>(kit.form()?.kinds??[]).filter(kind=>traitKindOffered259(kind,shared,starter)&&allowed(kind.kind));
  const cardRef=card=>({slot:card.slot,internal_id:card.source_id,identity_key:card.identity_key,name_ko:card.name_ko});

  function newTrait(definition,shared){
    const next=shared?{kind:definition.kind}:{kind:definition.kind,...clone(kit.form().compiled.defaults)},source=Object.values(definition.fields).find(spec=>spec.type==='source-card'),first=kit.cards().find(card=>traitCardMatches089(card,source?.filter));
    for(const [key,spec] of Object.entries(definition.fields)){
      if(spec.type==='integer')next[key]=definition.kind===GRAVE_RECOVER259.kind&&key==='threshold'?2:traitDefault196(definition.kind,key,spec);
      if(spec.type==='counter-id')next[key]=1;
      if(spec.type==='grave-card-type')next[key]='all';
      if(spec.type==='enum')next.position=shared?'attack':spec.values[0];
      if(spec.type==='stat-aura')next.aura={...AURA_DEFAULT199};
      if(spec.type==='destruction-reward')next.destructionReward={...DESTRUCTION_DEFAULT211};
      if(spec.type==='source-card'||spec.type==='counted-source-cards'){
        if(!first)throw Error('선택 가능한 카드가 없습니다.');
        if(spec.type==='source-card'){if(shared)next.card=cardRef(first);else next.sourceId=first.source_id;}
        else next.entries=[shared?{card:cardRef(first),count:1}:{sourceId:first.source_id,count:1}];
      }
    }
    return next;
  }
  function openAdd(kinds,add){
    let query='',group='';
    sheet.open({key:'trait-add',title:'특성 추가',render(body){
      const find=el('div',null,'s307-find-box s307-sheet-find'),search=el('input'),groups=el('div',null,'s307-choices'),list=el('div',null,'s307-kinds'),names=[...new Set(kinds.map(traitGroup276))];
      search.type='search';search.placeholder='이름이나 효과로 찾기';search.setAttribute('aria-label','특성 이름 또는 효과 검색');search.dataset.editKey='trait-add.search';search.value=query;kit.bind(search);find.append(icon307(doc,'search',20),search);
      const draw=()=>{
        const q=fold(query);groups.replaceChildren(...['',...names].map(name=>{const b=button(name||'전체',()=>{group=name;draw();},'s307-choice');b.setAttribute('aria-pressed',String(group===name));return b;}));
        const rows=kinds.filter(kind=>(!group||traitGroup276(kind)===group)&&(!q||fold(`${kind.label} ${kind.description??''} ${help307(kind)}`).includes(q)));
        list.replaceChildren(...rows.map(kind=>{const b=button('',async()=>{await add(kind);sheet.close();},'s307-kind'),help=help307(kind);b.dataset.trait=kind.kind;b.append(el('strong',kind.label));if(help)b.append(el('small',help));return b;}));
        if(!rows.length)list.append(el('p','찾는 특성이 없습니다.','au-hint'));
      };
      search.oninput=event=>{if(event.isComposing)return;query=search.value;draw();};search.addEventListener('compositionend',()=>{query=search.value;draw();});
      body.append(find,...(names.length>1?[groups]:[]),list);draw();
    }});
  }

  // onEdit gets one step: a function from one own list of traits to the next. It touches a single kind of trait, so the
  // zones of a 편성 can each take the same step on their own list.
  function edit(host,{rows,onEdit,key,shared=false,getRows=()=>rows,allowed=()=>true,starter=false}){
    const definitions=kindsFor(shared,starter,allowed),box=el('div',null,'s307-traits');host.append(box);
    if(!definitions.length){box.append(el('p',`설정된 특성 ${rows.length}개. 특성 편집 자료를 확인하고 있습니다.`,'au-hint'));return box;}
    const liveRows=()=>getRows()??[],text=options();
    const replace=(kind,update)=>{
      if(!liveRows().some(row=>row.kind===kind))throw Error('이 특성이 변경됐습니다. 현재 목록을 다시 확인해 주세요.');
      return onEdit(own=>own.map(row=>{
        if(row.kind!==kind)return row;const next=update(row),entries=next.entries??[];
        if(LISTED.has(kind)&&(entries.length>12||entries.reduce((n,item)=>n+item.count,0)>12))throw Error(kind==='start_deck'?'시작 덱은 합계 12장까지 설정할 수 있습니다.':'시작 묘지는 합계 12장까지 설정할 수 있습니다.');
        return next;
      }));
    };
    // The chosen card first; the search opens only when it is to be changed.
    const cardPicker=(parent,label,selectedId,onPick,editKey,filter)=>{
      const more=el('details',null,'s307-fold'),head=el('summary',label);more.append(head);kit.bindFold(more,`${editKey}.open307`);kit.chooseCard(more,selectedId,onPick,editKey,filter);parent.append(more);
    };
    for(const [index,row] of rows.entries()){
      const definition=definitions.find(kind=>kind.kind===row.kind),line=el('details',null,'s307-trait'),head=el('summary'),body=el('div',null,'s307-trait-body'),values=traitValues203(row,text),help=definition?help307(definition):'';
      head.append(el('strong',traitLabel203(row,text.definitions)));if(values.length)head.append(el('span',values.join(', ')));kit.bindFold(line,openKey(key,row.kind));line.append(head,body);
      if(help)body.append(el('p',help,'au-hint s307-help'));
      const grid=el('div',null,'s307-pairs'),put=(label,value,spec,change,name)=>grid.append(field(label,value,spec,change,`${key}.${index}.${name}`)),late=[];
      for(const [name,spec] of Object.entries(definition?.fields??{})){
        const set=value=>replace(row.kind,now=>({...now,[name]:value}));
        if(spec.type==='integer')put((name==='threshold'&&{[COUNTER_GAIN253]:'축적 주기 (내 턴)',[GRAVE_RECOVER259.kind]:'회수 주기 (내 턴)'}[row.kind])||traitFieldLabel196(row.kind,name),row[name],{type:'integer',minimum:spec.min,maximum:spec.max},set,name);
        if(spec.type==='grave-card-type')put('회수할 카드 종류',row[name],{type:'string',enum:Object.keys(GRAVE_RECOVER_TYPES259),enumNames:Object.values(GRAVE_RECOVER_TYPES259)},set,name);
        if(spec.type==='counter-id'){
          const ids=Object.keys(COUNTER_TYPES253).map(Number),names=Object.values(COUNTER_TYPES253),selected=counterTypeValid253(row[name])?row[name]:'';if(selected===''){ids.unshift('');names.unshift('카운터 종류 선택');}
          put('카운터 종류',selected,{type:'integer',enum:ids,enumNames:names,readOnlyValues:['']},set,name);
        }
        if(spec.type==='enum')put('표시 형식',row.position,{enum:shared?['attack','defense','set']:spec.values,enumNames:spec.labels,type:'string'},position=>replace(row.kind,now=>({...now,position})),'position');
        if(spec.type==='source-card'){
          const id=shared?row.card?.internal_id:row.sourceId;
          late.push(()=>{const chosen=el('p',null,'s307-chosen');chosen.append(el('span','카드'),el('b',kit.cardName(id)??'카드를 고르세요'));body.append(chosen);cardPicker(body,'카드 바꾸기',id,card=>replace(row.kind,now=>shared?{...now,card:cardRef(card)}:{...now,sourceId:card.source_id}),`${key}.${index}.card`,card=>traitCardMatches089(card,spec.filter));});
        }
        if(spec.type==='destruction-reward'){
          const now={...DESTRUCTION_DEFAULT211,...row.destructionReward},update=(setting,value)=>replace(row.kind,live=>{const old={...DESTRUCTION_DEFAULT211,...live.destructionReward},next={...old,[setting]:value};if(setting==='reward'&&value!==old.reward)next.amount=value==='draw'?1:DESTRUCTION_DEFAULT211.amount;return {...live,destructionReward:next};});
          for(const [setting,label] of [['cause','파괴 원인'],['frequency','발동 횟수'],['reward','보상']]){const choices=DESTRUCTION_OPTIONS211[setting];put(label,now[setting],{type:'string',enum:Object.keys(choices),enumNames:Object.values(choices)},value=>update(setting,value),`${name}.${setting}`);}
          put(now.reward==='draw'?'드로우할 매수':'회복할 LP',now.amount,{type:'integer',...destructionAmount211(now.reward)},value=>update('amount',value),`${name}.amount`);
        }
        if(spec.type==='stat-aura')late.push(()=>auraFields(body,row,spec,`${key}.${index}.aura`,replace));
        if(spec.type==='counted-source-cards')late.push(()=>listFields(body,row,`${key}.${index}.grave`,shared,replace,liveRows,cardPicker));
      }
      if(grid.children.length)body.append(grid);for(const add of late)add();
      const remove=button('특성 제거',()=>onEdit(own=>own.filter(item=>item.kind!==row.kind)),'s307-danger');remove.disabled=!kit.canEdit();body.append(remove);box.append(line);
    }
    const maximum=shared?10:8,available=definitions.filter(kind=>!rows.some(row=>row.kind===kind.kind));
    if(kit.canEdit()&&rows.length<maximum&&available.length){
      const add=withIcon307(doc,button('',()=>openAdd(available,definition=>{
        const latest=liveRows();if(latest.some(row=>row.kind===definition.kind))throw Error('이미 추가된 특성입니다. 현재 목록에서 수정해 주세요.');
        if(latest.length>=maximum)throw Error(`특성은 ${maximum}개까지 추가할 수 있습니다.`);
        // A new trait opens so its card or value can be chosen right away.
        const next=newTrait(definition,shared);kit.keep(openKey(key,definition.kind),true);return onEdit(own=>own.some(row=>row.kind===next.kind)?own:[...own,next]);
      }),'s307-quiet'),'plus','특성 추가');box.append(add);
    }
    return box;
  }
  function auraFields(body,row,spec,key,replace){
    const aura={...AURA_DEFAULT199,...(row.aura??{})};body.append(el('p',auraSummary199(row.aura,spec),'au-hint s307-aura-sum'));
    for(const [group,label] of AURA_GROUPS199){
      const set=el('fieldset',null,'s307-facet s307-aura'),chips=el('div',null,'s307-choices');set.append(el('legend',label),chips);
      for(const [bit,name] of auraOptions199(spec,group)){
        const chip=el('label',null,'s307-choice level-choice'),input=el('input');input.type='checkbox';input.checked=(aura[group]&bit)!==0;input.disabled=!kit.canEdit();input.setAttribute('aria-label',`${label} ${name}`);input.dataset.editKey=`${key}.${group}.${bit}`;
        // A refused chip change reports its reason instead of failing silently.
        input.addEventListener('change',()=>{try{Promise.resolve(replace(row.kind,live=>{const now={...AURA_DEFAULT199,...(live.aura??{})};return {...live,aura:{...now,[group]:input.checked?(now[group]|bit):(now[group]&~bit)}};})).catch(onError);}catch(error){onError(error);}});
        chip.append(input,el('span',name));chips.append(chip);
      }
      body.append(set);
    }
    const pair=el('div',null,'s307-pairs');body.append(pair);
    for(const [stat,label,minimum,maximum] of [['atk','공격력 조정',spec.atk_min,spec.atk_max],['def','수비력 조정',spec.def_min,spec.def_max]]){
      const wrap=field(label,aura[stat],{type:'integer',minimum,maximum},value=>replace(row.kind,live=>({...live,aura:{...AURA_DEFAULT199,...(live.aura??{}),[stat]:value}})),`${key}.${stat}`),input=wrap.querySelector?.('input');if(input)input.step=String(spec.step??100);pair.append(wrap);
    }
  }
  function listFields(body,row,key,shared,replace,liveRows,cardPicker){
    const idOf=entry=>shared?entry.card?.internal_id:entry.sourceId,entries=row.entries??[],total=entries.reduce((n,entry)=>n+entry.count,0),list=el('div',null,'s307-counted');body.append(list);
    for(const [j,entry] of entries.entries()){
      const id=idOf(entry),line=el('div',null,'s307-counted-row'),out=button('빼기',()=>replace(row.kind,live=>({...live,entries:live.entries.filter(item=>idOf(item)!==id)})),'s307-quiet');out.disabled=!kit.canEdit();
      line.append(el('span',kit.cardName(id)??'카드'),field('매수',entry.count,{type:'integer',minimum:1,maximum:12},count=>replace(row.kind,live=>({...live,entries:live.entries.map(item=>idOf(item)===id?{...item,count}:item)})),`${key}.${j}`),out);list.append(line);
    }
    list.append(el('p',`합계 ${total} / 12장`,'s307-counted-total'));
    cardPicker(body,'카드 추가',null,card=>replace(row.kind,live=>live.entries.some(item=>idOf(item)===card.source_id)?live:{...live,entries:[...live.entries,shared?{card:cardRef(card),count:1}:{sourceId:card.source_id,count:1}]}),`${key}.add`,card=>{const latest=liveRows().find(item=>item.kind===row.kind);return latest&&(latest.entries??[]).reduce((n,item)=>n+item.count,0)<12&&traitCardMatches089(card)&&!latest.entries.some(item=>idOf(item)===card.source_id);});
  }

  // The shared traits a placement uses, read-only: a value the placement sets itself wins and says so.
  function shown(host,value,characters){
    if(!value.use_shared_skills)return null;
    const source=sharedTraitSource203(value,characters),box=el('section',null,'s307-shared');box.setAttribute('aria-label','연결된 공용 특성');host.append(box);
    if(source.missing){box.append(el('p',`${source.missing}. 공용 특성을 다시 골라 주세요.`,'s307-warn'));return box;}
    const text=options(),own=new Set((value.skills??[]).map(row=>row.kind)),list=el('ul');
    for(const row of source.rows){
      const beaten=own.has(row.kind)||row.kind==='lp_bonus'&&(value.lp_bonus??0)!==0||row.kind==='opening_draw'&&(value.opening_draw_bonus??0)!==0,item=el('li'),values=traitValues203(row,text);
      item.append(el('strong',traitLabel203(row,text.definitions)));if(values.length)item.append(el('span',values.join(', ')));if(beaten){item.classList.add('s307-beaten');item.append(el('small','이 편성의 설정이 우선'));}list.append(item);
    }
    box.append(source.rows.length?list:el('p','이 묶음에는 등록된 특성이 없습니다.','au-hint'));return box;
  }
  const warning=(host,skills,main)=>{if(ouijaWithoutNecrofear184(skills,kit.cards(),main))host.append(el('p','메인 덱에 다크 네크로피어가 없어 위저보드의 글자가 놓이지 않습니다.','s307-warn s307-ouija'));};
  // Every trait of a placement on one line each, for list rows and the comparison of differing zones.
  const lines=(value,characters)=>{const source=sharedTraitSource203(value,characters),text=options(),own=traitLines203(value.skills,text);return source?.missing?[source.missing,...own]:[...(source?traitLines203(source.rows.filter(row=>!(value.skills??[]).some(item=>item.kind===row.kind)),text):[]),...own];};

  // The two kinds of shared traits a character owns: the basic set and the named sets a placement can pick.
  function character(host,{value,latest,change,key,impact=()=>0,only=undefined,labels=true}){
    const now=name=>latest()?.[name]??[],usage=(parent,profile)=>{const count=impact(profile);parent.append(el('p',count?`편성 ${count.toLocaleString('ko-KR')}개에 함께 적용됩니다.`:'아직 쓰는 편성이 없습니다.','au-hint s307-impact'));};
    if(only===undefined||only===null){
      const box=el('section',null,'s307-block s307-own-traits');if(labels)box.append(el('h3','기본 특성'));usage(box,null);
      edit(box,{rows:value.skills??[],onEdit:step=>change({skills:step(now('skills'))}),key:`${key}.skills`,shared:true,getRows:()=>now('skills')});host.append(box);
    }
    if(only===null)return;
    const group=only===undefined?el('section',null,'s307-block s307-own-traits'):host,profiles=value.skill_profiles??[];if(only===undefined){group.append(el('h3','특성 묶음'));host.append(group);}
    for(const profile of profiles){
      if(only!==undefined&&profile.profile_id!==only)continue;
      const id=profile.profile_id,mine=()=>now('skill_profiles').find(item=>item.profile_id===id),update=fields=>{if(!mine())throw Error('이 특성 묶음이 변경됐습니다. 현재 목록을 확인해 주세요.');return change({skill_profiles:now('skill_profiles').map(item=>item.profile_id===id?{...item,...fields}:item)});};
      const inside=box=>{
        usage(box,id);box.append(field('특성 묶음 이름',profile.name,{type:'string',minLength:1,maxLength:100},name=>update({name}),`${key}.profile.${id}.name`));
        edit(box,{rows:profile.skills??[],onEdit:step=>update({skills:step(mine()?.skills??[])}),key:`${key}.profile.${id}`,shared:true,getRows:()=>mine()?.skills??[]});
      };
      if(only!==undefined){inside(host);return;}
      const line=el('details',null,'s307-set'),head=el('summary'),body=el('div',null,'s307-set-body'),texts=traitLines203(profile.skills,options());head.append(el('strong',profile.name),el('small',texts.join(', ')||'특성 없음'));kit.bindFold(line,`form-open:${kit.owner()}:${key}.profile.${id}`);
      inside(body);const remove=button('특성 묶음 제거',()=>change({skill_profiles:now('skill_profiles').filter(item=>item.profile_id!==id)}),'s307-danger');remove.disabled=!kit.canEdit();body.append(remove);line.append(head,body);group.append(line);
    }
    if(only===undefined){
      const full=profiles.length>=10,add=withIcon307(doc,button('',()=>{const current=now('skill_profiles');if(current.length>=10)throw Error('특성 묶음은 10개까지 추가할 수 있습니다.');const id=`profile-${crypto.randomUUID()}`;kit.keep(`form-open:${kit.owner()}:${key}.profile.${id}`,true);return change({skill_profiles:[...current,{profile_id:id,name:'새 특성 묶음',skills:[]}]});},'s307-quiet'),'plus','특성 묶음 추가');
      add.disabled=!kit.canEdit()||full;group.append(add);if(full)group.append(el('p','특성 묶음은 10개까지 만들 수 있습니다.','au-hint'));
    }
  }
  return {edit,shown,lines,warning,character,options};
}
