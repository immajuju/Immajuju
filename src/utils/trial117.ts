import {inspect90} from './assistant90'
import {checkRubii,readPack} from './vaultPack'
import {step109,value109} from './gauge109'
import type {RubiiStylePackV1 as Pack} from './rubiiStylePack'
import type {StickerPartConfig as Part} from '../data/stickerPartsCatalog'
import type {Studio116} from './rules116'
export function sample117(pack:Pack){
 const text=pack.sample
 const root=text.match(/<([\w-]+_box)>/)?.[1]
 if(!root)return text
 return text.slice(text.indexOf('<'+root+'>'),text.indexOf('</'+root+'>')+root.length+3)
}
const short=(s:string)=>new Map([...s.matchAll(/\[([\w-]+):([^\[\]\n]*)\]/g)].map(m=>[m[1],m[2].split('|')]))
const prefix=(s:string)=>s.match(/<([\w-]+_)box>/)?.[1]||''
const tag=(s:string,k:string)=>s.split('<'+k+'>')[1]?.split('</'+k+'>')[0]
const compact=(s:string)=>s.replace(/[\r\n]/g,'').trim()
export function audit117(pack:Pack,parts:Part[],raw:string,previous='',event=false){
 const sample=sample117(pack),p=prefix(sample),errors=new Set<string>()
 const rows=short(raw),prior=short(previous||sample)
 try{
  checkRubii(readPack(pack))
  const schema={...pack,sample:compact(sample),regex_rules:pack.regex_rules.filter(r=>r.replacement)}
  inspect90(schema,compact(raw)).forEach(e=>errors.add(e))
  const names=parts.map(x=>x.shortKey)
  if(new Set(names).size!==names.length)errors.add('รหัสสติ๊กเกอร์ซ้ำ')
  const tags=pack.tags.map(t=>t.name)
  if(new Set(tags).size!==tags.length)errors.add('มีชื่อแท็กซ้ำ')
  for(const k of tags)if(!pack.prompt.includes('<'+k+'>'))errors.add('ตรวจแท็กในพรอมต์ '+k)
  if(/https?:\/\/(?:example\.|placeholder)|src=""|\{\{URL/i.test(pack.css+JSON.stringify(pack.tags)+JSON.stringify(pack.regex_rules)))errors.add('ตรวจลิงก์ภาพตัวอย่าง')
 }catch(e){errors.add((e as Error).message)}
 const time=tag(raw,p+'time')?.match(/\d\d?:\d\d/)?.[0]
 for(const s of parts){
  const k=p+s.shortKey,v=rows.get(k),before=prior.get(k)
  if(s.kind==='bar'&&v){
   const g=s.meter109,n=Number(v[g?0:1])
   if(!Number.isInteger(n)||n<Number(g?.min??0)||n>Number(g?.max??100))errors.add(s.label+' · คะแนนเกินขอบเขต')
   if(g&&before&&previous){
    const base=g.detail?.remember?Number(before[0]):+s.sampleValue,delta=n-base
    if(delta>+g.up||delta< -Number(g.down)||g.detail?.reason&&Number(v[1])!==delta)errors.add(s.label+' · ตรวจผลต่างและเพดานต่อรอบ')
   }
  }
  if(s.info110&&v&&before&&previous&&!event&&v.slice(0,-1).join('|')!==before.slice(0,-1).join('|'))errors.add(s.label+' · เปลี่ยนโดยไม่มีเหตุการณ์')
  if(previous&&!event&&['outfit','inventory'].includes(s.origin||s.id)&&tag(raw,k)!==tag(previous,k))errors.add(s.label+' · เปลี่ยนโดยไม่มีเหตุการณ์')
  if(!s.device111)continue
  if(time&&rows.get(k+'status')?.[0]!==time)errors.add('เวลาโทรศัพท์ไม่ตรงกับฉาก')
  const bank=s.device111.apps.find(x=>x.id==='bank')?.daily113
  const balance=rows.get(k+'bank1')
  if(bank?.enabled&&balance){
   const cents=(v:string)=>Math.round(Number(v)*100)
   let plus=0,minus=0
   bank.items.forEach((t,i)=>{
    const n=cents(rows.get(k+'bank'+(i+2))?.[1]||'')
    if(t.kind==='credit')plus+=n
    else minus+=n
   })
   if(cents(balance[1])+plus-minus!==cents(balance[2])||cents(balance[3])!==plus||cents(balance[4])!==minus)errors.add('ยอดเงินไม่ตรงรายการรับจ่าย')
   if(previous&&!event&&prior.get(k+'bank1')?.[2]!==balance[2])errors.add('ยอดเงินเปลี่ยนโดยไม่มีเหตุการณ์')
  }
 }
 return [...errors]
}
export type Turn117={event:string,location:string,day:boolean,delta:number,cash:string,time:string,values:Record<string,string>}
export const turn117=():Turn117=>({event:'',location:'',day:false,delta:0,cash:'',time:'',values:{}})
export function advance117(prev:string,parts:Part[],studio:Studio116,t:Turn117){
 const p=prefix(prev),rows=short(prev)
 let next=prev
 for(const s of parts){
  const k=p+s.shortKey,r=studio.rules[s.id],fields=rows.get(k)
  if(s.device111){
   const setRow=(name:string,data:string[])=>{
    const old=rows.get(name)
    if(old)next=next.replace('['+name+':'+old.join('|')+']',()=>'['+name+':'+data.join('|')+']')
   }
   const status=rows.get(k+'status')
   if(t.time&&status)setRow(k+'status',[t.time,...status.slice(1)])
   const bank=s.device111.apps.find(x=>x.id==='bank')?.daily113
   const account=rows.get(k+'bank1')
   const amount=Math.round(Number(t.cash)*100)
   if(amount&&account&&bank?.enabled){
    const kind=amount>0?'credit':'debit'
    const positions=bank.items.flatMap((v,i)=>v.kind===kind?[k+'bank'+(i+2)]:[])
    if(positions.length){
     const last=rows.get(positions.at(-1)!)!
     const expired=Math.round(+last[1]*100)*Math.sign(amount)
     const n=account.map(v=>Math.round(+v*100))
     n[1]+=expired;n[2]+=amount;n[amount>0?3:4]+=Math.abs(amount)-Math.abs(expired)
     setRow(k+'bank1',[account[0],...n.slice(1).map(v=>(v/100).toFixed(2))])
     positions.forEach((name,i)=>setRow(name,i?rows.get(positions[i-1])!:[t.event||'รายการจำลอง',(Math.abs(amount)/100).toFixed(2),t.time||status?.[0]||'—']))
    }
   }
   continue
  }
  const before=fields?.join('|')??tag(prev,k)
  if(before===undefined)continue
  const proposed=t.values[s.id]?.trim(),event=!!t.event.trim()
  const allowed=!r||[true,event,!!t.location.trim()&&t.location!==tag(prev,p+'loc'),t.day,!!proposed,event,event,event,event,true][r.mode]
  let v=allowed&&proposed?proposed:before
  if(s.id==='time'&&t.time)v=t.time+' น.'
  if(s.id==='location'&&t.location.trim()&&allowed)v=t.location
  if(r&&allowed&&[5,6].includes(r.mode)&&/^\d+$/.test(before))v=String(Math.max(0,+before+(r.mode===5?r.step:-r.step)))
  if(r&&r.mode===7&&allowed&&proposed&&!fields)v=[proposed,...before.split(' · ')].slice(0,r.limit).join(' · ')
  if(r?.mode===8&&!allowed&&!fields&&!s.device111)v='—'
  if(s.kind==='bar'&&fields){
   const g=s.meter109
   const request=allowed?(r?.mode===5?r.step:r?.mode===6?-r.step:t.delta):0
   if(g){
    const result=step109({...g,start:s.sampleValue},Number(fields[0]),request)
    v=value109(g,result.value,result.delta,result.delta?t.event||'ปรับคะแนน':'คงเดิม')
   }else v=fields[0]+'|'+Math.max(0,Math.min(100,Number(fields[1])+request))
  }
  const wrap=(x:string)=>fields?'['+k+':'+x+']':'<'+k+'>'+x+'</'+k+'>'
  next=next.replace(wrap(before),()=>wrap(v))
 }
 return next
}
