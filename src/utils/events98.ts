import {makeRubiiPackId,type RubiiStylePackV1} from './rubiiStylePack';
import {checkRubii,readPack} from './vaultPack';
import {paint103,paper103,photo103} from './paper103';
export const presets98=[
 ['🏆','ความสำเร็จ','คนแรกที่ไว้ใจ','ตัวละครเล่าความจริงด้วยตัวเอง','ตราดาวดวงแรก','ความไว้ใจเพิ่มขึ้นหนึ่งขั้น'],
 ['💌','จดหมายลับ','จดหมายที่ไม่ได้ส่ง','เปิดลิ้นชักโต๊ะเขียนหนังสือ','จดหมายฉบับแรก','วันนั้นฉันไปที่สถานีจริง ๆ'],
 ['🎁','ของขวัญ','กุญแจสำรอง','ตัวละครยื่นของให้ผู้เล่นจริง','กุญแจทองเหลือง','มีตัวเลข 1907 สลักไว้'],
 ['🔐','ความลับ','เบื้องหลังรหัสประตู','พบสมุดบันทึกหน้าสุดท้าย','เบาะแสใหม่','รหัสนั้นคือวันที่พบกันครั้งแรก'],
 ['📱','แจ้งเตือน','ข้อความที่รออยู่','มีข้อความใหม่เข้ามาในโทรศัพท์','แจ้งเตือน','พรุ่งนี้เจอกันที่เดิมได้ไหม'],
 ['♡','ความสัมพันธ์','มากกว่าเพื่อน','ทั้งสองตกลงเปลี่ยนสถานะอย่างชัดเจน','สถานะใหม่','เริ่มต้นความสัมพันธ์'],
 ['📷','ภาพความทรงจำ','รูปจากวันฝนตก','เปิดอัลบั้มภาพเก่า','ปลดล็อกภาพ','ภาพถ่ายคู่ที่ชานชาลา'],
 ['⏳','ภารกิจนับถอยหลัง','ก่อนรถเที่ยวสุดท้าย','นำตั๋วมาคืนก่อนหมดเวลา','ตั๋วเที่ยวกลับ','ยังเหลือที่นั่งข้างกัน'],
 ['🌙','การ์ดเฉพาะฉาก','คืนฝนดาวตก','ทั้งคู่กำลังดูดาวบนดาดฟ้า','บรรยากาศ','ดาวดวงหนึ่งพาดผ่านท้องฟ้า'],
 ['🗝','เส้นเรื่องพิเศษ','เส้นทางที่ซ่อนอยู่','พบแผนที่และไขประตูสำเร็จ','เส้นเรื่องใหม่','ประตูพาไปยังเรือนกระจกหลังเก่า']
];
export const skins98=[['จดหมายกุหลาบ','#fff3f6','#733456','#b1446c'],['ไข่มุกลาเวนเดอร์','#f1edff','#483e73','#7455aa'],['ชาเขียว','#eafbf2','#214f43','#296c57'],['พลัมยามค่ำ','#372640','#fff0fa','#ffbade']];
export const gates98=['ตามเหตุการณ์','คะแนนถึงเกณฑ์','ตรงเลขรอบของชุด','ภายในกำหนด'];
export function preset98(i:number){
 const [,kind,name,trigger,reward,body]=presets98[i];
 return {i,kind,name,trigger,reward,body,prefix:'ev'+(i+1),gate:i===7?3:0,limit:i===7?3:4,metric:'ความไว้ใจ',start:i===7?'ได้รับภารกิจ':'เข้าฉากที่เกี่ยวข้อง',cancel:'ภารกิจถูกยกเลิกโดยผู้มอบ',once:![4,8].includes(i),fold:[1,3,6,9].includes(i),skin:-1,look:i%4,paper:paper103(i%4,true),image:'',enabled:false};
}
export type Event98=ReturnType<typeof preset98>;
export const initial98={started:false,matched:false,cancelled:false,claimed:false,value:1};
export function evaluate98(s:Event98,f:typeof initial98){
 if(!s.enabled)return 'ยังไม่เปิดใช้';
 if(s.once&&f.claimed)return 'รับไปแล้ว';
 if(f.cancelled)return 'ยกเลิกแล้ว';
 if(!f.started)return 'ยังไม่เริ่ม';
 if(s.gate===3&&f.value>s.limit)return 'หมดเวลา';
 if(s.gate&&(!Number.isInteger(f.value)||f.value<(s.gate===1?0:1)))return 'ตรวจค่าที่ใช้ซ้อม';
 if(!f.matched)return 'รอเหตุการณ์';
 if(s.gate===1&&f.value<s.limit)return 'คะแนนยังไม่ถึง';
 if(s.gate===2&&f.value!==s.limit)return 'ยังไม่ตรงรอบ';
 return 'ปลดล็อก';
}
export function event98(s:Event98):RubiiStylePackV1{
 const p=s.prefix;
 if(!s.enabled)throw Error('เปิดใช้การ์ดก่อนส่งออก');
 if(!/^[a-z][a-z0-9]{1,9}$/.test(p))throw Error('Prefix ต้องเป็นตัวเล็กหรือตัวเลข 2–10 ตัว เริ่มด้วยตัวอักษร');
 if(!Number.isInteger(s.limit)||s.limit<1||s.limit>(s.gate===2?8:100))throw Error('ตรวจเกณฑ์ตัวเลขอีกครั้ง');
 for(const x of [s.name,s.reward,s.body,s.trigger,s.start,s.cancel,...(s.gate===1?[s.metric]:[])])
  if(!x.trim()||/[<>&|\[\]$"\r\n]/.test(x)||x.length>180)throw Error('กรอกข้อความธรรมดาให้ครบ ไม่ใส่แท็ก เครื่องหมายคั่น หรือขึ้นบรรทัดใหม่');
 if(s.image&&(!/^https:\/\/[a-z0-9.-]+\/[a-z0-9_./%~-]+$/i.test(s.image)||s.image.length>500))throw Error('ใช้ URL ภาพ HTTPS โดยตรง ไม่มีพารามิเตอร์');
 const {bg,ink,accent}=s.paper;
 const mark=presets98[s.i][0];
 const gate=['',s.metric+' อย่างน้อย '+s.limit,'เลขรอบของชุดเท่ากับ '+s.limit,'ภายใน '+s.limit+' คำตอบตัวละครนับตั้งแต่เริ่ม โดยรอบเริ่มคือ 1'][s.gate];
 const tag=p+'_event';
 const sample='<'+tag+'>'+s.body.trim()+'</'+tag+'>';
 const title=mark+' '+s.name.trim();
 const art=photo103(p,s.image);const inside=(s.paper.position===0?art:'')+'<span class="'+p+'-prize">'+s.reward+'</span><span class="'+p+'-text">$1</span>'+(s.paper.position===1?art:'');
 const html=s.fold?'<details class="'+p+'-box"><summary>'+title+' ▾</summary>'+inside+'</details>':'<span class="'+p+'-box"><span>'+title+'</span>'+inside+'</span>';
 const css=paint103(p,s.paper,('.zz-init{display:none !important;}.zz-box br{display:none !important;}.zz-box p{margin:0 !important;padding:0 !important;display:inline !important;}.zz-ghost{display:none !important;}.zz-box{display:block !important;background:'+bg+' !important;color:'+ink+' !important;border:1px solid '+accent+'66;border-radius:20px;padding:14px 16px;margin:10px auto;box-shadow:0 5px 14px '+accent+'22;font-size:16px;font-weight:700;line-height:1.7;overflow-wrap:anywhere;}.zz-box summary{cursor:pointer;}.zz-prize{display:block;margin:8px 0 4px;color:'+accent+' !important;font-size:13px;letter-spacing:1px;}.zz-text{display:block;font-size:15px;font-weight:400;}.zz-photo{display:block;max-width:100%;height:auto;margin:9px auto;border-radius:14px;}').replaceAll('.zz-','.'+p+'-'));
 const prompt=['EVENT · '+s.kind+' · '+s.name,'การ์ดทางเลือก '+tag+' ตรวจจากเหตุการณ์จริงในรอบปัจจุบันเท่านั้น ห้ามสร้างเหตุการณ์หรือสวมบทผู้เล่นเพื่อให้ผ่าน',
 'เริ่มเมื่อ '+s.start+' หาก '+s.cancel+' ให้ยกเลิกและงดการ์ด การยกเลิกสำคัญกว่าเงื่อนไขสำเร็จ',
 'เมื่อเริ่มแล้ว ต้องเกิด '+s.trigger+(gate?' และ '+gate:'')+' จึงส่งการ์ด หากข้อมูลไม่พอ เป็นแค่ความคิด แผน หรือย้อนอดีต ให้งดทั้งบล็อก',
 s.gate===3?'เมื่อเกินกำหนดให้ถือว่าหมดเวลา ห้ามมอบรางวัล':'',
 s.once?'ส่งครั้งเดียวต่อเรื่อง ตรวจคำตอบตัวละครที่เก็บไว้ หากพบ '+tag+' แล้วห้ามให้ซ้ำ การย้อนเล่าหรือแก้คำตอบเดิมไม่เพิ่มรางวัล':'ส่งได้อีกเมื่อเข้าเงื่อนไขจริง ไม่เกินหนึ่งครั้งต่อคำตอบ',
 'เมื่อผ่าน ให้แสดง '+s.reward+' หลังบทบรรยาย ก่อนท้ายฉากและสรุป ใช้บรรทัดเดียวตามนี้ ห้ามคัดลอกไปไว้ในกล่องอื่น',sample].filter(Boolean).join('\n');
 const pack=readPack({format:'rubii-style-pack',version:1,name:s.name,by:'immajuju',intro:'Event Studio · '+s.kind,tags:[{id:makeRubiiPackId(),name:tag,html,target:'character'}],regex_rules:[],sample,prompt,css});
 checkRubii(pack);return pack;
}
