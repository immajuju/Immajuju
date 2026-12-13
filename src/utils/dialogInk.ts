import type {Voice} from './dialogStudio';
export const motions=[
 ['ไปทางขวา',1,0,90,'linear'],['ไปทางซ้าย',-1,0,90,'linear'],
 ['ไหลขึ้น',0,-1,180,'linear'],['ไหลลง',0,1,180,'linear'],
 ['เฉียงขึ้น',1,-1,45,'linear'],['เฉียงลง',1,1,135,'linear'],
 ['แกว่งไปกลับ',1,0,90,'ease-in-out alternate'],['คลื่นแนวตั้ง',0,1,180,'ease-in-out alternate'],
 ['กระจกสลับสี',-1,1,45,'ease-in-out alternate'],['ประกายพาดผ่าน',1,0,110,'ease-in']
] as const;

// Keep each tile periodic and position it in pixels for the Rubii from/to validator.
export function inkRules(v:Voice,cls:string){
  if(!v.extra.length)return '';
  const colors=[v.ink,...v.extra.slice(0,3)];
  const active=motions[v.motion-1];
  const [,x,y,angle,timing]=active||motions[0];
  const key=cls+'-flow';
  const size=y?64:176;
  const stops=v.motion===10?[v.ink+' 0%',v.ink+' 35%',...colors.slice(1),v.ink+' 65%',v.ink+' 100%']:
    active?[...colors,...colors.slice(1,-1).reverse(),v.ink]:colors;
  const sel='.'+cls+' .jud-ink';
  const anim=active?'animation:'+key+' '+v.speed+'s '+timing+' infinite !important;':'';
  return '@supports ((background-clip:text) or (-webkit-background-clip:text)){'+sel+
    '{background-color:'+v.ink+' !important;background-image:linear-gradient('+angle+'deg,'+stops.join(',')+') !important;'+
    'background-size:'+(active?size+'px '+size+'px':'100% 100%')+' !important;background-repeat:repeat !important;'+
    '-webkit-background-clip:text !important;background-clip:text !important;color:transparent !important;-webkit-text-fill-color:transparent !important;'+anim+'}}'+
    (active?'\n@keyframes '+key+'{from{background-position:0px 0px}to{background-position:'+size*x+'px '+size*y+'px}}'+
      '\n@media (prefers-reduced-motion:reduce){'+sel+'{animation:none !important}}':'');
}

export function trimStyle(index:number,tint:string,right:boolean){
 const a=right?'right':'left',b=right?'left':'right';
 const radius=(near:number,far:number)=>right?far+'px '+near+'px '+far+'px '+near+'px':near+'px '+far+'px '+near+'px '+far+'px';
 const edge=(side:string,n:number)=>'border-'+side+':'+n+'px solid '+tint+';';
 const entries=[
  '', 'border-radius:32px;border-width:2px;', 'border-radius:22px 22px 8px 8px;'+edge('bottom',4),
  'border-radius:'+radius(22,3)+';box-shadow:inset 0 0 16px '+tint+'66;',
  'border-radius:26px;border:3px double '+tint+';',
  'border-radius:3px;box-shadow:'+(right?'-':'')+'4px 4px 0 '+tint+'aa;',
  'border-radius:23px 23px 2px 2px;'+edge(a,4)+edge(b,4),
  'border-radius:9px 9px 24px 24px;box-shadow:inset 0 4px 0 '+tint+'77,0 0 12px '+tint+'55;',
  'border-radius:0;border:0;'+edge(a,4),
  'border:0;'+edge('top',3)+edge('bottom',1)+'border-radius:0;',
  'border:0;'+edge(a,6)+edge(b,2)+'border-radius:6px;',
  'border:0;'+edge(b,5)+'border-radius:'+radius(16,0)+';',
  'border:0;border-radius:0;border-'+a+':6px double '+tint+';'+edge('bottom',1),
  'border:0;'+edge('bottom',4)+'border-radius:18px 18px 0 0;',
  'border-radius:14px;', 'border-radius:0;box-shadow:0 4px 0 '+tint+'77;',
  'border-radius:30px 30px 3px 3px;padding:7px;',
  'border-radius:'+radius(22,3)+';border-width:2px;',
  'border-radius:5px;'+edge(a,6)+'padding:6px;',
  'border-radius:3px;'+edge(a,3),
  'border-radius:20px;box-shadow:0 4px 0 '+tint+'66;',
  'border-radius:0;border:3px double '+tint+';',
  'border-radius:'+radius(0,19)+';'+edge('bottom',3),
  'border-radius:17px;box-shadow:inset 0 0 18px '+tint+'77;'+edge('top',2),
  'border:0;border-radius:8px;'+edge('bottom',5)+edge(a,4)
 ];
 return entries[index]||'';
}
