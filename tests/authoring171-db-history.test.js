import test from 'node:test';
import assert from 'node:assert/strict';
import {AuthoringStore039} from '../authoring039-store.js';

const studioRow={revision:876,created_at:'2026-11-18T14:53:45Z',actor:'editor@example.invalid',kind:'studio',bytes:100,items:[
  {entity_type:'deck',entity_id:'deck-a',operation:'patch',fields:['main','name']},
  {entity_type:'deck',entity_id:'deck-b',operation:'patch',fields:['main']},
  {entity_type:'relic',entity_id:'restoring_ankh',operation:'patch',fields:['description','params']}]};

test('the store reads the editor-only history functions and refuses without an editor login', async () => {
  const calls=[];
  const fake=editor=>({canEdit083:()=>editor,client:{rpc:async(name,args)=>{calls.push([name,args]);return name==='poc_load_history039'?{data:{rows:[studioRow]}}:{data:{revision:876,changes:[{fields:{name:'x'}}]}};}}});
  assert.deepEqual(await AuthoringStore039.prototype.loadHistory039.call(fake(true),{before:900}),[studioRow]);
  assert.deepEqual(calls[0],['poc_load_history039',{p_before:900,p_limit:50}]);
  assert.equal((await AuthoringStore039.prototype.loadHistoryRevision039.call(fake(true),876)).revision,876);
  assert.deepEqual(calls[1],['poc_load_history_revision039',{p_revision:876}]);
  await assert.rejects(()=>AuthoringStore039.prototype.loadHistory039.call(fake(false),{}),/편집자로 로그인/);
  await assert.rejects(()=>AuthoringStore039.prototype.loadHistoryRevision039.call(fake(true),0),/편집자로 로그인/);
  const broken={canEdit083:()=>true,client:{rpc:async()=>({error:{message:'poc_history_forbidden'}})}};
  await assert.rejects(()=>AuthoringStore039.prototype.loadHistory039.call(broken,{}),error=>error.message==='poc_history_forbidden');
});
