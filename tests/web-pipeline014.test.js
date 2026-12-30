import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {redirectAuthoring039} from './unified-route-helper039.js';

const text = name => readFile(new URL(`../${name}`, import.meta.url),'utf8');

test('catalog and old AI deck links expose the unified chapter editor while battle editing remains reachable',async()=>{
  const index=await text('index.html'),shell=await text('authoring039-panels.js');assert.match(index,/id="authoring-root"/);assert.match(shell,/\['chapters','장별 편성'\]/);
  const target=redirectAuthoring039('ai-decks.html','?deck=deck-014#chapters');assert.equal(target.pathname,'/catalog/index.html');assert.equal(target.searchParams.get('section'),'chapters');assert.equal(target.searchParams.get('deck'),'deck-014');
  assert.equal(redirectAuthoring039('campaign164.html','?deck=deck-014#chapters').searchParams.get('section'),'chapters');
});
