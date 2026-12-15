export const effects115=['ปิด','จิบิลอย','หัวใจเต้น','จุดออนไลน์','กำลังพิมพ์สามจุด','เคอร์เซอร์','แสงวิ่งในเกจ','แจ้งเตือนเลื่อนเข้า','ค่อย ๆ ปรากฏ','ป้ายคะแนนดุ๊กดิ๊ก','ขอบเรืองแสง','ประกายแก้ว','วงแหวนสตอรี่','เรดาร์','คลื่นเสียง','สั่นเบา ๆ','เลื่อนขึ้น','ย่อแล้วขยาย','แสงสะท้อน','หมุนดาว','ไหวแนวนอน','ลมหายใจ','หัวใจลอย']
export type Fx115={id:number,speed:number,power:number,delay:number}
export const fx115=(id:number):Fx115=>({id,speed:1.6,power:3,delay:0})
export function motion115(sel:string,key:string,f:Fx115,detail=false,once=false){
 const {id,speed,power:n,delay}=f
 if(!id)return sel+'{animation:none !important;}'
 const x='translateX('+n+'px)',y='translateY(-'+n+'px)',scale='scale('+(1+n/50)+')'
 const glyph=['','','','●','● ● ●','▏','','','','','','✦','◯','◎','▂▅▇▃▆','','','','','✧','','','♥'][id]
 const shadow='box-shadow:0 0 '+(n*3)+'px currentColor'
 const [from,to]=([
 [],['none',y],['none',scale],['opacity:.3','opacity:1'],['letter-spacing:0px','letter-spacing:'+n+'px'],['opacity:0','opacity:1'],
 ['background-position:-180px 0','background-position:240px 0'],[x,'none'],['opacity:'+(1-n*.18),'opacity:1'],['rotate(-'+n+'deg)','rotate('+n+'deg)'],['box-shadow:none',shadow],['scale(.65)',scale+' rotate(60deg)'],['rotate(0deg)','rotate(180deg) scale('+(1+n/20)+')'],['opacity:.3','opacity:1'],['scaleY(.4)','scaleY('+(1+n/10)+')'],['translateX(-'+n+'px)',x],['translateY('+n*2+'px)','none'],['scale('+(1-n/25)+')','none'],['background-position:220px 0','background-position:-220px 0'],['rotate(0deg)','rotate('+n*50+'deg)'],['none',x],['opacity:'+(1-n*.1),'opacity:1'],['none',y+' scale(1.15)']
 ])[id]
 const prop=(v:string)=>v.includes(':')?v:'transform:'+v
 const shine=id===6||id===18
 const gauge=shine&&sel.includes('score109-body')
 const target=detail||glyph||gauge?sel+'::after':sel
 const decor=detail||glyph?'content:"'+(glyph||'✦')+'" !important;display:inline-block !important;margin-left:4px !important;'+(id===3?'color:#19bd85 !important;':id===12?'border:2px solid #ef6491 !important;border-radius:50% !important;':''):''
 const overlay=gauge?'content:"" !important;display:block !important;width:100% !important;height:100% !important;border-radius:inherit !important;':''
 const light=shine?'background-image:linear-gradient(110deg,transparent,rgba(255,255,255,'+(n*.16)+'),transparent) !important;background-size:150px 100% !important;background-repeat:no-repeat !important;':''
 return '@keyframes '+key+'{from{'+prop(from)+'}to{'+prop(to)+'}}'+target+'{'+overlay+decor+light+'animation:'+key+' '+speed+'s '+(id===5?'steps(2)':'ease-in-out')+' '+delay+'s '+(once||[7,8,16,17].includes(id)?'1 both':'infinite alternate')+' !important;}'
}
