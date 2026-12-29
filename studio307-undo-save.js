// What the last saves of this browser replaced. The DB log keeps new values only; the old ones are known here because
// the draft was made on top of them. They show in 변경 이력 and let the last save be taken back as ordinary drafts.
import {withParticle307} from './studio307-labels.js';

const KEY307='poc-authoring307-saved:',list=value=>Array.isArray(value)?value:[],own=(value,key)=>Object.prototype.hasOwnProperty.call(value??{},key),clone=value=>value===undefined?undefined:structuredClone(value);
const stable=value=>Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])])):value;
export const same307=(a,b)=>a===b||JSON.stringify(stable(a??null))===JSON.stringify(stable(b??null));

export function createSavedLog307({storage=null,now=()=>Date.now(),maxSaves=40,maxChars=900000}={}){
  const banks=new Map();let open=null;
  const key=owner=>KEY307+encodeURIComponent(owner);
  function bank(owner){
    if(banks.has(owner))return banks.get(owner);let saves=[];
    try{const data=JSON.parse(storage?.getItem(key(owner))??'null');if(data?.schema===1&&data.owner===owner)saves=list(data.saves).filter(save=>Number.isFinite(save?.at)&&list(save.items).length&&save.items.every(item=>typeof item.type==='string'&&typeof item.id==='string'&&item.fields&&item.before));}catch{/* A record that cannot be read is only a missing convenience. */}
    banks.set(owner,saves);return saves;
  }
  function keep(owner){
    const saves=bank(owner);if(saves.length>maxSaves)saves.splice(0,saves.length-maxSaves);if(!storage)return;
    let text=JSON.stringify({schema:1,owner,saves});while(text.length>maxChars&&saves.length>1){saves.shift();text=JSON.stringify({schema:1,owner,saves});}
    try{storage.setItem(key(owner),text);}catch{/* This window still knows them. */}
  }
  return {
    // Everything one press of 저장 sends is one save, however many requests it takes.
    begin(owner){open={owner,save:null};},
    add({owner,type,id,operation,fields,before={},row=null,revision=null}){
      const names=Object.keys(fields),item={type,id,operation,revision,fields:Object.fromEntries(names.map(name=>[name,clone(own(row?.content,name)?row.content[name]:fields[name])])),before:Object.fromEntries(names.filter(name=>own(before,name)).map(name=>[name,clone(before[name])]))};
      let save=open?.owner===owner?open.save:null;
      if(!save){save={at:now(),items:[]};bank(owner).push(save);if(open?.owner===owner)open.save=save;}
      save.items.push(item);keep(owner);return save;
    },
    end(){const save=open?.save??null;open=null;return save;},
    last:owner=>owner?bank(owner).at(-1)??null:null,
    // Oldest first; 변경 이력 finds its revisions here with what they were before.
    saves:owner=>owner?bank(owner):[]
  };
}

const EMPTY307={text:'',multiline:'',integer:null,nullable_integer:null,boolean:false,enum:null};
// The drafts that put a save back. An item is left alone when someone changed it since, when it has unsaved changes of
// its own, or when a draft cannot undo it.
export function reverseSave307({save,rows=[],drafts=[],definitions={}}){
  const now=new Map(rows.filter(row=>!row.deleted).map(row=>[`${row.entity_type}\n${row.entity_id}`,row.content])),changes=[],refused=[];
  const refuse=(item,reason)=>refused.push({type:item.type,id:item.id,reason});
  // A renamed category lives under its new name, also on the cards and in the groups that named it. The rename goes back
  // last, so until then the drafts use the names the DB has now.
  const categories=list(save?.items).filter(item=>item.type==='category'&&item.operation==='patch'),renames=new Map(categories.filter(item=>own(item.fields,'name')&&item.fields.name!==item.id).map(item=>[item.id,item.fields.name])),away=new Set(categories.filter(item=>item.fields.archived===true).map(item=>item.id));
  const names307={card_annotation:'tags',category_group:'categories'},named=(item,name,value)=>renames.size&&names307[item.type]===name&&Array.isArray(value)?[...new Set(value.map(entry=>renames.get(entry)??entry))]:value;
  const where=item=>item.type==='category'&&item.operation==='patch'&&own(item.fields,'name')?item.fields.name:item.id;
  for(const item of [...list(save?.items)].reverse()){
    const id=where(item),content=now.get(`${item.type}\n${id}`),names=Object.keys(item.fields);
    if(!content){refuse(item,'gone');continue;}
    // Bringing the category back also puts it on this card again, at the same moment: two hands on one list.
    if(item.type==='card_annotation'&&list(item.fields.tags).some(tag=>away.has(tag))){refuse(item,'archived');continue;}
    if(names.some(name=>!same307(content[name],named(item,name,item.fields[name])))){refuse(item,'changed');continue;}
    if(drafts.some(draft=>draft.type===item.type&&draft.id===id&&(item.operation==='create'||names.some(name=>own(draft.fields,name))))){refuse(item,'draft');continue;}
    if(item.operation==='create'){
      if(['category','category_group'].includes(item.type))changes.push({type:item.type,id,fields:{...(item.type==='category'?{name:content.name}:{}),archived:true}});else refuse(item,'created');continue;
    }
    const empty=name=>{const type=definitions[item.type]?.fields?.[name]?.type;return own(EMPTY307,type)?EMPTY307[type]:name==='archived'?false:Array.isArray(item.fields[name])?[]:null;};
    changes.push({type:item.type,id,fields:Object.fromEntries(names.map(name=>[name,clone(own(item.before,name)?named(item,name,item.before[name]):empty(name))]))});
  }
  return {changes,refused};
}
// One sentence per reason, with the names of what stays.
export function refusedText307(refused,nameOf){
  const said={changed:'저장한 뒤 다른 곳에서 바뀌어 그대로 두었습니다.',draft:'저장 전 변경이 있어 그대로 두었습니다.',gone:'지금 목록에 없어 되돌리지 못했습니다.',archived:'함께 보관한 카테고리가 붙어 있던 카드라 그대로 두었습니다. 카테고리를 되돌려 저장하면 다시 붙습니다.',created:'새로 만든 항목이라 남아 있습니다. 필요 없으면 그 화면에서 삭제해 주세요.'};
  return Object.entries(said).flatMap(([reason,sentence])=>{
    const names=[...new Set(refused.filter(item=>item.reason===reason).map(nameOf))];if(!names.length)return [];
    return [`${withParticle307(names.length>2?`${names.slice(0,2).join(', ')} 외 ${names.length-2}개`:names.join(', '),'은/는')} ${sentence}`];
  }).join(' ');
}
