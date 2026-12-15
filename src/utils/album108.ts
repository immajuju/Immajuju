import {validImage} from './assets80'
import {makeRubiiPackId,type RubiiStylePackRegexRule} from './rubiiStylePack'
export const moods108=[
 ['neutral','ปกติ'],['happy','ดีใจ'],['angry','โกรธ'],['sad','เศร้า'],['sulky','งอน'],['shocked','ตกใจ'],
 ['confused','สงสัย'],['shy','เขิน'],['love','รัก'],['jealous','หึง'],['annoyed','หงุดหงิด'],['desire','ปรารถนา']
]
export type Mood={code:string,label:string,url:string,on:boolean}
export type Album={key:string,name:string,on:boolean,rows:Mood[],preview:string,mode:'short'|'url',size:number,side:'left'|'right'|'top',caption:boolean}
export type Book={albums:Album[],anchor?:string}
export const blank108:Book={albums:[]}
export function newAlbum(name:string,albums:Album[]):Album{
 let n=1
 while(albums.some(x=>x.key===(n===1?'chibi':'chibi'+n)))n++
 return {name:name||'ตัวละคร '+n,key:n===1?'chibi':'chibi'+n,on:true,rows:moods108.map(([code,label])=>({code,label,url:'',on:true})),preview:'neutral',size:84,mode:'short',side:'left',caption:true}
}
export function checkBook(v:Book){
 const keys=new Set()
 if(!Array.isArray(v?.albums)||v.anchor!==undefined&&(typeof v.anchor!=='string'||!/^\w{0,80}$/.test(v.anchor)))throw Error('ตรวจไฟล์อัลบั้ม')
 for(const b of v.albums){
  if(!b||typeof b.key!=='string'||!/^chibi(?:[1-9]\d*)?$/.test(b.key)||keys.has(b.key)||typeof b.name!=='string'||typeof b.preview!=='string'||typeof b.on!=='boolean'||typeof b.caption!=='boolean'||!['short','url'].includes(b.mode)||!['left','right','top'].includes(b.side)||!Number.isInteger(b.size)||b.size<40||b.size>160||!Array.isArray(b.rows)||b.rows.some(r=>!r||typeof r.on!=='boolean'||[r.label,r.code,r.url].some(s=>typeof s!=='string')))throw Error('รูปแบบอัลบั้มไม่ถูกต้อง')
  keys.add(b.key)
 }
}
export const drawable=(s:string)=>validImage(s)&&!/[{}]/.test(s)
export function ready108(b:Album){
 const rows=b.rows.filter(r=>r.on&&r.url.trim())
 const text=(s:string)=>s.trim()&&!/[<>"'&$|\[\]{}\r\n]/.test(s)&&!/script/i.test(s)
 if(!text(b.name))throw Error('ใส่ชื่อตัวละครเป็นข้อความธรรมดา')
 if(!rows.length)throw Error(b.name+' · เพิ่มภาพ HTTPS อย่างน้อยหนึ่งรูป หรือปิดอัลบั้ม')
 const tokens=new Set(),codes=new Set()
 for(const r of rows){
  if(!text(r.label)||! /^[a-z][a-z0-9_]{0,23}$/.test(r.code))throw Error(b.name+' · ตรวจชื่อและรหัสอารมณ์ ใช้ a–z นำหน้า ตามด้วย a–z 0–9 หรือ _')
  if(!drawable(r.url))throw Error(b.name+' · '+r.label+' ต้องเป็น URL รูปโดยตรงแบบ HTTPS')
  const token=b.mode==='short'?r.code:r.url
  if(codes.has(r.code)||tokens.has(token))throw Error(b.name+' · รหัสหรือ URL ในโหมดลิงก์ซ้ำกัน')
  codes.add(r.code);tokens.add(token)
 }
 return rows
}
export function album108(v:Book=blank108,p:string){
 checkBook(v)
 const rules:RubiiStylePackRegexRule[]=[],prompts:string[]=[],samples:string[]=[],pics:string[]=[]
 let css=''
 for(const b of v.albums.filter(x=>x.on)){
  const rows=ready108(b),key=p+'_'+b.key,cls=p+'-'+b.key
  const chosen=rows.find(x=>x.code===b.preview)||rows[0]
  const token=(r:Mood)=>b.mode==='short'?r.code:r.url
  samples.push('['+key+':'+token(chosen)+']')
  prompts.push(b.name+' · ใช้ ['+key+':ค่า] หนึ่งครั้งต่อคำตอบ เลือกค่าเดียวตามอารมณ์ปัจจุบันของเจ้าของภาพ ห้ามเดา URL หรือใช้ Markdown ถ้าไม่ชัดใช้ '+token(rows.find(x=>x.code==='neutral')||rows[0])+' ตัวเลือก '+rows.map(r=>r.label+'='+token(r)).join(' / '))
  css+='.'+cls+'{display:inline-flex !important;flex-direction:column !important;align-items:center !important;vertical-align:middle !important;width:'+b.size+'px !important;max-width:100% !important;flex:0 1 '+b.size+'px !important;font-size:11px !important;text-align:center !important;overflow-wrap:anywhere !important;}.'+cls+' img{display:block !important;width:100% !important;max-width:100% !important;height:auto !important;object-fit:contain !important;}'
  for(const r of rows){
   const text=b.name+' · '+r.label
   const replacement='<span class="'+cls+'"><img src="'+r.url+'" alt="'+text+'">'+(b.caption?'<span>'+text+'</span>':'')+'</span>'
   if(r===chosen)pics.push(replacement)
   const literal=token(r).replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')
   rules.push({id:makeRubiiPackId(),name:cls+'-'+r.code,enabled:true,scope:'display',target:'character',expression:'/\\['+key+':'+literal+'\\]/g',replacement})
  }
 }
 const side=v.albums.find(x=>x.on)?.side||'left'
 if(samples.length)css+='.'+p+'-pair108{display:flex !important;flex-direction:'+(side==='top'?'column':side==='right'?'row-reverse':'row')+' !important;flex-wrap:wrap !important;align-items:center !important;justify-content:center !important;gap:6px !important;width:100% !important;box-sizing:border-box !important;}.'+p+'-pair108 > :last-child{min-width:0 !important;'+(side==='top'?'width:100% !important;':'flex:1 1 120px !important;')+'}'
 return {rules,prompt:prompts.join('\n'),sample:samples.join(''),html:pics.join(''),css}
}
