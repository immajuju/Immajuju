import {combine,readPack,checkRubii,type Piece} from './vaultPack'
import {scene93} from './scene93'
import {settings,type Settings} from './masterPrompt'
import {fresh} from './dialogProject'
import {makeScene} from './dialogStudio'
import {sound91,start91} from './sound91'
import {event98,preset98} from './events98'
import {memory92,default92} from './memory92'
import {buildRubiiStylePackV1,type RubiiStylePackV1 as Pack} from './rubiiStylePack'
export const roles119=['Header','Dialog','Sound','Event','Footer','Memory'] as const
export type Role119=typeof roles119[number]
export const slots119={Header:'status',Dialog:'dialog',Sound:'dialog',Event:'event',Footer:'footer',Memory:'summary'} as const
export const isFooter119=(pack:Pack)=>pack.prompt.includes('เขียนเนื้อเรื่องก่อน จากนั้นเว้นบรรทัดแล้วส่งกล่อง')
export function role119(p:Piece):Role119{
 if(p.slot==='dialog')return p.pack.intro.startsWith('Sound FX')||p.pack.prompt.startsWith(startSound119)?'Sound':'Dialog'
 if(p.slot==='status'&&isFooter119(p.pack))return 'Footer'
 return p.slot==='footer'?'Footer':p.slot==='event'?'Event':p.slot==='summary'?'Memory':'Header'
}
const startSound119='เสียงและน้ำหนักคำในบทบรรยายของ {{char}} · '
export function starter119():Partial<Record<Role119,Pack>>{
 const d=fresh(),dialog=makeScene(d.scene,d.name,d.cast)
 if(dialog.error)throw Error(dialog.error)
 const header=buildRubiiStylePackV1({name:'เวลาและสถานที่',intro:'Header',by:'immajuju',tags:[{name:'jh_scene',target:'character',html:'<div class="jh-box">◷　$1</div>'}],regexRules:[],css:'.jh-box{padding:10px !important;border-radius:16px !important;background:#e3edf7 !important;color:#263954 !important;font-weight:600 !important;}',sample:'<jh_scene>21:45 · หน้าลิฟต์</jh_scene>',prompt:'เริ่มฉากด้วย <jh_scene>เวลา · สถานที่</jh_scene> เวลาและสถานที่ตรงกับท้ายฉาก'})
 return {Header:header,Dialog:dialog.pack,Sound:sound91(start91).pack,Event:event98({...preset98(0),enabled:true}),Memory:memory92(default92)}
}
export type Parts119=Partial<Record<Role119,Pack>>
function prepare119(role:Role119,pack:Pack):Piece{
 const p=readPack(pack)
 checkRubii(p)
 if(role==='Header'||role==='Footer'){
  const box=p.sample.match(/<([a-z][\w-]*_box)>[\s\S]*?<\/\1>/i)
  if(box&&p.prompt.includes('1. ลำดับการตอบกลับ')){
   p.sample=box[0]
   p.prompt=p.prompt.replace(/1\. ลำดับการตอบกลับ[\s\S]*?2\. วิธีเขียนข้อมูล/,()=> '1. '+(role==='Header'?'เปิดฉากก่อนเนื้อเรื่อง':'หลังบทบรรยายและเหตุการณ์ ก่อนตัวนับและสมุด')+'\n2. วิธีเขียนข้อมูล')
  }
 }
 return {slot:slots119[role],pack:p}
}
export function assemble119(name:string,parts:Parts119,rounds:number,opts?:Partial<Settings>){
 if(!parts.Footer)throw Error('เลือกกล่องท้ายเรื่อง')
 const selected=roles119.filter(k=>parts[k]).map(k=>prepare119(k,parts[k]!))
 const header=selected.find(s=>s.slot==='status')?.pack
 const footer=selected.find(s=>s.slot==='footer')!.pack
 const clock=footer.sample.match(/<\w+_time>([^<]+)</)?.[1]||footer.sample.match(/\[\w+status:(\d\d:\d\d)\|/)?.[1]
 const place=footer.sample.match(/<\w+_loc>([^<]+)</)?.[1]
 if(header?.sample==='<jh_scene>21:45 · หน้าลิฟต์</jh_scene>')header.sample='<jh_scene>'+[clock||'21:45',place||'หน้าลิฟต์'].join(' · ')+'</jh_scene>'
 const out=combine(name,selected,rounds,settings(opts))
 const memory=!!parts.Memory
 const preview=(turn:number,event:boolean)=>scene93(out.blocks,turn,rounds,event)
 const gate=Number(parts.Event?.prompt.match(/เลขรอบของชุดเท่ากับ (\d+)/)?.[1]||0)
 if(gate&&(!memory||gate>rounds))throw Error('รอบเหตุการณ์อยู่นอกช่วงสมุด เลือก Memory และเพิ่มจำนวนรอบ')
 const issues=new Set<string>()
 for(let turn=1;turn<=rounds;turn++)for(const fired of [false,true]){
  const scene=preview(turn,fired)
  scene.inspect(scene.sample).forEach(x=>issues.add(x))
 }
 if(issues.size)throw Error([...issues].join(' · '))
 out.pack.sample=preview(rounds,!gate||gate===rounds).sample
 out.pack.prompt+='\nใช้เวลาและสถานที่เดียวกันในหัวฉาก โทรศัพท์ และท้ายฉาก ให้ข้อมูลเหตุการณ์ตรงกับเกจและสมุด บันทึกเฉพาะสิ่งที่เกิดขึ้นจริง'
 if(selected.some(x=>x.pack.intro.includes('Twemoji')))out.pack.intro+=' · Twemoji © Twitter and other contributors https://github.com/twitter/twemoji CC BY 4.0 https://creativecommons.org/licenses/by/4.0/'
 checkRubii(out.pack)
 return {...out,preview}
}
