// The trait definitions as the DB migrations registered them (capabilities.trait_form.kinds),
// for the local preview and the tests. The page reads the definitions from the DB and the
// offering rules from trait-kinds.js; the definitions it needs itself stay in their module.
import {TRAIT_KINDS} from '../trait-kinds.js';
export {TRAIT_KINDS184} from '../authoring184-traits.js';
export {TRAIT_KINDS199} from '../authoring199-traits.js';
export {DESTRUCTION_REWARD211} from '../authoring211-traits.js';
export {GRAVE_RECOVER259} from '../authoring259-grave-recover.js';

// Kinds character shared traits may carry since route 197 (the DB marks them shared:true).
export const characterKinds = route => TRAIT_KINDS.filter(row => row.route >= 184 && row.route <= route).map(row => row.kind);

// 196: ATK and DEF for the opponent's monsters equipped with a Union monster (100..3000).
export const TRAIT_KINDS196=Object.freeze([
  Object.freeze({kind:'union_power',label:'유니온의 힘',fields:Object.freeze({value:Object.freeze({max:3000,min:100,type:'integer'})}),compiled:true,shared:false,
    help:'유니온 몬스터를 장착한 이 상대의 몬스터는 공격력·수비력이 이 수치만큼 올라갑니다.'}),
]);

// 197: once per battle, one fusion (ritual) material returns from the GY or banishment to the hand.
export const TRAIT_KINDS197=Object.freeze([
  Object.freeze({kind:'fusion_recover',label:'융합회수',fields:Object.freeze({}),compiled:true,shared:true,
    help:'전투당 1번, 내 메인 페이즈에 융합 소재로 썼던 몬스터 1장을 묘지(또는 앞면 제외)에서 패로 가져옵니다.'}),
  Object.freeze({kind:'ritual_recover',label:'의식회수',fields:Object.freeze({}),compiled:true,shared:true,
    help:'전투당 1번, 내 메인 페이즈에 의식 소재로 썼던 몬스터 1장을 묘지(또는 앞면 제외)에서 패로 가져옵니다.'}),
]);

// 203
export const TRAIT_KINDS203 = Object.freeze([
  Object.freeze({kind: "lp_barrier", label: "LP배리어", help: "전투당 1번, 내 메인 페이즈에 켜면 그 턴이 끝날 때까지 내가 지불하는 LP 비용이 모두 0이 됩니다.",
    fields: Object.freeze({}), compiled: true, shared: true, starter: true}),
  Object.freeze({kind: "highlander", label: "하이랜더", help: "듀얼을 시작할 때 이 전투 덱(메인·엑스트라 덱)에 같은 이름의 카드가 없으면 시작 패가 1장 늘고, 듀얼 동안 내 몬스터의 공격력·수비력이 100 올라갑니다.",
    fields: Object.freeze({}), compiled: true, shared: true, starter: true}),
]);

// 209
export const DUEL_READY209 = Object.freeze({
  kind: 'duel_ready209',
  label: '듀얼 준비 완료',
  help: '시작 패가 1장 늘어납니다. 자신의 첫 턴에는 카드와 카드의 효과를 발동할 수 없습니다.',
  fields: Object.freeze({}),
  compiled: true,
  shared: true,
  starter: true,
});
