import {generateFontCss,getFontById} from '../data/fonts';
import {BG_PATTERN_THEMES as patterns} from '../data/bgPatternThemes';
import {stroke101,frames101,borders101,paths101,moves101} from '../data/status101';
export const animations103=[...moves101.map(t=>t.label),'ลอยนุ่ม','เลื่อนไปขวา','เลื่อนไปซ้าย','ขึ้นเฉียงเบา'];
export const palettes=[
 ['นมสตรอว์เบอร์รี','#fff1f6','#702846','#ad385f'],['ฟ้าหลังฝน','#edf6ff','#26436a','#2d619a'],['พลัมเที่ยงคืน','#35263f','#fff2fa','#ffd2ea'],
 ['สวนมัทฉะ','#eff9ec','#244936','#397152'],['ชาพีช','#fff1de','#692e21','#a3432e'],['จันทร์เหนือทะเล','#152b42','#ecf7ff','#a5e2ff'],
 ['ไลแลค','#f6efff','#493062','#763b99'],['กระดาษเก่า','#f7eddc','#4c3124','#93512c'],['ไวน์แดง','#441d2e','#fff2ed','#ffc7ae'],['มินต์','#e7faf9','#16454b','#196568']
];
const cuts=['จดหมาย','แถบริบบิ้น','กรอบคู่','ป้ายมน','สมุดเย็บมือ'];
export const memoryLooks=cuts.flatMap(c=>palettes.map(p=>c+' · '+p[0]));
export const eventLooks=cuts.flatMap(c=>['กลีบชมพู','หมอกคราม','กำมะหยี่','ใบชา'].map(x=>c+' · '+x));
export function paper103(i:number,event=false){
 const j=Math.floor(i/(event?4:10)),k=i%(event?4:10);
 const [,bg,ink,accent]=palettes[k];
 const pattern=patterns.filter(x=>x.tone===(['#35263f','#152b42','#441d2e'].includes(bg)?'dark':'light'))[i%12];
 return {bg,ink,accent,edge:accent,font:['mali','kodchasan','noto-serif-thai','pridi','maitree'][j],
  radius:[16,5,10,28,12][j],size:15,titleSize:[17,18,19,16,17][j],padding:[14,12,16,15,13][j],shadow:[12,0,8,15,4][j],
  border:[1,3,2,0,5][j],width:[1,4,4,0,2][j],align:j===3?'center':'left',pattern:j===0?'':pattern?.id||'',opacity:85,
  motion:0,speed:2200,background:'',photo:'',position:0,height:160,leading:17,divider:true};
}
export type Paper103=ReturnType<typeof paper103>;
export function image103(url:string){
 if(url&&(!/^https:\/\/[a-z0-9.-]+\/[a-z0-9_.%~\/-]+$/i.test(url)||url.length>500||/script/i.test(url)))throw Error('ใช้ลิงก์ภาพ HTTPS โดยตรง ไม่มีพารามิเตอร์');
}
export function photo103(p:string,url:string){
 image103(url);return url?'<img class="'+p+'-art" alt="ภาพประกอบ" src="'+url+'">':'';
}
export function paint103(p:string,a:Paper103,base:string){
 const f=generateFontCss(a.font);
 if(!getFontById(a.font)||!f.isRubiiSafe||/script/i.test(f.headCss+f.bodyFontFamily))throw Error('เปลี่ยนฟอนต์เพื่อใช้ใน Rubii');
 if(![a.bg,a.ink,a.accent,a.edge].every(c=>/^#[a-f0-9]{6}$/i.test(c))||!['left','center','right'].includes(a.align))throw Error('ตรวจสีและตำแหน่ง');
 image103(a.background);
 const pat=patterns.find(t=>t.id===a.pattern);
 const layers:string[]=[];
 if(a.border>=4&&borders101[a.border-4]){
  for(const [place,angle] of [['top',90],['bottom',90],['left',0],['right',0]] as const)
   layers.push(stroke101(a.border-4,a.edge,a.accent,angle)+' '+place+'/'+(angle?'100% '+a.width+'px':a.width+'px 100%')+' no-repeat');
 }
 const wash=a.bg+Math.round(a.opacity*2.55).toString(16).padStart(2,'0');
 layers.push('linear-gradient('+wash+','+wash+')');
 if(a.background)layers.push('url("'+a.background+'") center/cover no-repeat');
 if(pat){
  // Keep gradient stops together when assigning a tile size to each layer.
  let depth=0,start=0;
  for(let i=0;i<=pat.background.length;i++){
   const ch=pat.background[i];
   if(ch==='(')depth++;
   if(ch===')')depth--;
   if((ch===','&&!depth)||i===pat.background.length){
    const layer=pat.background.slice(start,i).trim();
    layers.push(layer+(pat.backgroundSize&&layer.includes('gradient(')?' 0 0/'+pat.backgroundSize:''));
    start=i+1;
   }
  }
 }
 const box='.'+p+'-box',tick='.'+p+'-tick',anim=p+'-sway';
 const border=a.border===1||a.border===2?a.width+'px '+(a.border===2?'double':'solid')+' '+a.edge:'none';
 const move=paths101[a.motion-1];
 const offset=[[0,-3],[4,0],[-4,0],[2,-3]][a.motion-paths101.length-1];
 const frames=move?frames101(anim,a.motion-1):offset?'@keyframes '+anim+'{from{transform:translate(0px,0px)}to{transform:translate('+offset[0]+'px,'+offset[1]+'px)}}':'';
 return f.headCss+'\n'+base+tick+'{font-family:'+f.bodyFontFamily+';}'+box+','+box+' *{font-family:'+f.bodyFontFamily+';}'+box+'{font-family:'+f.bodyFontFamily+';color:'+a.ink+' !important;background:'+layers.join(',')+' !important;line-height:'+a.leading/10+' !important;}'+
 box+'{text-align:'+a.align+';padding:'+a.padding+'px;border-radius:'+a.radius+'px;border:'+border+';'+(a.border===3?'border-left:'+a.width+'px solid '+a.edge+';':'')+'box-shadow:'+(a.shadow?'0 3px '+a.shadow+'px '+a.edge+'44':'none')+';font-size:'+a.titleSize+'px;'+(frames?'animation:'+anim+' '+a.speed+'ms ease-in-out infinite alternate;':'')+'}'+
 box+' summary,'+box+' > span:first-child,.'+p+'-prize,.'+p+'-label{color:'+a.accent+' !important;}.'+p+'-text,.'+p+'-row,.'+p+'-prize{font-size:'+a.size+'px;}.'+p+'-row{border-top:'+(a.divider?'1px solid '+a.edge+'55':'none')+';}.'+p+'-art{display:block;width:100%;height:'+a.height+'px;object-fit:cover;border-radius:'+Math.min(a.radius,16)+'px;margin:8px auto;}'+frames;
}
