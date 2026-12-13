import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack';

export type Tx85={kind:'in'|'out';title:string;time:string;amount:string};
export type Wallet85={enabled:boolean;name:string;opening:string;rows:Tx85[]};
export const off85:Wallet85={enabled:false,name:'บัญชีส่วนตัว',opening:'450000.00',rows:[]};
export const demo85:Tx85[]=[
 {kind:'in',title:'บอมคืนค่าชีท',time:'00:15',amount:'320'},
 {kind:'out',title:'ร้านสะดวกซื้อ',time:'01:20',amount:'165'},
 {kind:'out',title:'โจ๊กสองถุง',time:'05:10',amount:'185'}
];
export function cents85(raw:string){
 const value=raw.trim();
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(value))throw Error('ใช้จำนวนเงินบวกหรือศูนย์ ทศนิยมไม่เกิน 2 ตำแหน่ง');
 const [baht,fraction='']=value.replaceAll(',','').split('.');
 const n=Number(baht)*100+Number(fraction.padEnd(2,'0'));
 if(!Number.isSafeInteger(n)||n>99999999999999)throw Error('ระบุยอดไม่เกิน 999,999,999,999.99 บาท');
 return n;
}
export const moneyText=(n:number)=>Math.floor(n/100).toLocaleString('en-US')+'.'+String(n%100).padStart(2,'0');
export function ledger85(w:Wallet85){
 const safe=(v:string)=>v.trim()&&!/[<>$|&"\[\]\r\n]|script/i.test(v);
 if(!safe(w.name))throw Error('ตั้งชื่อบัญชีสมมติโดยไม่ใช้เครื่องหมายพิเศษ');
 if(w.rows.length>3)throw Error('ใส่ได้ 3 รายการ');
 let balance=cents85(w.opening);
 const entries=w.rows.map((r,i)=>{
  if(!safe(r.title)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))throw Error('ตรวจชื่อและเวลาของรายการ '+(i+1));
  const amount=cents85(r.amount);
  if(!amount)throw Error('ยอดรายการ '+(i+1)+' ต้องมากกว่าศูนย์');
  balance+=r.kind==='in'?amount:-amount;
  if(balance<0)throw Error('ยอดไม่พอสำหรับรายการ '+(i+1));
  if(balance>99999999999999)throw Error('ยอดคงเหลือสูงเกินกำหนด');
  return {...r,amount:moneyText(amount)};
 });
 return {balance:moneyText(balance),entries:entries.reverse()};
}
export function money85(p:string,w:Wallet85,accent:string){
 const rules:RubiiStylePackRegexRule[]=[];
 if(!w.enabled)return {rules,css:'',sample:'',prompt:'',panel:''};
 const {balance,entries}=ledger85(w);
 const key=(id:string)=>p+'_'+id;
 const span=(id:string,body:string)=>'<span class="'+p+'-cash'+id+'">'+body+'</span>';
 const panel='<div class="'+p+'-row"><details><summary class="'+p+'-sum">'+span('title','◈　'+w.name.trim()+'　▾')+'</summary>$1</details></div>';
 const match=(id:string,pattern:string,replacement:string)=>rules.push({id:makeRubiiPackId(),name:p+'-cash-'+id,target:'character',scope:'display',enabled:true,
  expression:'/\\['+key(id)+pattern+'\\]/g',replacement});
 const amount='([0-9,]+\\.[0-9]{2})';
 match('bal',':'+amount,span('hero',span('caption','ยอดคงเหลือ · THB')+span('balance','฿ $1'))+span('caption','รายการล่าสุด'));
 for(const kind of ['in','out']){
  const inc=kind==='in';
  match('tx'+kind,':([^|\\[\\]<>\\r\\n]+)\\|([0-9]{2}:[0-9]{2})\\|'+amount,
   span('line',span('desc',span('caption',(inc?'รับเข้า':'จ่ายออก')+' · $2')+'$1')+span(kind,(inc?'+':'−')+'$3')));
 }
 match('vacant','',span('line',span('caption','—　ยังไม่มีรายการ')));
 const history=Array.from({length:3},(_,i)=>{
  const r=entries[i];
  return r?'['+key('tx'+r.kind)+':'+r.title.trim()+'|'+r.time+'|'+r.amount+']':'['+key('vacant')+']';
 }).join('');
 const sample='<'+key('bank')+'>['+key('bal')+':'+balance+']'+history+'</'+key('bank')+'>';
 const prompt=['บัญชีสมมติ '+w.name.trim()+' ของตัวละคร · หน่วย THB เท่านั้น',
 'ใช้ยอด '+balance+' และประวัติในตัวอย่างเป็นสถานะก่อนเริ่มเรื่อง รายการตั้งต้นหักบวกเรียบร้อยแล้ว ห้ามคำนวณซ้ำ',
 'เทิร์นถัดไปใช้ยอดและประวัติจาก '+key('bank')+' ล่าสุดที่ยืนยันได้ หากไม่มีธุรกรรมใหม่ให้ส่งซ้ำครบทั้งยอด เวลา และทุกรายการ ห้ามรีเซ็ตเมื่อข้ามวัน',
 'เปลี่ยนเฉพาะเงินที่เข้าหรือออกบัญชีนี้สำเร็จจริงในฉาก มีจำนวนชัดเจน ห้ามนับเงินสด ความตั้งใจ รายการล้มเหลว หรือเหตุการณ์ที่เคยนับแล้ว ห้ามหักจนติดลบ',
 'ยอดใหม่ = ยอดก่อนหน้า + เงินเข้าทั้งหมด − เงินออกทั้งหมด คิดตามลำดับเหตุการณ์เป็นสตางค์ แม้มีเกินสามรายการ แสดงเพียงสามรายการล่าสุดจากใหม่ไปเก่า',
 'ภายใน '+key('bank')+' ส่ง ['+key('bal')+':ยอดคงเหลือ] ตามด้วย 3 รหัส เลือก ['+key('txin')+':รายละเอียด|เวลา|จำนวน] หรือ ['+key('txout')+':รายละเอียด|เวลา|จำนวน] รหัสละ 3 ช่อง เวลา HH:MM จำนวนและยอดใช้เลขทศนิยม 2 ตำแหน่ง ไม่ใส่เครื่องหมายบวกหรือลบ',
 'รายการไม่ครบเติม ['+key('vacant')+'] จนครบ 3 ตำแหน่ง ห้ามสร้างธุรกรรมเอง ไม่เติมแท็กปิดให้รหัสวงเล็บเหลี่ยม ห้ามใส่ตัวคั่นในค่า'].join('\n');
 const css=[
 ['title','display:block;padding:6px 0;font-weight:700;color:'+accent],
 ['hero','display:block;border-radius:16px;background:linear-gradient(120deg,'+accent+'15,'+accent+'36);padding:13px;margin:8px 0'],
 ['caption','display:block;font-size:12px;opacity:0.85'],
 ['balance','display:block;font-size:21px;font-weight:700;color:'+accent+';font-variant-numeric:tabular-nums;overflow-wrap:anywhere'],
 ['line','display:flex;align-items:center;flex-wrap:wrap;gap:5px;padding:8px 0;border-bottom:1px solid '+accent+'25;font-size:13px'],
 ['desc','display:block;flex:1 1 100px;min-width:0;overflow-wrap:anywhere'],
 ['in','font-weight:700;color:'+(accent==='#ffcadf'?'#9befd4':'#12624e')],
 ['out','font-weight:700;color:'+accent]
 ].map(([id,style])=>'.'+p+'-cash'+id+'{'+style.split(';').join(' !important;')+' !important;}').join('');
 return {rules,css,sample,prompt,panel};
}
