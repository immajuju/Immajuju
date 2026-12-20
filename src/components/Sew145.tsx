import React,{useMemo,useState} from 'react'
import {VaultPreview} from './VaultPreview'
import {checkRubii,readPack} from '../utils/vaultPack'
import {makeRubiiPackId,downloadRubiiStylePackJson,type RubiiStylePackV1 as Pack} from '../utils/rubiiStylePack'
import '../styles/sew145.css'

const names=['กล่องสถานะ','บทพูด','ท้ายฉาก']
const kinds=['status','dialog','footer']
const goat='/juju-v138/01-menu/assistant.webp'
const art=(n:string)=>'/juju-v145/'+n+'.webp'
const fields={html:'HTML',css:'CSS',expression:'Regex',sample:'ทดสอบ',prompt:'พรอมต์'}
type Field=keyof typeof fields
function start(i:number){
 const tag='ju_'+kinds[i],selector='.ju145-'+kinds[i]
 const sample=['จู　·　ห้องตัดเย็บ　｜　09:30　｜　[หัวใจ]','“จูจี้ ขอดูริบบิ้นเส้นนั้นหน่อยสิ”','บันทึกท้ายฉาก　·　เย็บโบว์ชิ้นแรกเสร็จแล้ว'][i]
 return {html:'<div class="'+selector.slice(1)+'">$1</div>',css:selector+' {\n  background: '+['#FCE4EC','#EDE4FF','#FFF0D9'][i]+';\n  border-radius: '+[18,28,12][i]+'px;\n  color: #68213E;\n  font-size: 16px;\n  padding: 16px;\n  border: 1px solid #DD99AE;\n  text-align: center;\n  line-height: 1.6;\n}',expression:'/\\[หัวใจ\\]/g',replacement:'<span style="color:#CF305C">♥ ♥ ♥ ♥ ♥</span>',sample:'<'+tag+'>'+sample+'</'+tag+'>',prompt:'ใส่'+names[i]+'ในแท็ก <'+tag+'>...</'+tag+'> '+['ก่อนเริ่มฉาก ระบุชื่อ สถานที่ เวลา และ [หัวใจ]','ทุกครั้งที่ตัวละครพูด','หลังจบฉาก สรุปเหตุการณ์ล่าสุดหนึ่งบรรทัด'][i]}
}
type Draft=ReturnType<typeof start>
function packOf(i:number,d:Draft):Pack{
 const name='ju_'+kinds[i]
 return {format:'rubii-style-pack',version:1,name:'Juju '+kinds[i]+' · '+names[i],intro:'ห้องตัดเย็บ · '+names[i],by:'immajuju',css:d.css,sample:d.sample,prompt:d.prompt,
 tags:[{id:makeRubiiPackId(),name,html:d.html,target:'character'}],
 regex_rules:d.expression.trim()?[{id:makeRubiiPackId(),name:name+'_heart',expression:d.expression.trim(),replacement:d.replacement,enabled:true,scope:'source',target:'character'}]:[]}
}
function validate(pack:Pack){
 try{checkRubii(readPack(pack));return ''}catch(e){return (e as Error).message}
}
function Mirror({pack}:{pack:Pack}){
 const error=validate(pack)
 return <div className="mirror145"><img src="/juju-v138/01-menu/juju.webp" alt=""/>{error?<span>{error}</span>:<VaultPreview pack={pack} thumbnail/>}</div>
}
const colors=[['ม่วง','#EDE4FF'],['ชมพู','#FCE4EC'],['ฟ้า','#DDEFFF'],['เขียว','#E2F5E7'],['ครีม','#FFF0D9'],['ขาว','#FFFFFF'],['ดำ','#18121D'],['แดง','#FFB5BB']]
function suggest(q:string,css:string){
 const hex=q.match(/#[\da-f]{6}\b/i)?.[0]
 const color=hex||colors.find(([k])=>q.includes(k))?.[1]
 const number=q.match(/\d+/)?.[0]
 let key='',value=''
 if(color){key=/สีตัว|สีข้อความ|สีฟอนต์/.test(q)?'color':'background';value=color}
 else if(/มุม|มน|โค้ง/.test(q)){key='border-radius';value=Math.min(100,Number(number||28))+'px'}
 else if(/ฟอนต์|ตัวหนังสือ|ตัวอักษร/.test(q)){key='font-size';value=Math.max(12,Math.min(48,Number(number||18)))+'px'}
 else if(/ระยะ|ช่องว่าง|ขอบใน/.test(q)){key='padding';value=Math.min(64,Number(number||24))+'px'}
 else return null
 const pattern=new RegExp('([;{]\\s*'+key+'\\s*:\\s*)[^;}]+(?=[;}])','i')
 if(!pattern.test(css))return null
 return {css:css.replace(pattern,(_,prefix)=>prefix+value),code:key+': '+value+';'}
}
type Props={scope:string;publish:(pack:Pack)=>void}
export function Sew145({scope,publish}:Props){
 const store='juju.sew145.'+scope
 const [drafts,set]=useState(()=>kinds.map((_,i)=>{
  const base=start(i)
  try{const d=JSON.parse(localStorage.getItem(store+i)||'null');if(d&&Object.keys(base).every(k=>typeof d[k]==='string'))return d as Draft}catch{}
  return base
 }))
 const [i,pick]=useState(0),[tab,open]=useState(0),[field,focus]=useState<Field>('css')
 const [msg,say]=useState(''),[text,write]=useState(''),[ask,request]=useState('เปลี่ยนแค่สีพื้นเป็นม่วงอ่อน')
 const [large,zoom]=useState(false)
 const [offset,scroll]=useState(0)
 const d=drafts[i],pack=useMemo(()=>packOf(i,d),[i,d])
 const proposal=useMemo(()=>suggest(ask,d.css),[ask,d])
 const after=useMemo(()=>proposal?{...pack,css:proposal.css}:pack,[pack,proposal])
 function edit(key:keyof Draft,value:string){
  set(drafts.map((a,j)=>j===i?{...a,[key]:value}:a));say('ยังไม่ได้บันทึกร่าง')
 }
 function save(){
  try{localStorage.setItem(store+i,JSON.stringify(d));say('บันทึก'+names[i]+'ในเครื่องแล้ว');return true}
  catch{say('บันทึกไม่ได้ ลองส่งออก JSON แทน');return false}
 }
 function choose(j:number){pick(j);scroll(0);say('');request(j===1?'เปลี่ยนพื้นเป็นสีชมพู':'เปลี่ยนแค่สีพื้นเป็นม่วงอ่อน');write('')}
 function output(send:boolean){
  const error=validate(pack)
  if(error)return say(error)
  if(send){if(save())publish(pack)}
  else say('ดาวน์โหลด '+downloadRubiiStylePackJson(pack,'Juju-'+kinds[i]+'.json'))
 }
 return <section className="atelier139 s142 sew145">
 <header className="bar142"><img alt="" src="/juju-v138/01-menu/sewing.webp"/><h1>ห้องตัดเย็บ</h1>
 <select aria-label="ชิ้นงาน" value={i} onChange={e=>choose(+e.target.value)}>{names.map((n,j)=><option key={n} value={j}>{n}</option>)}</select>
 <button className="rose142" onClick={save}>บันทึกร่าง</button></header>
 <img className="scene142" alt="จูเย็บผ้าริมหน้าต่าง จูจี้กอดหลอดด้าย" src={art(tab?'wide':'scene')}/>
 <div className="tabs142">{['เลือกชิ้นงาน','โต๊ะเขียนโค้ด','ถามจูจี้'].map((n,j)=><button key={n} aria-pressed={tab===j} onClick={()=>{scroll(0);open(j)}}><img src={[art('thread'),art('desk'),goat][j]} alt=""/>{n}</button>)}</div>
 {msg&&<div className="note145" role="status">{msg}</div>}
 {tab===0?<><div className="paper142"><div className="head142"><h2>สมุดแพตเทิร์น</h2><div className="sw145">{colors.slice(0,5).map(([k,c])=><i key={k} style={{background:c}}/>)}</div></div>
 <div className="patterns145">{names.map((n,j)=><button key={n} aria-pressed={i===j} onClick={()=>choose(j)}><img src={art(kinds[j])} alt=""/>{n}</button>)}</div></div>
 <div className="bar142"><img src={goat} alt=""/>เลือกแบบที่อยากแต่ง<button className="rose142" onClick={()=>open(1)}>เริ่มตัดเย็บ →</button></div></>:tab===1?<><div className={'paper142 edit145'+(large?' large145':'')}>
 <Mirror pack={pack}/>
 <div className="head142">{(Object.keys(fields) as Field[]).map(k=><button key={k} aria-pressed={field===k} onClick={()=>{scroll(0);focus(k)}}>{fields[k]}</button>)}<small>{d[field].length} อักขระ</small></div>
 {field==='expression'&&<small>รูปแบบ /คำค้น/g · ลบช่องค้นหาเพื่อปิดกฎ</small>}
 <div className="editor145"><div aria-hidden="true"><pre style={{transform:'translateY(-'+offset+'px)'}}>{d[field].split('\n').map((_,index)=>index+1).join('\n')}</pre></div>
 <textarea wrap="off" onScroll={e=>scroll(e.currentTarget.scrollTop)} key={field} aria-label={fields[field]} spellCheck={false} value={d[field]} onChange={e=>edit(field,e.target.value)}/></div>
 {field==='expression'&&<label>แทนที่ด้วย<textarea aria-label="แทนที่ด้วย" value={d.replacement} onChange={e=>edit('replacement',e.target.value)}/></label>}
 </div><div className="bar142"><img src={goat} alt=""/><button className="lilac145" onClick={()=>zoom(!large)}>{large?'ย่อพรีวิว':'ทดลองแสดงผล'}</button><button className="rose142" onClick={()=>output(false)}>ส่งออก JSON</button></div></>:<>
 <div className="paper142 chat145">
 {ask&&<div className="bubble145">{ask}</div>}
 <div className="reply145"><img src={goat} alt="จูจี้"/>{!ask?'อยากให้จูจี้ช่วยปรับตรงไหนอีกคะ':!proposal?'ลองพิมพ์ “มุมมน 24” หรือ “พื้นสีฟ้า” และเช็กว่ามีค่านี้ใน CSS นะคะ':proposal.css===d.css?'ตอนนี้ใช้ค่านี้อยู่แล้วค่ะ':'ลองแบบนี้นะคะ'}</div>
 <div className="pair145"><div>ก่อนแก้<Mirror pack={pack}/></div><div>หลังแก้<Mirror pack={after}/></div></div>
 {proposal&&<div className="head142"><code>{proposal.code}</code><button onClick={()=>request('')}>เก็บแบบเดิม</button><button aria-pressed="true" disabled={proposal.css===d.css} onClick={()=>{edit('css',proposal.css);request('');focus('css');scroll(0);open(1)}}>ใช้แบบนี้</button></div>}
 <small>จูจี้ปรับค่าแรกที่ตรงใน CSS บนเครื่อง · ลองสีพื้น #EDE4FF มุมมน หรือขนาดฟอนต์</small></div>
 <form className="bar142" onSubmit={e=>{e.preventDefault();if(text.trim()){request(text.trim());write('')}}}><input aria-label="ถามจูจี้" placeholder="ถามจูจี้…" value={text} maxLength={180} onChange={e=>write(e.target.value)}/><button className="rose142" type="submit">ส่ง →</button></form></>}
 <div className="more145"><a href="#/submit/classic">นำเข้าไฟล์ / เปิดโต๊ะเดิม</a>{tab===1&&<button onClick={()=>output(true)}>ส่งไปฟอร์มลงผลงาน</button>}</div>
 </section>
}
