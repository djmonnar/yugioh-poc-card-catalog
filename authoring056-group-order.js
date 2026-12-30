import {rowContent} from './studio-shared.js';
const id056=row=>row?.entity_id??row?.id;

// The saved list may be partial. New groups get a deterministic place, while
// archived groups keep their slot so restoring one does not shuffle the list.
export function effectiveCategoryGroupOrder056(groups=[],orderIds=[]){
  const known=new Map();for(const row of groups){const id=id056(row);if(typeof id==='string'&&id&&!row?.deleted&&!known.has(id))known.set(id,row);}
  const rows=[],seen=new Set();for(const id of orderIds??[])if(known.has(id)&&!seen.has(id)){seen.add(id);rows.push(known.get(id));}
  rows.push(...[...known.values()].filter(row=>!seen.has(id056(row))).sort((a,b)=>String(rowContent(a)?.name??'').localeCompare(String(rowContent(b)?.name??''),'ko')||id056(a).localeCompare(id056(b))));return rows;
}
export const categoryGroupOrderIds056=(groups,orderIds)=>effectiveCategoryGroupOrder056(groups,orderIds).map(id056);
