// Every trait kind the studio knows, one row each. The DB sends the definitions
// (capabilities.trait_form.kinds: name, help, fields and flags); this table says
// which editor offers a kind, and what a stored trait is called when the DB no
// longer sends its definition. A new kind is one new row.
//
//   route    the public route that first sent the kind (0 = before route 184)
//   starter  true: starter decks offer it. This is the list the DB's starter compiler
//            and the app accept; any other kind makes the app reject the whole
//            response, so it does not follow the definition's flags.
//   flags    'strict' | 'soft': from route 209 on the definition itself must say
//            compiled, and starter:true for starter decks. Character shared traits
//            need shared:true ('strict'), or no shared:false ('soft').
const row = (kind, label, route, rule = {}) => Object.freeze({kind, label, route, ...rule});
const STARTER = {starter: true}, SOFT = {flags: 'soft'}, STRICT = {flags: 'strict'};
export const TRAIT_KINDS = Object.freeze([
  row('start_hand', '시작 패에 카드 추가', 0, STARTER),
  row('start_field', '시작 마법·함정 배치', 0, STARTER),
  row('start_monster', '시작 몬스터 배치', 0, STARTER),
  row('start_grave', '시작 묘지', 0, STARTER),
  row('heal_once', 'LP 회복 1회', 0, STARTER),
  row('draw_once', '위기 드로우 1회', 0, STARTER),
  row('add_hand_once', '카드 추가 1회', 0, STARTER),
  row('parasite_deck', '기생충 덱 삽입', 0, STARTER),
  row('opening_draw', '시작 드로우 추가', 0, STARTER),
  row('lp_bonus', '추가 LP', 0),
  row('effect_damage_null', '효과 데미지 무효', 184),
  row('reflect_damage_null', '반사 데미지 무효', 184),
  row('first_damage_null', '첫 데미지 무효', 184),
  row('ouija_board', '위저보드 (다크 네크로피어)', 184),
  row('union_power', '유니온의 힘', 196),
  row('fusion_recover', '융합회수', 197, STARTER),
  row('ritual_recover', '의식회수', 197, STARTER),
  row('start_deck', '시작 덱에 카드 추가', 199, STARTER),
  row('stat_aura', '공격력·수비력 조정 (조건)', 199, STARTER),
  row('destiny_draw', '데스티니 드로우', 199, STARTER),
  row('opening_reload', '리로드', 199, STARTER),
  row('lp_barrier', 'LP배리어', 203, STARTER),
  row('highlander', '하이랜더', 203, STARTER),
  row('duel_ready209', '듀얼 준비 완료', 209, SOFT),
  row('destruction_reward211', '파괴 보상', 211, STRICT),
  row('counter_gain253', '카운터 축적', 253, STRICT),
  row('counter_double253', '카운터 배증', 253, STRICT),
  row('grave_recover', '묘지 회수', 259, STRICT),
]);

// `rows` is a parameter so tests can ask what the studio offered at an earlier route.
export function createTraitKinds(rows) {
  const known = new Map(rows.map(item => [item.kind, item]));
  return {
    // Which editor offers a DB definition: decks and chapter opponents (shared false),
    // character shared traits (shared true) and starter decks (starter true).
    traitKindOffered(definition, shared, starter = false) {
      if (typeof definition?.kind !== 'string') return false;
      const {kind, compiled} = definition, rule = known.get(kind);
      if (rule?.flags) return compiled === true && (starter ? definition.starter === true
        : !shared || (rule.flags === 'soft' ? definition.shared !== false : definition.shared === true));
      if (starter === true) return rule?.starter === true;
      return shared ? definition.shared !== false : compiled === true;
    },
    traitKindLabel: kind => known.get(kind)?.label,
  };
}
export const {traitKindOffered, traitKindLabel} = createTraitKinds(TRAIT_KINDS);
