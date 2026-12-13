import {DesignPanel,type Recipe88} from './Design88';
import {base88,themes} from '../utils/design88';
import {LifePanel} from './Life87';
import {full87,off87,lifeSections} from '../utils/life87';
import {SecretPanel} from './Chat86';
import {full86,off86,chats86} from '../utils/chat86';
import {MoneyPanel} from './Money85';
import {off85} from '../utils/money85';
import {SocialPanel} from './Social84';
import {full84,off84,sections84} from '../utils/social84';
import {PhonePanel} from './Phone83';
import {full83,off83} from '../utils/phone83';
import {Emotion82} from './Emotion82';
import {empty82} from '../utils/emotion82';
import React,{useMemo,useState} from 'react';
import {mind,rooms,start81,palettes,type Mind} from '../utils/mind81';
import {mindFonts as FONTS} from '../utils/mind81';
import type {Vault} from '../lib/vault';
import {settings} from '../utils/masterPrompt';
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack';

export function Mind81({vault,go,mobile=false,feed=false,money=false,secret=false,lifeMode=false,studio=false,scope='guest'}:{scope?:string;studio?:boolean;lifeMode?:boolean;secret?:boolean;money?:boolean;feed?:boolean;mobile?:boolean;vault:Vault;go:(s:string)=>void}){
 const [s,set]=useState<Mind>(studio?{...start81,title:'เรื่องหลังฉาก',prefix:'juft',keys:['mask','inner']}:lifeMode?{...start81,title:'ชีวิตลับ',prefix:'jusl',keys:[]}:secret?{...start81,title:'กล่องข้อความ',prefix:'jusc',keys:[]}:money?{...start81,title:'กระเป๋าของฉัน',prefix:'juba',keys:[]}:feed?{...start81,title:'บันทึกบนฟีด',prefix:'juso',keys:[]}:mobile?{...start81,title:'มือถือส่วนตัว',prefix:'juph',keys:[]}:start81),[message,tell]=useState(''),[id,select]=useState(''),[dark,night]=useState(false);
 const [wallet,setWallet]=useState({...off85,enabled:money});
 const [chat,setChat]=useState(secret?full86:off86);
 const [life,setLife]=useState(lifeMode?full87:off87);
 const [focus,focusOn]=useState(lifeMode?8:secret?5:money?4:-1);
 const [social,setSocial]=useState(feed?full84:off84);
 const [phone,changePhone]=useState(mobile?full83:studio?{...off83,ids:['search']}:off83);
 const [board,update]=useState(empty82);
 const patch=(v:Partial<Mind>)=>{set({...s,...v});tell('')};
 const [design,designSet]=useState(base88),[size,resize]=useState(1);
 const recipe:Recipe88=[s,board,phone,social,wallet,chat,life,design];
 const enabled=[life.enabled.some(Boolean),chat.enabled.some(Boolean),wallet.enabled,social.enabled.some(Boolean),phone.ids.length>0,board.gauges.length>0,s.keys.length>0];
 const result=useMemo(()=>{try{return {...mind(...recipe),error:''}}catch(e){return {pack:undefined,html:'',error:(e as Error).message}}},[s,board,phone,social,wallet,chat,life,design]);
 const {pack,html}=result;
 const images=settings(vault.outfits[id]?.master).assets?.filter(a=>a.on)||[];
 const active=(focus>=8?life.enabled[focus-8]:focus>=5?chat.enabled[focus-5]:focus===4?wallet.enabled:social.enabled[focus])?focus:-1;
 const preview=useMemo(()=>{
  if(!pack||active<0)return s.fold?html.replace('<details>','<details open>'):html;
  if(active>=8)return mind({...s,keys:[],fold:false},empty82,off83,off84,off85,off86,{...life,enabled:life.enabled.map((_,i)=>i===active-8)},design).html.replace('<details>','<details open>');
  if(active>=5)return mind({...s,keys:[],fold:false},empty82,off83,off84,off85,{...chat,enabled:chat.enabled.map((_,i)=>i===active-5)},off87,design).html.replace('<details>','<details open>');
  if(active===4)return mind({...s,keys:[],fold:false},empty82,off83,off84,wallet,off86,off87,design).html.replace('<details>','<details open>');
  const isolated={...social,enabled:social.enabled.map((_,i)=>i===active)};
  return mind({...s,keys:[],fold:false},empty82,off83,isolated,off85,off86,off87,design).html.replace('<details>','<details open>');
 },[pack,active,s,social,html,wallet,chat,life,design]);
 const doc=pack?'<style>'+pack.css+'</style><style>body{margin:10px;background:'+(dark?'#292437':'#f6eaf1')+'}</style>'+preview:'';
 const input=(key:'title'|'person'|'tone'|'photo'|'prefix',label:string,maxLength=45)=><label>{label}<input className="field" maxLength={maxLength} value={s[key]} onChange={e=>patch({[key]:e.target.value})}/></label>;
 return <section className="mind81">
 <header><button className="btn-glass" onClick={()=>go('#/sticker-box')}>‹ ตู้สติ๊กเกอร์</button><button className="btn-glass" onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></header>
 <aside className="glass" data-preview={size}><header><b>{studio?'🎀 Design':lifeMode?'♡ Secret Life':secret?'✉ Secret Chat':money?'◈ Money Room':feed?'♡ Social Room':mobile?'📱 Phone Room':'♡ Mind Room'}</b><button className="btn-glass" aria-label="ขนาดพรีวิว" onClick={()=>resize((size+1)%3)}>{['ปกติ','ขยาย','ย่อ'][size]}</button><button className="btn-glass" onClick={()=>night(!dark)}>{dark?'☀ สว่าง':'☾ มืด'}</button></header>
 {(life.enabled.some(Boolean)||chat.enabled.some(Boolean)||wallet.enabled||social.enabled.some(Boolean))&&<select className="field focus84" aria-label="เลือกส่วนพรีวิว" value={active} onChange={e=>focusOn(+e.target.value)}>
 <option value={-1}>พรีวิวทั้งหมด</option>{lifeSections.map(({title},j)=>life.enabled[j]&&<option key={title} value={j+8}>ดูเฉพาะ {title}</option>)}{chats86.map((name,j)=>chat.enabled[j]&&<option key={j} value={j+5}>ดูเฉพาะ {name}</option>)}{wallet.enabled&&<option value={4}>ดูเฉพาะบัญชี</option>}{sections84.map((x,i)=>social.enabled[i]&&<option key={i} value={i}>ดูเฉพาะ {x}</option>)}</select>}
 {pack?<iframe title="พรีวิวท้ายฉาก" sandbox="" referrerPolicy="no-referrer" srcDoc={doc}/>:<p role="alert">{result.error}</p>}
 <header><button className="btn-glass" disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'footer',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}>💾 เก็บเข้าตู้</button>
 <button className="jelly" disabled={!pack} onClick={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}>ส่งออก .json</button></header>
 <small role="status">{message}</small></aside>
 <div className="glass m81-edit">
 <DesignPanel initial={studio} scope={scope} recipe={recipe} ready={!!pack} enabled={enabled}
 change={(next,n)=>{designSet(next);focusOn(-1);tell('');if(n!==undefined)patch({palette:n,font:themes[n][4]})}}
 restore={([m,b,ph,so,w,ch,lf,d])=>{set(m);update(b);changePhone(ph);setSocial(so);setWallet(w);setChat(ch);setLife(lf);designSet(d);select('');focusOn(-1);tell('')}}/>
 <LifePanel initial={lifeMode} value={life} change={(v,index)=>{focusOn(index<0?-1:index+8);setLife(v);tell('')}}/>
 <SecretPanel initial={secret} value={chat} change={(v,index)=>{if(index!==undefined)focusOn(index<0?-1:index+5);setChat(v);tell('')}}/>
 <MoneyPanel initial={money} value={wallet} change={v=>{if(!v.enabled&&focus===4)focusOn(-1);else if(v.enabled&&!wallet.enabled)focusOn(4);setWallet(v);tell('')}}/>
 <SocialPanel initial={feed} images={images} value={social} change={v=>{if(focus<4&&!v.enabled[focus])focusOn(-1);setSocial(v);tell('')}}/>
 <PhonePanel initial={mobile} phone={phone} change={v=>{changePhone(v);tell('')}}/>
 {phone.ids.some(x=>x==='unsent'&&s.keys.includes('draft')||x==='journal'&&s.keys.includes('diary'))&&<small>มีหัวข้อคล้ายกันในห้องลับและมือถือ หากต้องการให้สั้นลง ลองปิดไดอารี่หรือข้อความร่างฝั่งใดฝั่งหนึ่ง</small>}
 <Emotion82 b={board} change={v=>{update(v);tell('')}} images={images}/>
 <h2>แอบดูอะไรหลังจบฉากดี?</h2>
 <small>เลือกหัวข้อที่อยากอ่าน พรีวิวกางไว้ให้แต่ง แตะชื่อกล่องเพื่อพับ</small>
 <div className="m81-list">{rooms.map(([key,label])=><button className="btn-glass" key={key} aria-pressed={s.keys.includes(key)} onClick={()=>patch({keys:s.keys.includes(key)?s.keys.filter(k=>k!==key):[...s.keys,key]})}>{s.keys.includes(key)?'✓ ':'＋ '}{label}</button>)}</div>
 <label><input type="checkbox" checked={s.fold} onChange={()=>patch({fold:!s.fold})}/> พับกล่องเมื่อเริ่มอ่าน</label>
 {input('title','ชื่อกล่อง')}
 <details open><summary>เจ้าของห้อง · ชื่อและภาพ</summary>
 <label>เลือกชุดเพื่อใช้ชื่อและน้ำเสียง (เปลี่ยนชุดจะล้างรูปจิบิและโซเชียล)<select className="field" value={id} onChange={e=>{
 const key=e.target.value;select(key);setSocial({...social,photos:off84.photos,labels:off84.labels});update({...board,photos:empty82.photos});const p=settings(vault.outfits[key]?.master).profile;
 patch({person:p?.name||'',tone:p?.tone||'',photo:''})
 }}><option value="">กำหนดเอง</option>{Object.entries(vault.outfits).map(([k,o])=><option key={k} value={k}>{o.name}</option>)}</select></label>
 {input('person','ชื่อตัวละคร · เว้นว่างเพื่อใช้ {{char}}',400)}{input('tone','น้ำเสียงในใจ',400)}
 {!!images.length&&<select className="field" aria-label="รูปจากคลัง" value={s.photo} onChange={e=>patch({photo:e.target.value})}><option value="">เลือกรูปจากคลัง</option>{images.map((a,i)=><option key={i} value={a.url}>{a.label}</option>)}</select>}
 {input('photo','URL รูปประจำห้อง · HTTPS',2048)}
 <small>รูปที่เลือกจะติดไปกับไฟล์เป็นลิงก์สาธารณะ</small></details>
 <details><summary>สี ฟอนต์ และ Prefix</summary>
 <div className="m81-list">{palettes.map(([title,bg,color],i)=><button key={title} style={{background:bg,color}} aria-pressed={s.palette===i} onClick={()=>patch({palette:i})}>{title}</button>)}</div>
 <label>ฟอนต์<select className="field" value={s.font} onChange={e=>patch({font:e.target.value})}>{FONTS.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
 {input('prefix','Prefix',10)}</details>
 {pack&&<details><summary>พรอมต์กำกับ Footer · {pack.tags.length} แท็ก · {pack.regex_rules.length} Regex</summary>
 <textarea className="field" readOnly rows={7} value={pack.prompt}/>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความในช่องพรอมต์เพื่อคัดลอก')}}}>คัดลอกพรอมต์</button></details>}
 </div></section>
}
