// The one map configuration of the DB: its shape, its 100% rule and the complete patch the server takes.
import {fieldLabel307} from './studio307-labels.js';
export const MAP_FIELDS052=Object.freeze(['battle_percent','event_percent','shop_percent','rest_percent','elite_percent'].map(key=>Object.freeze({key,label:fieldLabel307(key)})));
const KEYS052=['schema',...MAP_FIELDS052.map(row=>row.key)];
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
function need(value,message){if(!value)throw Error(message);}
export function parseMapRules052(value){
  need(object(value)&&Object.keys(value).length===KEYS052.length&&KEYS052.every(key=>Object.hasOwn(value,key))&&value.schema===1,'맵 분포 자료의 형식을 확인해 주세요.');
  const config={schema:1};for(const {key} of MAP_FIELDS052){need(Number.isSafeInteger(value[key])&&value[key]>=0&&value[key]<=100,'맵 분포는 0~100 사이의 정수로 설정해 주세요.');config[key]=value[key];}
  need(MAP_FIELDS052.slice(0,4).reduce((sum,{key})=>sum+config[key],0)===100,'전투·이벤트·상점·휴식의 합계는 100%여야 합니다.');
  return config;
}
export function parseMapPatch052(value){
  need(object(value)&&Object.keys(value).length===MAP_FIELDS052.length&&MAP_FIELDS052.every(({key})=>Object.hasOwn(value,key)),'맵 분포의 다섯 비율을 함께 저장해 주세요.');
  const {schema,...percentages}=parseMapRules052({schema:1,...value});return percentages;
}
// Drafts keep only the numbers that were edited. The server takes all five together, so the rest is filled in
// from the row the save is based on.
export function completeMapPatch307(content,fields){return Object.fromEntries(MAP_FIELDS052.map(({key})=>[key,Object.hasOwn(fields,key)?fields[key]:content?.[key]]));}
export function validateMapDraft052(raw){
  const errors={},config={schema:1};
  for(const {key} of MAP_FIELDS052){const text=String(raw?.[key]??'').trim();if(!/^\d{1,3}$/.test(text)||Number(text)>100)errors[key]='0~100 사이의 정수를 입력해 주세요.';else config[key]=Number(text);}
  const total=MAP_FIELDS052.slice(0,4).every(({key})=>config[key]!==undefined)?MAP_FIELDS052.slice(0,4).reduce((sum,{key})=>sum+config[key],0):null;
  const message=Object.keys(errors).length?'각 비율에 0~100 사이의 정수를 입력해 주세요.':total!==100?`합계가 ${total}%입니다. 100%로 맞춰 주세요.`:'';
  return {valid:!message,total,errors,message,config:message?null:config};
}
