import test from 'node:test';
import assert from 'node:assert/strict';
import {effectiveCategoryGroupOrder056,categoryGroupOrderIds056} from '../authoring056-group-order.js';

const clone=structuredClone;
const row=(id,name,archived=false)=>({entity_type:'category_group',entity_id:`category-group-${id}`,version:1,content:{name,categories:['발동-묘지'],archived},state:'saved',issues:[]});
const A='category-group-a',B='category-group-b',C='category-group-c',D='category-group-d';
const groups=[row('c','세 번째'),row('a','첫 번째'),row('d','보관한 묶음',true),row('b','둘째')];

test('saved stable identities win and missing groups append by name and ID without mutating source rows',()=>{
 const source=clone(groups),before=JSON.stringify(source),result=effectiveCategoryGroupOrder056(source,[C,C,'missing',D]);
 assert.deepEqual(result.map(row=>row.entity_id),[C,D,B,A]);assert.equal(JSON.stringify(source),before);
 assert.deepEqual(categoryGroupOrderIds056([...source,source[0]],[C,C]),[C,B,D,A]);
});

test('a group that was put away keeps its slot and returns to it when it is restored',()=>{
 const moved=[B,D,C,A],restored=clone(groups);restored.find(row=>row.entity_id===D).content.archived=false;
 assert.deepEqual(effectiveCategoryGroupOrder056(groups,moved).map(row=>row.entity_id),moved);assert.deepEqual(effectiveCategoryGroupOrder056(restored,moved).map(row=>row.entity_id),moved);
});
