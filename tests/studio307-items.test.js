// The shared list on decks, relics, events and packs: values edited in the list, look-alike decks, and one page per item.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture041,field041,button041,named041} from './authoring041-test-dom.js';
import {distinctDecks307,panels307,tick307} from './studio307-kit.js';
const settle=async()=>{await tick307();await tick307();},items=root=>root.querySelectorAll('.s307-item'),name=row=>row.querySelector('strong').textContent,row=(root,title)=>items(root).find(node=>name(node)===title),cells=node=>node.querySelectorAll('.s307-item-cell').map(cell=>cell.children[0].textContent);
const scope=(root,key)=>root.querySelectorAll('button').find(node=>node.dataset.scope===key),find=(ui,label,text)=>{const input=field041(ui.root,label);input.value=text;input.fire('input');};

test('307 a relic is priced, weighted and put on sale in the list, without opening it',async t=>{
  const state=fixture041(),ui=panels307(t,state,'relics',{},{apply:true}),relic=state.entities.find(item=>item.entity_type==='relic'&&item.content.shopEnabled!==undefined),title=relic.content.name,line=()=>row(ui.root,title),price=Number(relic.content.price)+10;
  find(ui,'유물 검색',title);assert.deepEqual(cells(line()),['가격','가중치','판매']);const others=JSON.stringify(state.entities.filter(item=>item!==relic));
  const field=field041(line(),`${title} 가격`);field.focus();field.value=String(price);field.fire('input');await settle();assert.deepEqual(ui.writes,[['relic',relic.entity_id,{price},{operation:'patch'}]]);assert.equal(field041(line(),`${title} 가격`).value,String(price));
  const sale=field041(line(),`${title} 판매`),next=!sale.checked;sale.checked=next;sale.fire('change');await settle();assert.deepEqual(ui.writes.at(-1)[2],{shopEnabled:next});assert.equal(JSON.stringify(state.entities.filter(item=>item.entity_id!==relic.entity_id||item.entity_type!=='relic')),others);
  assert.equal(ui.root.querySelector('.s307-detail'),null);find(ui,'유물 검색','');scope(ui.root,'sale').click();assert.ok(items(ui.root).length);for(const node of items(ui.root))assert.equal(state.entities.find(item=>item.entity_type==='relic'&&item.entity_id===node.dataset.id).content.shopEnabled,true);
});

test('307 the page of a relic and its cell in the list are the same value',async t=>{
  const state=fixture041(),relic=state.entities.find(item=>item.entity_type==='relic'&&item.content.weight!==undefined),ui=panels307(t,state,'relics',{item:relic.entity_id},{apply:true}),page=()=>ui.root.querySelector('.s307-detail');
  find(ui,'유물 검색',relic.content.name);const weight=field041(page(),'등장 가중치')??field041(page(),'가중치');assert.ok(weight);weight.focus();weight.value='7';weight.fire('input');weight.blur();await settle();assert.deepEqual(ui.writes.at(-1)[2],{weight:7});assert.equal(field041(row(ui.root,relic.content.name),`${relic.content.name} 가중치`).value,'7');assert.equal(items(ui.root).filter(node=>node.querySelector('.s307-item-open').getAttribute('aria-current')==='true').length,1);
});

test('307 an event keeps its weight and switch in the list; a viewer sees them locked',async t=>{
  const state=fixture041(),event=state.entities.find(item=>item.entity_type==='event'),ui=panels307(t,state,'events',{},{apply:true}),line=()=>items(ui.root).find(node=>node.dataset.id===event.entity_id);assert.equal(cells(line()).length,2);
  const inputs=line().querySelector('.s307-item-cells').querySelectorAll('input'),weight=inputs.find(node=>node.type==='number');weight.focus();weight.value='3';weight.fire('input');await settle();assert.deepEqual(ui.writes,[['event',event.entity_id,{...ui.writes[0][2],weight:3},{operation:'patch'}]]);
  state.canEdit=false;ui.draw();assert.ok(line().querySelector('.s307-item-cells').querySelectorAll('input').every(node=>node.disabled));
});

test('307 decks of one name show what tells them apart, and the same cards get a quiet hint',t=>{
  const state=fixture041(),decks=distinctDecks307(state,3);state.entities=state.entities.filter(item=>item.entity_type!=='deck'||decks.includes(item));state.entities.find(item=>item.entity_type==='starter_list').content.entries=[];for(const zone of state.entities.filter(item=>item.entity_type==='chapter_role'))zone.content.entries=[];
  decks[0].content.deck_name=decks[0].content.name=decks[1].content.deck_name=decks[1].content.name='메이 초급';decks[2].content.deck_name='다른 이름';decks[2].content.main=structuredClone(decks[0].content.main);for(const deck of decks)delete deck.content.management_title;
  const ui=panels307(t,state,'decks'),same=items(ui.root).filter(node=>name(node)==='메이 초급');assert.equal(same.length,2);const tells=same.map(node=>node.querySelector('.s307-item-sub').textContent);assert.notEqual(tells[0],tells[1]);assert.ok(tells.every(text=>/있음|장/.test(text)));
  const hints=items(ui.root).map(node=>node.querySelector('.s307-item-hint')?.textContent??'');assert.equal(hints.filter(text=>/카드가 같습니다/.test(text)).length,2);assert.match(row(ui.root,'다른 이름').querySelector('.s307-item-hint').textContent,/「메이 초급/);assert.equal(ui.writes.length,0);
});

