import {traitKindOffered211} from './authoring211-traits.js';

export const COUNTER_GAIN253='counter_gain253',COUNTER_DOUBLE253='counter_double253';
export const COUNTER_TRAIT_LABELS253=Object.freeze({[COUNTER_GAIN253]:'카운터 축적',[COUNTER_DOUBLE253]:'카운터 배증'});
export const COUNTER_TRAIT_HELP253=Object.freeze({
  [COUNTER_GAIN253]:'앱 0.18.169부터 설정한 주기마다 내 스탠바이 페이즈에 카드 1장을 골라 카운터를 놓거나 건너뛸 수 있습니다.',
  [COUNTER_DOUBLE253]:'전투당 한 번, 내 메인 페이즈에 여기서 고른 종류의 카운터가 놓인 카드 1장을 선택해 그 카운터를 2배로 늘립니다.',
});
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
  const name=counterTypeValid253(row.value)?COUNTER_TYPES253[row.value]:'카운터 종류 미선택';
  return [name,row.kind===COUNTER_GAIN253?`내 ${row.threshold}턴마다 축적 선택`:'전투당 1번 · 2배'];
}
