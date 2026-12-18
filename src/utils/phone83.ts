import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack';

export const apps83=[
 {id:'search',icon:'⌕',name:'ประวัติค้นหา',fields:['คำค้นล่าสุด','เวลา','คำค้นก่อนหน้า','เวลา','คำค้นเก่าสุด','เวลา'],example:['ทำยังไงให้ดูเหมือนไม่ได้รอ','05:37','ร้านโจ๊กเปิดตีห้า','05:10','ฝนหยุดกี่โมง','04:52'],instruction:'แสดง 3 รายการใหม่ไปเก่า ค้นจริงจึงเลื่อนรายการและตัดรายการเก่าสุด ห้ามเปลี่ยนเวลาของรายการเดิม'},
 {id:'notes',icon:'✎',name:'โน้ตลับ',fields:['หัวข้อ','รายการแรก','รายการสอง','รายการสาม'],example:['ก่อนออกจากห้อง','เก็บแก้วกาแฟ','เอาร่มไปคืน','อย่าลืมซื้อยาด้วย'],instruction:'ใช้รายการส่วนตัวที่เกี่ยวกับฉาก รายการละหนึ่งวลี เปลี่ยนเฉพาะเมื่อมีเหตุให้แก้โน้ต'},
 {id:'journal',icon:'☾',name:'ไดอารี่ล็อก',fields:['เวลา','บันทึก','ประโยคปิดท้าย'],example:['05:39','เมื่อกี้ได้ยินเสียงลิฟต์เลยเดินไปดูอีกแล้ว กลับมาเจอกาแฟเย็นหมดทั้งสองแก้ว','ถ้าไม่ได้รอ แล้วชงเผื่อใคร'],instruction:'มุมมองเจ้าของเครื่อง ใช้เสียงในใจ 1–2 ประโยคและประโยคทิ้งท้ายสั้น ๆ ไม่บรรยายความคิดผู้เล่น'},
 {id:'unsent',icon:'✉',name:'ข้อความค้างส่ง',fields:['ผู้รับ','เวลา','ร่างข้อความ'],example:['{{user}}','05:41','ถ้ายังไม่ได้ขึ้นรถ เดี๋ยวไปรับ'],instruction:'หนึ่งร่างถึงผู้รับที่สัมพันธ์กับฉาก ยาวไม่เกินสองประโยค ผู้รับยังไม่เห็น ห้ามใช้เป็นเหตุให้เกิดการตอบกลับ'}
];
export type Phone83={device?:import("./device111").Device111;show111?:boolean;ids:string[];live:boolean};
export const off83:Phone83={ids:[],live:false};
export const full83:Phone83={ids:apps83.map(x=>x.id),live:false};
export function phone83(prefix:string,options:Phone83,accent:string,app?:(index:number,name:string,body:string)=>string){
 const rules:RubiiStylePackRegexRule[]=[];
 const apps=apps83.filter(a=>options.ids.includes(a.id));
 if(!apps.length)return {rules,css:'',sample:'',prompt:''};
 const c=(name:string)=>prefix+'-'+name;
 const span=(name:string,body:string)=>'<span class="'+c(name)+'">'+body+'</span>';
 const pair=(n:number)=>span('phline',span('phtext','$'+n)+span('phtime','$'+(n+1)));
 const fragments={
  search:[1,3,5].map(pair).join(''),
  notes:span('phname','$1')+[2,3,4].map(n=>span('phline','○　$'+n)).join(''),
  journal:span('phtime','$1')+span('phtext','$2')+span('phquote','♡　$3'),
  unsent:pair(1)+span('phquote','$3')+span('phtime','ยังไม่ได้ส่ง')
 };
 const prompt=['มือถือสมมติของตัวละคร · เฉพาะผู้อ่านเห็น การเปิดดูไม่ทำให้คนในฉากรู้ข้อมูล',
 options.live?'สร้างภาพจำลองสิ่งที่อยากค้น อยากจด หรืออยากพิมพ์ตามฉากใหม่ทุกครั้ง เป็นเพียงจินตนาการ ห้ามถือว่าเกิดขึ้นจริง':
 'ใช้ข้อมูลล่าสุดของเจ้าของเครื่อง เมื่อไม่มีการใช้งานให้ส่งข้อมูลเดิมครบทุกช่อง รวมเวลาเดิมด้วย ถ้ายังไม่ทราบให้ใส่ — ในช่องนั้น',
 'ส่งบรรทัดเดียวตามตัวอย่าง ไม่ปิดรหัสวงเล็บเหลี่ยม ห้ามใส่เครื่องหมาย | [ ] < > & หรือขึ้นบรรทัดใหม่ภายในค่า เวลาเป็น HH:MM'];
 const sample=apps.map(a=>{
  const key=prefix+'_ph'+a.id;
  const body=fragments[a.id as keyof typeof fragments];
  const title=span('phicon',a.icon)+span('phtext',a.name)+' ▾';
  const replacement=app?app(apps83.indexOf(a),a.name,span('phbody',body)):'<div class="'+c('row')+'"><details><summary class="'+c('sum')+'">'+span('head',title)+'</summary>'+span('phbody',body)+'</details></div>';
  const cell='([^|\\[\\]<>\\r\\n]+)';
  rules.push({id:makeRubiiPackId(),name:c('ph'+a.id),target:'character',scope:'display',enabled:true,
   expression:'/\\['+key+':'+a.fields.map(()=>cell).join('\\|')+'\\]/g',replacement});
  const instruction=options.live&&a.id==='search'?'จำลองคำค้น 3 รายการ ใหม่ไปเก่า':options.live&&a.id==='notes'?'จำลองรายการที่อยากจด 3 ข้อ ข้อละหนึ่งวลี':a.instruction;
  prompt.push(key+' · '+a.fields.join(' | ')+' · '+a.fields.length+' ช่อง ('+(a.fields.length-1)+' ขีด) · '+instruction);
  return '['+key+':'+a.example.join('|')+']';
 }).join('');
 const css=[
 ['phicon','display:flex;align-items:center;justify-content:center;border-radius:11px;width:32px;height:32px;background:'+accent+'20;font-size:20px;flex-shrink:0'],
 ['phbody','display:block;padding:7px 3px 3px'],
 ['phline','display:flex;align-items:baseline;gap:8px;padding:6px 0;border-bottom:1px solid '+accent+'22'],
 ['phtext','display:block;flex:1;min-width:0;overflow-wrap:anywhere'],
 ['phtime','display:block;font-size:12px;color:'+accent+';text-align:right'],
 ['phname','display:block;color:'+accent+';font-weight:700'],
 ['phquote','display:block;padding:9px 12px;border-radius:14px 14px 4px 14px;background:'+accent+'18;margin:7px 0']
 ].map(([name,style])=>'.'+c(name)+'{'+style.split(';').join(' !important;')+' !important;}').join('');
 return {rules,css,sample,prompt:prompt.join('\n')};
}
