import {planBulk276,traitGroup276,studioIndex276} from './authoring276-studio.js';
import {traitChoices068,changeCharacter068,changeTrait068} from './authoring068-character.js?v=20261102-068';
import {routeLabel071} from './authoring071-route-model.js?v=20261103-071';
const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s/g,'');

export function select276(el,label,items){
  const node=el('select');node.setAttribute('aria-label',label);
  for(const [value,name] of items){const item=el('option',name);item.value=value;node.append(item);}
  return node;
}

export function traitSearch276({el,available,select,add,help,update,canEdit}){
  const tools=el('div',null,'au-trait-search276');
  const search=el('input'),groups=select276(el,'특성 분류',[['','모든 분류'],...[...new Set(available.map(traitGroup276))].map(n=>[n,n])]);
  search.type='search';search.placeholder='특성 찾기';search.setAttribute('aria-label','특성 이름 또는 효과 검색');
  const all=[...select.children];
  function filter(){
    const q=clean(search.value),current=select.value;
    const matches=all.filter((item,i)=>(!groups.value||groups.value===traitGroup276(available[i]))&&
      (!q||clean(item.textContent+' '+(available[i].description??'')+' '+help(available[i])).includes(q)));
    select.replaceChildren(...matches);
    if(matches.some(item=>item.value===current))select.value=current;
    if(!matches.length){const none=el('option','일치하는 특성이 없습니다');none.value='';select.append(none);}
    add.disabled=select.disabled=!matches.length||!canEdit;
    update();
  }
  search.oninput=event=>{if(!event.isComposing)filter();};
  search.addEventListener('compositionend',filter);groups.onchange=filter;
  tools.append(groups,search);
  return tools;
}

export function audit276({host,el,button,index,characters,rows,onNavigate,choose}){
  const group=el('details',null,'au-audit276'),box=el('div');
  const byId=new Map(rows.map(r=>[r.id,r])),issues=index.missing.slice();
  const idle=rows.filter(row=>!index.usage.has(row.id)&&!index.starters.has(row.id));
  for(const row of rows)if(row.issue)issues.push({id:row.id,label:row.title,reason:row.issue});
  group.append(el('summary','편성 점검 · 확인 '+issues.length+'건 · 미사용 덱 '+idle.length+'개'),box);
  group.addEventListener('toggle',()=>{
    if(!group.open||box.children.length)return;
    const heading=(title,count)=>{const d=el('details');d.append(el('summary',title+' · '+count));box.append(d);return d;};
    const issuesBox=heading('연결·카드 구성 확인',issues.length);
    for(const x of issues)issuesBox.append(button(x.label+' · '+x.reason,()=>byId.has(x.id)?choose(x.id):onNavigate('chapters')));
    const unused=heading('시작 덱과 적 편성에 없는 덱',idle.length);
    for(const row of idle)unused.append(button(row.title,()=>choose(row.id)));
    const names=[];
    for(const c of characters)for(const p of [null,...(c.profile?.skill_profiles??[])])
      if((p?.skills??c.profile?.skills)?.length&&!index.links(c.id,p?.profile_id).length)
        names.push(c.profile.name+' · '+(p?.name??'기본 특성'));
    const traits=heading('적 편성에 연결되지 않은 공용 특성',names.length);
    traits.append(el('p',names.join(' / ')||'모든 특성이 연결되어 있습니다.'));
    const distribution=heading('구역별 출현 비율',index.roles.length);
    for(const role of index.roles){
      const e=role.content.entries??[],n=e.reduce((sum,x)=>sum+(x.weight??1),0),d=el('details');
      d.append(el('summary',routeLabel071(role)+' · '+e.length+'명'));
      for(const r of e){
        const percent=n?((r.weight??1)*100/n).toFixed(1)+'%':'—';
        const label=percent+' · '+(r.encounter?.name??'상대')+' / '+(byId.get(r.deck_id)?.title??'연결 확인');
        d.append(button(label,()=>byId.has(r.deck_id)?choose(r.deck_id):onNavigate('chapters')));
      }
      distribution.append(d);
    }
  });
  host.append(group);
}

