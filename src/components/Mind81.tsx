import Handset162 from './Handset162'
import Locket161 from './Locket161'
import {Letter157} from './Letter157'
import {Assistant90} from './Assistant90';
import {review90} from '../utils/assistant90';
import {displayText} from '../utils/dialogText';
import {Start89} from './Start89';
import {tabs89,presets89,preset89,theme89,edit89,travel89,type History89} from '../utils/studio89';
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
import {directions,scene128} from '../utils/art128'
import {empty82,gauges82} from '../utils/emotion82';
import React,{useMemo,useState} from 'react';
import {Phone111,first111} from './Phone111'
import {Search110} from './Search110'
import {Album108} from './Album108'
import {mind,rooms,start81,palettes,type Mind} from '../utils/mind81';
import {mindFonts as FONTS} from '../utils/mind81';
import type {Vault} from '../lib/vault';
import {settings} from '../utils/masterPrompt';
import {downloadRubiiStylePackJson} from '../utils/rubiiStylePack';

export function Mind81({vault,go,mobile=false,feed=false,money=false,secret=false,lifeMode=false,studio=false,scope='guest'}:{scope?:string;studio?:boolean;lifeMode?:boolean;secret?:boolean;money?:boolean;feed?:boolean;mobile?:boolean;vault:Vault;go:(s:string)=>void}){
 const [trial,simulate]=useState('');
 const locket=!(mobile||feed||money||secret||lifeMode||studio);
 const firstTab=studio?-1:lifeMode?8:secret?7:money?6:feed?5:mobile?4:2;
 const storageKey='immajuju.draft89.'+scope;
 const [tab,tabSet]=useState(firstTab);
 const [message,tell]=useState(''),[dark,night]=useState(false),[size,resize]=useState(1);
 const [saved,status]=useState('');
 const [focus,focusOn]=useState(lifeMode?8:secret?5:money?4:-1);
 const [history,write]=useState<History89>(()=>{
  const recipe:Recipe88=[studio?{...start81,title:'เรื่องหลังฉาก',prefix:'juft',keys:['mask','inner']}:lifeMode?{...start81,title:'ชีวิตลับ',prefix:'jusl',keys:[]}:secret?{...start81,title:'กล่องข้อความ',prefix:'jusc',keys:[]}:money?{...start81,title:'กระเป๋าของฉัน',prefix:'juba',keys:[]}:feed?{...start81,title:'บันทึกบนฟีด',prefix:'juso',keys:[]}:mobile?{...start81,title:'มือถือส่วนตัว',prefix:'juph',keys:[]}:start81,empty82,mobile?full83:studio?{...off83,ids:['search']}:off83,feed?full84:off84,{...off85,enabled:money},secret?full86:off86,lifeMode?full87:off87,base88];
  if(studio){
   recipe[0]={...recipe[0],palette:9,font:'krub',fold:false}
   recipe[1]={...empty82,gauges:[{...gauges82[3],start:"76"}]}
   recipe[2]=off83
   recipe[7]={...base88,art:1,motion:1,order:[6,5,4,1,2,3,0]}
  }
  const initial:History89={past:[],future:[],now:{recipe,id:''}};
  try{
   const raw=localStorage.getItem(storageKey);
   if(!raw)return initial;
   const row=JSON.parse(raw),r=row.recipe;
   if(Array.isArray(r)&&r.length===8&&Array.isArray(r[0]?.keys)&&Array.isArray(r[1]?.gauges)&&Array.isArray(r[2]?.ids)&&[3,5,6].every(i=>Array.isArray(r[i]?.enabled))&&Array.isArray(r[4]?.rows)&&Array.isArray(r[7]?.order))return {...initial,now:studio&&r[7].art===undefined?{...row,recipe:[...r.slice(0,7),{...r[7],art:1}] as Recipe88}:row};
  }catch{}
  return initial;
 });
 const {recipe,id}=history.now;
 const [s,board,phone,social,wallet,chat,life,design]=recipe;
 React.useEffect(()=>{
  try{localStorage.setItem(storageKey,JSON.stringify(history.now));status('เก็บร่างในเครื่องแล้ว')}
  catch{status('เก็บร่างไม่ได้ ตรวจพื้นที่คงเหลือ')}
 },[history.now,storageKey]);
 function commit(next:Recipe88,owner=id){simulate('');write(h=>edit89(h,{recipe:next,id:owner}));tell('')}
 function replace<K extends 0|1|2|3|4|5|6|7>(k:K,value:Recipe88[K]){
  const next:Recipe88=[...recipe];next[k]=value;commit(next);
 }
 const patch=(v:Partial<Mind>)=>replace(0,{...s,...v});
 const root=React.useRef<HTMLElement>(null);
 function open(n:number){
  simulate('');
  tabSet(n);tell('');
  const index=(arr:boolean[],offset:number)=>arr.some(Boolean)?arr.indexOf(true)+offset:-1;
  focusOn(n===8?index(life.enabled,8):n===7?index(chat.enabled,5):n===6?4:n===5?index(social.enabled,0):n===4?16:n===3?15:n===2?17:-1);
  if(size===2)resize(1);
  requestAnimationFrame(()=>root.current?.scrollIntoView({block:'start'}));
 }
 function apply(next:Recipe88){commit(next);focusOn(-1)}
 function travel(forward:boolean){simulate('');write(h=>travel89(h,forward));focusOn(-1);tell('')}
 const sectionNames=['เกจอารมณ์','มือถือ','ความคิด'];
 const enabled=[!!life.search110?.length||life.enabled.some(Boolean),chat.enabled.some(Boolean),wallet.enabled,social.enabled.some(Boolean),phone.ids.length>0||!!phone.show111,board.gauges.length>0,s.keys.length>0||!!s.book108?.albums.some(b=>b.on)];
 const result=useMemo(()=>{try{return {...mind(...recipe),error:''}}catch(e){return {pack:undefined,html:'',error:(e as Error).message}}},[s,board,phone,social,wallet,chat,life,design]);
 const {pack,html}=result;
 const notes=useMemo(()=>pack?review90(recipe,pack,vault.outfits[id]?.master):[],[pack,id,vault.outfits]);
 const images=settings(vault.outfits[id]?.master).assets?.filter(a=>a.on)||[];
 const active=mobile&&enabled[4]&&tab===4?16:locket?-1:(focus===18?life.search110?.length:focus>=15?enabled[[5,4,6][focus-15]]:focus>=8?life.enabled[focus-8]:focus>=5?chat.enabled[focus-5]:focus===4?wallet.enabled:social.enabled[focus])?focus:-1;
 const preview=useMemo(()=>{
  if(pack&&trial&&tab===11){
   let text=trial;
   for(const t of pack.tags)text=text.replace(new RegExp('<'+t.name+'>(.*?)</'+t.name+'>','g'),(_,body:string)=>t.html.replaceAll('$1',()=>body));
   for(const r of pack.regex_rules)text=displayText(text,new RegExp(r.expression.slice(1,-2),'g'),r.replacement,r.target);
   return text.replaceAll('<details>','<details open>');
  }
  if(!pack||active<0)return s.fold?html.replace('<details>','<details open>'):html;
  if(active===18)return mind({...s,book108:undefined,keys:[],fold:false},empty82,off83,off84,off85,off86,{...off87,search110:life.search110},design).html
  if(active>=15)return mind({...s,book108:active===17?s.book108:undefined,keys:active===17?s.keys:[],fold:false},active===15?board:empty82,active===16?phone:off83,off84,off85,off86,off87,design).html.replace('<details>','<details open>');
  if(active>=8)return mind({...s,book108:undefined,keys:[],fold:false},empty82,off83,off84,off85,off86,{...life,search110:undefined,enabled:life.enabled.map((_,i)=>i===active-8)},design).html.replace('<details>','<details open>');
  if(active>=5)return mind({...s,book108:undefined,keys:[],fold:false},empty82,off83,off84,off85,{...chat,enabled:chat.enabled.map((_,i)=>i===active-5)},off87,design).html.replace('<details>','<details open>');
  if(active===4)return mind({...s,book108:undefined,keys:[],fold:false},empty82,off83,off84,wallet,off86,off87,design).html.replace('<details>','<details open>');
  const isolated={...social,enabled:social.enabled.map((_,i)=>i===active)};
  return mind({...s,book108:undefined,keys:[],fold:false},empty82,off83,isolated,off85,off86,off87,design).html.replace('<details>','<details open>');
 },[pack,active,s,social,html,wallet,chat,life,design,board,phone,trial,tab]);
 const doc=pack?'<style>'+pack.css+'</style><style>body{margin:10px;background:'+(dark?'#292437':'#f6eaf1')+'}</style>'+preview:'';
 const input=(key:'title'|'person'|'tone'|'photo'|'prefix',label:string,maxLength=45)=><label>{label}<input className="field" maxLength={maxLength} value={s[key]} onChange={e=>patch({[key]:e.target.value})}/></label>;
 const selectors=<> <div className="switch89"><select className="field focus84" aria-label="เลือกหมวด Footer" value={tab} onChange={e=>open(+e.target.value)}>{tabs89.map((label,n)=><option key={label} value={n}>{label}</option>)}</select><select className="field focus84" aria-label="เลือกส่วนพรีวิว" value={trial?-2:active} onChange={e=>{simulate('');focusOn(+e.target.value)}}>{trial&&<option value={-2}>รอบจำลอง</option>}
 <option value={-1}>พรีวิวทั้งหมด</option>{sectionNames.map((name,j)=>enabled[[5,4,6][j]]&&<option key={name} value={j+15}>{name}</option>)}{!!life.search110?.length&&<option value={18}>ดูเฉพาะค้นตัว</option>}{lifeSections.map(({title},j)=>life.enabled[j]&&<option key={title} value={j+8}>ดูเฉพาะ {title}</option>)}{chats86.map((name,j)=>chat.enabled[j]&&<option key={j} value={j+5}>ดูเฉพาะ {name}</option>)}{wallet.enabled&&<option value={4}>ดูเฉพาะบัญชี</option>}{sections84.map((x,i)=>social.enabled[i]&&<option key={i} value={i}>ดูเฉพาะ {x}</option>)}</select></div>
</>
 const tools=<> {(tab===0||tab===9)&&<section style={{background:'#fff6fc',color:'#522d4d',padding:12,borderRadius:18,margin:'10px 0'}}>
 <div style={{fontWeight:700}}>ลายเส้นและองค์ประกอบ</div>
 <div style={{display:'flex',gap:5,marginTop:8}}>{directions.map((label,i)=><button key={label} aria-label={label} type="button" aria-pressed={(design.art||0)===i} onClick={()=>replace(7,{...design,art:i})} style={{flex:1,minWidth:0,padding:3,borderRadius:12,fontSize:12,background:'#fff',color:'#522d4d',border:(design.art||0)===i?'2px solid #994681':'2px solid #f0dfe9'}}>
 <span style={{display:'flex',alignItems:'center',justifyContent:'center',borderRadius:8,height:39,overflow:'hidden',color:'#fff',background:['#a08da9','#302761','#ffe9cd','#562851'][i]}} dangerouslySetInnerHTML={{__html:i?scene128(i):'♡'}}/>{label}</button>)}</div>
 <small>เปลี่ยนภาพและรูปแบบการ์ดได้โดยเก็บสติ๊กเกอร์ที่เลือกไว้</small></section>}
 {tab===11&&(pack?<Assistant90 recipe={recipe} pack={pack} notes={notes} open={open} preview={simulate}/>:<p>{result.error}</p>)}
 {tab===0&&<Start89 open={open} preset={n=>{const next=preset89(n,s);next[7]={...next[7],art:design.art};apply(next);tell('ใช้ชุด '+presets89[n].name+' แล้ว')}} blank={()=>{commit([start81,empty82,off83,off84,off85,off86,off87,{...base88,art:design.art} ],'');focusOn(-1)}}/>}
 {tab===9&&<DesignPanel pack={pack} initial scope={scope} recipe={recipe} ready={!!pack} enabled={enabled}
 change={(next,n)=>{const r:Recipe88=[...recipe];r[7]=next;apply(n===undefined?r:theme89(r,n))}}
 restore={r=>{commit(r,'');focusOn(-1)}}/>}
 {tab===8&&<Search110 prefix={s.prefix} rows={life.search110||[]} set={search110=>{focusOn(search110.length?18:-1);replace(6,{...life,search110})}}/>}
 {tab===8&&<LifePanel initial value={life} change={(v,index)=>{focusOn(index<0?-1:index+8);replace(6,v)}}/>}
 {tab===7&&<SecretPanel initial value={chat} change={(v,index)=>{if(index!==undefined)focusOn(index<0?-1:index+5);replace(5,v)}}/>}
 {tab===6&&<MoneyPanel initial value={wallet} change={v=>{focusOn(v.enabled?4:-1);replace(4,v)}}/>}
 {tab===5&&<SocialPanel initial images={images} value={social} change={v=>{const k=v.enabled.findIndex((x,i)=>x&&!social.enabled[i]);focusOn(k>=0?k:v.enabled[focus]?focus:v.enabled.indexOf(true));replace(3,v)}}/>}
 {tab===4&&<Phone111 initialOpen={mobile} prefix={s.prefix} device={phone.device||first111()} on={!!phone.show111}
 set={device=>{replace(2,{...phone,device});focusOn(16)}} toggle={show111=>{replace(2,{...phone,show111,device:phone.device||first111()});focusOn(16)}}/>}
 {tab===4&&<PhonePanel initial phone={phone} change={v=>{replace(2,v);focusOn(16)}}/>}
 {(tab===4||tab===2)&&phone.ids.some(x=>x==='unsent'&&s.keys.includes('draft')||x==='journal'&&s.keys.includes('diary'))&&<small>มีหัวข้อคล้ายกันในห้องลับและมือถือ ลองปิดหัวข้อซ้ำเพื่อย่อข้อความ</small>}
 {tab===3&&<Emotion82 prefix={s.prefix} b={board} change={v=>{replace(1,v);focusOn(15)}} images={images}/>}
 {(tab===2||locket&&tab===1)&&<>
 <Album108 ruleCount={pack?.regex_rules.length} book={s.book108} owner={s.person} prefix={s.prefix} targets={rooms.filter(([k])=>s.keys.includes(k)).map(([k,v])=>[k,v])} images={images} set={book108=>patch({book108})}/>
 </>}
 {tab===2&&!locket&&<>
 <h2>ความคิดและความรู้สึก · {s.keys.length} / {rooms.length}</h2>
 <small>เลือกหัวข้อที่อยากอ่าน พรีวิวกางไว้ให้แต่ง แตะชื่อกล่องเพื่อพับ</small>
 <div className="m81-list">{rooms.map(([key,label])=><button className="btn-glass" key={key} aria-pressed={s.keys.includes(key)} onClick={()=>patch({keys:s.keys.includes(key)?s.keys.filter(k=>k!==key):[...s.keys,key]})}>{s.keys.includes(key)?'✓ ':'＋ '}{label}</button>)}</div>
 </>}
 {tab===1&&<>
 <label><input type="checkbox" checked={s.fold} onChange={()=>patch({fold:!s.fold})}/> พับกล่องเมื่อเริ่มอ่าน</label>
 {input('title','ชื่อกล่อง')}
 <details open><summary>เจ้าของห้อง · ชื่อและภาพ</summary>
 <label>เลือกชุดเพื่อใช้ชื่อและน้ำเสียง (เปลี่ยนชุดจะล้างรูปจิบิและโซเชียล)<select className="field" value={id} onChange={e=>{
 const key=e.target.value;const p=settings(vault.outfits[key]?.master).profile;
 commit([{...s,book108:s.book108&&{...s.book108,albums:s.book108.albums.map(b=>({...b,on:b.name===p?.name}))},person:p?.name||'',tone:p?.tone||'',photo:''},{...board,photos:empty82.photos},phone,{...social,photos:off84.photos,labels:off84.labels},wallet,chat,life,design],key)
 }}><option value="">กำหนดเอง</option>{Object.entries(vault.outfits).map(([k,o])=><option key={k} value={k}>{o.name}</option>)}</select></label>
 {input('person','ชื่อตัวละคร · เว้นว่างเพื่อใช้ {{char}}',400)}{input('tone','น้ำเสียงในใจ',400)}
 {!!images.length&&<select className="field" aria-label="รูปจากคลัง" value={s.photo} onChange={e=>patch({photo:e.target.value})}><option value="">เลือกรูปจากคลัง</option>{images.map((a,i)=><option key={i} value={a.url}>{a.label}</option>)}</select>}
 {input('photo','URL รูปประจำห้อง · HTTPS',2048)}
 <small>รูปที่เลือกจะติดไปกับไฟล์เป็นลิงก์สาธารณะ</small></details>
 <details><summary>สี ฟอนต์ และ Prefix</summary>
 <div className="m81-list" style={{maxHeight:"32vh",overflowY:"auto"}}>{palettes.map(([title,bg,color],i)=><button key={title} style={{background:bg,color}} aria-pressed={s.palette===i} onClick={()=>patch({palette:i})}>{title}</button>)}</div>
 <label>ฟอนต์<select className="field" value={s.font} onChange={e=>patch({font:e.target.value})}>{FONTS.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
 {input('prefix','Prefix',10)}</details>
 </>}
 {tab===10&&!pack&&<p>{result.error}</p>}
 {tab===10&&pack&&<details open><summary>พรอมต์กำกับ Footer · {pack.tags.length} แท็ก · {pack.regex_rules.length} Regex</summary>
 <textarea className="field" readOnly rows={7} value={pack.prompt}/>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.prompt);tell('คัดลอกแล้ว')}catch{tell('เลือกข้อความในช่องพรอมต์เพื่อคัดลอก')}}}>คัดลอกพรอมต์</button>
 <details><summary>ข้อความทดสอบหน้าตา · แยกจากพรอมต์</summary>
 <p>ใช้ในช่องตัวอย่างข้อความตัวละครเพื่อตรวจหน้าตาก่อนเล่น ไม่ต้องวางไว้ในคำสั่งบอท</p>
 <textarea className="field" readOnly rows={4} value={pack.sample}/>
 <button className="btn-glass" onClick={async()=>{try{await navigator.clipboard.writeText(pack.sample);tell('คัดลอกข้อความทดสอบแล้ว')}catch{tell('เลือกข้อความทดสอบเพื่อคัดลอก')}}}>คัดลอกข้อความทดสอบ</button></details></details>}
