import test from 'node:test';
import assert from 'node:assert/strict';
import {traitLabel203, traitValues203} from '../authoring203-trait-summary.js';
import {fixture041} from './authoring041-test-dom.js';
import {TRAIT_PLACES307, traitPlace307, offers307, addTrait307, trait307, help307, typed307} from './studio307-kit.js';
import {DUEL_READY209} from '../scripts/trait-definitions.mjs';
import {traitsAt} from './traits307.js';
const {traitKindOffered: traitKindOffered209} = traitsAt(209);

test('Duel Ready has fixed options and respects the server capability', () => {
  assert.deepEqual(DUEL_READY209.fields, {});
  assert.equal(traitLabel203(DUEL_READY209, []), '듀얼 준비 완료');
  assert.deepEqual(traitValues203({kind: DUEL_READY209.kind}, {definitions: [DUEL_READY209]}), []);
  assert(traitKindOffered209(DUEL_READY209, false));
  assert(traitKindOffered209(DUEL_READY209, true, true));
  assert(!traitKindOffered209({...DUEL_READY209, starter: false}, true, true));
  assert(!traitKindOffered209({...DUEL_READY209, compiled: false}, false));
});

for (const where of TRAIT_PLACES307) {
  test(`Duel Ready is shown and saved without fields in the ${where} editor`, async t => {
    const state = fixture041();
    state.bootstrap.capabilities.trait_form.kinds.push({...DUEL_READY209, shared: true});
    const ui = traitPlace307(t, state, where);
    await addTrait307(ui, DUEL_READY209.kind, ui.box());
    assert.deepEqual(ui.skills(), [where === 'opponent' ? typed307(DUEL_READY209.kind) : {kind: DUEL_READY209.kind}]);
    const row = trait307(ui.box(), DUEL_READY209.label);
    assert.equal(help307(row), DUEL_READY209.help);
    assert.equal(row.querySelectorAll('input').length, 0);
    assert(!offers307(ui, ui.box()).kinds.some(item => item.kind === DUEL_READY209.kind));
    assert.deepEqual(ui.errors, []);
  });
}