export function bulk276({host,el,button,index,characters,rows,getEntities,getCharacters,stage,makeEncounter}){
  if(!stage||!index.roles.length)return;
  const root=el('details',null,'au-bulk276'),head=el('summary','여러 덱 일괄 편성'),body=el('div');
  root.append(head,body);host.append(root);
  root.addEventListener('toggle',()=>{
    if(!root.open||body.children.length)return;
    const chosen=new Set(),list=el('div',null,'au-bulk-list276'),search=el('input'),count=el('p',null,'au-hint');
    const zone=select276(el,'일괄 편성 구역',[['','배치할 구역 선택'],...index.roles.map(r=>[r.entity_id,routeLabel071(r)])]);
    const char=select276(el,'일괄 편성 캐릭터',[['','기존 캐릭터 유지'],...characters.map(c=>[c.id,c.profile.name])]);
    const trait=select276(el,'일괄 공용 특성',[['keep','기존 공용 특성 유지']]);
    const lp=el('input'),notice=el('p',null,'au-hint'),review=el('div');
    lp.type='number';lp.min=0;lp.max=8000;lp.placeholder='추가 LP 유지';lp.setAttribute('aria-label','일괄 추가 LP');
    const draw=select276(el,'일괄 시작 패',[['','시작 패 유지'],...[0,1,2,3].map(i=>[String(i),'시작 패 +'+i+'장'])]);
    function reset(){review.replaceChildren();count.textContent=chosen.size+'개 선택';}
    function render(){
      list.replaceChildren();const q=clean(search.value);
      for(const row of rows.filter(r=>!q||r.search.includes(q))){
        const label=el('label',null,'au-pick276'),check=el('input');check.type='checkbox';check.checked=chosen.has(row.id);
        check.onchange=()=>{if(check.checked)chosen.add(row.id);else chosen.delete(row.id);reset();};
        label.append(check,el('span',row.title));list.append(label);
      }
      reset();
    }
    char.onchange=()=>{
      const c=characters.find(c=>c.id===char.value);
      const choices=c?traitChoices068({profile_id:c.profile_id,shared_character_id:c.id},characters).choices:[{value:'keep',label:'기존 공용 특성 유지'}];
      trait.replaceChildren(...choices.map(x=>{const o=el('option',x.label);o.value=x.value;return o;}));
      reset();
    };
    search.type='search';search.placeholder='덱 이름으로 찾기';search.setAttribute('aria-label','일괄 편성 덱 찾기');search.oninput=render;
    for(const input of [trait,zone,draw,lp])input.oninput=reset;
    const preview=button('적용 범위 확인',()=>{
      reset();
      const entities=getEntities(),chars=getCharacters(),fields={};
      if(char.value)Object.assign(fields,changeCharacter068(char.value,chars),changeTrait068(trait.value,char.value));
      if(lp.validity?.badInput)throw Error('LP를 숫자로 입력해 주세요.');
      if(lp.value!=='')fields.lp_bonus=Number(lp.value);
      if(draw.value!=='')fields.opening_draw_bonus=Number(draw.value);
      const current=studioIndex276(entities,chars);
      if(!char.value&&[...chosen].some(id=>!(current.usage.get(id)??[]).some(x=>x.role.entity_id===zone.value)))
        throw Error('새로 배치하는 덱에는 캐릭터를 선택해 주세요.');
      const {changes,created,updated}=planBulk276(entities,[...chosen],zone.value,fields,makeEncounter,()=>'enc-'+crypto.randomUUID());
      if(!changes.length){review.append(el('p','변경할 내용이 없습니다.'));return;}
      const before=JSON.stringify(entities.find(r=>r.entity_type==='chapter_role'&&r.entity_id===zone.value)?.content);
      review.append(el('strong','새 배치 '+created+'곳 · 기존 상대 수정 '+updated+'곳'),
        el('p',rows.filter(r=>chosen.has(r.id)).map(r=>r.title).join(', ')),
        button('선택한 구역 초안에 적용',()=>{
          const live=getEntities().find(r=>r.entity_type==='chapter_role'&&r.entity_id===changes[0].id);
          if(before!==JSON.stringify(live?.content))throw Error('배치가 변경됐습니다. 적용 범위를 다시 확인해 주세요.');
          return stage(changes);
        },'au-primary'));
    });
    notice.textContent='선택한 구역에 없는 덱은 추가하고, 이미 있으면 해당 덱의 모든 배치를 수정합니다. 캐릭터를 바꾸면 공용 특성도 새 선택으로 바뀝니다. 직접 특성은 유지됩니다.';
    body.append(search,list,count,zone,char,trait,lp,draw,notice,preview,review);render();
  });
}
