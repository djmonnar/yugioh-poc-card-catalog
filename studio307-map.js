// 맵 분포: one bar for the four cell shares and one number per share. Every edit goes straight to the common
// drafts, so the save bar, undo, reload and conflict handling are the same as for a deck or a card.
import {MAP_FIELDS052,validateMapDraft052} from './authoring052-map.js?v=20261030-052';

const CELLS307=MAP_FIELDS052.slice(0,4),ELITE307=MAP_FIELDS052[4];
// A finished number is stored as a number. Anything else stays as typed: it is still an unsaved change, and
// saving refuses it by name instead of quietly keeping the old value.
const typed307=text=>{const value=String(text).normalize('NFKC').trim();return /^\d{1,3}$/.test(value)&&Number(value)<=100?Number(value):value;};

export function renderMap307({host,el,saved,draft,canEdit,canWrite,editKey,onStage,onError=()=>{},bindControl=()=>{}}){
  if(!saved){host.append(el('p','맵 설정을 불러오는 중입니다. 잠시 후 화면을 새로고침해 주세요.','au-empty'));return;}
  const root=el('section',null,'s307-map'),bar=el('div',null,'s307-map-bar'),rows=el('div',null,'s307-map-rows'),values={...saved,...draft},inputs=new Map(),notes=new Map(),parts=new Map(),composing=new Set();
  bar.setAttribute('role','img');
  for(const {key} of CELLS307){const part=el('i');part.dataset.cell=key;parts.set(key,part);bar.append(part);}
  const total=el('output'),totalNote=el('small'),totalRow=el('p',null,'s307-map-total');totalRow.setAttribute('aria-live','polite');totalRow.append(el('span','합계'),totalNote,total);
  function row({key,label},hint=''){
    const line=el('label',null,'s307-map-row'),mark=el('i'),name=el('span'),note=el('small');mark.dataset.cell=key;name.append(el('b',label));if(hint)name.append(el('small',hint));line.append(mark,name,note);notes.set(key,note);
    if(canWrite){
      const input=el('input');input.type='text';input.inputMode='numeric';input.maxLength=3;input.autocomplete='off';input.value=String(values[key]);input.dataset.editKey=`${editKey}.${key}`;input.setAttribute('aria-label',`${label} (%)`);
      const changed=()=>{
        if(input.isConnected===false||composing.has(input))return;
        const next=typed307(input.value);if(next===values[key]){show();return;}
        values[key]=next;show();try{Promise.resolve(onStage({[key]:next})).catch(onError);}catch(error){onError(error);}
      };
      input.addEventListener('input',event=>{if(!event.isComposing)changed();});
      input.addEventListener('compositionstart',()=>composing.add(input));input.addEventListener('compositionend',()=>{composing.delete(input);changed();});
      bindControl(input);inputs.set(key,input);line.append(input,el('span','%','s307-unit'));
    }else line.append(el('strong',`${saved[key]}%`));
    return line;
  }
  function show(){
    const check=validateMapDraft052(values),share=key=>check.errors[key]?0:Number(values[key]);
    for(const {key} of CELLS307)parts.get(key).style.flexGrow=String(share(key));
    bar.setAttribute('aria-label',CELLS307.map(({key,label})=>`${label} ${share(key)}%`).join(', '));
    for(const {key} of MAP_FIELDS052){
      const invalid=Boolean(check.errors[key]),changed=String(values[key])!==String(saved[key]);
      notes.get(key).textContent=invalid?'0~100 사이의 정수':changed?`저장된 값 ${saved[key]}%`:'';
      notes.get(key).className=invalid?'s307-wrong':'';inputs.get(key)?.setAttribute('aria-invalid',String(invalid));
    }
    const off=check.total===null?null:check.total-100;
    total.textContent=off===null?'—':`${check.total}%`;totalNote.textContent=off?`${Math.abs(off)}% ${off<0?'부족':'초과'}`:'';
    totalRow.dataset.state=off===0?'ready':'wrong';
  }
  rows.append(...CELLS307.map(field=>row(field)),totalRow,row(ELITE307,'전투 칸 가운데'));
  root.append(bar,rows);show();
  root.append(el('p',`새로 시작하는 원정부터 적용되고, 진행 중인 원정의 맵은 바뀌지 않습니다. 1층 전투와 마지막 보스는 고정이며 엘리트는 5층부터 나옵니다.${canEdit?'':' 바꾸려면 편집 계정으로 로그인해 주세요.'}`,'au-hint'));
  if(canEdit&&!canWrite)root.append(el('p','맵 편집 자료를 불러오는 중입니다. 화면을 새로고침해 주세요.','au-hint'));
  host.append(root);
}