test('307 the starter filter of the deck list is the 시작 덱 section and both open the same workspace',t=>{
  const state=fixture041(),entry=state.entities.find(item=>item.entity_type==='starter_list').content.entries[0],moves=[],ui=panels307(t,state,'starters',{},{onNavigate:(section,place)=>moves.push([section,{...place}])});assert.equal(items(ui.root).length,state.entities.find(item=>item.entity_type==='starter_list').content.entries.length);
  items(ui.root).find(node=>node.dataset.id===entry.deck_id).querySelector('.s307-item-open').click();assert.deepEqual(moves,[['decks',{deck:entry.deck_id,part:'starter'}]]);
  const own=panels307(t,state,'decks',{deck:entry.deck_id,part:'starter'});assert.equal(field041(own.root,'시작 덱으로 쓰기').checked,true);assert.equal(own.root.querySelectorAll('h1').length,1);assert.deepEqual(own.root.querySelectorAll('[data-part]').map(node=>node.dataset.part),['cards','place','starter','name']);
});

test('307 a card pack is made, filled and only removed after asking',async t=>{
  const state=fixture041(),pack={entity_type:'meta_pack',entity_id:'pack-one',version:2,state:'saved',issues:[],content:{id:'pack-one',name:'첫 묶음',description:'',enabled:true,sourceIds:[]}};state.entities.push(pack);const ui=panels307(t,state,'packs',{item:'pack-one'},{apply:false});
  assert.equal(name(row(ui.root,'첫 묶음')),'첫 묶음');button041(ui.root,'카드팩 삭제').click();assert.equal(ui.writes.length,0);button041(ui.sheet(),'그대로 두기').click();assert.equal(ui.writes.length,0);button041(ui.root,'카드팩 삭제').click();button041(ui.sheet(),'삭제').click();await settle();assert.deepEqual(ui.writes.at(-1),['meta_pack','pack-one',{},{operation:'delete'}]);
  named041(ui.root,'새 카드팩').click();await settle();const [type,,fields,options]=ui.writes.at(-1);assert.equal(type,'meta_pack');assert.equal(options.operation,'create');assert.deepEqual(fields.sourceIds,[]);
});

test('307 typing a whole name puts that item first, before items that only contain or mention it',t=>{
  const state=fixture041(),[a,b,c]=state.entities.filter(item=>item.entity_type==='relic');Object.assign(a.content,{name:'가장 큰 물약',title:'가장 큰 물약',description:'작은 물약과 같다.'});Object.assign(b.content,{name:'큰 물약',title:'큰 물약',description:''});Object.assign(c.content,{name:'거울',title:'거울',description:'큰 물약을 돌려준다.'});
  const ui=panels307(t,state,'relics');find(ui,'유물 검색','큰 물약');assert.deepEqual(items(ui.root).map(name),['큰 물약','가장 큰 물약','거울']);find(ui,'유물 검색','');assert.ok(items(ui.root).length>3);assert.equal(ui.writes.length,0);
});

test('307 one press turns the card limit on and makes the deck a starter; a deck that breaks the limit only gets the limit',async t=>{
  for(const broken of [false,true]){
    const state=fixture041(),list=state.entities.find(item=>item.entity_type==='starter_list'),entry=list.content.entries[0],deck=state.entities.find(item=>item.entity_type==='deck'&&item.entity_id===entry.deck_id),before=list.content.entries.length-1;list.content.entries=list.content.entries.filter(row=>row!==entry);deck.content.banlist_enabled=false;
    const ui=panels307(t,state,'decks',{deck:deck.entity_id,part:'starter'},{apply:true}),on=()=>field041(ui.root,'시작 덱으로 쓰기');assert.equal(on().checked,false);assert.equal(on().disabled,true);
    if(broken)deck.content.main=[{...deck.content.main[0],count:4},...deck.content.main.slice(1)];
    button041(ui.root,'카드 제한을 켜고 시작 덱으로 쓰기').click();await settle();await settle();
    assert.deepEqual(ui.writes[0],['deck',deck.entity_id,{banlist_enabled:true},{operation:'patch'}]);assert.equal(ui.writes.length,broken?1:2);
    const now=state.entities.find(item=>item.entity_type==='starter_list').content.entries;if(!broken){assert.equal(ui.writes[1][0],'starter_list');assert.equal(ui.writes[1][2].entries.length,before+1);assert.equal(ui.writes[1][2].entries.at(-1).deck_id,deck.entity_id);}else assert.ok(now.every(row=>row.deck_id!==deck.entity_id));
  }
});