</>
 if(mobile)return <Handset162 tab={tab} open={open} go={go} doc={doc} feedback={result.error||message||saved}
  phone={phone} change={next=>replace(2,next)} tabs={tabs89} dark={dark} night={()=>night(!dark)}
  undo={()=>travel(false)} redo={()=>travel(true)} canUndo={!!history.past.length} canRedo={!!history.future.length}
  store={()=>{if(pack)try{vault.save({slot:'footer',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}
  download={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}>{tools}</Handset162>
 if(locket)return <Locket161 tab={tab} open={open} go={go} doc={doc} feedback={result.error||message||saved}
  selected={s.keys} toggle={key=>patch({keys:s.keys.includes(key)?s.keys.filter(k=>k!==key):[...s.keys,key]})}
  undo={()=>travel(false)} redo={()=>travel(true)} canUndo={!!history.past.length} canRedo={!!history.future.length}
  night={()=>night(!dark)} dark={dark} tabs={tabs89}
  store={()=>{if(pack)try{vault.save({slot:'footer',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}
  download={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}>{tools}</Locket161>
 if(studio)return <Letter157 tab={tab} open={open} recipe={recipe} enabled={enabled} title={s.title} rename={title=>patch({title})}
  undo={()=>travel(false)} redo={()=>travel(true)} canUndo={!!history.past.length} canRedo={!!history.future.length}
  dark={dark} night={night} doc={doc} feedback={result.error||message||saved} selectors={selectors} go={go}
  save={()=>{try{localStorage.setItem(storageKey,JSON.stringify(history.now));tell('บันทึกร่างท้ายฉากในเครื่องแล้ว')}catch{tell('บันทึกไม่ได้ ตรวจพื้นที่คงเหลือ')}}}
  store={()=>{if(pack)try{vault.save({slot:'footer',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}
  download={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}
  shuffle={()=>apply(theme89(recipe,(s.palette+1+Math.floor(Math.random()*(themes.length-1)))%themes.length))}>
  {tools}
 </Letter157>
 return <section ref={root} className="mind81 studio89">
 <header><button className="btn-glass" onClick={()=>go('#/sticker-box')}>‹ ตู้สติ๊กเกอร์</button><button className="jelly" onClick={()=>go('#/sticker-box/aurora')}>แบบสำเร็จ Aurora 03</button><button className="btn-glass" onClick={()=>go('#/vault')}>ตู้ของฉัน ›</button></header>
 <aside className="glass" data-preview={size}>
 <header><button aria-label="ย้อนกลับ" disabled={!history.past.length} onClick={()=>travel(false)}>↶</button>
 <button aria-label="ทำซ้ำ" disabled={!history.future.length} onClick={()=>travel(true)}>↷</button>
 <button aria-label="สุ่มธีมเข้าคู่" onClick={()=>apply(theme89(recipe,(s.palette+1+Math.floor(Math.random()*(themes.length-1)))%themes.length))}>🎲 ธีม</button>
 <button className="btn-glass" aria-label="ขนาดพรีวิว" onClick={()=>resize((size+1)%3)}>{['ปกติ','ขยาย','ย่อ'][size]}</button><button className="btn-glass" onClick={()=>night(!dark)}>{dark?'☀ สว่าง':'☾ มืด'}</button></header>
 {selectors}
 {pack?<iframe title="พรีวิวท้ายฉาก" sandbox="" referrerPolicy="no-referrer" srcDoc={doc}/>:<p role="alert">{result.error}</p>}
 <header><button className="btn-glass" disabled={!pack} onClick={()=>{if(pack)try{vault.save({slot:'footer',pack});tell('เก็บเข้าตู้แล้ว ♡')}catch(e){tell((e as Error).message)}}}>💾 เก็บเข้าตู้</button>
 <button className="btn-glass" aria-label="ตรวจ Footer" onClick={()=>open(11)}>ตรวจ{notes.length?' '+notes.length:'งาน'}</button>
 <button className="jelly" disabled={!pack} onClick={()=>pack&&downloadRubiiStylePackJson(pack,pack.name)}>ส่งออก .json</button></header>
 <small role="status">{message||saved}</small></aside>
 <div className="glass m81-edit">
 <nav className="icons89" aria-label="หมวด Footer">{tabs89.map((label,n)=><button key={label} aria-pressed={n===tab} onClick={()=>open(n)}>{label}</button>)}</nav>
 {tools}
 </div></section>
}
