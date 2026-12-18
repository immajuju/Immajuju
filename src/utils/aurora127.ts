import seed from '../data/aurora127.json'
import {readPack} from './vaultPack'
import {displayText} from './dialogText'

const base=readPack(seed)
export const moods=['ปกติ','รัก','เศร้า','โกรธ','งอน','คลั่งรัก','หึง','เขิน']
export const themes=[
 ['Aurora','#191640','#393184','#6529b5','#a22570'],
 ['Cherry','#35132d','#772249','#a83457','#661542'],
 ['Lagoon','#081f40','#114076','#00646c','#264479'],
 ['Mocha','#2d1c30','#53303b','#804736','#68354b'],
 ['Midnight','#111324','#20213a','#39385e','#182646'],
 ['Orchid','#2b1642','#57386c','#95467b','#713976']
]
export const groups=['สถานะและความสัมพันธ์','ชุดและของติดตัว','ระบบภายใน','เวลาและบัญชี','แจ้งเตือน','แชท LINE','Instagram และอัลบั้ม','ประวัติค้นหา','Facebook','คุยกับ AI','แชทกลุ่ม','เรดาร์เพื่อน','รอบปัจจุบัน']
const starts:Record<string,number>={items:1,inside:2,time:3,note:4,chat:5,ig:6,search:7,news:8,ask:9,friend:10,rumor:11,round:12}
const plain=['ชื่อตัวละคร','ความรู้สึก','สิ่งที่อยากทำ','ความคิดในใจ','เหตุผลที่เกจเปลี่ยน','จัดการแจ้งเตือน','แคปชัน','โพสต์ข่าว','โพสต์เมาท์','คำตอบของ AI','ชื่อกลุ่ม','ตอบเพื่อน','ตอบปิดท้าย']
const labels:Record<string,string[]>={}
for(const line of base.prompt.split('\n')){
 if(/^gf_\w+ · \d+ ช่อง/.test(line))labels[line.split(' ')[0]]=line.split(' · ').at(-1)!.split(' | ')
}
export const fields:{label:string;value:string;group:number;key:string}[]=[]
const chunks:(string|number)[]=[]
let group=0,plainIndex=0
function field(label:string,value:string,key:string){
 if(value==='ไผ่'&&fields.length){chunks.push(0);return}
 if(value.startsWith('URL_')){chunks.push(value);return}
 chunks.push(fields.length)
 fields.push({label,value,group,key})
}
for(const m of base.sample.matchAll(/<[^>]+>|\[gf_(\w+):([^\]]+)\]|[^<[]+/g)){
 if(m[1]){
  const key=m[1]
  group=starts[key]??group
  chunks.push('[gf_'+key+':')
  m[2].split('|').forEach((v,i)=>{
   if(i)chunks.push('|')
   field(labels['gf_'+key]?.[i]||key,v,key+i)
  })
  chunks.push(']')
 }else if(m[0].startsWith('<'))chunks.push(m[0])
 else{
  if(plainIndex===10)group=10
  field(plain[plainIndex++],m[0],'text'+plainIndex)
 }
}
if(chunks.map(c=>typeof c==='number'?fields[c].value:c).join('')!==base.sample)throw Error('อ่านตัวอย่าง Aurora ไม่ครบ')
export const initial={values:fields.map(f=>f.value),pics:Array<string>(16).fill(''),mood:6,theme:0,colors:themes[0].slice(1),size:14,motion:true,order:[0,1,2,3,4,5,6,7]}
export type Draft=typeof initial
export function validUrl(s:string){
 if(!/^https:\/\/[^\s"'<>|&\[\]{}\\]+$/i.test(s))return false
 try{const u=new URL(s);return !!u.hostname&&!u.username&&!u.password}catch{return false}
}
const codes=['URL_CHIBI','URL_IG_POST','URL_ALBUM_1','URL_ALBUM_2','URL_ALBUM_3','URL_FB_POST_1','URL_FB_POST_2']
export function build(d:Draft){
 const bad=d.pics.findIndex(s=>s&&!validUrl(s))
 const problem=fields.findIndex(({key},i)=>{
  const v=d.values[i].trim()
  return !v||/[<>|&\[\]\r\n]/.test(v)||(key==='bond0'&&!/^(?:100|[1-9]?\d)$/.test(v))||(key==='round0'&&!/^[1-4]$/.test(v))
 })
 const error=bad>=0?'ตรวจลิงก์ '+(bad<8?moods[bad]:'ภาพ '+(bad-7))+' ใช้ HTTPS โดยไม่มีช่องว่างหรือ &':problem>=0?'ตรวจช่อง '+fields[problem].label+' ในหมวด '+groups[fields[problem].group]+' ห้ามเว้นว่างหรือใส่ [ ] < > & |':''
 const pics=d.pics.map(s=>validUrl(s)?s:'')
 const chibi=pics[d.mood]||pics.slice(0,8).find(Boolean)
 const pool=Array.from(new Set(d.order.map(i=>pics[i+8]).filter(Boolean)))
 const urls=[chibi,...[0,3,4,5,1,2].map(i=>pool[i%pool.length])]
 const values=d.values.map((v,i)=>i===problem||/[<>|&\[\]\r\n]/.test(v)?fields[i].value:v.trim())
 {
  const action=fields.findIndex(f=>f.key==='text6')
  if(values[action]===fields[action].value)values[action]=values[action].replace('ไผ่',()=>values[0])
 }
 const sample=chunks.map(c=>typeof c==='number'?values[c]:urls[codes.indexOf(c)]||c).join('')
 let i=0
 const prompt=base.prompt.slice(base.prompt.indexOf('【จิบิ'),base.prompt.lastIndexOf('<gf_box>')).replace('JavaScript','สคริปต์').replaceAll('«วางลิงก์ที่นี่»',()=>pics[i++]) + chunks.map(c=>typeof c==='number'?values[c]:c).join('')
 const bold=(s:string)=>s.replaceAll('<b ','<span ').replaceAll('<b>','<span style="font-weight:700!important">').replaceAll('</b>','</span>')
 const css=base.css.replace(themes[0].slice(1).join(','),d.colors.join(',')).replace('font:14px/','font:'+d.size+'px/')
 .replace('0% 40%','0px 0px').replace('100% 60%','-300px -140px').replace('100% 50%}to{background-position:0% 50%','-380px 0px}to{background-position:0px 0px')
 + (d.motion?'':'\n.gs-wrap.gs-wrap,.gs-wrap.gs-wrap *{animation:none!important}')
 const pack={...base,name:'Aurora Glass 03 · '+values[0],css,prompt,sample,tags:base.tags.map(t=>({...t,html:bold(t.html)})),regex_rules:base.regex_rules.map(r=>({...r,replacement:bold(r.replacement)}))}
 return {pack,error}
}
export function render(pack:ReturnType<typeof build>['pack']){
 let html=pack.sample
 for(const tag of pack.tags)html=html.replace(new RegExp('<'+tag.name+'>(.*?)</'+tag.name+'>','g'),(_,v)=>tag.html.replace('$1',()=>v))
 for(const r of pack.regex_rules){
  const at=r.expression.lastIndexOf('/')
  html=displayText(html,new RegExp(r.expression.slice(1,at),r.expression.slice(at+1)),r.replacement,r.target)
 }
 return html
}
