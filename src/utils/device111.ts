import {circlePanels114,validate114,type Circle114} from './circle114'
import {dailyPanel113,validate113,type Daily113} from './daily113'
import {css112,names112,render112,validate112,labels112,chat112,post112,startComment,type Social112} from './social112'
import {validImage} from './assets80'
import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack'

export const skins111=[
 ['iOS Glass','#d7e8ff','#1d3150','#ffffffcc','#4166b3','28px','5px solid #253043'],
 ['Android Minimal','#e2f2df','#16362e','#f7fff6','#346654','19px','3px solid #264638'],
 ['Y2K Flip Phone','#f6daff','#482454','#fff3ff','#8f4786','28px 28px 14px 14px','6px double #9a639b'],
 ['Black Luxury','#211d18','#fff1d0','#352d22','#e6c385','15px','4px double #c8a15a'],
 ['Coquette Pink','#ffe7ef','#5a3044','#fff9fa','#a43f6a','24px','4px double #d18ca6'],
 ['Retro Pixel','#becf99','#1d3018','#dce8bb','#324f26','0','6px solid #303e30'],
 ['Dark AMOLED','#000000','#f4f4ff','#191922','#b9acff','23px','3px solid #363744'],
 ['Transparent Glass','#e2eeff42','#172438','#f5f9ffdd','#3c578e','21px','1px solid #ffffffcc'],
 ['สมาร์ตโฟนเรียบ','#f1f3f6','#263143','#ffffff','#334a69','12px','2px solid #8591a2'],
 ['ไม่มีกรอบเครื่อง','transparent','#31314a','#f6f5ffef','#594a8d','0','none']
] as const
export const apps111=[
 ['line','LINE','💬','#188551','ชื่อผู้ส่ง','ข้อความ','เวลาและสถานะ','ต้า','คืนนี้ยังเข้าสตูไหม','21:42 · ยังไม่อ่าน','แสดงข้อความล่าสุดที่ได้รับจริง'],
 ['ig','Instagram','◎','#ad3d7a','บัญชี','คำบรรยาย','ยอดถูกใจ','@rainroom','คืนที่ฝนไม่ยอมหยุด','128 ถูกใจ','คงโพสต์ล่าสุดจนมีการโพสต์ใหม่'],
 ['fb','Facebook','f','#3261b2','ผู้โพสต์','โพสต์','ปฏิกิริยา','กลุ่มเพื่อน','เสาร์นี้เจอกันที่เดิม','ถูกใจ 8 คน','อัปเดตตามโพสต์ที่ตัวละครมองเห็น'],
 ['search','Google','G','#3974b9','คำค้น','ผลลัพธ์จำลอง','เวลา','คาเฟ่เปิดดึก','ร้านใกล้สถานี','21:35','เพิ่มเฉพาะคำที่ค้นในฉาก ห้ามอ้างการค้นเว็บจริง'],
 ['gallery','Gallery','▧','#8461ac','อัลบั้ม','คำบรรยายภาพ','วันที่','รายการโปรด','ร่มสีครีมข้างหน้าต่าง','วันนี้','เพิ่มเมื่อมีการถ่ายหรือบันทึกภาพ'],
 ['bank','Banking','฿','#227260','บัญชีสมมติ','ยอดคงเหลือ','รายการล่าสุด','บัญชีส่วนตัว','24,820 บาท','กาแฟ −180 บาท','คงยอดจนเกิดธุรกรรมในเรื่องจริง ห้ามหักรายการเดิมซ้ำ'],
 ['notes','Notes','✎','#976724','หัวข้อ','เนื้อหา','สถานะ','พรุ่งนี้','เอาร่มไปคืน','ปักหมุด','คงโน้ตเดิมจนมีการแก้ไข'],
 ['music','Music','♫','#b83f59','ชื่อเพลง','ศิลปิน','สถานะ','Late Rain','Night Station','เล่นอยู่','เปลี่ยนเมื่อเล่นเพลงใหม่ หยุดหรือพักเพลง'],
 ['calendar','Calendar','▦','#a44939','วันเวลา','นัดหมาย','สถานที่','พรุ่งนี้ 10:00','ประชุมงาน','สตูดิโอ','ยึดนัดที่เกิดขึ้นจริงในเรื่อง'],
 ['shop','Shopping','🛍','#b75d2f','สินค้า','จำนวนและราคา','สถานะ','แก้วกาแฟคู่','1 ชุด · 480 บาท','ในตะกร้า','ห้ามถือว่าของในตะกร้าชำระแล้ว'],
 ['ai','AI Chat','✦','#446d70','หัวข้อ','คำถาม','คำตอบจำลอง','คำปรึกษา','ควรชวนคุยยังไง','เริ่มจากถามว่าไปถึงบ้านหรือยัง','ใช้เฉพาะสิ่งที่ตัวละครเล่าให้ผู้ช่วยในเรื่องฟัง'],
 ['notice','Notification','🔔','#59677b','แหล่งแจ้งเตือน','ข้อความ','เวลา','ปฏิทิน','พรุ่งนี้มีประชุม','21:30','แสดงแจ้งเตือนของเหตุการณ์ที่เกิดขึ้นในเรื่อง']
] as const
export const policies111=['ตามกฎของแอป','ทุกคำตอบ','เมื่อเกิดเหตุจริง','เมื่อข้ามวัน','เก็บรายการล่าสุดโดยเลื่อนรายการเก่าลง','กำหนดเอง']
export type App111={circle114?:Circle114;daily113?:Daily113;social112?:Social112;id:string,title:string,icon:string,open:boolean,rows:string[][],policy:number,note:string,compact:boolean}
export type Device111={skin:number,title:string,carrier:string,time:string,battery:string,wall:string,cols:number,fold:boolean,open:boolean,live:boolean,apps:App111[]}
export function app111(id:string):App111{
 const a=apps111.find(t=>t[0]===id)!
 return {id,title:a[1],icon:a[2],open:false,rows:[a.slice(7,10)],policy:0,note:'',compact:false}
}
export function device111():Device111{
 return {skin:0,title:'โทรศัพท์ส่วนตัว',carrier:'5G',time:'21:45',battery:'78',wall:'',cols:2,fold:true,open:true,live:false,apps:['notice','line','music','notes'].map(app111)}
}
const safe=(v:string)=>typeof v==='string'&&v.length<=240&&!/[<>"'&$|\[\]\r\n]/.test(v)&&!/script|position\s*:\s*absolute|display\s*:\s*grid|clip-path|drop-shadow|\b(?:dotted|dashed)\b/i.test(v)
const filled=(v:string)=>safe(v)&&!!v.trim()
export function validate111(d:Device111){
 if(!d||!Number.isInteger(d.skin)||!skins111[d.skin]||![1,2,3].includes(d.cols)||![d.live,d.fold,d.open].every(x=>typeof x==='boolean')||!Array.isArray(d.apps))throw Error('ตรวจรูปแบบโทรศัพท์')
 if(![d.title,d.carrier].every(filled))throw Error('ใส่ชื่อเครื่องและเครือข่ายเป็นข้อความธรรมดา')
 if(typeof d.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time)||typeof d.battery!=='string'||!/^(100|[1-9]?\d)$/.test(d.battery))throw Error('ตั้งเวลา 00:00–23:59 และแบตเตอรี่ 0–100')
 if(typeof d.wall!=='string'||d.wall&&(!validImage(d.wall)||/[(){};]/.test(d.wall)))throw Error('วอลเปเปอร์ต้องเป็นลิงก์ภาพ HTTPS โดยตรง')
 const seen=new Set()
 for(const a of d.apps){
  if(!a||!apps111.some(t=>t[0]===a.id)||seen.has(a.id)||!Number.isInteger(a.policy)||!policies111[a.policy]||typeof a.open!=='boolean'||typeof a.compact!=='boolean')throw Error('ตรวจแอปซ้ำหรือรูปแบบแอป')
  seen.add(a.id)
  validate112(a)
  validate113(a,safe)
  validate114(a,safe)
  if(![a.title,a.icon].every(filled)||!safe(a.note)||a.policy===5&&!a.note.trim()||!Array.isArray(a.rows)||!a.rows.length||a.rows.length>3||a.rows.some(r=>!Array.isArray(r)||r.length!==3||!r.every(filled)))throw Error('ตรวจข้อมูล '+a.id+' ให้ครบทุกช่อง ใช้ — หากไม่ทราบ ห้ามใส่เครื่องหมายพิเศษ')
 }
}
export function build111(d:Device111,p:string,id='device'){
 validate111(d)
 const base=p+'_'+id,c=p+'-'+id
 const [name,bg,ink,card,accent,radius,border]=skins111[d.skin]
 const panels:{key:string,title:string,html:string}[]=[]
 let extraCss=''
 const rules:RubiiStylePackRegexRule[]=[],tokens:string[]=[]
 const lines=['โทรศัพท์จำลองของ '+d.title+' · '+(d.live?'จินตนาการของตัวละครเท่านั้น ห้ามนับเป็นเหตุการณ์ที่ทำจริง':'อิงเฉพาะประวัติในเรื่อง คงข้อมูลล่าสุดเมื่อไม่มีเหตุ')+' ผู้อ่านดูได้แต่บุคคลอื่นในเรื่องไม่รู้ข้อมูลส่วนตัวโดยอัตโนมัติ ไม่เชื่อมแอปจริง',
 'คงแท็ก '+base+' และรหัสภายในตามลำดับ แม้พับไว้ ใช้ตัวอย่างเมื่อเริ่มเท่านั้น ห้ามใส่ | [ ] < > & หรือขึ้นบรรทัดในค่า ใช้ — เมื่อไม่มีข้อมูล']
 const push=(key:string,pattern:string,values:string[],replacement:string)=>{
  const k=base+key
  rules.push({id:makeRubiiPackId(),name:c+'-'+key,scope:'display',target:'character',enabled:true,expression:'/\\['+k+':'+pattern+'\\]/g',replacement})
  tokens.push('['+k+':'+values.join('|')+']')
 }
 push('status','((?:[01][0-9]|2[0-3]):[0-5][0-9])\\|(100|[1-9]?[0-9])\\|([^|\\[\\]<>\\r\\n]+)',[d.time,d.battery,d.carrier],'<span class="'+c+'-status"><span>$1</span><span>$3　▰ $2%</span></span>')
 lines.push(base+'status · เวลาตรงกับฉาก HH:MM | แบตเตอรี่ 0–100 ไม่เติม % | เครือข่าย')
 const cell='([^|\\[\\]<>$&\\r\\n]+)'
 for(const a of d.apps){
  const def=apps111.find(t=>t[0]===a.id)!
  if(a.circle114?.enabled){
   const x=circlePanels114(a,c)
   extraCss+=x.css
   lines.push(...x.hints,(a.policy?policies111[a.policy]:'ตามเหตุการณ์ในเรื่อง')+' '+a.note)
   for(const tab of x.panels){
    const key=base+tab.key+'app'
    const top='<span class="'+c+'-icon" style="background:'+x.accent+' !important;">'+tab.icon+'</span><span class="'+c+'-name">'+tab.title+'</span>'
    const ping=tab.key==='radar'?'<span class="'+x.s+'-ping"></span>':''
    panels.push({key,title:tab.title,html:'<details '+(a.open?'open="open" ':'')+'class="'+c+'-app"><summary class="'+c+'-tap">'+top+'</summary><div class="'+x.s+'-sheet">'+ping+'$1</div></details>'})
    tokens.push('<'+key+'>')
    lines.push('คงแท็ก '+key+' ครอบ '+tab.title)
    tab.rows.forEach((r,i)=>{
     const code=tab.key+(i+1)
     push(code,r.values.map(()=>cell).join('\\|'),r.values,r.html)
     lines.push(base+code+' · '+r.hint)
    })
    tokens.push('</'+key+'>')
   }
   continue
  }
  if(a.daily113?.enabled){
   const scope=c+'-rich'+a.id,tagName=base+a.id+'app'
   const top='<span class="'+c+'-icon" style="background:'+def[3]+' !important;">'+a.icon+'</span><span class="'+c+'-name">'+a.title+'</span>'
   const html='<details '+(a.open?'open="open" ':'')+'class="'+c+'-app"><summary class="'+c+'-tap">'+top+'</summary><div class="'+scope+'-sheet">$1</div></details>'
   panels.push({key:tagName,title:a.title,html})
   const panel=dailyPanel113(a,scope,def[3],cell)
   extraCss+=panel.css
   tokens.push('<'+tagName+'>')
   lines.push('คงแท็ก '+tagName+' ครอบ '+a.title+' · '+(a.policy?policies111[a.policy]:def[10])+' '+a.note+(['bank','shop'].includes(a.id)?' เงินใช้เลข 0–999999999999.99 ไม่ใส่จุลภาคหรือหน่วย จำนวนสินค้า 1–9999 ถ้าไม่มีธุรกรรมใช้ 0':''))
   panel.rules.forEach((r,i)=>{
    const code=a.id+(i+1)
    push(code,r.pattern,r.values,r.html)
    lines.push(base+code+' · '+r.hint)
   })
   tokens.push('</'+tagName+'>')
   continue
  }
  if(a.social112?.enabled){
   const data=a.social112,scope=c+'-rich'+a.id,tagName=base+a.id+'app'
   const top='<span class="'+c+'-icon" style="background:'+def[3]+' !important;">'+a.icon+'</span><span class="'+c+'-name">'+a.title+'</span>'
   const html='<details '+(a.open?'open="open" ':'')+'class="'+c+'-app"><summary class="'+c+'-tap">'+top+'</summary><div class="'+scope+'-album">$1</div></details>'
   panels.push({key:tagName,title:a.title,html})
   extraCss+=css112(scope,a)
   tokens.push('<'+tagName+'>')
   lines.push('คงแท็ก '+tagName+' ครอบ '+a.title+' ตามตัวอย่าง · '+(a.policy?policies111[a.policy]:def[10])+' '+a.note+' รูปผูกไว้แล้ว ไม่ส่ง URL ใช้ตัวเลขจำนวนเต็ม 0–999999999 ไม่ใส่จุลภาคสำหรับยอด')
   data.items.forEach((t,i)=>{
    const code=a.id+(i+1)
    const pattern=t.values.map((_,j)=>post112(t.kind)&&j>=3&&j<startComment(t.kind)?'(0|[1-9][0-9]{0,8})':cell).join('\\|')
    push(code,pattern,t.values,render112(t,scope))
    const sides=chat112(t.kind)?' · ลำดับผู้ส่ง '+t.sides.map(m=>m?'เจ้าของเครื่อง':'คู่สนทนา').join(' → ')+' ใช้เวลา HH:MM และระบุอ่านแล้วหรือยังไม่อ่านตามเหตุจริง':''
    lines.push(base+code+' · '+labels112[t.kind]+' · '+names112(t).join(' | ')+sides+(t.secret?' · อัลบั้มลับ เฉพาะผู้อ่านและเจ้าของเครื่องรู้ข้อมูลนี้':''))
   })
   tokens.push('</'+tagName+'>')
   continue
  }
  const rows=a.rows.map((_,i)=>{
   const n=i*3+1
   return '<span class="'+c+'-entry"><span class="'+c+'-who">$'+n+'</span><span class="'+c+'-msg">$'+(n+1)+'</span><span class="'+c+'-meta">$'+(n+2)+'</span></span>'
  }).join('')
  const title='<span class="'+c+'-icon" style="background:'+def[3]+' !important;">'+a.icon+'</span><span class="'+c+'-name">'+a.title+'</span>'
  const html='<details '+(a.open?'open="open" ':'')+'class="'+c+'-app"><summary class="'+c+'-tap">'+title+'</summary><div class="'+c+'-content'+(a.compact?' '+c+'-compact':'')+'">'+rows+'</div></details>'
  push(a.id,Array(a.rows.length*3).fill(cell).join('\\|'),a.rows.flat(),html)
  lines.push(base+a.id+' · '+a.title+' · '+def.slice(4,7).join(' | ')+' ทำซ้ำ '+a.rows.length+' รายการตามลำดับ · '+(a.policy?policies111[a.policy]:def[10])+' '+a.note)
 }
 const top=['━','●','✧　✧','◆','୨୧','▣ ▣ ▣','•','','▬',''][d.skin]
 const bottom=['━━━━','◁　○　□','◀　♡　▶','◇','♡','▣　▤　▣','────','','○',''][d.skin]
 const shell='<div class="'+c+'"><span class="'+c+'-top">'+top+'</span><div class="'+c+'-screen">$1</div><span class="'+c+'-bottom">'+bottom+'</span></div>'
 const title='<span class="'+c+'-title">📱 '+d.title+'</span>'
 const template=d.fold?'<details '+(d.open?'open="open" ':'')+'class="'+c+'-outer"><summary>'+title+' ▾</summary>'+shell+'</details>':'<div class="'+c+'-outer">'+title+shell+'</div>'
 const wall=d.wall?'linear-gradient(#00000022,#00000022),url("'+d.wall+'") center / cover':bg
 const dot=d.skin===5?'0':d.skin===4?'18px':'12px'
 const width=['','100%','47%','30%'][d.cols]
 const style=(s:string,v:string)=>'.'+c+s+'{'+v.split(';').filter(Boolean).map(t=>t+' !important;').join('')+'}'
 const font=d.skin===5?'font-family:monospace;':''
 const css=style('-outer','margin:7px auto;width:100%;min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere')+
 style('-outer summary','cursor:pointer;list-style:none')+style('-title','font-weight:700;font-size:14px')+
 style('','display:block;width:100%;max-width:358px;box-sizing:border-box;margin:8px auto;padding:'+(d.skin===9?'0':'9px')+';color:'+ink+';-webkit-text-fill-color:'+ink+';background:'+wall+';border:'+border+';border-radius:'+radius+';'+font+(d.skin===7?'backdrop-filter:blur(12px);':'')+(d.skin===3?'box-shadow:inset 0 0 15px #d0a45133;':''))+
 style('-top','display:block;text-align:center;font-size:11px;color:'+accent+';line-height:1.3')+
 style('-bottom','display:block;text-align:center;font-weight:700;font-size:12px;margin-top:5px;'+(d.skin===2?'border-top:5px double #a364ae;padding:12px;background:#fff0fb;border-radius:10px;':''))+
 style('-screen','display:block;width:100%;text-align:center;min-width:0')+
 style('-screen p','display:contents;margin:0;padding:0')+
 style('-screen br','display:none')+
 style('-outer summary::-webkit-details-marker','display:none')+
 style('-outer summary::marker','content:""')+
 style('-outer > summary','display:block')+
 style('-status','display:flex;align-items:center;justify-content:space-between;width:100%;white-space:nowrap;box-sizing:border-box;font-weight:700;font-size:12px;padding:6px 9px;background:'+card+';border-radius:'+dot)+
 style('-screen .'+c+'-app','display:inline-block;vertical-align:top;text-align:left;box-sizing:border-box;min-width:0;width:'+width+';max-width:'+width+';background:'+card+';color:'+ink+';-webkit-text-fill-color:'+ink+';border-radius:'+dot+';margin:3px '+(d.cols===1?'0':'1%')+';padding:6px;'+(d.skin===5?'border:2px solid #364b2b;':''))+
 style('-screen .'+c+'-app[open]','display:block;width:100%;max-width:100%;margin:4px 0')+
 style('-tap','display:flex;list-style:none;padding:0;margin:0;align-items:center;justify-content:'+(d.cols===1?'flex-start':'center')+';flex-direction:'+(d.cols===1?'row':'column')+';gap:5px;text-align:center;min-height:40px')+
 style('-app[open] > summary','flex-direction:row;justify-content:flex-start')+
 style('-icon','flex-shrink:0;display:inline-flex;justify-content:center;align-items:center;border-radius:'+dot+';width:34px;height:34px;color:#ffffff;-webkit-text-fill-color:#ffffff;font-size:18px;font-weight:700')+
 style('-name','font-size:12px;font-weight:700;overflow-wrap:anywhere;max-width:100%')+
 style('-entry','display:flex;flex-direction:column;padding:8px 3px;border-top:1px solid '+accent+'44;gap:3px;line-height:1.5')+
 style('-who','font-size:12px;font-weight:700;color:'+accent+';-webkit-text-fill-color:'+accent)+style('-msg','font-size:14px')+
 style('-meta','font-size:11px;text-align:right;opacity:0.88')+style('-compact > span','flex-direction:row;align-items:center;flex-wrap:wrap;gap:7px;padding:5px')+style('-compact .'+c+'-msg','flex:1 1 80px;font-size:12px')
 const raw=tokens.join('')
 const sample='<'+base+'>'+raw+'</'+base+'>'
 const expanded=panels.reduce((body,x)=>body.replace(new RegExp('<'+x.key+'>(.*?)</'+x.key+'>'),x.html),template.replace('$1',()=>raw))
 const html=rules.reduce((v,r)=>v.replace(new RegExp(r.expression.slice(1,-2)),r.replacement),expanded)
 return {name,base,panels,css:css+extraCss,template,sample,html,rules,prompt:lines.join('\n')}
}
