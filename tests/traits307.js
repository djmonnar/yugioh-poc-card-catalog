// What the studio offered when public route `n` was the newest one: the same rules
// (trait-kinds.js) with the rows of that time, for the tests that pin each route.
import {TRAIT_KINDS, createTraitKinds} from '../trait-kinds.js';
import {characterKinds} from '../scripts/trait-definitions.mjs';

export function traitsAt(n) {
  const rows = TRAIT_KINDS.filter(row => row.route <= n), added = rows.filter(row => row.route === n);
  return {
    traitKindOffered: createTraitKinds(rows).traitKindOffered,
    TRAIT_KIND_IDS: added.map(row => row.kind),
    TRAIT_LABELS: Object.fromEntries(added.map(row => [row.kind, row.label])),
    STARTER_KINDS: rows.filter(row => row.starter).map(row => row.kind),
    CHARACTER_KINDS: characterKinds(n),
  };
}
