import {effects115,type Fx115} from './motion115'
export const modes116=['ทุกคำตอบ','เมื่อมีเหตุการณ์จริง','เมื่อย้ายสถานที่','เมื่อข้ามวัน','คงเดิมจนเปลี่ยน','สะสม','นับถอยหลัง','หมุนรายการล่าสุด','เมื่อเข้าเงื่อนไข','กำหนดเอง']
export const lengths116=['Lite','Balanced','Full','Cinematic']
export const style116=['ใช้วลีสั้นที่สุดต่อช่อง','กระชับ หนึ่งประโยคต่อช่องข้อความ','ให้รายละเอียดครบทุกช่องที่เลือก','เพิ่มรายละเอียดภาพ เสียง และบรรยากาศในช่องบรรยาย']
export type Policy116={mode:number,when:string,note:string,step:number,limit:number}
export type Studio116={fx:Record<string,Fx115>,rules:Record<string,Policy116>,length:number,paused:boolean,footer:boolean}
export const blank116=():Studio116=>({fx:{},rules:{},length:1,paused:false,footer:false})
export const default116=():Policy116=>({mode:0,when:'',note:'',step:1,limit:3})
export function validate116(v:Studio116){
 const within=(n:number,min:number,max:number)=>Number.isFinite(n)&&n>=min&&n<=max
 const index=(n:number,len:number)=>Number.isInteger(n)&&within(n,0,len-1)
 const map=(m:object)=>m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).every(k=>/^(?:box|open|[a-zA-Z0-9_]+|detail:[a-zA-Z0-9_]+)$/.test(k)&&!['__proto__','constructor','prototype'].includes(k))
 const safe=(s:string)=>typeof s==='string'&&s.length<=360&&!/[<>\r\n]/.test(s)
 if(!v||!index(v.length,4)||typeof v.paused!=='boolean'||typeof v.footer!=='boolean'||!map(v.fx)||!map(v.rules))throw Error('ตรวจการตั้งค่า V116')
 for(const f of Object.values(v.fx))if(!f||!index(f.id,effects115.length)||!within(f.speed,.2,10)||!within(f.delay,0,10)||!index(f.power-1,5))throw Error('ตรวจแอนิเมชัน')
 for(const r of Object.values(v.rules))if(!r||!index(r.mode,10)||!safe(r.when)||!safe(r.note)||!index(r.limit-1,10)||!index(r.step-1,100))throw Error('ตรวจกฎรายชิ้น')
}
export function instruction116(r:Policy116){
 const act=['ปรับตามฉากทุกคำตอบ','เปลี่ยนเฉพาะเมื่อเกิดเหตุจริง','เปลี่ยนเฉพาะเมื่อย้ายสถานที่','ปรับเมื่อวันที่เปลี่ยน','คงค่าเดิมจนมีหลักฐานเปลี่ยน','บวกจากค่าล่าสุดครั้งละ '+r.step,'ลดจากค่าล่าสุดครั้งละ '+r.step+' ต่ำสุด 0','เพิ่มข้อมูลใหม่ไว้หน้า เก็บล่าสุด '+r.limit+' รายการในช่องเดิม','เมื่อไม่เข้าเงื่อนไขให้ใช้ — ในช่องข้อความ คงค่าตัวเลข','ทำตามคำสั่งเฉพาะชิ้น'][r.mode]
 return act+(r.when?' เมื่อ '+r.when:'')+' · '+r.note+' คงชนิดข้อมูล จำนวนช่องและขอบเขตเดิมเสมอ'
}
