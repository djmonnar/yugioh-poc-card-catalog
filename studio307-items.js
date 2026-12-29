// 캐릭터, 유물, 이벤트, 카드팩 in the shared list with one page per item, and the two single forms 상점 and 점수·보상.
// Prices and weights are edited where they are compared: in the list itself.
import {portraitUrl081} from './authoring081-assets.js?v=20261105-082';
import {fold307} from './studio307-lineup.js';
import {typeLabel307} from './studio307-labels.js';
import {withIcon307} from './studio307-ui.js';
import {ITEM_TYPES307} from './studio307-place.js';
const n307=value=>Number(value??0).toLocaleString('ko-KR');
const NAMES={characters:'캐릭터',relics:'유물',events:'이벤트',packs:'카드팩',shop:'상점',balance:'점수·보상'};
const FORMS={
  shop:{type:'shop_rules',groups:[['진열',['regular_card_count','relic_count']],['다시 뽑기',['reroll_base','reroll_step']],['카드 묶음',['fusion_pair_enabled','ritual_pair_enabled']]],cards:'fixed_source_ids'},
  balance:{type:'meta_score',groups:[['원정 점수',['floorScore','battleScore','eliteScore','bossScore','chapterClearScore','completionScore','scorePerPoint']],['보유와 해금',['ownershipMode','unlockedTypeCopies']]]}
};
// What every pack costs and holds stands with the packs, though the DB keeps it in the same row as the scores.
const PACK_RULES=[['가격과 매수',['packPrice','packCards']],['등급 비율',['urWeight','srWeight','rWeight','nWeight'],100]];
export const PACK_RULE_FIELDS307=Object.freeze(PACK_RULES.flatMap(([,keys])=>keys));

