import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack';
export const chats86=['กลุ่มเพื่อน','AI คู่กัด','แชทส่วนตัว'];
export const statuses86=['ตามฉาก','อ่านแล้วไม่ตอบ','ยังไม่เปิดอ่าน'];
export const voice86={name:'ชื่อ',self:'แทนตัวเอง',call:'เรียกเจ้าของเครื่อง',tone:'บุคลิกและน้ำเสียง',knows:'รู้เรื่องอะไรได้บ้าง'};
export type Speaker86=Record<keyof typeof voice86,string>;
export const speaker86=(name:string,tone:string,knows='เฉพาะในกลุ่ม',self='กู',call='มึง'):Speaker86=>({name,self,call,tone,knows});
export const off86={
 enabled:[false,false,false],group:'วิศวะปีสี่',tease:true,status:0,
 friends:[speaker86('จ๋าย','ตัวชง ชอบถามนำ'),speaker86('บอม','ใจดีแต่ชอบแซว'),speaker86('มะขาม','สายเกม พูดสั้น'),speaker86('ไผ่','สุขุม จับพิรุธเก่ง')],
 ai:speaker86('เพื่อนจำเป็น','กวนแต่หวังดี เตือนสติแบบเพื่อนสนิท','เฉพาะสิ่งที่เจ้าของเล่าในห้องนี้'),
 dm:speaker86('สไมล์','รุ่นน้องพูดสุภาพ','เฉพาะแชทนี้และสิ่งที่เห็นเอง','หนู','พี่')
};
export type Chat86=typeof off86;
export const full86={...off86,enabled:[true,true,true]};
export function chat86(p:string,s:Chat86,accent:string,owner:string){
 const panels:[string,string][]=[],rules:RubiiStylePackRegexRule[]=[];
 if(!s.enabled.some(Boolean))return {css:'',prompt:'',sample:'',panels,rules};
 const safe=(v:string)=>v.trim()&&!/[<>$|&"\[\]\r\n]|script/i.test(v);
 const lines=['แชทจำลองส่วนตัวของ '+(owner||'{{char}}')+' · ผู้เล่นอ่านได้ แต่ตัวละครอื่นไม่รู้เนื้อหาโดยอัตโนมัติ ห้ามเขียนแทน {{user}}',
 'รักษาเสียงและสรรพนามตามผู้พูด ห้ามย้ายความรู้ระหว่างห้อง ห้ามเดาเรื่องส่วนตัวที่ไม่เคยเห็นหรือได้รับแจ้ง',
 'ส่งห้องที่เปิดครบตามลำดับตัวอย่าง ทุกข้อความในวงเล็บเหลี่ยมมี 2 ช่อง เวลา HH:MM ตามเวลาในเรื่อง | ข้อความสั้นหนึ่งประโยค ไม่เติมแท็กปิดให้รหัสเหลี่ยม ห้ามมี | [ ] < > & หรือขึ้นบรรทัดใหม่ในค่า',
 'ถ้าไม่มีข้อความใหม่ให้คงข้อมูลและเวลาเดิม ไม่สร้างการตอบจากเจ้าของเครื่องขณะไม่สามารถพิมพ์ได้'];
 const span=(k:string,v:string)=>'<span class="'+p+'-chat'+k+'">'+v+'</span>';
 const sample:string[]=[];
 const profile=(v:Speaker86)=>{
  for(const k of Object.keys(voice86) as (keyof Speaker86)[])if(!safe(v[k]))throw Error('ตรวจช่อง '+voice86[k]+' ในแชท ต้องกรอกข้อความธรรมดาให้ครบ');
  return v.name+' · แทนตัวว่า '+v.self+' เรียกเจ้าของว่า '+v.call+' · '+v.tone+' · รู้ได้เฉพาะ '+v.knows;
 };
 function room(id:string,title:string,content:string){
  panels.push([id,'<div class="'+p+'-row"><details><summary class="'+p+'-sum">'+span('title',title+'　▾')+'</summary>'+span('thread','$1')+'</details></div>']);
  sample.push('<'+p+'_'+id+'>'+content+'</'+p+'_'+id+'>');
 }
 function msg(id:string,name:string,time:string,text:string,side='left'){
  const key=p+'_'+id;
  lines.push(key+' → '+name);
  const body=span('who',name+' · $1')+span('bubble','$2');
  rules.push({id:makeRubiiPackId(),target:'character',enabled:true,scope:'display',name:p+'-chat-'+id,
   expression:'/\\['+key+':([0-9]{2}:[0-9]{2})\\|([^|\\[\\]<>\\r\\n]+)\\]/g',
   replacement:span(side,body)});
  return '['+key+':'+time+'|'+text+']';
 }
 const me=owner||'เจ้าของเครื่อง';
 if(s.enabled[0]){
  if(!safe(s.group)||s.friends.length<1||s.friends.length>5)throw Error('ตั้งชื่อกลุ่มและเลือกเพื่อน 1–5 คน');
  if(new Set(s.friends.map(v=>v.name.trim().toLowerCase())).size!==s.friends.length)throw Error('ชื่อเพื่อนในกลุ่มซ้ำกัน');
  lines.push('กลุ่ม '+s.group+' · ให้แต่ละคนส่งหนึ่งข้อความตามลำดับ ปรับบทสนทนาตามฉาก ไม่วนมุกเดิม',
   s.tease?'แซวจากหลักฐานในกลุ่มหรือเรื่องที่เห็นจริงเท่านั้น ถ้าไม่มีให้คุยเรื่องทั่วไป':'คุยตามบุคลิก ไม่แซวเจ้าของเครื่อง',
   'ช่องเจ้าของให้ตอบตามบท ถ้าพิมพ์ไม่ได้ให้ใส่สถานะในวงเล็บแทน ไม่ถือว่าส่งข้อความ',...s.friends.map(profile));
  const demo=s.tease?['ส่งรูปกาแฟสองแก้วแต่เช้าเลยนะ','ร้านแถมอีกแล้วเหรอ','ขอพิกัดร้านหน่อย','อยากรู้ว่าซื้อให้ใครมากกว่า','รอฟังด้วยคน']:['วันนี้ประชุมกี่โมง','เก้าโมงเหมือนเดิม','เจอกันที่ตึก','เอาไฟล์มาด้วยนะ','รับทราบ'];
  room('crew','◌ '+s.group,s.friends.map((v,i)=>msg('pal'+(i+1),v.name,'05:1'+i,demo[i])).join('')+msg('mine',me,'05:16',s.tease?'(คว่ำมือถือไว้บนโต๊ะ)':'(ยังไม่เห็นข้อความ)','right'));
 }
 if(s.enabled[1]){
  lines.push('ห้องปรึกษา · '+profile(s.ai),'ถามตอบสองคู่ตามลำดับ เจ้าของถาม → AI ตอบ → เจ้าของถามต่อ → AI ตอบ จบด้วยโน้ตอาการหนึ่งบรรทัดที่ไม่ส่งให้ AI เห็น');
  room('advice','✧ '+s.ai.name,
   msg('ask1',me,'05:20','ซื้อมาเผื่อแต่บอกร้านแถม จะเชื่อไหม','right')+
   msg('ans1',s.ai.name,'05:20','ร้านแถมทุกวันแบบนี้ยังมีกำไรอยู่ไหม')+
   msg('ask2',me,'05:21','แล้วให้บอกว่าอะไร','right')+
   msg('ans2',s.ai.name,'05:21','บอกว่าซื้อมาให้ ลองดูสักครั้ง')+
   msg('aside','ไม่ได้ส่ง','05:22','พิมพ์คำขอบคุณแล้วลบทิ้ง','note'));
 }
 if(s.enabled[2]){
  if(!statuses86[s.status])throw Error('เลือกสถานะข้อความ');
  lines.push('ข้อความส่วนตัว · '+profile(s.dm),'สองข้อความจากผู้ส่งเดิม แล้วปิดด้วยสถานะฝั่งเจ้าของเครื่อง ไม่สร้างข้อความตอบในห้องนี้',
   s.status?'สถานะต้องเป็น '+statuses86[s.status]+' หากไม่สอดคล้องกับฉากให้ใช้ประวัติเดิม ไม่บังคับให้หยิบมือถือ':
   'เลือกสถานะตามเหตุการณ์จริง ยังไม่เปิดอ่าน / อ่านแล้วไม่ตอบ / ตอบแล้ว ห้ามนับร่างข้อความว่าเป็นการตอบ');
  room('private','✉ '+s.dm.name,msg('direct1',s.dm.name,'05:30','ตื่นหรือยัง')+msg('direct2',s.dm.name,'05:32','ฝากเอาเอกสารมาด้วยนะ')+msg('seen','สถานะ','05:33',statuses86[s.status||1],'note'));
 }
 const css=[
 ['title','display:block;padding:5px 0;color:'+accent+';font-weight:700'],
 ['thread','display:flex;flex-direction:column;gap:8px;padding:6px 0'],
 ['left','align-self:flex-start;max-width:88%'],['right','align-self:flex-end;max-width:88%;text-align:right'],
 ['who','display:block;font-size:12px;color:'+accent+';padding:2px 4px'],
 ['bubble','display:block;font-size:14px;text-align:left;overflow-wrap:anywhere;padding:8px 11px;background:'+accent+'15;border-radius:4px 16px 16px 16px'],
 ['note','align-self:center;text-align:center;font-size:12px;opacity:0.88']
 ].map(([k,v])=>'.'+p+'-chat'+k+'{'+v.split(';').join(' !important;')+' !important;}').join('')+
 '.'+p+'-chatright .'+p+'-chatbubble{background:'+accent+'30 !important;border-radius:16px 4px 16px 16px !important;}';
 return {rules,panels,css,prompt:lines.join('\n'),sample:sample.join('')};
}
