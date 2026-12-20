// Draw once per generated pack. No external artwork, shared SVG IDs or scripts.
export const directions=['คลาสสิก','ม่านแสง','จดหมาย','คลื่นวิทยุ']
const repeat=(n:number,draw:(i:number)=>string)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const star=(x:number,y:number,r:number)=>'<path transform="translate('+x+' '+y+') scale('+r+')" d="M0 -1 Q.05 -.06 .76 0 Q.05 .06 0 1 Q-.05 .06 -.76 0 Q-.05 -.06 0 -1"/>'
export function scene128(mode:number){
 const dust=repeat(29,i=>'<circle cx="'+(i*71%318)+'" cy="'+(4+i*17%49)+'" r="'+(i%3===1?1:.5)+'"/>')
 const flower=(x:number,y:number,size:number)=>'<g transform="translate('+x+' '+y+') scale('+size+')">'+repeat(5,i=>'<path transform="rotate('+72*i+')" d="M0 0 Q-14 -9 -5 -15 Q0 -20 5 -15 Q14 -9 0 0" fill="#e9969c" stroke="#fff2d4" stroke-width=".8"/>')+'<circle r="4" fill="#ffe4ad"/></g>'
 const spray='<path d="M0 78Q65 77 102 15 M22 67L25 20 M41 65Q80 68 110 46" fill="none" stroke="#758770"/>'+repeat(6,i=>'<path transform="translate('+(11+i*14)+' '+(75-i*i*2)+')" d="M0 0 Q-17 -14 -11 -27 Q3 -16 0 0 M1 1 Q15 -9 24 -3 Q14 6 1 1" fill="#779381"/>')+flower(24,31,1)+flower(54,58,.7)+flower(90,20,.55)
 const art=mode===2?spray+'<g transform="translate(320 0) scale(-1 1)">'+spray+'</g><g transform="rotate(-7 160 40)" stroke="#b47556"><rect x="119" y="14" width="82" height="54" rx="3" fill="#fff5de"/><path d="M119 68L160 32 201 68 M119 14L160 49 201 14" fill="#f7dfbe"/><circle cx="160" cy="44" r="10" fill="#a44245"/><circle cx="160" cy="44" r="7" fill="none" stroke="#ecb57a"/>'+star(160,44,5)+'</g>':
 mode===3?dust+'<circle cx="233" cy="45" r="31" fill="#ff9eac"/>'+repeat(7,i=>'<path d="M198 '+(33+i*6)+'h69" stroke="#552959" stroke-width="'+(i*.45+1)+'"/>')+repeat(24,i=>{
 const h=9+i*17%35
 return '<g transform="translate('+i*14+' '+(80-h)+')"><rect width="14" height="'+h+'" fill="'+(i%2?'#221d46':'#35315b')+'"/><path d="M3 4h3m3 0h2M4 9h2m3 6h2" stroke="#feb6dd"/></g>'
 })+'<path d="M0 54H22l6 -8 6 15 6 -34 7 44 7 -32 6 23 7 -11 5 3H97l6 -10 6 12 6 -35 6 46 8 -25 6 12h34" stroke="#7bfaff" stroke-width="2" fill="none"/>'+star(76,21,8)+star(291,16,5):
 dust+repeat(9,i=>'<path d="M-5 '+(15+i*4)+' C85 121 163 '+(-68+i*3)+' 327 '+(13+i*5)+' Q221 '+(-12+i*3)+' 147 '+(44+i*2)+' T-5 '+(15+i*4)+'" fill="'+(i<4?'#7bf8ef':'#e0a3ff')+'" opacity=".13"/>')+
 '<g fill="none" stroke="#fff1c6" stroke-width=".6"><circle cx="160" cy="38" r="32"/><circle cx="160" cy="38" r="29"/><ellipse cx="160" cy="38" rx="58" ry="12" transform="rotate(-14 160 38)"/><path d="M28 0v31M50 0v14M282 0v35M266 0v16"/></g><path d="M165 20 A19 19 0 1 0 178 48 A20 20 0 0 1 165 20" fill="#ffefc0"/>'+star(28,31,8)+star(50,14,4)+star(282,35,9)+star(266,16,4)+star(168,33,6)+star(207,21,5)+star(113,55,4)+
 '<path d="M0 48L27 56 51 47 95 69 117 60 151 74 209 61 231 66 270 48 295 56 320 42V80H0" fill="#7769b1"/><path d="M0 55L53 72 84 63 138 80 201 74 238 61 256 67 320 51V80H0" fill="#292653"/>'+repeat(18,i=>'<path transform="translate('+(i<9?i*10:320-(i-9)*10)+' 80)" d="M-7 0L0 -'+(33-i%9*3+i%3*4)+' 7 0" fill="#171937"/>')
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 80" width="100%" fill="#fff1cd" aria-hidden="true">'+art+'</svg>'
}
export function art128(p:string,mode:number,bg:string,a:string,ink:string,motion:number){
 const letter=mode===2,radio=mode===3
 const span=(id:string,v:string)=>'<span class="'+p+'-'+id+'">'+v+'</span>'
 const dark=parseInt(bg.slice(1,3),16)<128
 const tint=radio?'#ff689f':letter?'#d69460':'#9d87ff'
 const glass=dark?'#ffffff0e':'#ffffff95'
 const edge='1px solid '+a+'36'
 const rule=(key:string,style:string)=>'.'+p+'-'+key+'{'+style.split(';').join(' !important;')+' !important;}'
 // Keep only ordinary text and spans in the tag. The ornament is also
 // readable if a host runs display rules before expanding tag templates.
 const ornament=letter?'✧　❀　✉　❀　✧':radio?'✦　▂▅▇▃▆▂　✦':'✧　⋆　☾　⋆　✧'
 const illustration=scene128(mode).replace(/<(circle|path|rect|ellipse)([^<>]*)\/>/g,'<$1$2></$1>')
 const title=(name:string,person:string,photo:string,fold:boolean,count:number)=>{
 const meta=span('caption',(letter?'PRIVATE LETTER':radio?'ON AIR  •  FM':'✦  AURORA  ✦')+'　/　'+String(count).padStart(2,'0'))
 const text=span('title',name)+(person?span('person',person):'')
 const portrait=photo?'<img src="'+photo+'" class="'+p+'-pic" alt="">':''
 const line=span('by',portrait+span('text',text)+(fold?span('chev','⌄'):''))
 const sky=span('sky',ornament)
 return span('cover',radio?meta+line+sky:letter?meta+sky+line:sky+meta+line)
 }
 const thought=(label:string,n:number)=>{
 const no=String(n+1).padStart(2,'0')
 const mark=span('mark',letter?no+'.':radio?'CH '+no:['✧','☾','✴','✉','♡','◇'][n%6])
 return span('entry',mark+span('text',span('label',label)+span('copy','$1')))
 }
 const app=(i:number,name:string,body:string)=>{
 const path=['M17 17L23 23M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11','M5 2H21V22H5ZM3 7H7M3 12H7M3 17H7M10 8H17M10 13H15','M14 2A10 10 0 1 0 22 16A11 11 0 0 1 14 2M18 5V11M15 8H21','M2 5H22V20H2ZM2 5L12 14L22 5'][i]
 const glyph='<svg viewBox="0 0 25 25" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"></path></svg>'
 return '<details class="'+p+'-app"><summary class="'+p+'-sum">'+span('icon'+i+' '+p+'-icon',glyph)+name+'</summary>'+body+'</details>'
 }
 const dock='<div class="'+p+'-dock">'+span('bar','● ● ●'+span('island','•')+'▰')+'<div class="'+p+'-apps">$1</div>'+span('home','')+'</div>'
 let css=rule('box','background:linear-gradient('+(radio?135:165)+'deg,'+a+'18,transparent 44%,'+tint+'26),'+bg+';padding:10px;border-radius:'+(letter?9:25)+'px;box-shadow:inset 0 1px 1px #ffffff69,0 6px 18px #16103820;overflow:hidden')+
 rule('cover','display:block;text-align:'+(radio?'left':'center')+';padding-bottom:8px')+
 rule('sky','display:block;border-radius:'+(letter?3:16)+'px;overflow:hidden;line-height:3;color:'+(letter?'#925336':'#fff4da')+';text-align:center;background:'+(letter?'linear-gradient(115deg,#fff2d9,#f6dbcc)':radio?'linear-gradient(160deg,#181133,#76316e,#ff847e)':'linear-gradient(154deg,#12183f,#484089 54%,#276984)'))+
 rule('sky svg','display:block;width:100%;height:auto')+
 rule('caption','display:block;letter-spacing:2.1px;font:600 10px/1.6 monospace;color:'+a+';padding:8px 4px 3px')+
 rule('by','display:flex;align-items:center;gap:8px;padding:5px 7px')+rule('text','display:block;flex:1;min-width:0')+
 rule('title','display:block;font-size:21px;line-height:1.45;font-weight:700;color:'+ink)+rule('person','display:block;color:'+a+';font-size:13px')+
 rule('chev','border:'+edge+';border-radius:999px;width:27px;height:27px;text-align:center')+
 rule('pic','border-radius:15px;border:2px solid '+a+'77')+
 rule('row','padding:11px;margin:6px 0;background:'+(letter?'transparent':glass)+';border:'+(letter?'none':edge)+';border-bottom:'+edge+';border-radius:'+(letter?0:radio?7:17)+'px')+
 rule('entry','display:flex;align-items:flex-start;gap:10px')+
 rule('mark','display:block;flex-shrink:0;text-align:center;color:'+(letter?a:'#fff')+';font:'+(letter?'italic 20px/30px Georgia':radio?'bold 10px/24px monospace':'22px/36px Georgia')+';width:'+(radio?48:36)+'px;border-radius:'+(radio?4:12)+'px;background:'+(letter?'transparent':radio?'#49245f':'linear-gradient(140deg,#5278a8,#9260aa,#bb6288)')+';box-shadow:'+(letter?'none':'inset 0 1px 2px #ffffff99,0 4px 12px '+tint+'42'))+
 rule('label','display:block;color:'+a+';font-size:12px;font-weight:700')+rule('copy','display:block;line-height:1.6')+
 rule('meter','padding:9px 11px;background:'+glass+';border-radius:12px;margin:6px 0')+
 rule('score span:last-child','padding:0 7px;border-radius:999px;background:'+a+'18;color:'+a+';font-weight:700')+
 rule('track','height:'+(letter?4:9)+'px;background:'+a+'24;margin-top:6px;border-radius:8px;overflow:hidden')+
 rule('fill','height:100%;background:linear-gradient(90deg,'+a+','+tint+','+(radio?'#38d6df':letter?'#bb5049':'#ef94c4')+');border-radius:8px;box-shadow:0 0 9px '+tint+'77')+
 rule('shine','display:block;height:100%;background:'+(radio?'repeating-linear-gradient(90deg,transparent,transparent 6px,'+bg+' 6px,'+bg+' 8px)':'linear-gradient(180deg,#ffffff88,transparent)'))
 const dockCss=rule('dock','padding:8px 5px;margin:9px 0 2px;border-radius:24px;background:linear-gradient(130deg,'+tint+'33,'+glass+','+a+'17);border:2px solid '+a+'55;box-shadow:inset 0 1px 2px #ffffff99')+
 rule('bar','display:flex;align-items:center;justify-content:space-between;padding:0 11px 9px;font-size:9px')+rule('island','background:#151324;border-radius:999px;width:60px;text-align:right;color:#555576;padding-right:6px')+
 rule('home','display:block;width:36%;height:3px;background:'+ink+'80;margin:12px auto 0;border-radius:999px')+
 rule('apps','display:flex;flex-wrap:wrap;justify-content:space-evenly;gap:3px')+rule('app','flex:1 0 22%;min-width:0;text-align:center;font-size:11px')+rule('app[open]','flex-basis:100%')+rule('phbody','text-align:left;font-size:14px')+
 rule('icon','display:flex;justify-content:center;align-items:center;width:42px;height:42px;border-radius:14px;margin:4px auto;color:#fff;box-shadow:inset 0 2px 3px #ffffff80,0 4px 9px #16103424')+
 ['#327996','#ba753c','#7350a8','#b64784'].map((h,i)=>rule('icon'+i,'background:linear-gradient(145deg,'+h+','+h+'bc),#555')).join('')
 css+=dockCss+rule('cashhero','background:linear-gradient(120deg,'+a+'33,'+tint+'33);border:'+edge+';border-radius:17px')+rule('chatbubble','box-shadow:0 2px 6px '+a+'18')
 if(letter)css+=rule('dock','border:3px double '+a+'65;border-radius:8px;background:'+glass)+rule('bar','display:none')+rule('home','display:none')+
 rule('apps','gap:6px;padding:3px')+rule('app','flex-basis:45%;border-radius:4px;border:'+edge+';padding:5px 0;background:'+a+'09')+
 rule('app[open]','flex-basis:100%')+rule('icon','display:inline-flex;vertical-align:middle;border-radius:999px;width:32px;height:32px;margin:0 5px 0 0;color:'+a+';background:'+a+'13;box-shadow:none')+rule('icon svg','width:18px')
 if(radio)css+=rule('dock','background:#191632;color:#ffe4fe;border-radius:10px;border:1px solid #ac83f6')+
 rule('bar','color:#60ede8')+rule('island','background:repeating-linear-gradient(90deg,#7cf3ea,#7cf3ea 3px,transparent 3px,transparent 6px);height:5px;color:transparent;border-radius:0')+
 rule('home','height:2px;background:#fe86bd')+rule('phname','color:#b5eeff')+rule('phtime','color:#b5eeff')+
 ['#72fffa','#ffda90','#cba3ff','#ff96d6'].map((h,i)=>rule('icon'+i,'border:1px solid '+h+';background:#251938;color:'+h+';border-radius:999px;box-shadow:0 0 9px '+h+'40,inset 0 0 9px '+h+'38')).join('')
 if(motion)css+='@keyframes '+p+'-glow128{from{opacity:.82}to{opacity:1}}'+rule('sky svg','animation:'+p+'-glow128 3s ease-in-out infinite alternate')
 return {css,dockCss,title,thought,app,dock,ornament,illustration}
}
