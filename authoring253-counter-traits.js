import {traitKindOffered211} from './authoring211-traits.js';

export const COUNTER_GAIN253='counter_gain253',COUNTER_DOUBLE253='counter_double253';
export const COUNTER_TRAIT_LABELS253=Object.freeze({[COUNTER_GAIN253]:'카운터 축적',[COUNTER_DOUBLE253]:'카운터 배증'});
export const COUNTER_TYPES253=Object.freeze({
  1:'마력 카운터',11:'앤틱 기어 카운터',47:'펌프킨 카운터',539:'리버설 BOX 카운터',
  4105:'베놈 카운터',4110:'A 카운터',4161:'포식 카운터',
});

export function traitKindOffered253(definition,shared,starter=false){
  if(!Object.hasOwn(COUNTER_TRAIT_LABELS253,definition?.kind))return traitKindOffered211(definition,shared,starter);
  return definition.compiled===true&&(starter?definition.starter===true:!shared||definition.shared===true);
}

export function counterTypeValid253(value){return Number.isSafeInteger(value)&&Object.hasOwn(COUNTER_TYPES253,value);}

export function counterTraitValues253(row){
  if(!Object.hasOwn(COUNTER_TRAIT_LABELS253,row?.kind))return null;
  const name=COUNTER_TYPES253[row.value]??'카운터 종류 확인 필요';
  return [name,row.kind===COUNTER_GAIN253?`내 스탠바이 페이즈 ${row.threshold}번마다`:'전투당 1번 · 2배'];
}
