// Small helpers several studio screens share.

// Search text: width, case and spaces do not matter.
export const searchKey=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko').replace(/\s/g,'');
export const createEl=doc=>(tag,text,cls)=>{const node=doc.createElement(tag);if(text!=null)node.textContent=String(text);if(cls)node.className=cls;return node;};
// A stored row, or its content alone.
export const rowContent=row=>row?.content??row;
export const sameJson=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const utf8Bytes=value=>new TextEncoder().encode(value).byteLength;
