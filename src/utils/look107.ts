import {generateFontCss,getFontById} from '../data/fonts'
export type Finish={bg?:string,ink?:string,line?:string,width?:number,shadow?:number,radius?:number,font?:string,clear?:boolean,hide?:boolean}
export type Look={shape?:number,theme?:number,items?:Record<string,Finish>}
export function validate107(v:Look){
 const valid=(x:unknown,max:number)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=max
 if(!v||typeof v!=='object'||Array.isArray(v)||v.shape!==undefined&&!valid(v.shape,49)||v.theme!==undefined&&!valid(v.theme,99)||v.items!==undefined&&(!v.items||typeof v.items!=='object'||Array.isArray(v.items)))throw Error('ตรวจชุดแต่ง V107')
 for(const a of Object.values(v.items||{})){
  if(!a||typeof a!=='object'||Array.isArray(a))throw Error('ตรวจชิ้นงาน')
  for(const [k,x] of Object.entries(a)){
   if(['bg','ink','line'].includes(k)?typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x):k==='font'?typeof x==='string'&&!!getFontById(x):['hide','clear'].includes(k)?typeof x==='boolean':['width','radius','shadow'].includes(k)&&valid(x,k==='width'?5:32))continue
   throw Error('ตรวจค่าตกแต่ง '+k)
  }
 }
}
const corners=['0','9px','24px','25px 4px','4px 25px','24px 24px 4px 4px','4px 4px 24px 24px','24px 4px 4px 24px','4px 24px 24px 4px','22px 22px 22px 3px']
export const cuts=['ฉาก','มน','โค้ง','กลีบซ้าย','กลีบขวา','โดม','ถ้วย','สันโค้ง','ปลายโค้ง','คำพูด']
export function outline(n:number,c:string){
 if(n<4)return {borderRadius:['16px','6px','16px','6px 24px 24px 6px'][n],border:(n===2?'4px double ':'1px solid ')+c,...(n===1?{borderLeft:'5px solid '+c}:{})}
 const border=['1px solid','4px double','1px solid','2px solid','1px solid'][Math.floor(n/10)]
 return {borderRadius:corners[n%10],border:border+' '+c,...(n>=20&&n<30?{borderLeft:'6px solid '+c}:n>=30&&n<40?{borderTop:'6px solid '+c}:n>=40?{boxShadow:'3px 4px 0 '+c+'66'}:{})}
}
function rule(sel:string,props:Record<string,string>){
 return Object.keys(props).length?sel+'{'+Object.entries(props).map(([k,v])=>k.replace(/[A-Z]/g,x=>'-'+x.toLowerCase())+':'+v.replace(/\s*!important/g,'')+' !important;').join('')+'}':''
}
export function frame107(p:string,n:number,c:string){
 return rule('.'+p+'-box.'+p+'-box',outline(n,c))
}
export function finish107(sel:string,a:Finish){
 const line=a.line||'#99778a'
 const css:Record<string,string>={},inner:Record<string,string>={}
 if(a.bg)css.background=a.bg
 if(a.width!==undefined||a.line)css.border=(a.width??1)+'px solid '+line
 if(a.shadow!==undefined)css.boxShadow=a.shadow?'0 3px '+a.shadow+'px '+line+'55':'none'
 if(a.radius!==undefined)css.borderRadius=a.radius+'px'
 if(a.clear)Object.assign(css,{background:'transparent',boxShadow:'none',border:'none'})
 if(a.ink)Object.assign(inner,{color:a.ink,'-webkit-text-fill-color':a.ink})
 if(a.font)inner.fontFamily=generateFontCss(a.font).bodyFontFamily
 return rule(sel,css)+rule(sel+','+sel+' *',inner)
}
export function hide107(sel:string,p:string){
 return ['lbl','mlbl','th-lbl','label','bar-label','em','ic','who','inv-lbl','tlbl','p-lbl'].map(x=>sel+' .'+p+'-'+x).concat(sel+' .'+p+'-score > span:first-child',sel+' > details > summary > span').join(',')+'{display:none !important;}'+sel+' > details > summary{font-size:0 !important;}'+sel+' > details > summary::after{content:"•••";font-size:14px !important;}'
}
export function ruleKey107(name:string){
 return 'r:'+name.slice(name.indexOf('-')+1).replace(/^(meter\d+)-\d+$/,'$1')
}
