import React, { useEffect, useRef, useState, type ReactNode } from 'react';

export type DeskMode = 'split' | 'large' | 'mini';
export function SizeButtons({mode, change}:{mode:DeskMode;change:(v:DeskMode)=>void}) {
  return <div className="ed-sizes">
    {mode!=='large'&&<button type="button" aria-label={mode==='mini'?'คืนขนาดพรีวิว':'ย่อพรีวิว'} onClick={()=>change(mode==='mini'?'split':'mini')}>{mode==='mini'?'คืนขนาด':'ย่อ'}</button>}
    <button type="button" aria-label={mode==='large'?'กลับไปแต่ง':'ขยายพรีวิว'} onClick={()=>change(mode==='large'?'split':'large')}>{mode==='large'?'กลับไปแต่ง':'ขยาย'}</button>
  </div>
}

// Keep each panel mounted with its own scroll container. The preview never moves
// between DOM parents, so switching tools does not reload the iframe.
export function EditDesk({preview,bar,tabs,icons,children,active,onTab,kind='',title}:{
  preview:ReactNode;bar:ReactNode;tabs:string[];icons?:string[];children:ReactNode;active?:number;
  onTab?:(i:number)=>void;kind?:string;title:string;
}) {
  const [mode,setMode]=useState<DeskMode>('split');
  const [index,setIndex]=useState(0);
  const current=active??index;
  const area=useRef<HTMLDivElement>(null);
  useTypingViewport(area);
  useEffect(()=>{
    const el=area.current;
    if(kind!=='sticker'||!el)return;
    const reveal=()=>setMode('split');
    el.addEventListener('edit-part',reveal);
    return ()=>el.removeEventListener('edit-part',reveal);
  },[kind]);
  const panels=React.Children.toArray(children);
  const align=()=>{
    const el=area.current;
    if(!el||kind==='wizard'||el.closest('.clock153'))return;
    const r=el.getBoundingClientRect();
    const dock=document.querySelector('.dock')?.getBoundingClientRect();
    const top=(document.querySelector('.topbar')?.getBoundingClientRect().bottom||66)+8;
    const bottom=dock?.height?dock.top-6:innerHeight-6;
    if(r.top<top-3||r.bottom>bottom+3)window.scrollBy({top:r.top-top,behavior:'instant'});
  };
  useEffect(()=>{
    if(mode==='split')return;
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();setMode('split')}};
    document.addEventListener('keydown',escape);
    return ()=>document.removeEventListener('keydown',escape);
  },[mode]);
  return <div className={'ed-desk ed-'+kind+' ed-'+mode} ref={area} role="region" aria-label={title}
    onClick={e=>{
      if((e.target as Element).closest('.ed-empty button'))setMode('split');
      align();
    }} onFocus={e=>{if(e.target.matches('input,textarea,select'))align()}}>
    <div className="ed-view">
      <div className="ed-bar">{bar}<SizeButtons mode={mode} change={setMode}/></div>
      <div className="ed-canvas">{preview}</div>
    </div>
    <div className="ed-tools" hidden={mode==='large'}>
      <div className="ed-tabs" role="group" aria-label={'เครื่องมือ'+title}>
        {tabs.map((text,i)=><button type="button" key={text} aria-pressed={current===i}
          onClick={()=>{setIndex(i);onTab?.(i)}}>{icons?.[i]&&<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[i]}/></svg>}{text}</button>)}
      </div>
      {panels.map((panel,i)=><div key={i} className="ed-sheet" hidden={current!==i} role="region" aria-label={tabs[i]}>{panel}</div>)}
    </div>
  </div>
}

