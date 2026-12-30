// The one placement form: which zones a 편성 stands in and the single set of settings it has in all of them.
// The 장별 편성 screen and the deck screen draw this same form; adding a 편성 uses its zone switches.
import {characterChoice068,changeCharacter068,changeTrait068,traitChoices068} from './authoring068-character.js?v=20261103-071';
import {withReason307} from './authoring041-decks.js?v=20261028-043';
import {effectiveEncounter276} from './authoring276-encounter.js';
import {personalSkills276} from './authoring276-studio.js';
import {SETTINGS307,deckLineups307,emptiedZones307,enterZone307,fold307,leaveZones307,lineups307,setLineup307,unifyLineup307,weighLineup307,zones307} from './studio307-lineup.js';
import {icon307,withIcon307} from './studio307-ui.js';
const n307=value=>value.toLocaleString('ko-KR');
export const EXTRA_LP307=Object.freeze({type:'integer',minimum:0,maximum:8000,zeroOrMinimum:100});

export function createPlaceForm307(kit){
  const {document:doc,el,button,field,traits,sheet,onError}=kit;
  const live=()=>({entities:kit.entities(),characters:kit.characters()});
  // A handler may run after the rows changed: it always works on the 편성 as it is now.
  function now(entryId){const {entities,characters}=live(),row=lineups307(entities,characters).find(item=>item.rows.some(entry=>entry.entryId===entryId));if(!row)throw Error('이 편성이 바뀌거나 빠졌습니다. 목록에서 다시 열어 주세요.');return row;}
  const stage=changes=>changes.length?kit.stage(changes):undefined;

  // Chapters down, kinds across. A pressed cell is a zone this 편성 stands in.
  function zoneSwitches(host,{zones,count,note=()=>'',toggle,label='구역',disabled=()=>false}){
    const box=el('div',null,'s307-zoneset');box.setAttribute('role','group');box.setAttribute('aria-label',label);
    for(const chapter of [...new Set(zones.map(zone=>zone.chapter))]){
      box.append(el('span',`${chapter}장`,'s307-zoneset-row'));
      for(const zone of zones.filter(item=>item.chapter===chapter)){
        const on=count(zone.id),b=button('',()=>toggle(zone.id,!on),'s307-zone'),text=on?note(zone):'';b.dataset.zone=zone.id;b.setAttribute('aria-pressed',String(on>0));b.setAttribute('aria-label',[zone.name,on>1?`${on}번`:'',text].filter(Boolean).join(' '));b.disabled=!kit.canEdit()||disabled(zone,on);
        b.append(el('b',on>1?`${zone.short} ×${on}`:zone.short));if(text)b.append(el('small',text));box.append(b);
      }
    }
    host.append(box);return box;
  }
  // Moving from one zone to another starts with whichever is pressed first; pressing the only zone must not lose the 편성.
  function askLast(remove){
    sheet.open({key:'zone-last',title:'하나 남은 구역',render(body,foot){
      body.append(el('p','이 구역을 빼면 편성이 사라집니다. 다른 구역으로 옮기려면 새 구역을 먼저 켜세요.'));
      foot.append(button('그대로 두기',()=>sheet.close()),button('편성에서 빼기',async()=>{sheet.close();await remove();},'s307-danger'));
    }});
  }
  // Leaving a zone empty is allowed, but never without saying what the game does then.
  function leave(changes,after=()=>{}){
    const {entities}=live(),empty=emptiedZones307(entities,changes,kit.canonical()),run=async()=>{after();await stage(changes);};
    if(!empty.length)return run();
    sheet.open({key:'zone-empty',title:'상대가 남지 않는 구역',render(body,foot){
      body.append(el('p',`${empty.join(', ')}에 상대가 한 명도 남지 않습니다. 게임은 마지막으로 완성된 편성을 계속 씁니다.`));
      foot.append(button('그대로 두기',()=>sheet.close()),button('빼기',async()=>{sheet.close();await run();},'s307-danger'));
    }});
  }
  function settingText(key,value,characters){
    const text={name:()=>value.name,deck_name:()=>value.deck_name,lp:()=>value.lp_bonus?`+${n307(value.lp_bonus)}`:'없음',hand:()=>value.opening_draw_bonus?`+${value.opening_draw_bonus}장`:'없음',limit:()=>value.banlist_enabled?'적용':'적용 안 함',
      art:()=>characters.find(row=>row.id===characterChoice068(value,characters))?.profile?.name??value.name,traits:()=>{const lines=traits.lines(value,characters),set=value.use_shared_skills?traitChoices068(value,characters).choices.find(choice=>choice.value===traitChoices068(value,characters).current)?.label:'';return lines.length?`${set?`${set}: `:''}${lines.join(', ')}`:'없음';}}[key];
    return String(text?.()??'');
  }
  function differences(host,lineup,entryId,characters){
    const box=el('section',null,'s307-differs'),head=el('h3','구역마다 설정이 다릅니다');box.append(head);
    for(const variant of lineup.variants){
      const item=el('div',null,'s307-variant'),where=el('div',null,'s307-uses'),list=el('dl');for(const id of new Set(variant.rows.map(row=>row.zoneRow.name)))where.append(el('i',id));
      for(const key of lineup.differs)list.append(el('dt',SETTINGS307.find(spec=>spec.key===key).label),el('dd',settingText(key,variant.encounter,characters)));
      const use=button('이 설정으로 맞추기',()=>{const {entities}=live();return stage(unifyLineup307(entities,now(entryId),now(entryId).variants.find(row=>JSON.stringify(row.encounter)===JSON.stringify(variant.encounter))?.encounter??variant.encounter));});use.disabled=!kit.canEdit();
      item.append(where,list,use);box.append(item);
    }
    box.append(el('p',lineup.differs.includes('traits')?'아래에서 바꾸는 값은 모든 구역에 적용됩니다. 특성의 값은 그 특성이 있는 구역만 바꾸고, 다른 특성은 그대로 둡니다.':'아래에서 바꾸는 값은 모든 구역에 적용됩니다.','au-hint'));host.append(box);
  }

  // lineup: one of lineups307(); entryId: the row the address points at; moved(row|null): the row to point at next.
  function render(host,lineup,{entryId=lineup.rows[0].entryId,moved=()=>{}}={}){
    const {entities,characters}=live(),value=lineup.encounter,key=`lineup.${entryId}`,zones=zones307(entities),box=el('div',null,'s307-place'),change=fields=>stage(setLineup307(kit.entities(),now(entryId),fields));
    host.append(box);const unready=lineup.missing?'':kit.unready(lineup);if(lineup.missing||unready)box.append(el('p',lineup.missing||withReason307(unready,'덱을 완성할 때까지 게임은 마지막으로 완성된 편성을 씁니다.'),'s307-warn'));if(lineup.differs.length)differences(box,lineup,entryId,characters);

    const where=el('section',null,'s307-block');where.append(el('h3','구역'));box.append(where);
    zoneSwitches(where,{zones,count:id=>lineup.rows.filter(row=>row.zone===id).length,note:zone=>{const lp=effectiveEncounter276(lineup.rows.find(row=>row.zone===zone.id).encounter,zone.row,characters).lp;return lp==null?'':`LP ${n307(lp)}`;},
      disabled:(zone,on)=>!on&&zone.count>=100,
      toggle:(id,on)=>{
        const {entities:rows,characters:people}=live(),current=now(entryId);
        if(on)return stage(enterZone307(rows,current,id,{characters:people,canonical:kit.canonical()}));
        const rest=current.rows.filter(row=>row.zone!==id);
        const off=()=>leave(leaveZones307(kit.entities(),[now(entryId)],[id]),()=>{if(current.rows.some(row=>row.zone===id&&row.entryId===entryId))moved(rest[0]??null);});
        return rest.length?off():askLast(off);
      }});

    const main=el('section',null,'s307-block'),grid=el('div',null,'s307-pairs');main.append(grid);box.append(main);
    if(characters.length){
      const chosen=lineup.characterId,ids=[...(chosen?[]:['']),...characters.map(row=>row.id)],names=[...(chosen?[]:['캐릭터를 고르세요']),...characters.map(row=>row.profile?.name??'캐릭터')];
      grid.append(field('캐릭터',chosen,{type:'string',enum:ids,enumNames:names,readOnlyValues:['']},id=>{
        const {entities:rows,characters:people}=live(),current=now(entryId),taken=deckLineups307(lineups307(rows,people),current.deck).find(row=>row.key!==current.key&&row.characterId===id);
        if(taken)throw Error(`${taken.name}의 같은 덱 편성이 이미 있습니다. 그 편성에서 구역을 켜 주세요.`);
        return stage(setLineup307(rows,current,changeCharacter068(id,people)));
      },`${key}.character`));
    }
    grid.append(field('추가 LP',value.lp_bonus??0,EXTRA_LP307,lp_bonus=>change({lp_bonus}),`${key}.lp`));

    const skills=el('section',null,'s307-block'),head=el('div',null,'s307-block-head');head.append(el('h3','특성'));skills.append(head);box.append(skills);
    const shared=traitChoices068(value,characters);
    if(shared.choices.length>1)skills.append(field('공용 특성',shared.current,{type:'string',enum:shared.choices.map(row=>row.value),enumNames:shared.choices.map(row=>row.label)},id=>change(changeTrait068(id,now(entryId).characterId)),`${key}.shared`));
    traits.shown(skills,value,characters);
    traits.edit(skills,{rows:value.skills??[],onEdit:step=>change(own=>({skills:step(own.skills??[])})),key:`${key}.skills`,getRows:()=>now(entryId).encounter.skills??[]});
    traits.warning(skills,value.skills,lineup.deck?.content?.main);
    // Adding a trait is what is done most; the rarer ways to change the set wait behind one button beside the heading.
    if(kit.canEdit()){
      const tools=[],offer=(label,run)=>tools.push([label,run]);
      if(value.use_shared_skills&&!effectiveEncounter276(value,null,characters).shared?.missing)offer('이 편성만 따로 편집',()=>{sheet.close();const people=kit.characters(),form=kit.traitForm();return change(own=>own.use_shared_skills?personalSkills276(own,people,form):{});});
      if(lineup.character&&kit.characterRow(lineup.characterId))offer('공용 특성 편집',()=>openShared(lineup.characterId,value.use_shared_skills?value.shared_skill_profile_id??null:undefined));
      if(lineups307(entities,characters).some(row=>row.key!==lineup.key&&row.hasTraits&&!row.missing))offer('다른 편성에서 가져오기',()=>openCopy(entryId));
      if(tools.length)head.append(withIcon307(doc,button('',()=>sheet.open({key:'trait-tools',title:'특성',render(body){const rows=el('div',null,'s307-stack');rows.append(...tools.map(([label,run])=>button(label,run)));body.append(rows);}}),'s307-plain'),'more','특성 더 보기'));
    }

    const more=el('details',null,'s307-fold s307-more-fold'),inside=el('div',null,'s307-pairs');more.append(el('summary','더 보기'),inside);kit.bindFold(more,`${key}.more`);box.append(more);
    inside.append(field('상대 이름',value.name,{type:'string',minLength:1,maxLength:100},name=>change({name}),`${key}.name`),field('덱 표시 이름',value.deck_name??'',{type:'string',minLength:1,maxLength:100},deck_name=>change({deck_name}),`${key}.deck_name`),
      field('시작 패 추가 장수',value.opening_draw_bonus??0,{type:'integer',minimum:0,maximum:3},opening_draw_bonus=>change({opening_draw_bonus}),`${key}.hand`),field('카드 제한 적용',value.banlist_enabled===true,{type:'boolean'},banlist_enabled=>change({banlist_enabled}),`${key}.limit`));
    const weights=el('fieldset',null,'s307-weights');weights.append(el('legend','등장 가중치'));more.append(weights);
    for(const zone of zones.filter(item=>lineup.zones.includes(item.id))){
      const total=(zone.row.content.entries??[]).reduce((n,row)=>n+(row.weight??1),0),mine=lineup.rows.filter(row=>row.zone===zone.id);
      // A 편성 that stands twice in one zone has two rows there, each with its own weight.
      for(const [at,row] of mine.entries()){
        const line=field(mine.length>1?`${zone.name} ${at+1}번째`:zone.name,row.weight,{type:'integer',minimum:1,maximum:10000},weight=>stage(weighLineup307(kit.entities(),now(entryId),weight,zone.id,row.entryId)),`${key}.weight.${zone.id}${at?`.${row.entryId}`:''}`);
        line.append(el('small',`${(row.weight*100/total).toFixed(1)}%`,'s307-share'));weights.append(line);
      }
    }
    const out=button('편성에서 빼기',()=>leave(leaveZones307(kit.entities(),[now(entryId)]),()=>moved(null)),'s307-danger');out.disabled=!kit.canEdit();box.append(out);return box;
  }

  function openShared(characterId,only){
    sheet.open({key:'shared-traits',title:'공용 특성',render(body){
      const row=kit.characterRow(characterId);if(!row){body.append(el('p','캐릭터 자료를 다시 확인해 주세요.','au-hint'));return;}
      const profiles=row.content.skill_profiles??[];body.append(el('p',only===undefined?row.content.name:`${row.content.name}의 ${only===null?'기본 특성':profiles.find(item=>item.profile_id===only)?.name??'특성 묶음'}`,'s307-lead'));
      traits.character(body,{value:row.content,latest:()=>kit.characterRow(characterId)?.content,change:fields=>kit.patchCharacter(characterId,fields),key:`character:${characterId}`,impact:profile=>kit.impact(characterId,profile),only,labels:only===undefined});
    }});
  }
  function openCopy(entryId){
    let query='';
    sheet.open({key:'copy-traits',title:'특성 가져오기',render(body){
      const {entities,characters}=live(),self=now(entryId),find=el('div',null,'s307-find-box s307-sheet-find'),search=el('input'),list=el('div',null,'s307-kinds'),rows=lineups307(entities,characters).filter(row=>row.key!==self.key&&row.hasTraits&&!row.missing).map(row=>({row,lines:traits.lines(row.encounter,characters).join(', '),title:kit.deckTitle(row.deckId)}));
      search.type='search';search.placeholder='캐릭터, 덱, 특성으로 찾기';search.setAttribute('aria-label','특성을 가져올 편성 찾기');search.value=query;search.dataset.editKey='copy-traits.search';kit.bind(search);find.append(icon307(doc,'search',20),search);
      const draw=()=>{
        const q=fold307(query),hits=rows.filter(item=>!q||fold307(`${item.row.name}${item.title}${item.lines}`).includes(q)).slice(0,60);
        list.replaceChildren(...hits.map(({row,lines,title})=>{const b=button('',async()=>{
          const {entities:fresh,characters:people}=live(),source=now(row.rows[0].entryId),{skills}=personalSkills276(source.encounter,people,kit.traitForm());
          await stage(setLineup307(fresh,now(entryId),{skills,shared_skill_profile_id:null,use_shared_skills:false}));sheet.close();
        },'s307-kind');b.append(el('strong',row.name),el('em',title),el('small',lines));return b;}));
        if(!hits.length)list.append(el('p','찾는 편성이 없습니다.','au-hint'));
      };
      search.oninput=event=>{if(event.isComposing)return;query=search.value;draw();};search.addEventListener('compositionend',()=>{query=search.value;draw();});
      body.append(el('p','지금의 특성을 고른 편성의 특성으로 바꿉니다. LP와 시작 패는 그대로 둡니다.','au-hint'),find,list);draw();
    }});
  }
  return {render,zoneSwitches,leave,now};
}
