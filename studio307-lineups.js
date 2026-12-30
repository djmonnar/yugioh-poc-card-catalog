// 장별 편성: every 편성 once, with the zones it stands in, and the one form that edits it. The deck screen shows the
// 편성 of its deck with the same rows and the same form.
import {changeCharacter068,changeTrait068,traitChoices068} from './authoring068-character.js?v=20261103-071';
import {effectiveEncounter276} from './authoring276-encounter.js';
import {addLineups307,deckLineups307,fold307,leaveZones307,lineupOf307,lineupSearch307,planRows307,zoneFilter307,zoneFilterText307,zones307} from './studio307-lineup.js';
import {createPlaceForm307} from './studio307-place-form.js';
import {icon307,withIcon307} from './studio307-ui.js';
const n307=value=>value.toLocaleString('ko-KR'),ROLE_CHOICES=[['battle','일반'],['elite','엘리트'],['boss','보스']],PICK_MAX=60;

export function createLineups307(kit){
  const {document:doc,el,button,field,list,sheet,traits,selected,memory}=kit,form=createPlaceForm307(kit);
  const all=()=>kit.lineups(),byName=(a,b)=>a.name.localeCompare(b.name,'ko')||kit.deckTitle(a.deckId).localeCompare(kit.deckTitle(b.deckId),'ko')||a.key.localeCompare(b.key);
  const filterOf=()=>selected.get('chapters')??'';
  // The address of an opened 편성 is the filter its list had, and the row it was opened by.
  const placeOf=(row,zone=filterOf())=>({...(zone?{zone}:{}),entry:row.entryId});

  // The deck names a 편성 where its characters differ, the character where the deck is already open. Neither is said twice.
  const beside=lineup=>[lineup.name,kit.deckMark(lineup.deckId)].filter(Boolean).join(', ');
  function rowOf(lineup,{zone=null,by='deck'}={}){
    const shown=zone?lineup.rows.filter(row=>row.zone===zone.id):lineup.rows,encounter=shown[0].encounter,characters=kit.characters(),lines=traits.lines(encounter,characters),lp=zone?effectiveEncounter276(encounter,zone.row,characters).lp:null,counts=new Map();
    for(const row of lineup.rows)counts.set(row.zone,(counts.get(row.zone)??0)+1);
    const facts=[lp!=null?['LP',n307(lp)]:!zone&&encounter.lp_bonus?['추가 LP',n307(encounter.lp_bonus)]:null,lines.length?lines.join(', '):null];
    return {id:lineup.rows[0].entryId,lineup,title:by==='character'?lineup.name:kit.deckTitle(lineup.deckId),sub:by==='character'?null:by==='own'?kit.deckMark(lineup.deckId)||null:beside(lineup),face:kit.face(lineup.character),art:kit.cover(lineup.deck),icon:'person',facts,search:lineupSearch307(lineup,kit.deckTitle),
      uses:[...new Map(lineup.rows.map(row=>[row.zone,row.zoneRow])).values()].map(item=>counts.get(item.id)>1?`${item.name} ×${counts.get(item.id)}`:item.name),warn:lineup.missing||(lineup.differs.length?'구역마다 설정이 다릅니다':'')||kit.unready(lineup)};
  }
  // The address may name any row of a 편성; the list knows it by its first one.
  const pointAt=row=>{if(row)selected.set('lineup',row.entryId);else selected.delete('lineup');};

  function detail(host,lineup,{back,deckLink=true,entryId}={}){
    const box=el('section',null,'s307-detail');box.setAttribute('aria-label',`${lineup.name} 편성`);host.append(box);
    if(back||deckLink){
      const head=el('header',null,'s307-detail-head');if(back)head.append(back);const face=kit.face(lineup.character);if(face){const img=el('img',null,'s307-detail-face');img.src=face;img.alt='';img.onerror=()=>img.remove();head.append(img);}
      const words=el('div',null,'s307-detail-words');words.append(el('h2',kit.deckTitle(lineup.deckId)),el('small',beside(lineup)));head.append(words);
      if(deckLink){const link=button('',()=>kit.onNavigate('decks',{deck:lineup.deckId}),'s307-link');link.append(el('span','덱 열기'),icon307(doc,'next',18));link.disabled=!lineup.deck;link.setAttribute('aria-label',`${kit.deckTitle(lineup.deckId)} 덱 열기`);head.append(link);}
      box.append(head);
    }
    form.render(box,lineup,{entryId,moved:pointAt});return box;
  }

  function screen(host){
    const entities=kit.entities(),zones=zones307(entities),lineups=all(),open=lineupOf307(lineups,selected.get('lineup'));if(!open)selected.delete('lineup');
    if(!zones.length){host.append(el('p','구역 자료를 불러오지 못했습니다. 연결을 확인해 주세요.','au-empty'));return;}
    const split=el('div',null,'s307-split'),left=el('div',null,'s307-split-list');split.dataset.open=String(Boolean(open));split.append(left);host.append(split);
    const filter=zoneFilter307(filterOf()),matched=zones.filter(filter.fits),only=filter.chapter!=null&&filter.role!=null?matched[0]??null:null,seen=new Set(matched.map(zone=>zone.id));
    const rows=lineups.filter(row=>row.zones.some(id=>seen.has(id))).sort(byName);
    const switches=el('div',null,'s307-where');switches.setAttribute('role','group');switches.setAttribute('aria-label','구역');
    for(const [part,choices] of [['chapter',[...new Set(zones.map(zone=>zone.chapter))].map(value=>[value,`${value}장`])],['role',ROLE_CHOICES]]){
      const group=el('div',null,'s307-segment');for(const [value,label] of choices){const b=button(label,()=>{const next={chapter:filter.chapter,role:filter.role,[part]:filter[part]===value?null:value};selected.set('chapters',zoneFilterText307(next));pointAt(null);kit.onPlace('chapters');return kit.redraw();});b.setAttribute('aria-pressed',String(filter[part]===value));b.dataset.zoneFilter=String(value);group.append(b);}switches.append(group);
    }
    const above=[switches];
    if(only){const spec=kit.zoneLp(),line=el('div',null,'s307-zone-lp');line.append(field(`${only.name} 추가 LP`,only.lp,spec,lp_bonus=>kit.patchZone(only.id,{lp_bonus}),`zone.${only.id}.lp`));above.push(line);}
    const add=kit.canEdit()?withIcon307(doc,button('',()=>openAdd({zones:only?[only.id]:[]}),'s307-tool s307-new'),'plus','편성 추가'):null;
    list.render(left,{key:'lineups',label:'편성',side:true,rows:rows.map(row=>rowOf(row,{zone:only})),search:{label:'편성 검색',placeholder:'캐릭터나 덱 이름'},above,
      choices:[{key:'state',label:'상태',icon:'filter',options:[['','모두'],['check','확인 필요'],['plain','특성 없음']],test:(row,value)=>value==='check'?Boolean(row.warn):!row.lineup.hasTraits}],
      current:open?.rows[0].entryId,open:id=>{const row=lineupOf307(lineups,id),at=row.rows.find(item=>seen.has(item.zone))??row.rows[0];return kit.onNavigate('chapters',placeOf(at));},tools:[add],
      pick:kit.canEdit()?{label:'편성 고르기',max:PICK_MAX,actions:[{label:'구역 넣기',run:ids=>openZones(ids)},{label:'설정 바꾸기',run:ids=>openSettings(ids)},{label:only?`${only.name}에서 빼기`:'편성에서 빼기',run:ids=>form.leave(leaveZones307(kit.entities(),pickedOf(ids),only?[only.id]:null))}]}:null,
      empty:'이 구역에는 아직 상대가 없습니다.'});
    if(open){
      const right=el('div',null,'s307-split-detail');split.append(right);
      const back=withIcon307(doc,button('',()=>{const zone=filterOf();return kit.onNavigate('chapters',zone?{zone}:{});},'s307-plain s307-back'),'back','편성 목록');detail(right,open,{back,entryId:selected.get('lineup')});
    }
  }
  const pickedOf=ids=>{const now=all();return ids.map(id=>lineupOf307(now,id)).filter(Boolean);};

  // Adding asks for the three things a 편성 is made of. A deck that already has this character keeps its settings
  // and only gains zones, so no second copy can appear.
  function openAdd({decks=null,zones=[]}={}){
    const id=`lineup-add:${kit.owner()}`,start={decks:new Set(decks??[]),zones:new Set(zones),character:'',query:'',fixed:decks!=null};
    const kept=memory.get(id);if(kept&&!start.fixed&&!kept.fixed){start.decks=kept.decks;start.character=kept.character;start.query=kept.query;if(!zones.length)start.zones=kept.zones;}memory.set(id,start);
    const newest=(deck,characters)=>({name:'',deck_name:deck.content.deck_name||deck.content.name||'덱',banlist_enabled:false,lp_bonus:0,opening_draw_bonus:0,skills:[],...changeCharacter068(start.character,characters)});
    sheet.open({key:'lineup-add',title:'편성 추가',render(body,foot){
      const entities=kit.entities(),characters=kit.characters(),zoneRows=zones307(entities),rows=kit.deckRows(),plan=el('p',null,'s307-sheet-note');
      const names=['',...characters.map(row=>row.id)],labels=['캐릭터를 고르세요',...characters.map(row=>row.profile?.name??'캐릭터')];
      body.append(field('캐릭터',start.character,{type:'string',enum:names,enumNames:labels,readOnlyValues:['']},value=>{start.character=value;refresh();},'lineup-add.character'));
      const where=el('section',null,'s307-block');where.append(el('h3','구역'));body.append(where);let box=null;
      const go=button('편성 추가',async()=>{
        const people=kit.characters(),result=addLineups307(kit.entities(),people,{decks:[...start.decks],zones:[...start.zones],encounterFor:deck=>newest(deck,people)}),first=[...start.decks][0];
        if(result.changes.length)await kit.stage(result.changes);memory.delete(id);sheet.close();
        const deck=kit.entities().find(row=>row.entity_type==='deck'&&row.entity_id===first),row=deckLineups307(all(),deck).find(item=>item.characterId===start.character);
        if(start.decks.size===1&&row){if(start.fixed)kit.showInDeck(first,row.rows[0].entryId);else{const shown=zones307(kit.entities()).filter(zoneFilter307(filterOf()).fits).some(zone=>row.zones.includes(zone.id));return kit.onNavigate('chapters',placeOf(row.rows[0],shown?filterOf():''));}}
      },'au-primary');
      const same=()=>start.character?[...start.decks].map(deckId=>deckLineups307(all(),entities.find(row=>row.entity_type==='deck'&&row.entity_id===deckId)).find(row=>row.characterId===start.character)).filter(Boolean):[];
      function refresh(){
        const twins=same();box?.remove();box=form.zoneSwitches(where,{zones:zoneRows,label:'넣을 구역',count:zone=>start.zones.has(zone)||start.decks.size===1&&twins[0]?.zones.includes(zone)?1:0,toggle:(zone,on)=>{if(on)start.zones.add(zone);else start.zones.delete(zone);refresh();},disabled:(zone,on)=>!on&&zone.count>=100||start.decks.size===1&&Boolean(twins[0]?.zones.includes(zone.id))});
        go.disabled=!start.character||!start.decks.size||!start.zones.size&&!twins.length;
        plan.textContent=twins.length?start.decks.size===1?`${twins[0].name}의 이 덱 편성이 이미 있습니다. 켜져 있는 구역은 그대로 두고 새 구역만 더합니다.`:`이미 있는 편성 ${twins.length}개는 설정을 그대로 두고 구역만 더합니다.`:'';plan.hidden=!plan.textContent;
        go.textContent=twins.length&&!start.zones.size?'편성 열기':start.decks.size>1?`편성 ${start.decks.size}개 추가`:'편성 추가';
      }
      if(start.fixed)body.prepend(el('p',[...start.decks].map(kit.deckTitle).join(', '),'s307-lead'));
      else{
        const part=el('section',null,'s307-block'),find=el('div',null,'s307-find-box s307-sheet-find'),search=el('input'),found=el('ul',null,'s307-picks');part.append(el('h3','덱'),find,found);body.append(part);
        search.type='search';search.placeholder='덱 이름';search.setAttribute('aria-label','편성할 덱 찾기');search.value=start.query;search.dataset.editKey='lineup-add.search';kit.bind(search);find.append(icon307(doc,'search',20),search);
        const draw=()=>{
          const q=fold307(start.query),hits=rows.filter(row=>start.decks.has(row.id)||!q||row.search.includes(q)).sort((a,b)=>Number(start.decks.has(b.id))-Number(start.decks.has(a.id))).slice(0,40);
          found.replaceChildren(...hits.map(row=>{const item=el('li'),label=el('label',null,'s307-pick-row'),check=el('input'),words=el('span');check.type='checkbox';check.checked=start.decks.has(row.id);check.setAttribute('aria-label',`${row.title} 고르기`);check.onchange=()=>{if(check.checked&&start.decks.size>=PICK_MAX){check.checked=false;return;}if(check.checked)start.decks.add(row.id);else start.decks.delete(row.id);refresh();};if(row.art){const img=el('img');img.src=row.art;img.alt='';img.loading='lazy';img.onerror=()=>img.remove();label.append(check,img);}else label.append(check);words.append(el('b',row.title));if(row.tell)words.append(el('small',row.tell));label.append(words);item.append(label);return item;}));
          if(!hits.length)found.append(el('li','찾는 덱이 없습니다.','au-hint'));
        };
        search.oninput=event=>{if(event.isComposing)return;start.query=search.value;draw();};search.addEventListener('compositionend',()=>{start.query=search.value;draw();});draw();
      }
      foot.append(plan,go);refresh();
    }});
  }
  function openZones(ids){
    const chosen=new Set();
    sheet.open({key:'lineup-zones',title:`편성 ${ids.length}개를 넣을 구역`,render(body,foot){
      const go=button('구역 넣기',async()=>{
        const edits=[];for(const lineup of pickedOf(ids))for(const zone of chosen)if(!lineup.zones.includes(zone))edits.push({zone,entry:`enc-${crypto.randomUUID()}`,deck:lineup.deckId,create:true,encounter:lineup.encounter});
        const changes=planRows307(kit.entities(),edits);if(changes.length)await kit.stage(changes);sheet.close();
      },'au-primary');
      let box=null;const draw=()=>{box?.remove();box=form.zoneSwitches(body,{zones:zones307(kit.entities()),label:'넣을 구역',count:zone=>chosen.has(zone)?1:0,toggle:(zone,on)=>{if(on)chosen.add(zone);else chosen.delete(zone);draw();}});go.disabled=!chosen.size;};
      foot.append(go);draw();
    }});return false;
  }
  function openSettings(ids){
    const next={lp:'',hand:'',limit:'',shared:'keep'};
    sheet.open({key:'lineup-settings',title:`편성 ${ids.length}개의 설정`,render(body,foot){
      const characters=kit.characters(),picked=pickedOf(ids),owner=picked.length&&picked.every(row=>row.characterId&&row.characterId===picked[0].characterId)?picked[0].characterId:null,grid=el('div',null,'s307-pairs');
      const choice=(label,name,rows)=>{const wrap=el('label',null,'au-field'),select=el('select');select.setAttribute('aria-label',label);for(const [value,text] of rows){const option=el('option',text);option.value=value;select.append(option);}select.value=next[name];select.onchange=()=>{next[name]=select.value;check();};wrap.append(el('span',label),select);grid.append(wrap);};
      const lp=el('input'),wrap=el('label',null,'au-field'),note=el('small',null,'au-field-error');lp.type='number';lp.min=0;lp.max=8000;lp.placeholder='그대로';lp.value=next.lp;lp.setAttribute('aria-label','추가 LP');lp.dataset.editKey='lineup-settings.lp';lp.oninput=()=>{next.lp=lp.value;check();};wrap.append(el('span','추가 LP'),lp,note);grid.append(wrap);
      choice('시작 패 추가 장수','hand',[['','그대로'],...[0,1,2,3].map(value=>[String(value),`${value}장`])]);choice('카드 제한 적용','limit',[['','그대로'],['on','적용'],['off','적용 안 함']]);
      if(owner)choice('공용 특성','shared',[['keep','그대로'],...traitChoices068(picked[0].encounter,characters).choices.map(row=>[row.value,row.label])]);
      const go=button('바꾸기',async()=>{
        const fields={};if(next.lp!=='')fields.lp_bonus=Number(next.lp);if(next.hand!=='')fields.opening_draw_bonus=Number(next.hand);if(next.limit)fields.banlist_enabled=next.limit==='on';if(owner&&next.shared!=='keep')Object.assign(fields,changeTrait068(next.shared,owner));
        const changes=planRows307(kit.entities(),pickedOf(ids).flatMap(lineup=>lineup.rows.map(row=>({zone:row.zone,entry:row.entryId,deck:row.deckId,set:fields}))));if(changes.length)await kit.stage(changes);sheet.close();
      },'au-primary');
      function check(){const value=Number(next.lp),bad=next.lp!==''&&!(Number.isInteger(value)&&(value===0||value>=100&&value<=8000));note.textContent=bad?'0 또는 100~8,000으로 입력해 주세요.':'';go.disabled=bad||next.lp===''&&next.hand===''&&!next.limit&&next.shared==='keep';}
      body.append(grid);foot.append(go);check();
    }});return false;
  }

  // The 편성 part of the deck screen.
  function inDeck(host,deck){
    const mine=deckLineups307(all(),deck).sort(byName),id=`deck-lineup:${deck.entity_id}`,open=lineupOf307(mine,memory.get(id))??(mine.length===1?mine[0]:null);
    const add=kit.canEdit()?withIcon307(doc,button('',()=>openAdd({decks:[deck.entity_id]}),mine.length?'s307-quiet':'au-primary'),'plus','편성 추가'):null;
    if(!mine.length){const none=el('div',null,'s307-none');none.append(el('p','이 덱을 쓰는 상대가 아직 없습니다.'));if(add)none.append(add);host.append(none);return;}
    if(mine.length>1)list.render(host,{key:`deck-lineups:${deck.entity_id}`,label:'이 덱의 편성',rows:mine.map(row=>rowOf(row,{by:'character'})),current:open?.rows[0].entryId,open:entry=>{memory.set(id,entry);return kit.redraw();}});
    if(open)form.render(host,open,{entryId:open.rows.some(row=>row.entryId===memory.get(id))?memory.get(id):open.rows[0].entryId,moved:row=>{if(row)memory.set(id,row.entryId);else memory.delete(id);}});
    if(add)host.append(add);
  }
  return {screen,inDeck,openAdd,rowOf,all,form,showInDeck:(deckId,entryId)=>memory.set(`deck-lineup:${deckId}`,entryId),
    place(){const entry=selected.get('lineup'),row=entry==null?null:lineupOf307(all(),entry)?.rows.find(item=>item.entryId===entry);if(row)return placeOf(row);const zone=filterOf();return zone?{zone}:{};}};
}
