import test from 'node:test';
import assert from 'node:assert/strict';
import {DESTRUCTION_DEFAULT211, DESTRUCTION_REWARD211, destructionRewardValid211} from '../authoring211-traits.js';
import {traitValues203} from '../authoring203-trait-summary.js';
import {fixture041, field041} from './authoring041-test-dom.js';
import {TRAIT_PLACES307, traitPlace307, addTrait307, trait307, tick307} from './studio307-kit.js';

test('destruction reward accepts all four causes with reward-specific ranges', () => {
  for (const cause of ['battle', 'monster_effect', 'spell', 'trap']) {
    assert(destructionRewardValid211({...DESTRUCTION_DEFAULT211, cause}));
    assert(destructionRewardValid211({cause, frequency: 'duel', reward: 'draw', amount: 3}));
  }
  for (const option of [{cause: 'effect'}, {frequency: 'phase'}, {amount: 99}, {amount: 8001},
    {reward: 'draw', amount: 4}, {reward: 'draw', amount: 0}, {amount: '500'}, {extra: 1}]) {
    assert(!destructionRewardValid211({...DESTRUCTION_DEFAULT211, ...option}));
  }
  assert.deepEqual(traitValues203({kind: DESTRUCTION_REWARD211.kind, destructionReward: DESTRUCTION_DEFAULT211}),
    ['턴당 1번', '전투로 파괴 시', 'LP 500 회복']);
});

for (const where of TRAIT_PLACES307) {
  test(`destruction reward settings round-trip in the ${where} editor`, async t => {
    const state = fixture041();
    state.bootstrap.capabilities.trait_form.kinds.push(DESTRUCTION_REWARD211);
    const ui = traitPlace307(t, state, where);
    await addTrait307(ui, DESTRUCTION_REWARD211.kind, ui.box());
    assert.deepEqual(ui.skills()[0].destructionReward, DESTRUCTION_DEFAULT211);
    for (const [label, value] of [['파괴 원인','trap'], ['발동 횟수','duel'], ['보상','draw'], ['드로우할 매수','3']]) {
      const control = field041(ui.box(), label);
      control.value = value;
      control.fire(label === '드로우할 매수' ? 'input' : 'change');
      await tick307();
    }
    assert.deepEqual(ui.skills()[0].destructionReward, {cause:'trap', frequency:'duel', reward:'draw', amount:3});
    assert.equal(trait307(ui.box(), DESTRUCTION_REWARD211.label).querySelector('span').textContent, '전투당 1번, 함정으로 파괴 시, 3장 드로우');
    assert.equal(ui.writes.length, 5);
    assert.deepEqual(ui.errors, []);
  });
}