export function createItems307(kit){
  const {document:doc,el,button,field,list,sheet,traits,selected}=kit,rowsOf=type=>kit.entities().filter(row=>row.entity_type===type&&!row.deleted),live=(type,id)=>rowsOf(type).find(row=>row.entity_id===id)??null;
  const keyOf=row=>`${row.entity_type}:${row.entity_id}`,titleOf=row=>row.content.title||row.content.name||`이름 없는 ${typeLabel307(row.entity_type)}`,byTitle=(a,b)=>titleOf(a).localeCompare(titleOf(b),'ko');
  const put=(row,fields)=>kit.patch(live(row.entity_type,row.entity_id)??row,fields);

  // One value of the DB form as a field; a number, a text and a switch all come from the same description.
  function input(row,key,{schema=kit.schema(row),cls='',prefix='',label=null}={}){const spec=schema.properties[key];if(!spec)return null;const node=field(label??spec.title,row.content[key],spec,value=>put(row,{[key]:value}),`${prefix}${keyOf(row)}.${key}`);if(spec.type==='boolean')node.classList.add('s307-switch');if(cls)node.classList.add(cls);return node;}
  function pairs(host,row,keys,schema=kit.schema(row)){const grid=el('div',null,'s307-pairs');for(const key of keys){const node=input(row,key,{schema});if(node)grid.append(node);}if(grid.children.length)host.append(grid);return grid;}
  // In the list a value has its short name; a screen reader still hears whose value it is.
  const SHORT={weight:'가중치',shopEnabled:'판매'};
  const cells=(row,keys)=>box=>{for(const key of keys){const node=input(row,key,{cls:'s307-item-cell',prefix:'list.',label:SHORT[key]});if(!node)continue;node.dataset.cell=key;node.querySelector('input')?.setAttribute('aria-label',`${titleOf(row)} ${node.children[0].textContent}`);box.append(node);}};
  function params(host,row,schema){
    const group=schema.properties.params;if(!Object.keys(group?.properties??{}).length)return;const box=el('section',null,'s307-block'),grid=el('div',null,'s307-pairs');box.append(el('h3','수치'),grid);
    for(const [key,spec] of Object.entries(group.properties))grid.append(field(spec.title,row.content.params?.[key],spec,value=>put(row,{params:{...(live(row.entity_type,row.entity_id)?.content.params??row.content.params??{}),[key]:value}}),`${keyOf(row)}.params.${key}`));host.append(box);
  }
  function cardSet(host,row,key,schema){
    const spec=schema.properties[key];if(!spec)return;const ids=row.content[key]??[],now=()=>live(row.entity_type,row.entity_id)?.content[key]??[],box=el('section',null,'s307-block'),head=el('h3',`${spec.title} `),held=el('ul',null,'s307-card-set');head.append(el('small',`${n307(ids.length)}장`));box.append(head);
    for(const id of ids){const card=kit.cardById(id),item=el('li'),out=withIcon307(doc,button('',()=>put(row,{[key]:now().filter(value=>value!==id)}),'s307-plain'),'close',`${card?.name_ko??'카드'} 빼기`);out.disabled=!kit.canEdit();if(card){const img=kit.picture(card);img.alt='';item.append(img);}item.append(el('span',card?.name_ko??'카드'),out);held.append(item);}
    if(ids.length)box.append(held);
    const more=el('details',null,'s307-fold');more.append(el('summary','카드 추가'));kit.bindFold(more,`${keyOf(row)}.${key}.open`);kit.chooseCard(more,null,card=>{const current=now(),most=spec.maxItemsFrom?live(row.entity_type,row.entity_id)?.content[spec.maxItemsFrom]:spec.maxItems??1450;if(current.includes(card.source_id))return;if(current.length>=most)throw Error(`카드는 ${n307(most)}장까지 고를 수 있습니다.`);return put(row,{[key]:[...current,card.source_id]});},`${keyOf(row)}.${key}`,card=>spec.filter==='shop'?card.stock&&!kit.isExtra(card)&&card.effective_copy_limit>0:spec.filter==='pack'?['N','R','SR','UR'].includes(card.rarity):true);
    box.append(more);host.append(box);
  }

  // ---- lists ----
  const LISTS={
    characters:{icon:'person',search:'캐릭터 이름이나 특성',row(row){
      const value=row.content,mine=kit.lineups().filter(item=>item.characterId===row.entity_id),lines=[...traits.lines({skills:value.skills??[]},[]),...(value.skill_profiles??[]).map(item=>item.name)];
      return {id:row.entity_id,title:titleOf(row),art:null,face:value.portrait?portraitUrl081(value.portrait):'',icon:'person',facts:[['편성',mine.length],lines.length?lines.join(', '):null],search:fold307([value.name,...lines].join(' ')),used:mine.length>0};
    },scopes:[{key:'',label:'전체'},{key:'used',label:'편성 있음',test:row=>row.used},{key:'idle',label:'편성 없음',test:row=>!row.used}]},
    relics:{icon:'relic',search:'유물 이름이나 효과',cells:['price','weight','shopEnabled'],row(row){const value=row.content;return {id:row.entity_id,title:titleOf(row),badge:value.rarity?{kind:value.rarity,text:value.rarity}:null,sub:value.description,search:fold307(`${titleOf(row)} ${value.description??''}`),dim:value.enabled===false,warn:value.enabled===false?'사용 안 함':'',value};},
      scopes:[{key:'',label:'전체'},{key:'sale',label:'상점 판매',test:row=>row.value.shopEnabled===true},{key:'off',label:'사용 안 함',test:row=>row.value.enabled===false}],
      choices:[{key:'rarity',label:'등급',icon:'filter',options:[['','모든 등급'],...['N','R','SR','UR'].map(value=>[value,value])],test:(row,value)=>row.value.rarity===value}]},
    events:{icon:'relic',search:'이벤트 이름이나 효과',cells:['weight','enabled'],row(row){const value=row.content;return {id:row.entity_id,title:titleOf(row),sub:value.name&&value.name!==value.title?value.name:value.effect,search:fold307(`${titleOf(row)} ${value.name??''} ${value.effect??''}`),dim:value.enabled===false,value};},scopes:[{key:'',label:'전체'},{key:'on',label:'사용 중',test:row=>row.value.enabled!==false},{key:'off',label:'사용 안 함',test:row=>row.value.enabled===false}]},
    packs:{icon:'card',search:'카드팩 이름',row(row){const value=row.content,card=kit.cardById(value.sourceIds?.[0]);return {id:row.entity_id,title:titleOf(row),art:card?kit.thumb(card):'',icon:'card',facts:[['카드',n307(value.sourceIds?.length??0)]],sub:value.description||null,search:fold307(`${titleOf(row)} ${value.description??''}`),dim:value.enabled===false,warn:value.enabled===false?'사용 안 함':''};}}
  };
  function screen(host,section){
    if(FORMS[section])return formPage(host,section);
    const type=ITEM_TYPES307[section],spec=LISTS[section],open=live(type,selected.get(section));if(!open)selected.delete(section);
    kit.heading(host,NAMES[section]);const split=el('div',null,'s307-split'),left=el('div',null,'s307-split-list');split.dataset.open=String(Boolean(open));split.append(left);host.append(split);
    const rows=rowsOf(type).sort(byTitle).map(row=>({...spec.row(row),...(spec.cells?{cells:cells(row,spec.cells)}:{})})),create=()=>{const id=`pack-${crypto.randomUUID()}`;return Promise.resolve(kit.create('meta_pack',id,{id,name:'새 카드팩',description:'',enabled:true,sourceIds:[]})).then(()=>kit.onNavigate('packs',id));},making=section==='packs'&&kit.canEdit(),add=making?withIcon307(doc,button('',create,'s307-tool s307-new'),'plus','새 카드팩'):null;
    list.render(left,{key:section,label:NAMES[section],rows,side:true,current:open?.entity_id,open:id=>kit.onNavigate(section,id),search:{label:`${NAMES[section]} 검색`,placeholder:spec.search},scopes:spec.scopes,choices:spec.choices,tools:[add],onScope:()=>kit.onPlace(section),above:section==='packs'?packRules():null,emptyTool:making?()=>button('새 카드팩',create,'au-primary'):null,empty:section==='packs'?'아직 카드팩이 없습니다.':'편집할 자료를 불러오지 못했습니다. 연결을 확인해 주세요.'});
    if(!open)return;
    const right=el('div',null,'s307-split-detail'),page=el('section',null,'s307-detail'),head=el('header',null,'s307-detail-head'),words=el('div',null,'s307-detail-words');page.setAttribute('aria-label',titleOf(open));right.append(page);split.append(right);
    head.append(withIcon307(doc,button('',()=>kit.onNavigate(section,{}),'s307-plain s307-back'),'back',`${NAMES[section]} 목록`));words.append(el('h2',titleOf(open)));head.append(words);page.append(head);
    ({characters:characterPage,relics:contentPage,events:contentPage,packs:packPage})[section](page,open,head);
  }

  function characterPage(host,row,head){
    const value=row.content,id=row.entity_id,schema=kit.schema(row);
    if(value.portrait){const img=el('img',null,'s307-detail-face');img.src=portraitUrl081(value.portrait);img.alt=value.name??'';img.onerror=()=>img.remove();head.children[0].after?.(img);if(!img.parentNode)head.append(img);}
    pairs(host,row,['name'],schema);const face=el('div',null,'s307-face-tools');host.append(face);
    if(kit.upload&&kit.canEdit()){
      const file=el('input'),pick=button('그림 바꾸기',()=>file.click?.(),'s307-quiet');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true;file.setAttribute('aria-label','캐릭터 이미지 업로드');
      file.onchange=async()=>{const chosen=file.files?.[0];if(!chosen)return;pick.disabled=true;try{const portrait=await kit.upload(chosen);await put(row,{portrait});}catch(error){kit.onError(error);}finally{file.value='';pick.disabled=!kit.canEdit();}};face.append(pick,file);
    }
    const path=input(row,'portrait',{schema});if(path){const more=el('details',null,'s307-fold');more.append(el('summary','그림 경로'),path);kit.bindFold(more,`character:${id}.path`);face.append(more);}
    traits.character(host,{value,latest:()=>live('character',id)?.content,change:fields=>put(row,fields),key:`character:${id}`,impact:profile=>kit.impact(id,profile)});
    const mine=kit.lineups().filter(item=>item.characterId===id);
    if(mine.length){const box=el('section',null,'s307-block'),head=el('h3','이 캐릭터의 편성 ');head.append(el('small',`${mine.length}개`));box.append(head);list.render(box,{key:`character-lineups:${id}`,label:`${value.name} 편성`,rows:mine.map(item=>({...kit.lineupRow(item,{by:'own'}),face:null})),open:entry=>kit.onNavigate('chapters',{entry})});host.append(box);}
  }
  function contentPage(host,row){
    const schema=kit.schema(row),texts=row.entity_type==='event'?['title','name','description','effect']:['name','description'];
    for(const key of texts){const node=input(row,key,{schema});if(node)host.append(node);}
    pairs(host,row,row.entity_type==='event'?['weight','enabled']:['rarity','price','weight','shopEnabled','enabled'],schema);params(host,row,schema);
  }
  function packPage(host,row){
    const schema=kit.schema(row);for(const key of ['name','description','enabled']){const node=input(row,key,{schema});if(node)host.append(node);}cardSet(host,row,'sourceIds',schema);
    const remove=button('카드팩 삭제',()=>sheet.open({key:'pack-delete',title:`「${titleOf(row)}」 삭제`,render(body,foot){body.append(el('p','지금 바로 DB에서 지웁니다. 카드는 그대로 남습니다.'));foot.append(button('그대로 두기',()=>sheet.close()),button('삭제',async()=>{sheet.close();await kit.patch(live('meta_pack',row.entity_id)??row,{},'delete');return kit.onNavigate('packs',{});},'s307-danger'));}}),'s307-danger');remove.disabled=!kit.canEdit();host.append(remove);
  }
  function groups(page,row,spec,schema){
    for(const [name,keys,sum] of spec){const box=el('section',null,'s307-block');box.append(el('h3',name));const grid=pairs(box,row,keys,schema);if(!grid.children.length)continue;if(sum){const total=keys.reduce((n,key)=>n+(row.content[key]??0),0);box.append(el('p',`합계 ${total}%`,total===sum?'au-hint':'s307-warn'));}page.append(box);}
  }
  function packRules(){
    const row=rowsOf('meta_score')[0];if(!row)return null;const fold=el('details',null,'s307-fold s307-pack-rules'),page=el('div',null,'s307-form');fold.append(el('summary','가격과 등급 비율'),page);kit.bindFold(fold,'packs.rules');groups(page,row,PACK_RULES,kit.schema(row));return page.children.length?fold:null;
  }
  function formPage(host,section){
    const spec=FORMS[section],row=rowsOf(spec.type)[0];kit.heading(host,NAMES[section]);if(!row){host.append(el('p','편집할 자료를 불러오지 못했습니다. 연결을 확인해 주세요.','au-empty'));return;}
    const schema=kit.schema(row),page=el('div',null,'s307-form'),known=new Set([...spec.groups.flatMap(([,keys])=>keys),...(section==='balance'?PACK_RULE_FIELDS307:[])]);host.append(page);groups(page,row,spec.groups,schema);
    const rest=Object.entries(schema.properties).filter(([key,item])=>!known.has(key)&&key!==spec.cards&&item.type!=='object'&&item.type!=='array').map(([key])=>key);if(rest.length)pairs(page,row,rest,schema);
    if(spec.cards)cardSet(page,row,spec.cards,schema);
    if(section==='shop'){const links=el('div',null,'s307-tools');links.append(button('판매 카드 보기',()=>kit.openSaleCards()),button('판매 유물 보기',()=>{showSale();return kit.onNavigate('relics',{});}));page.append(links);}
  }
  // Arrive on the sold relics only; a search left over from earlier would hide some without a word.
  function showSale(){Object.assign(list.stateOf('relics'),{scope:'sale',query:'',choices:{}});selected.delete('relics');}
  return {screen,showSale};
}