// Scripts stay disabled in the locally generated sticker frame. Preserve its
// reading position and open drawers when editing text, colors or spacing.
export function StickerFrame({doc,focusId,onPick}:{doc:string;focusId:string|null;onPick:(key:string)=>void}){
  const pick=useRef(onPick);
  pick.current=onPick;
  const frame=useRef<HTMLIFrameElement>(null);
  const follow=()=>{
    const d=frame.current?.contentDocument;
    if(!d||!focusId)return;
    const node=Array.from(d.querySelectorAll<HTMLElement>('[data-ju-part]')).find(el=>el.dataset.juPart===focusId);
    if(!node)return;
    const panel=node.parentElement?.closest('details');
    if(panel)panel.open=true;
    const r=node.getBoundingClientRect();
    d.defaultView?.scrollBy(0,r.top-Math.max(4,(d.documentElement.clientHeight-r.height)/2));
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      node.animate?.([{outline:'2px solid #e278ab'},{outline:'2px solid transparent'}],{duration:900});
  };
  useEffect(follow,[focusId]);
  const state=useRef({y:0,open:new Map<string,boolean>()});
  return <iframe ref={frame} className="ju-sb-preview-iframe" title="พรีวิวตู้สติ๊กเกอร์ Rubii" sandbox="allow-same-origin"
    referrerPolicy="no-referrer" srcDoc={doc} onLoad={e=>{
      const d=e.currentTarget.contentDocument;
      if(!d?.body)return;
      for(const node of d.querySelectorAll<HTMLElement>('[data-ju-part]')){
        node.style.cursor='pointer';
        node.title=node.dataset.juPart?.startsWith('device111')?'แตะไอคอนเพื่อเปิดแอป':'แตะเพื่อแก้ข้อความ';
        node.addEventListener('click',event=>{
          if((event.target as Element)?.closest?.('summary')||node.dataset.juPart?.startsWith('device111'))return;
          event.preventDefault();
          frame.current?.dispatchEvent(new CustomEvent('edit-part',{bubbles:true}));
          pick.current(node.dataset.juPart!);
        });
      }
      const saved=state.current;
      const nodes=Array.from(d.querySelectorAll('details'));
      nodes.forEach((el,i)=>{
        if(el.closest('[data-ju-part^="device111"]'))return;
        const key=i+'-'+el.className.split('-').pop();
        if(saved.open.has(key))el.open=saved.open.get(key)!;
        el.addEventListener('toggle',()=>saved.open.set(key,el.open));
      });
      d.defaultView?.scrollTo(0,saved.y);
      follow();
      d.addEventListener('scroll',()=>{saved.y=d.scrollingElement?.scrollTop||0},{passive:true});
    }}/>;
}

// Preview-only bridge for sandboxed documents. Only scroll coordinates cross
// the frame boundary, and only messages from the matching window are accepted.
export function LiveFrame({doc,title,className,style}:{doc:string;title:string;className?:string;style?:React.CSSProperties}){
  const frame=useRef<HTMLIFrameElement>(null);
  const y=useRef(0);
  const [live,setLive]=useState(doc);
  useEffect(()=>{
    const timer=setTimeout(()=>setLive(doc),160);
    return ()=>clearTimeout(timer);
  },[doc]);
  useEffect(()=>{
    const receive=(e:MessageEvent)=>{
      if(e.source===frame.current?.contentWindow&&e.data?.type==='ju-view-top'&&Number.isFinite(e.data.y))
        y.current=Math.max(0,e.data.y);
    };
    window.addEventListener('message',receive);
    return ()=>window.removeEventListener('message',receive);
  },[]);
  const bridge=`<script>
    addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='ju-view-restore')scrollTo(0,e.data.y)});
    addEventListener('scroll',()=>parent.postMessage({type:'ju-view-top',y:scrollY},'*'),{passive:true});
  </script>`;
  return <iframe ref={frame} className={className} style={style} title={title} referrerPolicy="no-referrer"
    sandbox="allow-scripts" srcDoc={live.replace(/<\/body>\s*<\/html>\s*$/i,()=>bridge+'</body></html>')}
    onLoad={e=>{if(y.current)e.currentTarget.contentWindow?.postMessage({type:'ju-view-restore',y:y.current},'*')}}/>;
}

// Mobile keyboards may shrink the visual viewport without changing CSS vh.
export function useTypingViewport(ref:React.RefObject<HTMLElement|null>){
  useEffect(()=>{
    const viewport=window.visualViewport;
    const root=ref.current;
    if(!viewport||!root)return;
    const target=root.closest('dialog')||root;
    let tick=0;
    const update=()=>{
      cancelAnimationFrame(tick);
      tick=requestAnimationFrame(()=>{
        const field=document.activeElement;
        const typing=field instanceof HTMLElement && root.contains(field) &&
          field.matches('input,textarea') && viewport.scale===1 && innerHeight-viewport.height>120;
        if(!typing){
          target.style.removeProperty('--typing-height');
          target.style.removeProperty('--typing-offset');
          target.removeAttribute('data-typing');
          return;
        }
        target.setAttribute('data-typing','');
        target.style.setProperty('--typing-height',viewport.height+'px');
        target.style.setProperty('--typing-offset',viewport.offsetTop+'px');
        if(target===root&&!root.matches('dialog')){
          window.scrollBy({top:root.getBoundingClientRect().top-viewport.offsetTop-70,behavior:'instant'});
        }
        const sheet=field.closest('.ed-sheet,.mi-scroll');
        if(sheet){
          const a=sheet.getBoundingClientRect(),b=field.getBoundingClientRect();
          sheet.scrollTop+=b.top-a.top-Math.max(8,(a.height-b.height)/2);
        }
      });
    };
    viewport.addEventListener('resize',update);
    root.addEventListener('focusin',update);
    root.addEventListener('focusout',update);
    return ()=>{
      cancelAnimationFrame(tick);
      viewport.removeEventListener('resize',update);
      root.removeEventListener('focusin',update);
      root.removeEventListener('focusout',update);
    };
  },[ref]);
}
