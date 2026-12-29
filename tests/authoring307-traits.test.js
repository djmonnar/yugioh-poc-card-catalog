import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAIT_KINDS, traitKindLabel, traitKindOffered} from '../trait-kinds.js';
import {traitLabel203} from '../authoring203-trait-summary.js';
import {COUNTER_TRAIT_LABELS253} from '../authoring253-counter-traits.js';
import {DESTRUCTION_REWARD211, DUEL_READY209, GRAVE_RECOVER259, TRAIT_KINDS184, TRAIT_KINDS196, TRAIT_KINDS197, TRAIT_KINDS199, TRAIT_KINDS203} from '../scripts/trait-definitions.mjs';

// The app rejects the whole response for a starter trait it does not know, so this list is written out here once more.
const STARTER = ['start_hand', 'start_field', 'start_monster', 'start_grave', 'heal_once', 'draw_once', 'add_hand_once', 'parasite_deck', 'opening_draw',
  'fusion_recover', 'ritual_recover', 'start_deck', 'stat_aura', 'destiny_draw', 'opening_reload', 'lp_barrier', 'highlander'];
const STRICT = ['destruction_reward211', 'counter_gain253', 'counter_double253', 'grave_recover'];
const CHARACTER_ONLY = ['lp_bonus', 'effect_damage_null', 'reflect_damage_null', 'first_damage_null', 'ouija_board', 'union_power'];
const FLAGS = [true, false, undefined];

test('307 the trait table offers each kind by its rule for every combination of definition flags', () => {
  assert.deepEqual(TRAIT_KINDS.filter(row => row.starter).map(row => row.kind), STARTER);
  assert.deepEqual(TRAIT_KINDS.map(row => row.kind).sort(), [...STARTER, ...CHARACTER_ONLY, 'duel_ready209', ...STRICT].sort());
  let compared = 0;
  for (const kind of [...TRAIT_KINDS.map(row => row.kind), 'new_kind_999']) for (const compiled of FLAGS) for (const shared of FLAGS) for (const starter of FLAGS) {
    const definition = {kind, compiled, shared, starter}, soft = kind === 'duel_ready209', own = soft || STRICT.includes(kind);
    const decks = compiled === true;
    const characters = own ? compiled === true && (soft ? shared !== false : shared === true) : shared !== false;
    const starters = own ? compiled === true && starter === true : STARTER.includes(kind);
    assert.deepEqual([traitKindOffered(definition, false), traitKindOffered(definition, true), traitKindOffered(definition, true, true), traitKindOffered(definition, false, true)],
      [decks, characters, starters, starters], JSON.stringify(definition));
    compared++;
  }
  assert.equal(compared, 29 * 27);
  for (const broken of [null, undefined, {}, {label: 'x'}, {kind: 5, compiled: true, shared: true}]) for (const args of [[false], [true], [true, true]]) assert.equal(traitKindOffered(broken, ...args), false);
});

test('307 fallback names match the registered definitions', () => {
  const definitions = [...TRAIT_KINDS184, ...TRAIT_KINDS196, ...TRAIT_KINDS197, ...TRAIT_KINDS199, ...TRAIT_KINDS203, DUEL_READY209, DESTRUCTION_REWARD211, GRAVE_RECOVER259,
    ...Object.entries(COUNTER_TRAIT_LABELS253).map(([kind, label]) => ({kind, label}))];
  assert.deepEqual(definitions.map(row => row.kind).sort(), TRAIT_KINDS.filter(row => row.route > 0).map(row => row.kind).sort());
  for (const {kind, label} of definitions) { assert.equal(traitKindLabel(kind), label); assert.equal(traitLabel203({kind}), label); }
  assert.equal(traitLabel203({kind: 'start_hand'}), '시작 패에 카드 추가');
  assert.equal(traitLabel203({kind: 'new_kind_999'}), 'new_kind_999');
  assert.equal(traitLabel203({}), '알 수 없는 특성');
});
