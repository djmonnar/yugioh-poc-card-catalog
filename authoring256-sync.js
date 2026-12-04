const PART256=/^(?:[bg]:[A-Za-z0-9_-]{1,64}|[ce]:(?:0|[1-9][0-9]{0,9}))$/;
const NAME256=/^[A-Za-z0-9_-]{1,64}$/;
const HASH256=/^[a-f0-9]{64}$/;
const MAX_PARTS256=8192;
const MAX_TEXT256=16000000;
const encoder256=new TextEncoder();

function need256(condition){if(!condition)throw Error('저장된 제작 자료를 다시 받아야 합니다.');}
function number256(value){return Number.isSafeInteger(value)&&value>=0;}
function record256(value){return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.getPrototypeOf(value)===Object.prototype;}
function name256(name){return typeof name==='string'&&NAME256.test(name)&&!['__proto__','constructor','prototype'].includes(name);}
function key256(key){return typeof key==='string'&&PART256.test(key)&&(key[0]==='c'||key[0]==='e'||name256(key.slice(2)));}
function part256(part){return Array.isArray(part)&&part.length===3&&key256(part[0])&&HASH256.test(part[1])&&typeof part[2]==='string'&&part[2].length<=MAX_TEXT256;}

export async function sha256256(value,crypto){
  const buffer=await crypto.subtle.digest('SHA-256',encoder256.encode(value));
  return Array.from(new Uint8Array(buffer),byte=>byte.toString(16).padStart(2,'0')).join('');
}

function assemble256(revision,permissions,payloadKeys,parts){
  need256(Array.isArray(payloadKeys)&&payloadKeys.length<=128&&payloadKeys.every(name256)&&
    new Set(payloadKeys).size===payloadKeys.length&&payloadKeys.includes('catalog'));
  const root={},game=new Map(),cards=[],chunks=[];
  let length=0;
  for(const [key,part] of parts){
    const [scope,field]=key.split(':');const body=part[2];length+=body.length;need256(length<=MAX_TEXT256);
    if(scope==='b')root[field]=JSON.parse(body);
    else if(scope==='g')game.set(field,body);
    else if(scope==='c')cards.push([Number(field),body]);
    else chunks.push([Number(field),body]);
  }
  need256(root.kind==='unified039-bootstrap'&&root.unchanged===false&&root.project_revision===revision&&
    typeof permissions?.can_edit==='boolean'&&root.permissions?.can_edit===permissions.can_edit&&record256(root.game)&&
    !Object.hasOwn(root.game,'payload_json')&&game.size===payloadKeys.length-1&&!game.has('catalog'));
  cards.sort((a,b)=>a[0]-b[0]);game.set('catalog','['+cards.map(card=>card[1]).join(',')+']');
  root.game.payload_json='{'+payloadKeys.map(key=>{need256(game.has(key));return JSON.stringify(key)+':'+game.get(key);}).join(',')+'}';
  if(root.authoring===null)need256(chunks.length===0);
  else{
    need256(permissions.can_edit&&record256(root.authoring)&&!Object.hasOwn(root.authoring,'entities'));
    chunks.sort((a,b)=>a[0]-b[0]);root.authoring.entities=[];
    for(let index=0;index<chunks.length;index++){
      const [number,contents]=chunks[index];const rows=JSON.parse(contents);
      need256(number===index&&Array.isArray(rows)&&rows.length>0&&rows.length<=64);
      root.authoring.entities.push(...rows);
    }
  }
  return root;
}

export async function mergeAuthoringParts256(delta,base,crypto){
  need256(delta?.schema===1&&delta.kind==='unified039-authoring-parts256'&&delta.base_revision===(base?.revision??null)&&
    number256(delta.project_revision)&&delta.project_revision>=(base?.revision??0)&&Array.isArray(delta.changed)&&
    Array.isArray(delta.removed)&&delta.changed.length+delta.removed.length<=MAX_PARTS256);
  const parts=new Map(base?.parts),seen=new Set();
  for(const key of delta.removed){need256(key256(key)&&parts.has(key)&&!seen.has(key));seen.add(key);parts.delete(key);}
  let length=0;
  for(const part of delta.changed){
    need256(part256(part)&&!seen.has(part[0]));seen.add(part[0]);length+=part[2].length;need256(length<=MAX_TEXT256);
    parts.set(part[0],part);
  }
  need256(parts.size<=MAX_PARTS256);
  for(let i=0;i<delta.changed.length;i+=128){
    await Promise.all(delta.changed.slice(i,i+128).map(async part=>need256(await sha256256(part[2],crypto)===part[1])));
  }
  const revision=delta.project_revision,payloadKeys=delta.payload_keys,permissions=delta.permissions;
  return {revision,payloadKeys,parts,raw:assemble256(revision,permissions,payloadKeys,parts)};
}

export async function encodeAuthoringParts256(scope,snapshot,crypto){
  const data=[scope,snapshot.revision,snapshot.payloadKeys,Array.from(snapshot.parts.values())];
  return {schema:1,revision:snapshot.revision,data,checksum:await sha256256(JSON.stringify(data),crypto)};
}

export async function decodeAuthoringParts256(scope,stored,crypto){
  try{
    need256(stored?.schema===1&&HASH256.test(stored.checksum)&&Array.isArray(stored.data)&&stored.data.length===4);
    const [savedScope,revision,payloadKeys,entries]=stored.data;
    need256(savedScope===scope&&number256(revision)&&revision===stored.revision&&Array.isArray(entries)&&entries.length<=MAX_PARTS256);
    let length=0;const parts=new Map();
    for(const part of entries){need256(part256(part)&&!parts.has(part[0]));length+=part[2].length;need256(length<=MAX_TEXT256);parts.set(part[0],part);}
    need256(await sha256256(JSON.stringify(stored.data),crypto)===stored.checksum);
    const permissions=JSON.parse(parts.get('b:permissions')[2]);
    return {revision,payloadKeys,parts,raw:assemble256(revision,permissions,payloadKeys,parts)};
  }catch{return null;}
}

export function knownAuthoringParts256(snapshot){
  return Object.fromEntries(Array.from(snapshot?.parts.values()??[],part=>[part[0],part[1]]));
}
