import test from 'node:test';
import assert from 'node:assert/strict';
import {groupCategories054,createCategoryPicker054} from '../authoring054-categories.js';
import {Document041,field041} from './authoring041-test-dom.js';

const A='지원-융합',B='발동-묘지',C='덱-백룡',D='예전-보관';
const clone=structuredClone;

test('custom category groups use their independent stored member order while fallback groups stay alphabetic',()=>{
 const groups=[{id:'a',name:'첫 묶음',categories:[A,B,C]},{id:'b',name:'둘째 묶음',categories:[C,A]}],before=clone(groups);
 const result=groupCategories054([C,B,A,D],[],groups);assert.deepEqual(result[0].items.map(row=>row.name),[A,B,C]);assert.deepEqual(result[1].items.map(row=>row.name),[C,A]);assert.deepEqual(result[2].items.map(row=>row.name),[D]);assert.deepEqual(groups,before);
 const alias=groupCategories054([{name:C,aliases:['old-blue']},A],[],[{id:'a',name:'별칭',categories:['old-blue',A,C]}]);assert.deepEqual(alias[0].items.map(row=>row.name),[C,A]);
});

test('the picker retains saved order through a Korean search and keeps shared category selections synchronized',()=>{
 const document=new Document041(),changes=[],picker=createCategoryPicker054({document,categories:[C,B,A],groups:[{id:'a',name:'첫 묶음',categories:[A,B,C]},{id:'b',name:'둘째 묶음',categories:[C,A]}],onChange:next=>changes.push(next)});document.body.append(picker.root);
 const search=field041(picker.root,'카테고리 검색');search.value='지원';search.fire('input');assert.equal(picker.root.querySelectorAll('input').filter(row=>row.type==='checkbox').length,2);search.value='';search.fire('compositionend');
 const first=picker.root.querySelectorAll('.au-category-options054')[0];assert.deepEqual(first.querySelectorAll('input').map(row=>row.getAttribute('aria-label')),[A,B,C]);
 const checks=picker.root.querySelectorAll('input').filter(row=>row.getAttribute('aria-label')===A);checks[1].checked=true;checks[1].fire('change');assert.equal(checks.every(row=>row.checked),true);assert.deepEqual(changes,[[A]]);
});
