// Freezes a JSON value and everything below it, in place. Already frozen parts
// are skipped, so sharing one frozen part between several views costs nothing.
export function freezeDeep307(value){
  if(value!==null&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.freeze(value);
    for(const child of Object.values(value))freezeDeep307(child);
  }
  return value;
}
