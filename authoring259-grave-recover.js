import {traitKindOffered253} from './authoring253-counter-traits.js';

export const GRAVE_RECOVER259=Object.freeze({
  kind:'grave_recover',label:'묘지 회수',
  help:'설정한 주기마다 자신의 스탠바이 페이즈에 묘지에서 패에 넣을 수 있는 카드 1장을 고릅니다. 건너뛸 수도 있습니다. 게임 앱 0.18.172 이상에서 적용됩니다.',
  fields:Object.freeze({threshold:Object.freeze({type:'integer',min:1,max:12}),card_type:Object.freeze({type:'grave-card-type'})}),
  compiled:true,shared:true,starter:true,
});

export const GRAVE_RECOVER_TYPES259=Object.freeze({all:'모든 카드',monster:'몬스터',spell:'마법',trap:'함정'});

export function traitKindOffered259(definition,shared,starter=false){
  if(definition?.kind!==GRAVE_RECOVER259.kind)return traitKindOffered253(definition,shared,starter);
  return definition.compiled===true&&(starter?definition.starter===true:!shared||definition.shared===true);
}

export function graveRecoverValues259(row){
  if(row?.kind!==GRAVE_RECOVER259.kind)return null;
  const cycle=Number.isSafeInteger(row.threshold)?`내 ${row.threshold}턴마다 1장`:'회수 주기 미설정';
  const cardType=Object.hasOwn(GRAVE_RECOVER_TYPES259,row.card_type)?GRAVE_RECOVER_TYPES259[row.card_type]:'카드 종류 미선택';
  return [cycle,cardType];
}
