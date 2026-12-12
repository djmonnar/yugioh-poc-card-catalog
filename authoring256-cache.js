const STORE256='snapshots';

export function createAuthoringCache256(indexedDb){
  try{indexedDb??=globalThis.indexedDB;}catch{return null;}
  if(!indexedDb?.open)return null;
  let connection;
  function open(){
    if(connection)return connection;
    let pending;
    pending=new Promise(resolve=>{
      let request,done=false;
      function release(){if(connection===pending)connection=null;}
      function finish(db){
        if(done){db?.close();return;}
        done=true;
        if(!db)queueMicrotask(release);
        resolve(db);
      }
      try{request=indexedDb.open('poc-authoring256-cache',1);}catch{finish(null);return;}
      request.onupgradeneeded=()=>request.result.createObjectStore(STORE256);
      request.onerror=request.onblocked=()=>finish(null);
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();release();};
        db.onclose=release;
        finish(db);
      };
    });
    // Browser eviction or a temporary version lock must not turn the rest of
    // this session into full downloads after IndexedDB becomes available.
    connection=pending;return pending;
  }
  async function transaction(mode,work){
    const db=await open();if(!db)return null;
    return new Promise(resolve=>{
      try{
        const tx=db.transaction(STORE256,mode);
        let result=null;tx.oncomplete=()=>resolve(result);tx.onabort=tx.onerror=()=>resolve(null);
        work(tx.objectStore(STORE256),value=>{result=value;});
      }catch{resolve(null);}
    });
  }
  return {
    read:key=>transaction('readonly',(store,result)=>{const req=store.get(key);req.onsuccess=()=>result(req.result??null);}),
    write:(key,record,stillCurrent)=>transaction('readwrite',store=>{
      const current=store.get(key);
      current.onsuccess=()=>{
        if(stillCurrent()&&!(current.result?.schema===1&&current.result.revision>record.revision))store.put(record,key);
      };
    }),
    clear:key=>transaction('readwrite',store=>store.delete(key))
  };
}

// If a browser is clearing its disk store or an older tab is blocking it,
// continue startup with the network rather than wait on that local operation.
export async function readAuthoringCache256(cache,key){
  let timer;
  try{
    return await Promise.race([cache.read(key),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),750);})]);
  }catch{return null;}
  finally{clearTimeout(timer);}
}
