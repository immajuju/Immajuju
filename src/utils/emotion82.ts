import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack';
import {build109,type Gauge109} from './gauge109'
import {validImage} from './assets80';
import {presets,rule,profileText,type Rule} from './profile79';
export const gauges82=[presets[0],presets[1],rule('ความหวั่นไหว','35','เพิ่มเมื่อมีช่วงใกล้ชิด ลดเมื่อเว้นระยะ'),rule('ความไว้ใจ','50','เพิ่มเมื่อรักษาสัญญา ลดเมื่อผิดคำพูด'),presets[2]];
export type Board={gauges:Gauge109[];primary:number;photos:string[]};
export const empty82:Board={gauges:[],primary:0,photos:['','','']};
export const bands=['เบา · 0–33','กลาง · 34–66','สูง · 67–100'];
const patterns=['[0-9]|[12][0-9]|3[0-3]','3[4-9]|[45][0-9]|6[0-6]','6[7-9]|[789][0-9]|100'];
export function emotion82(p:string,b:Board,accent:string){
 const rules:RubiiStylePackRegexRule[]=[];
 if(!b.gauges.length)return {rules,sample:'',prompt:'',css:''};
 if(!b.gauges[b.primary]||b.photos.length!==3)throw Error('ตรวจจำนวนเกจและเกจหลัก');
 if(b.photos.some(x=>x&&!validImage(x)))throw Error('ตรวจลิงก์จิบิ ใช้ HTTPS แบบลิงก์ดิบ');
 if(new Set(b.gauges.map(x=>x.title.trim())).size!==b.gauges.length)throw Error('ตั้งชื่อเกจแต่ละชิ้นให้ต่างกัน')
 const normalized:Gauge109[]=b.gauges.map(g=>{
  if(g.detail)return g
  if(![g.start,g.up,g.down].every(x=>/^(?:100|[1-9]?[0-9])$/.test(x)))throw Error('ใช้เลขเต็ม 0–100 ไม่มีศูนย์นำหน้า');
  if(/[<>$|&"\[\]\r\n]/.test(g.title+g.when))throw Error('ชื่อเกจและเงื่อนไขต้องไม่มีเครื่องหมายพิเศษ');
  return {...rule(g.title,g.start,g.when),up:g.up,down:g.down};
 });
 const continuity=profileText({},normalized.filter(x=>!x.detail));
 const lines=['เกจท้ายฉาก · ส่งทุกเกจครั้งเดียวในกล่อง ใช้เลขเต็ม 0–100 ไม่มีศูนย์นำหน้า ไม่เติม % หรือแท็กปิดให้รหัสวงเล็บเหลี่ยม',
 normalized.some(x=>!x.detail)?'สำหรับเกจพื้นฐาน ต่อจากเลขในคำตอบตัวละครล่าสุด ใช้ค่าเริ่มต้นเมื่อไม่มีประวัติเท่านั้น คงเดิมเมื่อไม่มีเหตุ ปรับครั้งเดียวต่อเหตุการณ์ ไม่เกินเพดานต่อรอบ และจำกัดผลลัพธ์ในช่วงเสมอ':'',continuity];
 let css='.'+p+'-meter{display:flex !important;align-items:center !important;gap:9px !important;margin:10px 0 !important;}.'+p+'-data{flex:1 !important;min-width:0 !important;}.'+p+'-score{display:flex !important;justify-content:space-between !important;gap:6px !important;color:'+accent+' !important;font-size:13px !important;}.'+p+'-track{display:block !important;background:'+accent+'24 !important;height:7px !important;border-radius:10px !important;margin-top:4px !important;}.'+p+'-fill{display:block !important;background:linear-gradient(90deg,'+accent+'aa,'+accent+') !important;height:7px !important;border-radius:10px !important;}';
 const sample=normalized.map((g,i)=>{
  const key=p+'_g'+(i+1);
  if(g.detail){
   const result=build109(g,p,key,p+'-meter'+(i+1),accent,i===b.primary?b.photos:[])
   rules.push(...result.rules);lines.push(result.prompt)
   if(!css.includes('.'+p+'-score109{'))css+=result.css
   return result.sample
  }
  lines.push(key+' · '+g.title);
  const pictures=i===b.primary&&b.photos.some(Boolean);
  const ranges=pictures?patterns:['100|[1-9]?[0-9]'];
  ranges.forEach((range,j)=>{
   const url=pictures?b.photos[j]:'';
   const pic=url?'<img class="'+p+'-pic" src="'+url+'" alt="">':'';
   rules.push({id:makeRubiiPackId(),name:p+'-meter'+(i+1)+'-'+j,enabled:true,target:'character',scope:'display',
    expression:'/\\['+key+':('+range+')\\]/g',
    replacement:'<span class="'+p+'-meter">'+pic+'<span class="'+p+'-data"><span class="'+p+'-score"><span>'+g.title.trim()+'</span><span>$1%</span></span><span class="'+p+'-track"><span class="'+p+'-fill" style="width:$1% !important;"></span></span></span></span>'});
  });
  return '['+key+':'+g.start+']';
 }).join('');
 return {rules,css,sample,prompt:lines.join('\n')};
}
