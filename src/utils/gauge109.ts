import {rule,type Rule} from './profile79'
import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack'
export type Level109={from:string,label:string}
export type Options109={rise:string,fall:string,reason:boolean,remember:boolean,levels:Level109[],color:string,style:'soft'|'thin'|'block',extra:string}
export type Gauge109=Rule&{detail?:Options109}
export const defaults109:Options109={rise:'',fall:'',reason:true,remember:true,color:'',style:'soft',extra:'',levels:[]}
export const relations109=['คนแปลกหน้า','คนรู้จัก','เริ่มสนิท','คนสำคัญ','ผูกพันลึกซึ้ง'].map((label,i)=>({label,from:String(i*20)}))
const library=[
 ['ความสัมพันธ์','40','เปิดใจหรือใช้เวลาด้วยกัน','ทำลายความเชื่อใจ'],
 ['เกราะอีโก้','95','ถูกท้าทายหรือเสียหน้า','กลัวสูญเสียผู้เล่นจริง'],
 ['ความไว้ใจ','30','รักษาสัญญา','โกหกหรือผิดนัด'],
 ['ความหึงหวง','10','เห็นคนอื่นเข้ามาจีบ','ได้รับคำอธิบายที่เชื่อถือได้'],
 ['ความเสียอาการ','5','ถูกชมตรง ๆ','ตั้งสติได้'],
 ['ความคิดถึง','25','ห่างกันนาน','ได้พบกัน'],
 ['ความสบายใจ','45','ได้รับการรับฟัง','ถูกกดดัน'],
 ['ความปากแข็ง','90','ถูกจับพิรุธ','ยอมพูดตรง ๆ'],
 ['ความโบ้','0','ยอมง้อด้วยการกระทำ','รักษาฟอร์มสำเร็จ'],
 ['ความสงสัย','10','พบเบาะแส','ตรวจสอบจนเข้าใจ'],
 ['ความกล้า','30','ได้รับกำลังใจ','ลังเลเพราะกลัวพลาด'],
 ['ความลับใกล้แตก','5','มีหลักฐานใหม่','คลี่คลายข้อสงสัย'],
 ['ความอดทน','80','ได้พัก','ถูกยั่วยุ'],
 ['ความหวั่นไหวในใจ','20','เกิดช่วงใกล้ชิด','ถูกปฏิเสธ'],
 ['ความผูกพัน','15','ร่วมผ่านเรื่องยาก','ห่างเหินต่อเนื่อง'],
 ['ความรู้สึกผิด','0','รู้ว่าทำให้อีกฝ่ายเสียใจ','ได้ขอโทษและแก้ไข'],
 ['ความปลอดภัย','45','มั่นใจว่าพื้นที่นี้ปลอดภัย','รู้สึกไม่ปลอดภัย'],
 ['ความอ้อน','5','ได้รับความใส่ใจ','ถูกเมิน'],
 ['แรงดึงดูด','20','พบสิ่งที่ชื่นชอบ','พบพฤติกรรมที่รับไม่ได้'],
 ['ความกังวล','25','สถานการณ์ไม่แน่นอน','ปัญหาได้รับการแก้ไข']
]
export const presets109:Gauge109[]=library.map(([title,start,rise,fall],i)=>({...rule(title,start),detail:{...defaults109,rise,fall,levels:i?[]:relations109}}))
export const integer109=(s:string)=>typeof s==='string'&&/^(?:100|[1-9]?[0-9])$/.test(s)
const safe=(x:string)=>typeof x==='string'&&!/[<>&"'$|\[\]\r\n]/.test(x)&&!/script/i.test(x)
export function validate109(g:Gauge109){
 const d=g.detail
 if(!d||![g.title,g.when,d.rise,d.fall,d.extra].every(safe)||!g.title.trim())throw Error('ตรวจชื่อเกจและเงื่อนไข ใช้ข้อความธรรมดาบรรทัดเดียว')
 if(![g.min,g.max,g.start,g.up,g.down].every(integer109)||+g.min>=+g.max||+g.start<+g.min||+g.start>+g.max)throw Error(g.title+' · ใช้เลขเต็ม 0–100 โดยค่าต่ำสุด < ค่าสูงสุด และค่าเริ่มต้นอยู่ในช่วง')
 if(typeof d.color!=='string'||d.color&&!/^#[a-f\d]{6}$/i.test(d.color)||!['soft','thin','block'].includes(d.style)||typeof d.remember!=='boolean'||typeof d.reason!=='boolean'||!Array.isArray(d.levels))throw Error('ตรวจรูปแบบเกจ')
 const names=new Set<string>()
 for(const [i,l] of d.levels.entries()){
  if(!integer109(l.from)||+l.from>+g.max||(i?+l.from<=+d.levels[i-1].from:+l.from!==+g.min)||!safe(l.label)||!l.label.trim()||names.has(l.label.trim()))throw Error(g.title+' · เริ่มระดับแรกที่ '+g.min+' และเรียงคะแนนจากน้อยไปมาก ชื่อระดับต้องไม่ซ้ำ')
  names.add(l.label.trim())
 }
}
export function level109(g:Gauge109,n:number){
 return g.detail?.levels.filter(x=>+x.from<=n).at(-1)?.label||''
}
export function step109(g:Gauge109,previous:number,request:number){
 const before=g.detail&&!g.detail.remember?+g.start:previous
 const value=Math.max(g.detail?+g.min:0,Math.min(g.detail?+g.max:100,before+Math.max(-Number(g.down),Math.min(+g.up,request))))
 return {before,value,delta:value-before,level:level109(g,value)}
}
export function value109(g:Gauge109,v:number,delta=0,why='ค่าเริ่มต้น'){
 return String(v)+(g.detail?.reason?'|'+(delta>0?'+':'')+delta+'|'+why:'')
}
export function prompt109(g:Gauge109,key:string){
 const d=g.detail!
 return [g.title+' · ['+key+':คะแนน'+(d.reason?'|ผลต่าง|เหตุผล':'')+'] เริ่ม '+g.start+' ช่วง '+g.min+'–'+g.max+' เป็นจำนวนเต็ม ไม่เติม % ไม่เติมศูนย์นำหน้า',
 d.remember?'อ้างคะแนนล่าสุดของเกจนี้ในคำตอบก่อนหน้า ถ้าไม่มีจึงใช้ค่าเริ่มต้น':'เริ่มคำนวณจากค่าเริ่มต้นใหม่ทุกคำตอบ',
 'เพิ่มไม่เกิน '+g.up+' เมื่อ'+(d.rise||'มีเหตุสนับสนุน')+' ลดไม่เกิน '+g.down+' เมื่อ'+(d.fall||'มีเหตุขัดแย้ง')+' ต่อรอบ นับเหตุจริงครั้งเดียว ไม่มีเหตุให้คงค่าฐาน',
 g.when,d.levels.map(l=>l.from+' ขึ้นไป '+l.label).join(' / '),
 d.reason?'ผลต่างคือคะแนนใหม่ลบค่าฐานหลังจำกัดช่วงแล้ว ใช้ +N หรือ -N หรือ 0 อธิบายเหตุสั้น ๆ ห้ามใส่ | หรือวงเล็บเหลี่ยมในเหตุผล':'',d.extra].filter(Boolean).join(' · ')
}
// Form disjoint decimal alternatives, never capture leading zeroes.
function range(lo:number,hi:number){
 const out:string[]=[]
 while(lo<=hi){
  const end=Math.min(hi,lo===100?100:lo+9-lo%10)
  out.push(lo===end?String(lo):(lo<10?'':String(Math.floor(lo/10)))+'['+lo%10+'-'+end%10+']')
  lo=end+1
 }
 return out.join('|')
}
export function build109(g:Gauge109,p:string,key:string,name:string,accent:string,photos:string[]=[]){
 validate109(g)
 const d=g.detail!,c=d.color||accent,h=d.style==='thin'?4:d.style==='block'?12:8
 const cls=p+'-score109',radius=d.style==='block'?0:12
 const css='.'+cls+'{display:block !important;width:100% !important;min-width:0 !important;box-sizing:border-box !important;padding:8px !important;overflow-wrap:anywhere !important;}.'+cls+'-row{display:flex !important;align-items:center !important;gap:8px !important;}.'+cls+'-body{display:block !important;flex:1 !important;min-width:0 !important;}.'+cls+'-head{display:flex !important;justify-content:space-between !important;gap:6px !important;flex-wrap:wrap !important;font-weight:700 !important;}.'+cls+'-note{display:block !important;font-size:12px !important;margin-top:4px !important;}.'+cls+'-photo{width:58px !important;max-width:30% !important;height:auto !important;object-fit:contain !important;}'
 const points=[...new Set([+g.min,...d.levels.map(x=>+x.from),...(photos.some(Boolean)?[34,67]:[])])].filter(x=>x>=+g.min&&x<=+g.max).sort((a,b)=>a-b)
 const capped=(limit:number,sign:string)=>limit?'|'+sign+'(?:'+range(1,limit)+')':''
 const change='(0'+capped(+g.up,'\\+')+capped(+g.down,'-')+')'
 const rules:RubiiStylePackRegexRule[]=points.map((lo,i)=>{
  const hi=(points[i+1]??(+g.max+1))-1,label=level109(g,lo),url=photos[lo<34?0:lo<67?1:2]
  const pic=url?'<img class="'+cls+'-photo" src="'+url+'" alt="">':''
  const bar='display:block !important;height:'+h+'px !important;border-radius:'+radius+'px !important;'
  const ink=d.style==='soft'?'linear-gradient(90deg,'+c+'88,'+c+')':c
  const replacement='<span class="'+cls+'"><span class="'+cls+'-row">'+pic+'<span class="'+cls+'-body"><span class="'+cls+'-head"><span class="'+p+'-lbl">'+g.title+'</span><span>$1%</span></span><span style="'+bar+'background:'+c+'26 !important;margin-top:5px !important;"><span style="'+bar+'background:'+ink+' !important;width:$1% !important;"></span></span>'+(label?'<span class="'+cls+'-note">♡ '+label+'</span>':'')+(d.reason?'<span class="'+cls+'-note">$2 · $3</span>':'')+'</span></span></span>'
  return {id:makeRubiiPackId(),name:name+'-'+i,enabled:true,target:'character',scope:'display',expression:'/\\['+key+':('+range(lo,hi)+')'+(d.reason?'\\|'+change+'\\|([^|\\[\\]<>\\r\\n]+)':'')+'\\]/g',replacement}
 })
 const sample='['+key+':'+value109(g,+g.start)+']'
 return {css,rules,prompt:prompt109(g,key),sample}
}
