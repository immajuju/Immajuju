import React, { useEffect, useRef, useState } from 'react';
import layout from './scene200.json';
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
  const phone = size.w / size.h < .68;
  const title = layout[phone ? 'title-mobile' : 'title-ipad'],
    home = layout[phone ? 'home-mobile' : 'home-ipad'];
  const {
      width,
      height
    } = title,
    scale = Math.min(size.w / width, size.h / height);
  const [phase, setPhase] = useState<'title' | 'opening' | 'home'>(p.visited.current ? 'home' : 'title');
  const [state, status] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [sound, setSound] = useState(getSound),
    [attempt, retry] = useState(0);
  const [reduced, reduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused, pause] = useState(document.hidden);
  const [paint, setPaint] = useState<ReturnType<typeof makeScene> | null>(null);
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
    setPaint(null);
    const timer = setTimeout(() => {
      if (live) status('failed');
    }, 15000);
    loadArt(phone).then(images => {
      if (!live) return;
      const render = makeScene(canvas.current!, images, phone);
      setPaint(() => render);
      status('ready');
    }).catch(() => {
      if (live) status('failed');
    }).finally(() => clearTimeout(timer));
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [phone, attempt]);
  useEffect(() => {
    if (!paint || paused || state !== 'ready') return;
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
  }, [paint, state, phase, paused, still, p.night, p.visited]);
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
  return <div className="j200" data-night={p.night && phase === 'home'}>
 <div className="j200-space" ref={holder}>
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
   <button className="j200-hit" aria-label="เมนูทั้งหมดและบัญชี" style={pos(box('logo'))} onClick={show} />
   <button className="j200-hit" aria-label={p.night ? 'เปิดกลางวัน' : 'เปิดกลางคืน'} style={pos(box('sun'))} onClick={p.toggle} />
   {link('mail', box('mail'))}{link('profile', box('profile'))}
   {(['sew', 'doll', 'library', 'garden'] as Room[]).map(k => link(k, box(k)))}
   <button className="j200-hit" aria-label="หน้าบ้าน เปิดเมนูห้อง" style={pos(tab(0))} onClick={show} />
   {link('stickers', tab(1))}{link('vault', tab(2))}{link('mail', tab(3))}
  </nav>}
 </div>
 {state !== 'ready' && <div className="j200-card" role="status">
  {state === 'loading' ? 'กำลังเปิดบ้านจู…' : <>โหลดภาพไม่ครบ <button onClick={() => retry(attempt + 1)}>ลองอีกครั้ง</button></>}
  <button onClick={show}>เลือกห้องได้เลย</button>
 </div>}
 </div>
 <dialog className="j200-card" ref={menu} aria-label="เมนูบ้านจู" onClick={e => {
      if (e.target === menu.current) menu.current.close();
    }}>
  <section><button className="j200-close" onClick={act(() => {})} aria-label="ปิด">×</button><h2>บ้านของจู</h2>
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
