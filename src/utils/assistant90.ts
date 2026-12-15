import {step109,value109} from './gauge109'
import type {Recipe88} from '../components/Design88';
import type {RubiiStylePackV1 as Pack} from './rubiiStylePack';
import {cents85,ledger85,moneyText} from './money85';
import {advance87} from './life87';
import type {Settings} from './masterPrompt';

function tokens(text:string){
 return Array.from(text.matchAll(/<\/?[a-z][\w-]*>|\[[a-z][\w-]*(?::[^\[\]<>\r\n]*)?\]/gi),m=>{
  const raw=m[0],field=raw.startsWith('['),at=raw.indexOf(':');
  const key=field?raw.slice(1,at<0?-1:at):raw;
  const values=at<0?[]:raw.slice(at+1,-1).split('|');
  return {raw,key,values,id:/_(?:txin|txout|vacant)$/.test(key)?'รายการบัญชี':key};
 });
}
// Only parse text. Never render or execute a pasted reply.
export function inspect90(pack:Pack,raw:string,expected=''){
 const issues=new Set<string>(),text=raw.trim(),schema=tokens(pack.sample),actual=tokens(text);
 if(!text)return ['ยังไม่มีข้อความ Footer'];
 if(/[\r\n]/.test(text))issues.add('รวม Footer ให้เป็นบรรทัดเดียว');
 const counts=new Map<string,number>();
 for(const t of schema)counts.set(t.id,(counts.get(t.id)||0)+1);
 for(const t of actual)counts.set(t.id,(counts.get(t.id)||0)-1);
 for(const [id,n] of counts)if(n)issues.add(id+' · '+(n>0?'ขาด ':'เกิน ')+Math.abs(n)+' ครั้ง');
 if(![...counts.values()].some(Boolean)){
  const pos=schema.findIndex((x,i)=>actual[i].id!==x.id);
  if(pos>=0)issues.add('ลำดับที่ '+(pos+1)+' ควรเป็น '+schema[pos].id);
 }
 const extra=text.replace(/<\/?[a-z][\w-]*>|\[[a-z][\w-]*(?::[^\[\]<>\r\n]*)?\]/gi,'');
 if(/[<>\[\]|]/.test(extra))issues.add('ตรวจวงเล็บหรือแท็กที่ปิดไม่ครบ');
 if(!text.startsWith(schema[0].raw)||!text.endsWith(schema[schema.length-1].raw))issues.add('วางเฉพาะกล่อง Footer ตั้งแต่แท็กเปิดถึงแท็กปิด');
 const sizes=new Map(schema.map(t=>[t.key,t.values.length]));
 const compare=new Map(tokens(expected).map(t=>[t.key,t.values.join('|')]));
 const patterns=pack.regex_rules.map(r=>new RegExp('^(?:'+r.expression.slice(1,-2)+')$'));
 const refDays=schema.find(t=>t.key.endsWith('_lfdays'));
 const total=refDays?Number(pack.prompt.match(/ทั้งหมด (\d+) วัน/)?.[1]):0;
 for(const t of actual){
  if(t.raw.startsWith('<'))continue;
  if(t.key.endsWith('_lfdays')&&total&&t.values.length===2&&(+t.values[0]>total||Math.round(+t.values[0]*100/total)!==+t.values[1]))issues.add(t.key+' · จำนวนวันและเปอร์เซ็นต์ไม่ตรงกับทั้งหมด '+total+' วัน');
  if(t.key.endsWith('_bal')&&t.values.length===1)try{cents85(t.values[0])}catch{issues.add(t.key+' · ตรวจรูปแบบยอดเงิน')}
  const size=t.id==='รายการบัญชี'?(t.key.endsWith('_vacant')?0:3):sizes.get(t.key);
  if(size===undefined)continue;
  if(size!==t.values.length)issues.add(t.key+' · ต้องมี '+size+' ช่อง พบ '+t.values.length);
  else if(t.values.some(x=>!x.trim()))issues.add(t.key+' · มีช่องว่าง');
  else if(!patterns.some(re=>re.test(t.raw)))issues.add(t.key+' · รูปแบบไม่ตรง Regex ตรวจตัวเลข เวลา และตัวคั่น');
  if(/_(?:bal|g\d+|lfdaily|lfdays)$/.test(t.key)&&compare.has(t.key)&&compare.get(t.key)!==t.values.join('|')&&(!/_g\d+$/.test(t.key)||compare.get(t.key)!.split('|').slice(0,2).join('|')!==t.values.slice(0,2).join('|')))issues.add(t.key+' · ตามรอบจำลองควรเป็น '+compare.get(t.key));
 }
 for(const t of schema)if(/^<[a-z]/.test(t.key)&&text.includes(t.key+'</'+t.key.slice(1)))issues.add(t.key+' · ไม่มีเนื้อหา');
 return [...issues];
}
type Note={tab:number;text:string};
export function review90(r:Recipe88,pack:Pack,settings?:Settings){
 const [s,b,ph,so,w,ch,life]=r,notes:Note[]=[];
 const add=(tab:number,text:string)=>notes.push({tab,text});
 if(ph.ids.includes('journal')&&s.keys.includes('diary'))add(4,'ไดอารี่สองจุด · กำหนดให้บันทึกในมือถือเล่าเหตุการณ์ ส่วนห้องในใจเล่าความรู้สึก');
 if(ph.ids.includes('unsent')&&s.keys.includes('draft'))add(4,'มีข้อความร่างสองช่อง · ใช้ผู้รับคนละคนหรือใช้ร่างเดียวกัน');
 if(ph.live&&ch.enabled[2])add(4,'มือถือเป็นจินตนาการ · อย่าให้ NPC ตอบข้อความที่ยังไม่ได้ส่ง');
 if(so.live&&so.enabled.some(Boolean)&&w.enabled)add(5,'ฟีดจำลอง · การซื้อของในโพสต์อย่างเดียวไม่ควรหักเงินในบัญชี');
 if(ch.enabled[0]&&ch.enabled[2]&&ch.friends.some(f=>f.name.trim()===ch.dm.name.trim()&&(f.self!==ch.dm.self||f.call!==ch.dm.call)))add(7,'ชื่อ NPC ซ้ำข้ามห้องแต่สรรพนามต่างกัน ตรวจว่าเป็นคนเดียวกันหรือไม่');
 if(/ห้าม.*(?:Footer|ท้ายฉาก)|ไม่ต้อง.*(?:Footer|ท้ายฉาก)/i.test(s.tone+' '+(settings?.notes||'')))add(1,'พบคำสั่งอาจห้ามส่ง Footer ขัดกับการส่งทุกเทิร์น ตรวจน้ำเสียงและกฎชุด');
 for(const g of b.gauges){
  if(+g.up===0&&+g.down===0)add(3,g.title+' · เพดานทั้งสองเป็นศูนย์ เกจจะไม่ขยับ');
  for(const rule of settings?.rules||[])if(rule.on&&rule.title.trim()===g.title.trim()&&(rule.start!==g.start||rule.up!==g.up||rule.down!==g.down||rule.mode!==0||rule.when!==g.when))add(3,g.title+' · การตั้งค่าต่างจากกฎในชุดที่เลือก');
 }
 if(life.enabled[5]&&+life.data[5][0][2]===0)add(8,'วันคงเหลือเป็นศูนย์แล้ว ตรวจเหตุการณ์ปลายทาง');
 if(pack.sample.length>1800||pack.prompt.length>10000)add(10,'ชุดยาว · จำกัดคำบรรยายต่อช่องให้สั้นและเผื่อพื้นที่ก่อนถึง Footer');
 for(const error of inspect90(pack,pack.sample))add(10,error);
 return notes;
}
export type Event90={changes?:Record<string,string>;money:string;delta:string;days:string;count:string};
export const turns90:Event90[]=[['-10.25','5','0','1'],['0','0','0','0'],['20','-3','1','1'],['0','0','0','0']].map(([money,delta,days,count])=>({money,delta,days,count}));
export function simulate90(r:Recipe88,pack:Pack,events:Event90[]){
 const [s,b,,,w,,life]=r,p=s.prefix;
 let bal=w.enabled?cents85(ledger85(w).balance):0;
 let count=life.enabled[4]?+life.data[4][0][1]:0,left=life.enabled[5]?+life.data[5][0][2]:0;
 const scores=b.gauges.map(g=>+g.start);
 const tx=tokens(pack.sample).filter(t=>t.id==='รายการบัญชี').map(t=>t.raw);
 return events.map((e,i)=>{
  const warnings:string[]=[];
  let sample=pack.sample;
  const put=(key:string,v:string)=>{sample=sample.replace(new RegExp('\\['+p+'_'+key+':[^\\]]*\\]'),()=> '['+p+'_'+key+':'+v+']')};
  if(w.enabled){
   let n=0;
   try{n=cents85(e.money.replace(/^[+-]/,''))*(e.money.startsWith('-')?-1:1)}catch{warnings.push('จำนวนเงินไม่ถูกต้อง คงยอดเดิม')}
   if(bal+n<0||bal+n>99999999999999)warnings.push('ยอดไม่พอหรือเกินช่วง ข้ามรายการนี้');
   else if(n){
    bal+=n;tx.unshift('['+p+(n>0?'_txin':'_txout')+':จำลองรอบ '+(i+1)+'|10:0'+i+'|'+moneyText(Math.abs(n))+']');tx.pop();
   }
   put('bal',moneyText(bal));
   let j=0;
   sample=sample.replace(/\[\w+_(?:vacant|txin|txout)(?::[^\]]+)?\]/g,()=>tx[j++]);
  }
  if(scores.length&&!/^[+-]?\d{1,3}$/.test(e.delta))warnings.push('ค่าเกจไม่ถูกต้อง คงค่าเดิม');
  scores.forEach((v,k)=>{
   const g=b.gauges[k],raw=k===b.primary?e.delta:e.changes?.[k]||'0'
   const valid=/^[+-]?\d{1,3}$/.test(raw)
   if(!valid&&k!==b.primary)warnings.push(g.title+' · ตัวเลขไม่ถูกต้อง')
   const delta=valid?+raw:0,t=step109(g,v,delta)
   scores[k]=t.value
   if(t.delta!==delta)warnings.push(g.title+' · ปรับตามเพดานเกจ')
   const why=t.delta>0?g.detail?.rise||'เหตุเพิ่มคะแนน':t.delta<0?g.detail?.fall||'เหตุลดคะแนน':delta?'ถึงขอบเขต':'ไม่มีเหตุเปลี่ยนแปลง'
   put('g'+(k+1),value109(g,t.value,t.delta,why));
  });
  if(life.enabled[4]||life.enabled[5]){
   const valid=(v:string)=>/^\d{1,4}$/.test(v);
   if(!valid(e.days)||(life.enabled[4]&&!valid(e.count)))warnings.push('วันหรือจำนวนไม่ถูกต้อง ใช้ 0 แทนช่องนั้น');
   ({count,left}=advance87(count,left,valid(e.days)?+e.days:0,valid(e.count)?+e.count:0));
   if(life.enabled[4])put('lfdaily',String(count));
   if(life.enabled[5])put('lfdays',left+'|'+Math.round(left*100/+life.data[5][0][1]));
  }
  return {sample,warnings,balance:moneyText(bal),scores:[...scores],count,left};
 });
}

