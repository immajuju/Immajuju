import type {Block} from './masterPrompt';
import {pad92} from './memory92';
export function scene93(blocks:Block[],turn:number,total:number,events=false){
 const ordered=['status','dialog','event','footer','summary'].flatMap(slot=>blocks.filter(b=>b.slot===slot));
 const pieces=ordered.map(b=>{
  if(b.slot==='event'){
   const gate=b.prompt.match(/เลขรอบของชุดเท่ากับ (\d+)/);
   return events&&(!gate||Number(gate[1])===turn)?b:{...b,sample:''};
  }
  if(b.slot!=='summary')return {...b,sample:b.sample.replace(/(\[\w+_round:)\d+(\])/g,'$1'+pad92(turn)+'$2')};
  const tick=b.sample.match(/^<(\w+_turn)>\d+<\/\1>/)?.[0]||'';
  return {...b,sample:(turn===total?b.sample:tick).replace(/(_turn>)\d+</,'$1'+pad92(turn)+'<')};
 });
 const sample=pieces.map(b=>b.sample).filter(Boolean).join('\n\n');
 function inspect(text:string){
  const issues=new Set<string>(),stack:string[]=[];
  let pos=-1;
  const tokens=(s:string)=>Array.from(s.matchAll(/<(\/?)([a-z]\w*_\w+)>|\[([a-z]\w*_\w+):([^\]\n]*)\]/gi));
  const found=tokens(text);
  for(const m of found){
   if(m[3])continue;
   if(m[1]){if(stack.pop()!==m[2])issues.add('ปิดแท็กผิดลำดับ '+m[2])}else stack.push(m[2]);
  }
  for(const name of stack)issues.add('ยังไม่ปิด '+name);
  const wanted=new Map<string,{count:number,name:string,cells:number}>();
  for(const b of pieces){
   if(b.slot==='dialog')continue;
   const list=tokens(b.sample).filter(m=>!m[1]);
   const first=list[0];
   if(first){
    const offset=text.indexOf(first[3]?'['+first[3]+':':first[0]);
    if(offset>=0&&offset<pos)issues.add(b.name+' · ลำดับบล็อกผิด');
    pos=Math.max(pos,offset);
   }
   for(const m of list){
    const k=m[2]||m[3];
    wanted.set(k,{count:(wanted.get(k)?.count||0)+1,name:b.name,cells:m[4]?.split('|').length||0});
   }
  }
  for(const [k,w] of wanted){
   const rows=found.filter(m=>!m[1]&&(m[2]||m[3])===k);
   if(rows.length!==w.count)issues.add(w.name+' · '+k+' ต้องมี '+w.count+' พบ '+rows.length);
   if(rows.some(m=>m[4]!==undefined&&(m[4].split('|').length!==w.cells||m[4].split('|').some(x=>!x.trim()))))issues.add(w.name+' · '+k+' ตรวจ '+w.cells+' ช่อง');
  }
  for(const m of found)if(!m[1]&&!wanted.has(m[2]||m[3])&&!blocks.some(b=>b.slot==='dialog'&&b.sample.includes(m[2]||m[3])))issues.add('นอกตัวอย่างรอบนี้ · '+(m[2]||m[3]));
  for(const m of text.matchAll(/<(\w+_turn)>([^<]*)|\[(\w+_round):([^\]]*)/g))if((m[2]??m[4])!==pad92(turn))issues.add('เลขรอบควรเป็น '+pad92(turn));
  if(!text.trim())issues.add('ยังไม่มีข้อความ');
  return [...issues];
 }
 return {sample,inspect};
}
