import {generateFontCss} from '../data/fonts';
export const categories=['ชีวิตลับ','แชท','บัญชี','โซเชียล','มือถือ','เกจอารมณ์','ห้องลับในใจ'];
export const layouts=['การ์ดมน','สมุดบันทึก','กรอบคู่','แถบข้าง'];
export const motions=['ไม่เคลื่อนไหว','ค่อย ๆ ปรากฏ','เลื่อนขึ้น','เลื่อนจากซ้าย'];
export const themes=[
 ['Rose Milk','#fff4f7','#933959','#45263a','mali',0,1],
 ['Lilac Moon','#f3efff','#7046a0','#382952','kodchasan',2,2],
 ['Matcha','#eef8ec','#336652','#203e34','mitr',3,1],
 ['Midnight','#342c49','#ffcadf','#fff8fe','noto-serif-thai',0,3],
 ['Sky Diary','#eef8ff','#285c89','#243750','itim',1,2],
 ['Old Money','#fff8e9','#795722','#392b23','trirong',2,1],
 ['Cherry Ink','#431929','#ffbfca','#fff1ec','pridi',3,2],
 ['Peach Letter','#fff0e6','#954329','#522c24','sriracha',1,3],
 ['Sea Glass','#e5faf9','#156468','#164246','anuphan',0,2],
 ['Blue Hour','#202f51','#bddcff','#f6f9ff','krub',2,3],
 ['Honey Tea','#fff8d9','#815217','#48361e','maitree',3,1],
 ['Orchid Note','#faeefa','#87417e','#542a50','koho',1,1]
] as const;
export type Paint={accent:string;bg:string;ink:string;font:string;border:number;shadow:number};
export type Design={layout:number;motion:number;order:number[];styles:Record<number,Paint>};
export const base88:Design={layout:0,motion:0,order:categories.map((_,i)=>i),styles:{}};
export function paint88(d:Design,p:string,enabled:number[],accent:string){
 if(d.order.length!==7||new Set(d.order).size!==7||!d.order.every(n=>Number.isInteger(n)&&categories[n]))throw Error('ตรวจลำดับหมวด');
 const box='.'+p+'-box',row=box+' .'+p+'-row';
 let css=['',box+'{border-radius:6px !important;border-left:5px solid '+accent+' !important;}'+row+'{border-radius:0 !important;background:transparent !important;border-bottom:1px solid '+accent+'44 !important;}',
 box+'{border:4px double '+accent+' !important;border-radius:16px !important;}'+box+' .'+p+'-head{justify-content:center !important;}',
 box+'{border-radius:6px 24px 24px 6px !important;}'+row+'{border-left:4px solid '+accent+' !important;border-radius:0 14px 14px 0 !important;}'][d.layout];
 if(d.motion){
  const shift=['','','transform:translateY(12px);','transform:translateX(-10px);'][d.motion];
  const move='animation:'+p+'-reveal88 .32s ease-out;';
  css+='@keyframes '+p+'-reveal88{from{opacity:0;'+shift+'}to{opacity:1;'+(shift?'transform:translateY(0px);':'')+'}}'+box+'{'+move+'}'+box+' details[open] > :not(summary){'+move+'}';
 }
 for(const i of enabled){
  const a=d.styles[i];
  if(!a)continue;
  if(![a.bg,a.accent,a.ink].every(c=>/^#[a-f0-9]{6}$/i.test(c))||![0,1,2,3].includes(a.border)||![0,4,8,12].includes(a.shadow))throw Error('ตรวจสี กรอบ และเงา');
  const target=box+' .'+p+'-paint'+i;
  css+=target+'{background:'+a.bg+' !important;color:'+a.ink+' !important;border:'+a.border+'px solid '+a.accent+' !important;box-shadow:'+(a.shadow?'0 3px '+a.shadow+'px '+a.accent+'38':'none')+' !important;'+(a.font?'font-family:'+generateFontCss(a.font).bodyFontFamily+';':'')+(i===5?'padding:8px;border-radius:12px;':'')+'}';
  css+=target+' .'+p+'-label,'+target+' .'+p+'-head,'+target+' .'+p+'-sum{color:'+a.accent+' !important;}';
 }
 return css;
}
