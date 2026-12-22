// Canvas timeline shared with the approved V200.1 preview. All time values in seconds.
import L from './scene200.json';
export async function loadArt(phone, report = () => {}, windowScene = null, wideHome = false) {
  const key = phone ? 'mobile' : 'ipad';
  const scenes = windowScene ? [windowScene] : [L['title-' + key], L['home-' + key]];
  if(wideHome && phone && !windowScene)scenes.push(L['home-ipad']);
  const paths = new Set(windowScene ? ["air/petal.png","air/butterfly.png","cast/goat-run2.png"] : ['air/curtain.png', 'air/petal.png', 'air/butterfly.png', 'cast/ju-smile.png', 'cast/goat-run2.png', 'cast/goat-land.png']);
  for (const scene of scenes) {
    paths.add(scene.base);
    for (const {
      file
    } of scene.layers) if (!file.includes('ribbon')) paths.add(file);
  }
  let done = 0;
  report(0,paths.size);
  return Object.fromEntries(await Promise.all(Array.from(paths, async path => {
    const img = new Image();
    img.src = '/juju200/' + path.replace('.png', '.webp');
    await img.decode();
    report(++done,paths.size);
    return [path, img];
  })));
}
export function makeScene(C, I, fit) {
  const {portrait:m, title:T, home:D, width:W, height:H, goatLift} = fit;
  const g = C.getContext('2d', {
      alpha: false
    }),
    sin = Math.sin,
    pi = Math.PI,
    min = Math.min,
    max = Math.max,
    clamp = x => min(1, max(0, x)),
    ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  if (!g) throw Error('canvas');
  let click = Infinity,
    night = false;
  function art(k, x, y, w, h, r = 0, s = 1, u = s, ax = .5, ay = .5) {
    if (s === 0 || u === 0) return;
    g.save();
    g.translate(x + w * ax, y + h * ay);
    g.rotate(r);
    g.scale(s, u);
    g.drawImage(I[k + '.png'], -w * ax, -h * ay, w, h);
    g.restore();
  }
  function ribbon(t, home, dx, dy) {
    let [x, y, b, c] = home ? m ? [523, 1205, 30, 1400] : [820, 768, 470, 841] : m ? [392, 1107, 0, 1250] : [888, 772, 418, 990];
    x += dx;
    y += dy - (home ? D.cut+goatLift : T.cut);
    c -= home ? D.cut+goatLift : T.cut;
    let q = sin(4 * t) * 24;
    g.save();
    g.beginPath();
    g.moveTo(b, c);
    g.bezierCurveTo(b + 103, c - 79 + q, x - 225, y + 171 - q, x - 133, y + 84 + q);
    g.bezierCurveTo(x - 86, y + 40 + q, x - 82, y - 42, x, y);
    if (home) g.quadraticCurveTo(x + 58, y + 7, x + 50 + q, y + 69);else g.quadraticCurveTo(x + 40, y - 38, m ? 462 : 980, m ? 1107-T.cut : 766);
    let grad = g.createLinearGradient(b, c, x, y);
    ['#ffc2a7', '#da7071', '#ffdfce', '#eb8988', '#ffcebe', '#e78282'].forEach((v, i) => grad.addColorStop(i / 5, v));
    for (let [w, col] of [[home ? 16 : 25, '#af584b'], [home ? 14 : 23, grad], [2, '#ffe4d6']]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.stroke();
    }
    g.restore();
  }
  function draw(home, t, a) {
    let scene = home ? D : T,
      j = home ? max(0, t - click - .69) : t,
      hop = (t * 0.66 + .28) % 1,
      f = clamp((hop - .13) / .72),
      lift = 4 * f * (1 - f),
      dx = home ? sin(j * 2.2) * 29 : sin(2 * pi * hop) * 10,
      dy = home ? -24 * Math.abs(sin(j * 6.4)) : 12 - 52 * lift;
    g.save();
    if (home) {
      g.globalAlpha = ease((a - .56) / .49);
      let z = 1 + .13 * (1 - ease((a - .55) / .84));
      g.translate(W / 2, H * .43);
      g.scale(z, z);
      g.translate(-W / 2, -H * .43);
    } else {
      let b = ease((a - .14) / 1.05),
        z = 1 + b * (m ? .77 : 1.16);
      g.translate(W * .5, H * .5);
      g.scale(z, z);
      g.translate(-W * (.5 + (m ? 0 : .193) * b), -H * (.5 - (m ? .113 : .13) * b));
    }
    g.drawImage(I[scene.base], 0, -scene.cut, W, scene.originalHeight);
    // Cool, moonlit garden with a separate pool of warm light for each room.
    // Never apply a global hue shift to the characters, ribbon or interface.
    if (night) {
      const sky=g.createLinearGradient(0,0,0,H);
      sky.addColorStop(0,'rgba(24,44,99,.75)');
      sky.addColorStop(.32,'rgba(45,58,117,.39)');
      sky.addColorStop(.7,'rgba(49,54,102,.34)');
      sky.addColorStop(1,'rgba(25,46,85,.63)');
      g.fillStyle=sky;
      g.fillRect(0,0,W,H);
      function glow(x,y,r,color){
        const halo=g.createRadialGradient(x,y,0,x,y,r);
        halo.addColorStop(0,color);
        halo.addColorStop(1,'rgba(255,189,87,0)');
        g.fillStyle=halo;
        g.fillRect(x-r,y-r,r*2,r*2);
      }
      if(home){
        const mx=W*(m ? .77 : .854),my=(m?244:145)-scene.cut;
        glow(mx,my,92,'rgba(255,234,168,.56)');
        g.fillStyle='#fff4cf';
        g.beginPath();g.arc(mx,my,m?26:32,0,2*pi);g.fill();
        for(const x of [.32,.67])for(const y of (m ? [.37,.56] : [.35,.59])){
          glow(W*x,scene.originalHeight*y-scene.cut,W*.22,
            'rgba(255,192,93,'+(.42+.048*sin(t*2.1+x*12+y*3))+')');
        }
      }
    }
    if (!home) {
      art('air/curtain', -65, -38, m ? 315 : 348, m ? 512 : 522, .036 * sin(t * 1.5), 1, 1, 0, 0);
      g.save();
      g.filter = 'blur(3px)';
      g.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = 'rgba(255,254,239,' + (.26 + .14 * sin(t * 2 + i)) + ')';
        let x = (m ? 88 : 275) + i * 30,
          y = m ? 972-T.cut : 642;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + 48 * sin(t + i), y - 58, x - 38, y - 77, x + 21 * sin(t * 2 + i), y - 130);
        g.stroke();
      }
      g.restore();
    }
    let k = 0;
    for (let o of scene.layers) {
      let {
          x,
          y,
          w,
          h
        } = o,
        n = o.file.slice(0, -4),
        r = 0,
        s = 1,
        u = 1,
        ay = .5;
      if (n === 'ui/logo') continue; // top left is reserved for the exit
      if (n.startsWith('air/ribbon')) {
        ribbon(t, home, dx, dy);
        continue;
      }
      if (n === 'air/shadow' && k++ === 0) s = home ? .88 + .09 * sin(j * 13) : 1 - .25 * lift;
      if (n === 'cast/ju') {
        if (t % 3.3 > 1.57 && t % 3.3 < 2.17) n += '-smile';
        ay = .77;
        r = .015 * sin(t * 3);
        y += 3 * sin(t * 3);
      }
      if (n.includes('goat')) {
        if (home && Math.floor(j * 6) % 2) n = 'cast/goat-run2';
        if (!home && lift < .13) n = 'cast/goat-land';
        x += dx;
        y += dy;
        r = home ? .046 * sin(j * 6.4) : .03 * sin(t * 4);
      } else if (home && n.startsWith('cast')) {
        ay = .9;
        r = .034 * sin(t * 2.8 + x);
        y += 3 * sin(t * 3 + x);
      }
      if (n.startsWith('ui/title')) {
        ay = 0;
        r = .024 * sin(1.9 * t);
        y -= 510 * ease((a - .19) / .65);
      }
      if (n === 'ui/start') {
        s = 1 + .024 * sin(3 * t) - .095 * sin(pi * clamp(a / .28));
        y += 385 * ease((a - .23) / .54);
      }
      if (home && n.startsWith('ui/')) {
        let p = ease((a - .84 - k++ * .078) / .43);
        y += (1 - p) * (n === 'ui/dock' ? 245 : y < 100 ? -188 : 60);
        s = p + .07 * sin(pi * p);
      }
      art(n, x, y, w, h, r, s, s, .5, ay);
    }
    if(night){
      g.save();
      g.shadowColor='#ffc336';g.shadowBlur=10;
      for(let i=0;i<23;i++){
        const x=W*((i*.618+.075)%1)+22*sin(t*.56+i);
        const y=H*(.1+.79*((i*.387)%1))+28*sin(t*.78+5*i);
        g.globalAlpha=.54+.4*sin(t*1.8+i*4);
        g.fillStyle='#fff7af';
        g.beginPath();g.arc(x,y,2+i%3,0,2*pi);g.fill();
      }
      g.restore();
    }else{
      let b = t * .81;
      art('air/butterfly', W * (home ? .81 : .21) + 66 * sin(b), H * (home ? .74 : .65) + 38 * sin(2 * b), 68, 54, .32 * sin(b), .25 + .75 * Math.abs(sin(10 * t)), 1);
      for (let i = 0; i < 12; i++) {
        let p = (t * .081 + i * .382) % 1,
          x = W * ((i * .731 + .18) % 1) + 61 * sin(i + p * 7);
        art('air/petal', x, (H + 110) * p - 55, 15 + i % 4 * 5, 15 + i % 4 * 5, i + t, .78 + .22 * sin(t + i), 1);
      }
    }
    g.restore();
  }
  function frame(t, hit) {
    click = hit;
    let a = t - hit;
    g.setTransform(C.width / W, 0, 0, C.height / H, 0, 0);
    if (a < 1.06) draw(false, t, a);
    if (a > .56) draw(true, t, a);
    if (a > .16 && a < 1.34) {
      g.fillStyle = 'rgba(255,246,216,' + .72 * sin(pi * (a - .16) / 1.18) ** 2 + ')';
      g.fillRect(0, 0, W, H);
    }
    if (a >= 0 && a < .55) {
      let p = a / .55;
      g.strokeStyle = 'rgba(255,255,244,' + (1 - p) + ')';
      g.lineWidth = 7;
      g.beginPath();
      const start=T.layers.find(layer=>layer.file==="ui/start.png");
      g.arc(start.x+start.w/2,start.y+start.h/2, 13 + p * 97, 0, 2 * pi);
      g.stroke();
    }
  }
  return (time, hit, dark) => {
    night = dark;
    frame(time, hit);
  };
}
let audio;
export function chime() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    [659, 831, 988, 1318].forEach((freq, i) => {
      let o = audio.createOscillator(),
        v = audio.createGain(),
        t = audio.currentTime + i * .156;
      o.frequency.value = freq;
      v.gain.setValueAtTime(.001, t);
      v.gain.exponentialRampToValueAtTime(.059, t + .018);
      v.gain.exponentialRampToValueAtTime(.0001, t + 1.32);
      o.connect(v).connect(audio.destination);
      o.start(t);
      o.stop(t + 1.4);
    });
  } catch {}
}