// Compare raw character messages. Never interpret pasted text as HTML.
export function compare109(r:Recipe88,now:string,previous:string){
 const [state,board]=r
 if(!now.trim())return []
 const old=tokens(previous),current=tokens(now),issues:string[]=[]
 board.gauges.forEach((g,i)=>{
  const key=state.prefix+'_g'+(i+1)
  const after=current.find(t=>t.key===key)?.values
  if(!after||!/^\d+$/.test(after[0]))return
  let base=+g.start
  if(g.detail?.remember!==false&&previous.trim()){
   const prior=old.filter(t=>t.key===key)
   const n=prior[0]?.values[0]||''
   if(prior.length!==1||!/^(100|[1-9]?[0-9])$/.test(n)||+n<+g.min||+n>+g.max){
    issues.push(g.title+' · ตรวจคะแนนรอบก่อนของ '+key);return
   }
   base=+n
  }
  const delta=+after[0]-base
  if(delta>+g.up||delta< -Number(g.down))issues.push(g.title+' · '+base+' → '+after[0]+' เกินเพดานต่อรอบ')
  if(g.detail?.reason&&delta!==Number(after[1]))issues.push(g.title+' · ผลต่างควรเป็น '+(delta>0?'+':'')+delta)
 })
 return issues
}

import {fields110,counted110} from './search110'
export function compare110(recipe:Recipe88,now:string,previous:string){
 const current=tokens(now),old=tokens(previous),issues:string[]=[]
 if(!now.trim())return issues
 for(const entry of recipe[6].search110||[]){
  const key=recipe[0].prefix+'_'+entry.shortKey
  const present=current.find(t=>t.key===key)?.values
  if(!present)continue
  const prior=old.filter(t=>t.key===key)
  if(previous.trim()&&prior.length!==1){issues.push(entry.label+' · ตรวจรหัส '+key+' ในรอบก่อน');continue}
  const before=previous.trim()?prior[0].values:fields110(entry)
  if(before.length!==present.length){issues.push(entry.label+' · จำนวนช่องต่างจากรอบก่อน');continue}
  const event=present.at(-1)?.trim()||''
  const changed=present.slice(0,-1).some((v,i)=>v.trim()!==before[i].trim())
  if(changed&&['','—','คงเดิม','ไม่มี','เริ่มฉาก','ไม่เปลี่ยน'].includes(event))issues.push(entry.label+' · ข้อมูลเปลี่ยนแต่ไม่มีเหตุล่าสุด')
  if(counted110(entry)){
   if(!/^(0|[1-9]\d{0,3})$/.test(before[1]))issues.push(entry.label+' · ตรวจจำนวนรอบก่อน')
   else if(present[1]!==before[1]&&/^(ย้ายอย่างเดียว|ย้ายที่เท่านั้น)$/.test(event))issues.push(entry.label+' · ย้ายอย่างเดียวต้องคงจำนวนเดิม')
  }
 }
 return issues
}
