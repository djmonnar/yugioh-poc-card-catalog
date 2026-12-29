// Where the editor is, beyond its section: which deck, item or zone is open. It is written in the address so a
// reload, a link or the back button returns to the same place, and it keys the remembered scroll position.
const SECTION_KEYS307={decks:['deck','part'],packs:['item'],characters:['item'],relics:['item'],events:['item'],chapters:['zone','entry']};
const ALL_KEYS307=[...new Set(Object.values(SECTION_KEYS307).flat())];
export const ITEM_TYPES307={packs:'meta_pack',characters:'character',relics:'relic',events:'event'};

export function readPlace307(url,section){
  const place={};for(const key of SECTION_KEYS307[section]??[]){const value=url.searchParams.get(key);if(value)place[key]=value;}
  return place;
}
export function writePlace307(url,section,place={}){
  const keys=SECTION_KEYS307[section]??[];
  for(const key of ALL_KEYS307)if(keys.includes(key)&&place?.[key])url.searchParams.set(key,place[key]);else url.searchParams.delete(key);
  return url;
}
// A bare id opens the one thing a section shows: navigate('relics','golden_scarab').
export const targetPlace307=(section,target)=>target&&typeof target==='object'?target:target?{[SECTION_KEYS307[section]?.[0]??'item']:target}:null;
export const placeKey307=(section,place={})=>[section,...(SECTION_KEYS307[section]??[]).map(key=>place?.[key]??'')].join('\n');
export const samePlace307=(section,a,b)=>placeKey307(section,a)===placeKey307(section,b);

// Something of the section is open, not just its list.
export const opened307=place=>Boolean(place?.deck||place?.item||place?.entry);

export function createScroll307(win){
  const seen=new Map();
  return {
    remember:(section,place)=>{const y=win.scrollY??0;seen.set(section,y);seen.set(placeKey307(section,place),y);},
    // The exact place when it was open before; a section returned to from the menu falls back to its last position.
    show:(section,place,{section:any=false}={})=>win.scrollTo?.({top:seen.get(placeKey307(section,place))??(any?seen.get(section):0)??0,left:0,behavior:'instant'}),
    top:()=>win.scrollTo?.({top:0,left:0,behavior:'instant'})
  };
}
