import React, { useEffect, useRef, useState } from 'react';
import { fitHouse } from './fit203';
import { loadArt, makeScene, chime } from './motion200';
import '../styles/house200.css';
const rooms = {
  sew: ['ห้องตัดเย็บ', 'submit'],
  doll: ['ห้องตัวละคร', 'vault/workspace'],
  library: ['ห้องสมุด', 'library/codes'],
  garden: ['สวนผลงาน', 'library/garden'],
  stickers: ['ตู้สติ๊กเกอร์', 'sticker-box'],
  vault: ['ตู้ของฉัน', 'vault'],
  mail: ['จดหมาย', 'requests'],
  profile: ['ห้องของจูและพนักงาน', 'ju']
} as const;
type Room = keyof typeof rooms;
type Props = {
  minimize:()=>void;
  bounds:DOMRect|null;
  go: (url: string, e?: React.MouseEvent) => void;
  visited: React.MutableRefObject<boolean>;
  night: boolean;
  toggle: () => void;
  calm: boolean;
  pause: () => void;
  account: () => void;
  notifications: () => void;
  basket: () => void;
  news: () => void;
  count: number;
  unread: number;
};
type Box = {
  x: number;
  y: number;
  w: number;
  h: number;
};
function getSound() {
  try {
    return localStorage.getItem('juju200-muted') !== 'yes';
  } catch {
    return true;
  }
}
export default function House200(p: Props) {
  const holder = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    menu = useRef<HTMLDialogElement>(null);
  const [size, resize] = useState({
    w: innerWidth,
    h: innerHeight
  });
  const [phase, setPhase] = useState<'title' | 'opening' | 'home'>(p.visited.current ? 'home' : 'title');
  const exploring=phase==='home'
  const phone=size.h>size.w
  // One PC world, never swap rooms or scale down according to phone width.
  const fit = exploring ? fitHouse(1448,1086) : fitHouse(size.w, size.h);
  const {title, home, width, height} = fit;
  const scale=exploring ? Math.max(1024/width, size.h/height,size.w/width) : fit.scale;
  const viewport=useRef<HTMLDivElement>(null)
  const [hint,hintVisible]=useState(true)
  React.useLayoutEffect(()=>{
    const el=viewport.current
    if(!el||!exploring)return
    el.scrollLeft=(el.scrollWidth-el.clientWidth)/2
    el.scrollTop=(el.scrollHeight-el.clientHeight)/2
  },[exploring,size.w,size.h])
  useEffect(()=>{
    if(!exploring)return
    hintVisible(true)
    const timer=setTimeout(()=>hintVisible(false),3800)
    return ()=>clearTimeout(timer)
  },[exploring])
  const [progress, setProgress] = useState({done:0,total:0});
  const [state, status] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [sound, setSound] = useState(getSound),
    [attempt, retry] = useState(0);
  const [reduced, reduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused, pause] = useState(document.hidden);
  const [art, setArt] = useState<{phone:boolean; images:Awaited<ReturnType<typeof loadArt>>} | null>(null);
  const origin = useRef(performance.now()),
    hit = useRef(p.visited.current ? -5 : Infinity);
  const still = reduced || p.calm;
  const now = () => (performance.now() - origin.current) / 1000;
  useEffect(() => {
    const el = holder.current!,
      observer = new ResizeObserver(([{
        contentRect: r
      }]) => resize({
        w: r.width,
        h: r.height
      }));
    observer.observe(el);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => reduce(media.matches),
      visibility = () => pause(document.hidden);
    media.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    let live = true;
    status('loading');
    setArt(null);
    const timer = setTimeout(() => {
      if (live) {live=false;status('failed');}
    }, 15000);
    loadArt(phone,(done:number,total:number)=>{if(live)setProgress({done,total})},null,phone).then(images => {
      if (!live) return;
      setArt({phone,images});
      status('ready');
    }).catch(() => {
      if (live) {live=false;status('failed');}
    }).finally(() => clearTimeout(timer));
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [phone, attempt]);
  useEffect(() => {
    if (!art || art.phone!==phone || paused || state !== 'ready') return;
    let paint:ReturnType<typeof makeScene>;
    try { paint=makeScene(canvas.current!,art.images,fit) }
    catch {status('failed');return}
    let id = 0,
      last = -100;
    function tick(ms: number) {
      if (ms - last >= 31) {
        last = ms;
        const t = now();
        if (phase === 'opening' && (still || t - hit.current >= 2.08)) {
          hit.current = -5;
          p.visited.current = true;
          setPhase('home');
        }
        try {
          paint!(still ? 0 : t, hit.current, p.night);
        } catch {
          status('failed');
          return;
        }
      }
      if (!still) id = requestAnimationFrame(tick);
    }
    tick(performance.now());
    return () => cancelAnimationFrame(id);
  }, [art, size.w, size.h, state, phase, paused, still, p.night, p.visited]);
  function start() {
    if (hit.current !== Infinity) return;
    if (sound) chime();
    hit.current = now();
    setPhase('opening');
  }
  function replay() {
    hit.current = Infinity;
    origin.current = performance.now();
    p.visited.current = false;
    setPhase('title');
  }
  function mute() {
    try {
      localStorage.setItem('juju200-muted', sound ? 'yes' : 'no');
    } catch {}
    if (!sound) chime();
    setSound(!sound);
  }
  function pos(b: Box): React.CSSProperties {
    return {
      left: (b.x + b.w / 2) / width * 100 + '%',
      top: (b.y + b.h / 2) / height * 100 + '%',
      width: b.w / width * 100 + '%',
      height: b.h / height * 100 + '%'
    };
  }
  function box(name: string) {
    return (phase === 'title' ? title : home).layers.find(o => o.file === 'ui/' + name + '.png')!;
  }
  function link(key: Room, b?: Box) {
    const [label, path] = rooms[key],
      url = '#/' + path;
    return <a key={key} href={url} aria-label={label} title={label} className={b ? 'j200-hit' : undefined} style={b ? pos(b) : undefined} onClick={e => p.go(url, e)}>{!b && label}</a>;
  }
  const show = () => menu.current?.showModal();
  const act = (fn: () => void) => () => {
    menu.current?.close();
    fn();
  };
  const dock = home.layers.find(x => x.file === 'ui/dock.png')!;
  const tab = (i: number) => ({
    ...dock,
    x: dock.x + i * dock.w / 4,
    w: dock.w / 4
  });
  const rect=p.bounds
  const openingStyle=rect&&!still ? {
    '--j204-from':'inset('+[rect.top,innerWidth-rect.right,innerHeight-rect.bottom,rect.left].map(v=>Math.max(0,v)+'px').join(' ')+' round 26px)'
  } as React.CSSProperties : undefined
  const percent = progress.total ? Math.floor(100*progress.done/progress.total) : 0;
  return <div className="j200" style={openingStyle} data-expand={!!openingStyle} data-night={p.night}>
 <button className="exit201" aria-label="ออกจากบ้าน กลับหน้าเว็บ" onClick={p.minimize}>
  <svg viewBox="0 0 58 52" aria-hidden="true">
   <path d="M20 26H3m8-8-8 8 8 8" fill="none" stroke="#834126" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
   <path d="M25 47V18a14 14 0 0 1 28 0v29Z" fill="#ed959a" stroke="#a55637" strokeWidth="3"/>
   <path d="M32 9v35m7-38v38m7-35v35" stroke="#ffc5a8" strokeWidth="2"/>
   <circle cx="47" cy="29" r="3" fill="#ffdf65" stroke="#ad5c1b"/>
  </svg><span>ออกจากบ้าน<small>กลับหน้าเว็บ</small></span>
 </button>
 <div className="j200-space" ref={holder}>
 <div ref={viewport} className={exploring?'walk201-world':'walk201-title'} tabIndex={exploring?0:undefined}
  onPointerDown={()=>hintVisible(false)} aria-label={exploring?'บ้านจู ปัดเพื่อสำรวจ':undefined}>
 <div className="j200-stage" style={{
        width: width * scale,
        height: height * scale
      }}>
  <canvas style={{
          visibility: state === "ready" ? "visible" : "hidden"
        }} ref={canvas} width={width} height={height} aria-hidden="true" />
  {state === 'ready' && phase === 'title' && <>
   <button className="j200-hit" aria-label="แตะเพื่อเริ่ม" style={pos(box('start'))} onClick={start} />
   <button className="j200-hit" aria-label="เสียงกล่องดนตรี" aria-pressed={sound} style={pos(box('audio'))} onClick={mute}>{!sound && <i />}</button>
  </>}
  {state === 'ready' && phase === 'home' && <nav aria-label="บ้านตุ๊กตา">

   <button className="j200-hit" aria-label={p.night ? 'เปิดกลางวัน' : 'เปิดกลางคืน'} style={pos(box('sun'))} onClick={p.toggle} />
   {link('mail', box('mail'))}{link('profile', box('profile'))}
   {(['sew', 'doll', 'library', 'garden'] as Room[]).map(k => link(k, box(k)))}
   <button className="j200-hit" aria-label="เมนูทั้งหมดและบัญชี" style={pos(tab(0))} onClick={show} />
   {link('stickers', tab(1))}{link('vault', tab(2))}{link('mail', tab(3))}
  </nav>}
 </div>
 </div>
 {exploring&&state==='ready'&&<>
 <button className="walk201-map" onClick={show}>เมนูห้อง</button>
 {hint&&<span className="walk201-help">↔ ปัดดูรอบบ้าน ↕</span>}</>}
 {state !== 'ready' && <section className="j203-load" data-still={still||state==='failed'} aria-label="เปิดบ้านจู">
   <div className="j203-paper">
    <img className="j203-logo" src="/juju200/ui/logo.webp" alt="immajuju" />
    <div className="j203-trail" aria-hidden="true">
      <div className="j203-runner" style={{left:percent+'%'}}>
        <svg viewBox="0 0 250 75" preserveAspectRatio="none">
         <defs><linearGradient id="jujuSatin"><stop stopColor="#ffc8cb"/><stop offset=".5" stopColor="#e4838c"/><stop offset="1" stopColor="#ffd4c7"/></linearGradient></defs>
         <path d="M3 60 C70 6 92 92 161 38 Q218 -5 245 13" fill="none" stroke="url(#jujuSatin)" strokeWidth="10"/>
         <path d="M3 60 C70 6 92 92 161 38 Q218 -5 245 13" fill="none" stroke="#fff5df" strokeWidth="1.5"/>
        </svg>
        <img src="/juju200/cast/goat-run1.webp" alt=""/>
        <img src="/juju200/cast/goat-run2.webp" alt=""/>
      </div>
    </div>
    <div className="j203-track" role="progressbar" aria-label="ภาพที่โหลดเสร็จ" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
     <span style={{width:percent+'%'}}/>
    </div>
    {state==='loading' ? <p>กำลังเปิดบ้านจู… <b>{percent}%</b></p> :
     <p role="alert">โหลดภาพไม่ครบ <button onClick={()=>retry(attempt+1)}>ลองอีกครั้ง</button></p>}
    <button onClick={show}>เลือกห้องได้เลย</button>
   </div>
 </section>}
 </div>
 <dialog className="j200-card" ref={menu} aria-label="เมนูบ้านจู" onClick={e => {
      if (e.target === menu.current) menu.current.close();
    }}>
  <section><button className="j200-close" onClick={act(() => {})} aria-label="ปิด">×</button><h2>บ้านของจู</h2><button onClick={act(p.minimize)}>← ออกจากบ้าน · กลับหน้าเว็บ</button>
   <div>{(Object.keys(rooms) as Room[]).map(k => link(k))}</div>
   <div><button onClick={act(p.account)}>บัญชีของฉัน</button><button onClick={act(p.notifications)}>แจ้งเตือน ({p.unread})</button>
   <button onClick={act(p.basket)}>ตะกร้า ({p.count})</button><button onClick={act(p.news)}>ข่าวบ้านจู</button>
   <a href="#/guide">คู่มือ</a><a href="#/doctor">ตรวจโค้ด</a><a href="#/contact">ติดต่อจู</a>
   <button onClick={p.pause}>{p.calm ? 'เปิดการเคลื่อนไหว' : 'พักการเคลื่อนไหว'}</button>
   <button onClick={mute}>{sound ? 'ปิดเสียง' : 'เปิดเสียง'}</button><button onClick={act(replay)}>ดูหน้าเริ่มอีกครั้ง</button></div>
  </section>
 </dialog>
 </div>;
}
