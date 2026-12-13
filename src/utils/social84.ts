import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack';
import {validImage} from './assets80';

export const sections84=['โพสต์ล่าสุด','สตอรี่','ความคิดเห็น','อัลบั้มส่วนตัว'];
export const frames84=['รูปโพสต์','รูปสตอรี่','อัลบั้ม 1','อัลบั้ม 2','อัลบั้ม 3'];
export const defaults84=['กาแฟสองแก้ว','ฝนตอนตีห้า','แก้วใบโปรด','ร่มที่ลืมไว้','ไฟหน้าห้อง'];
export const off84={enabled:[false,false,false,false],handle:'',photos:frames84.map(()=>''),labels:defaults84,live:false};
export type Social84=typeof off84;
export const full84={...off84,enabled:sections84.map(()=>true)};
export function social84(p:string,s:Social84,accent:string){
 const rules:RubiiStylePackRegexRule[]=[];
 if(!s.enabled.some(Boolean))return {rules,css:'',sample:'',prompt:''};
 const handle=s.handle.trim().replace(/^@/,'')||'my.diary';
 if(!/^[a-zA-Z0-9._]{1,30}$/.test(handle))throw Error('ชื่อบัญชีใช้ a–z ตัวเลข จุด หรือขีดล่าง ไม่เกิน 30 ตัว');
 const lines=['โซเชียลสมมติของ @'+handle+' · ส่งครบทุกรหัสในตัวอย่าง แม้ไม่มีเหตุการณ์ใหม่ ใช้บรรทัดเดียว ไม่เติมแท็กปิดให้รหัสวงเล็บเหลี่ยม ห้ามใช้ | [ ] < > & ในค่า ไม่เขียน URL หรือสร้างรูปเพิ่ม',
 'คนนอกรู้เฉพาะเรื่องที่เปิดเผย ห้ามเปิดข้อมูลส่วนตัวหรือเขียนแทนผู้เล่น ใช้ตัวเลขล้วนในช่องยอดและเวลา HH:MM ในช่องเวลา',
 s.live?'จำลองฟีดใหม่ทุกเทิร์นตามอารมณ์ปัจจุบัน ไม่ถือว่าเป็นเหตุการณ์จริงในเรื่อง':
 'เริ่มจากข้อมูลในเรื่องหรือจำลองข้อมูลก่อนเปิดฉากหนึ่งครั้ง จากนั้นคงเวลาและข้อความเดิมจนเจ้าของลงใหม่ คงยอดเดิมเมื่อไม่มีเหตุให้เปลี่ยน ห้ามลบรหัสเมื่อไม่มีการอัปเดต'];
 const cls=(k:string)=>p+'-soc'+k;
 const span=(k:string,v:string)=>'<span class="'+cls(k)+'">'+v+'</span>';
 function picture(i:number){
  const url=s.photos[i],label=s.labels[i].trim()||frames84[i];
  if(url&&!validImage(url))throw Error(frames84[i]+' · ใช้ URL ภาพ HTTPS ดิบ');
  if(/[<>$|&"\[\]\r\n]/.test(label))throw Error('คำอธิบายภาพต้องไม่มีเครื่องหมายพิเศษ');
  lines.push(frames84[i]+' · '+label+' · คงภาพนี้ไว้ ให้ข้อความสอดคล้องกับภาพ');
  return url?'<img class="'+cls(i===1?'story':i>1?'mini':'photo')+'" src="'+url+'" alt="'+label+'">':span(i>1?'tile':'art','✧　'+label);
 }
 const sample:string[]=[];
 function card(i:number,id:string,fields:string[],example:string[],hint:string,body:string){
  const key=p+'_ig'+id;
  const title=['♡','◉','✎','▧'][i]+'　'+sections84[i];
  const replacement='<div class="'+p+'-row"><details><summary class="'+p+'-sum">'+span('top',title+'　▾')+'</summary>'+span('card',body)+'</details></div>';
  const cell='([^|\\[\\]<>\\r\\n]+)';
  rules.push({id:makeRubiiPackId(),name:p+'-ig'+id,scope:'display',target:'character',enabled:true,
   expression:'/\\['+key+':'+fields.map(()=>cell).join('\\|')+'\\]/g',replacement});
  sample.push('['+key+':'+example.join('|')+']');
  lines.push(key+' · '+fields.join(' | ')+' · '+fields.length+' ช่อง ('+(fields.length-1)+' ขีด) · '+hint);
 }
 const header=span('meta','@'+handle+'　·　$1');
 if(s.enabled[0])card(0,'post',['เวลา','แคปชัน','ไลก์','เมนต์','แชร์'],['05:10','แก้วที่สอง ร้านแถมมา','148','19','2'],'แคปชันหนึ่งประโยค ไลก์ 80–400'+(s.enabled[2]?' จำนวนเมนต์รวมอย่างน้อย 2':''),
  header+picture(0)+span('text','$2')+span('meta','♡ $3　✎ $4　↗ $5'));
 if(s.enabled[1])card(1,'story',['เวลา','ข้อความบนสตอรี่','ยอดดู'],['05:24','ฝนยังไม่หยุดเลย','24'],'ข้อความสั้น ยอดดู 10–80 ห้ามเดาว่าผู้เล่นดูแล้ว',
  header+picture(1)+span('text','$2')+span('meta','◉　ดูแล้ว $3 ครั้ง'));
 if(s.enabled[2])card(2,'comments',['ชื่อคนแรก','ความคิดเห็นแรก','ชื่อคนสอง','ความคิดเห็นสอง'],['bomb.ie','ร้านไหนแถมทุกวันวะ','jai.k','ถามจริง รอใครอยู่'],'เปลี่ยนตัวอย่างความคิดเห็นทุกเทิร์น ใช้สองคนที่เห็นโพสต์สาธารณะเท่านั้น ไม่ซ้ำรอบก่อน'+(s.enabled[0]?' อิงโพสต์ข้างบน':' อิงโพสต์สาธารณะในเรื่อง'),
  span('text',span('meta','@$1')+'$2')+span('text',span('meta','@$3')+'$4'));
 if(s.enabled[3])card(3,'album',['คำบรรยายรูป 1','คำบรรยายรูป 2','คำบรรยายรูป 3'],['ยังวางที่เดิม','รอเอาไปคืน','ยังเปิดทิ้งไว้'],'สามรูปตามลำดับ ภาพละหนึ่งวลี อัปเดตความรู้สึกอย่างน้อยหนึ่งช่องทุกเทิร์น คนอื่นมองไม่เห็นอัลบั้มนี้',
  span('strip',[2,3,4].map(i=>span('item',picture(i)+'$'+(i-1))).join('')));
 const css=[
  ['top','display:block;font-weight:700;color:'+accent+';padding:5px 0'],
  ['card','display:block;padding:6px 0;font-size:13px;overflow-wrap:anywhere'],
  ['meta','display:block;font-weight:700;color:'+accent+';font-size:12px;padding:4px 0'],
  ['text','display:block;margin:6px 0'],
  ['photo','display:block;width:100%;max-height:260px;object-fit:cover;border-radius:14px'],
  ['story','display:block;width:100%;max-height:320px;object-fit:contain;border-radius:14px;background:'+accent+'12'],
  ['strip','display:flex;gap:6px'],['item','flex:1;min-width:0;font-size:12px'],
  ['mini','display:block;width:100%;height:78px;object-fit:cover;border-radius:10px;margin-bottom:5px'],
  ...['art','tile'].map(k=>[k,'display:flex;align-items:center;justify-content:center;text-align:center;min-height:'+(k==='art'?112:78)+'px;background:linear-gradient(135deg,'+accent+'12,'+accent+'38);border-radius:12px;color:'+accent+';margin-bottom:5px'])
 ].map(([k,v])=>'.'+cls(k)+'{'+v.split(';').join(' !important;')+' !important;}').join('');
 return {css,rules,sample:sample.join(''),prompt:lines.join('\n')};
}
