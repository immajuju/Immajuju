import layout from './scene200.json';

// One coordinate system for painted objects and their accessible targets.
export function fitHouse(screenW,screenH){
  const portrait = screenH > screenW;
  const key = portrait ? 'mobile' : 'ipad';
  const source = layout['title-'+key];
  const width = source.width;
  const height = portrait
    ? Math.max(1376,Math.min(source.height,Math.round(width*screenH/screenW)))
    : source.height;
  const scale = Math.min(screenW/width,screenH/height);
  const trim = source.height-height;
  const tight = trim/(1823-1376);
  const titleCut = Math.round(130*tight);
  const homeCut = Math.round(62*tight);
  const goatLift = Math.round(78*tight);
  const edge = 9/scale;
  const space = 4/scale;
  const target = 44/scale;
  function arrange(kind,cut){
    const old=layout[kind+'-'+key];
    const layers=old.layers.map(o=>({...o}));
    const ui = name=>layers.find(o=>o.file==='ui/'+name+'.png');
    for(const o of layers){
      if(!o.file.startsWith('ui/'))o.y-=cut;
      if(kind==='home' && (o.file.includes('goat-run')||o.file.includes('shadow')))o.y-=goatLift;
      if(['sew','doll','garden','library'].some(n=>o.file==='ui/'+n+'.png'))o.y-=cut;
    }
    function shrink(o,f){
      const dx=o.w*(1-f)/2;
      o.x+=dx;o.w*=f;o.h*=f;
    }
    if(kind==='title'){
      if(portrait){
        shrink(ui('title'),1-.32*tight);
        const start=ui('start');
        shrink(start,1-.24*tight);
        start.y=Math.min(start.y,height-start.h-28);
        const audio=ui('audio');
        audio.x=Math.min(audio.x,width-edge-(audio.w+Math.max(audio.w,target))/2);
      }
    }else{
      const dock=ui('dock');
      if(portrait){
        dock.h-=25*tight;
        dock.y=Math.min(dock.y,height-dock.h-20);
      }
      // Reserve the rightmost targets first, moving the artwork along with the hit areas.
      let right=width-edge;
      for(const name of ['profile','mail','sun']){
        const o=ui(name);
        const d=Math.max(target,o.w);
        const cx=Math.min(o.x+o.w/2,right-d/2);
        o.x=cx-o.w/2;
        o.y=Math.max(o.y,edge+(d-o.h)/2);
        right=cx-d/2-space;
      }
      if(!portrait){
        const bottom = Math.max(...["sun","mail","profile"].map(name=>{
          const o=ui(name);return o.y+(o.h+Math.max(target,o.h))/2;
        }));
        for(const name of ["sew","doll"]){
          const o=ui(name);o.y=Math.max(o.y,bottom+space+(Math.max(target,o.h)-o.h)/2);
        }
      }
      const logo=ui('logo');
      shrink(logo,Math.min(1-.30*tight,(right-logo.x)/logo.w));
      logo.x=Math.min(logo.x,right-logo.w);
      if(portrait)logo.y=Math.max(12,logo.y-10*tight);
    }
    return {...old,height,layers,cut,originalHeight:old.height};
  }
  return {portrait,width,height,scale,title:arrange('title',titleCut),home:arrange('home',homeCut),goatLift};
}
