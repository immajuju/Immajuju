// One Display rule per channel. $1 keeps the complete quote, subsequent
// groups can contain only the fixed suffixes listed here, never user text.
export const feelings=[
 {name:'เน้น',marks:['!','！'],sample:'รอก่อน!',color:'#ffb491',motion:1},
 {name:'ตะโกน',marks:['!!!','！！！','!!','！！'],sample:'ห้ามไป!!!',color:'#ff939f',motion:2},
 {name:'สงสัย',marks:['?','？'],sample:'คิดถึงกันไหม?',color:'#9ce9ff',motion:3},
 {name:'ลังเล',marks:['...','…'],sample:'คือว่า...',color:'#d7c0ff',motion:4},
 {name:'อ้อน',marks:['♡','♥','❤️','❤'],sample:'อยู่ต่ออีกนิดนะ♡',color:'#ffbbdd',motion:5}
];
export const motionNames=['นิ่ง','สั่นเบา','เน้นจังหวะ','เด้งขึ้น','ค่อย ๆ ชัด','แสงเรือง','ลอยขึ้น','หายใจ','เงาสลับ'];
export type Feeling={on:boolean;color:string;motion:number;strength:number;seconds:number;loop:boolean;bold:boolean};
export const defaultFeelings=():Feeling[]=>feelings.map((f,i)=>({
 on:true,color:f.color,motion:f.motion,strength:3,seconds:i===0 ? 0.6 : 1,loop:false,bold:i<2
}));
export type Emotions={enabled:boolean;items:Feeling[]};
export function moodRule(expression:string,html:string,cls:string,config?:Emotions){
 const active=config?.enabled?config.items.flatMap((f,i)=>f.on?[i]:[]):[];
 if(!config||!active.length)return {expression,html,css:''};
 // Preserve V72's paired delimiters, empty-quote guard and attribute guard.
 // Capture the longest recognized ending immediately before the closer.
 const ending=feelings.flatMap(f=>f.marks).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.?]/g,'\\$&')).join('|');
 let refs='';
 let group=1;
 if(expression.includes('<npc_dialog>')){
   refs='$2';
   expression=expression.replace(']+)',']*?(?:('+ending+')[ \\t]*)?)');
 }else expression=expression.replace(/\]\+(\)?[”」』】])/g,(_,close)=>{
   refs+='$'+(++group);
   return ']*?(?:('+ending+')[ \\t]*)?'+close;
 });
 html=html.replace('jud-box '+cls+'"','jud-box '+cls+' mood'+refs+'"')
   .replace('$1',()=>'<span class="jud-feel">$1</span>');
 const css=active.map(i=>{
   const f=config.items[i],n=f.strength,c=f.color;
   const key=cls+'-feel'+i;
   const targets=(part:string)=>feelings[i].marks.map(mark=>'.'+cls+'[class~="mood'+mark+'"] .jud-'+part).join(',');
   const roots=targets('feel');
   const accents=(i===1&&html.includes('jud-card')?targets('card')+'{border-color:'+c+' !important;}':'')+
    (html.includes('jud-ink')?targets('ink')+'{background:none !important;animation:none !important;}':'');
   const dim=(1-n*.085).toFixed(2);
   const frames=[
    null,
    ['transform:translateX(-'+n+'px)','transform:translateX('+n+'px)'],
    ['transform:scale(1)','transform:scale('+(1+n*.012).toFixed(3)+')'],
    ['transform:translateY(0px)','transform:translateY(-'+n+'px)'],
    ['opacity:'+(1-n*.16).toFixed(2),'opacity:1'],
    ['text-shadow:0 0 0px '+c,'text-shadow:0 0 '+n*3+'px '+c],
    ['transform:translateY('+n*2+'px);opacity:'+dim,'transform:translateY(0px);opacity:1'],
    ['opacity:1','opacity:'+dim],
    ['text-shadow:-'+n+'px 0 4px '+c+'99','text-shadow:'+n+'px 0 4px '+c+'99']
   ][f.motion];
   let body='color:'+c+' !important;-webkit-text-fill-color:'+c+' !important;'+(f.bold?'font-weight:700 !important;':'');
   if(!frames)return accents+roots+'{'+body+'}';
   const fade=f.motion===4||f.motion===6;
   const steps=f.motion===1?6:fade?1:2;
   if([1,2,3,6].includes(f.motion))body+='display:inline-block !important;max-width:100% !important;vertical-align:baseline !important;overflow-wrap:anywhere !important;';
   body+='animation:'+key+' '+(f.seconds/steps).toFixed(3)+'s ease-in-out '+(f.loop?'infinite':steps)+' alternate !important;';
   return accents+roots+'{'+body+'}@keyframes '+key+'{from{'+frames[0]+'}to{'+frames[1]+'}}@media (prefers-reduced-motion:reduce){'+roots+'{animation:none !important;}}';
 }).join('\n');
 return {expression,html,css};
}
