import {DialogProjects} from './DialogProjects';
import {contrast,fresh,step,transfer,type History,type Group,type Project} from '../utils/dialogProject';
import React,{useMemo,useState,useRef,useEffect} from 'react';
import {DialogCast} from './DialogCast';
import {Profile,DuetShelf} from './DialogProfile';
import {DialogMood} from './DialogMood';
import {EditDesk} from './EditDesk';
import {FontLibrary,Library,Palette} from './DialogChoices';
import {FONTS} from '../data/fonts';
import {downloadRubiiStylePackJson,type RubiiStylePackV1} from '../utils/rubiiStylePack';
import {newCast,npcLine,frames,type Frame,type Pair,chatDoc,feelingLine,initialPair,linkedStyle,looks,makeScene,modes,newScene,channel,sceneLines,type Mode,marks,speakers,type Speaker,type Voice} from '../utils/dialogStudio';

type Go=(path:string)=>void;
const title={character:'Char · บอท',user:'User · ผู้เล่น'};
const planned=['Sound FX · เอฟเฟกต์เสียง','Summary · สรุป 4–8 รอบ','NSFW · เนื้อหาเฉพาะ','Special · ปลดล็อกเควส'];
export function StudioMenu({go}:{go:Go}){
 return <section className="jd-menu">
  <header><small>IMMAJUJU　✧　STUDIO</small><h1 className="cute">ตู้สติ๊กเกอร์</h1><p>เลือกส่วนของแชตที่อยากแต่ง</p></header>
  <div className="jd-doors">
    <button onClick={()=>go('#/sticker-box/header')}><img src="/pearl/stickers.webp" alt=""/><span><small>HEADER</small><b>กล่องสถานะ</b>แต่งกล่องและสติ๊กเกอร์</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/dialog')}><img src="/pearl/wing.webp" alt=""/><span><small>CHAR + USER + NPC</small><b>บทพูดอัตโนมัติ</b>บทพูด NPC · ในใจ · กระซิบ · มือถือ</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/design')}><img src="/pearl/studio.webp" alt=""/><span><small>FOOTER · DESIGN STUDIO</small><b>แต่งดีไซน์ท้ายฉาก</b>ธีม · เรียงหมวด · สูตรของฉัน</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/footer')}><img src="/pearl/desk.webp" alt=""/><span><small>FOOTER · MIND ROOM</small><b>ห้องลับในใจ</b>เกจอารมณ์ · จิบิ · ความคิดหลังฉาก</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/phone')}><img src="/pearl/request.webp" alt=""/><span><small>FOOTER · PHONE ROOM</small><b>แอบส่องมือถือ</b>คำค้น · โน้ต · ไดอารี่ · ข้อความร่าง</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/social')}><img src="/pearl/library.webp" alt=""/><span><small>FOOTER · SOCIAL ROOM</small><b>ส่องโซเชียล</b>โพสต์ · สตอรี่ · คอมเมนต์ · อัลบั้ม</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/money')}><img src="/pearl/vault.webp" alt=""/><span><small>FOOTER · MONEY ROOM</small><b>บัญชีสมมติ</b>ยอดคงเหลือ · เงินเข้าออก 3 รายการล่าสุด</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/secret')}><img src="/pearl/wing.webp" alt=""/><span><small>FOOTER · SECRET CHAT</small><b>แอบอ่านแชท</b>กลุ่มเพื่อน · AI คู่กัด · ข้อความส่วนตัว</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/life')}><img src="/pearl/desk.webp" alt=""/><span><small>FOOTER · SECRET LIFE</small><b>ชีวิตลับ</b>เรดาร์ · ของที่ซ่อน · นับถอยหลัง</span><i>›</i></button>
  </div>
  <button className="btn-glass" onClick={()=>go('#/vault')}>👜 ตู้ของฉัน · เลือกชิ้นงานส่งออก</button>
  <details className="glass"><summary>ตู้ที่วางแผนไว้ · ยังไม่เปิดใช้งาน</summary>{planned.map(x=><p key={x}>{x}</p>)}</details>
 </section>
}

const choices:Frame[]=['inline','soft','bar','double','vn'];
const shortNames=['บรรทัด','Bubble','Bar','Double','VN'];

function ChatFrame({doc,side}:{doc:string;side:Speaker}){
 const ref=useRef<HTMLIFrameElement>(null);
 const follow=()=>{
   const d=ref.current?.contentDocument;
   const turn=d?.querySelector('[data-turn="'+side+'"]');
   if(!d||!turn)return;
   const r=(turn.querySelector('.jud-box')||turn).getBoundingClientRect();
   const h=d.documentElement.clientHeight;
   if(r.bottom>h||r.top<0)d.defaultView?.scrollBy(0,r.top-Math.max(4,(h-r.height)/2));
 };
 useEffect(follow,[side]);
 return <iframe ref={ref} title="พรีวิวบทสนทนา" sandbox="allow-same-origin" referrerPolicy="no-referrer" srcDoc={doc} onLoad={follow}/>;
}

type Props={uid?:string|null;standalone?:boolean;go:Go;save:(p:RubiiStylePackV1)=>void;notify:(msg:string,kind:'ok'|'err')=>void};
export function DialogStudio({uid,go,save,notify,standalone}:Props){
 const [history,send]=React.useReducer(step,{past:[],now:fresh(),future:[]} as History);
 const {scene,cast,name,custom}=history.now;
 const update=(scene:Project['scene'])=>send({scene});
 const setCast=(cast:Project['cast'])=>send({cast});
 const typeLines=(custom:Project['custom'])=>send({custom});
 const rename=(name:string)=>send({name});
 const [locks,lock]=useState<Group[]>([]);
 const [before,pin]=useState(''),[compare,toggle]=useState(false);
 const [mode,selectMode]=useState<Mode>('talk');
 const pair=scene[mode];
 function setPair(p:Pair){update({...scene,[mode]:p})}
 const [syncs,setSyncs]=useState<Partial<Record<Mode,boolean>>>({});
 const linked=!!syncs[mode];
 function sync(on:boolean){setSyncs({...syncs,[mode]:on})}
 
 const [full,overview]=useState(false);
 const [tab,show]=useState(standalone?5:0);
 
 const [selected,pick]=useState(0); const who=Math.min(selected,cast.people.length);
 const actors=useMemo(()=>cast.on?[...cast.people,cast.guest]:[],[cast]);
 const lines=useMemo(()=>{
  if(custom)return custom;
  const demo=sceneLines(scene);
  return {...demo,character:[demo.character,...actors.map(npcLine)].filter(Boolean).join('\n')};
 },[custom,scene,actors]);
 const [feeling,pickFeeling]=useState(0);
 const [repeat,replay]=useState(0);
 const preview=useMemo(()=>tab===4?{
   character:feelingLine(scene,mode,'character',feeling),
   user:feelingLine(scene,mode,'user',feeling)
 }:tab===5&&cast.on?{character:[actors[who],...actors.filter((_,i)=>i!==who)].map(npcLine).join('\n'),user:''}:tab>=6||full?lines:sceneLines(scene,mode),[tab,full,lines,scene,mode,feeling,actors,who,cast.on]);
 function enableAll(){
   const next={...scene};
   for(const m of modes){
     next[m]={character:{...scene[m].character,enabled:true},user:{...scene[m].user,enabled:true}};
   }
   update(next);overview(true);
 }
 function changeMode(m:Mode){
   selectMode(m);overview(false);duet(false);
   if(tab>=5)show(0);
   document.querySelectorAll('.jd-page .ed-sheet').forEach(el=>el.scrollTop=0);
 }
 const count=modes.reduce((n,m)=>n+speakers.filter(k=>scene[m][k].enabled).length,0);
 const [side,choose]=useState<Speaker>('character');
 const [room,setRoom]=useState(0);


 
 const [duo,duet]=useState(false);
 const v=pair[side];
 const other=side==='user'?'character':'user';
 function edit(patch:Partial<Voice>){
   const next={...v,...patch};
   setPair({...pair,[side]:next,[other]:linked?linkedStyle(next,pair[other]):pair[other]});
 }
 const {pack,quota,error}=useMemo(()=>makeScene(scene,name,cast),[scene,name,cast]);
 const doc=useMemo(()=>{
   const filtered=tab>=5||(full&&tab!==4)?pack:{...pack,regex_rules:pack.regex_rules.filter(r=>mode==='talk'?!/-(mind|hush|phone)$/.test(r.name):r.name.endsWith('-'+mode))};
   return chatDoc(filtered,preview,room);
 },[pack,preview,room,tab,mode,full]);
 const controls=<div className="jd-switch">
   {speakers.map(k=><button key={k} aria-pressed={side===k} onClick={()=>{choose(k)}}>{title[k]}</button>)}
   <button aria-pressed={linked} onClick={()=>{
     if(!linked)setPair({...pair,[other]:linkedStyle(v,pair[other])});
     sync(!linked);
   }}>{linked?'🔗 ซิงก์อยู่':'แยกอิสระ'}</button>
 </div>;
 const common=<label className="jd-check"><input type="checkbox" checked={v.enabled} disabled={count===1&&v.enabled} onChange={e=>edit({enabled:e.target.checked})}/> เปิด{channel[mode].title}ฝั่ง {side==='user'?'User':'Char'}</label>;
 function copy(text:string){
   if(!navigator.clipboard){notify('เลือกข้อความในช่องเพื่อคัดลอก','err');return}
   navigator.clipboard.writeText(text).then(()=>notify('คัดลอกแล้ว','ok')).catch(()=>notify('เลือกข้อความในช่องเพื่อคัดลอก','err'));
 }
 const npc=tab===5&&cast.on?actors[who]:null;
 const current=npc?.v||v;
 const rgb=current.ink.slice(1).match(/../g)!.map(n=>parseInt(n,16));
 const background=current.frame==='inline'?(room===1?'#fff7f9':'#251f31'):(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>145?'#241e30':'#fffafd');
 const ratio=Math.min(...[current.ink,...current.extra].map(c=>contrast(c,background)));
 function apply(style:Voice){
  if(!npc){setPair({...pair,[side]:style});return}
  const next={...npc,v:style};
  setCast(npc===cast.guest?{...cast,guest:next}:{...cast,people:cast.people.map(a=>a===npc?next:a)});
 }
 return <div className="ju-sb-page jd-page" onChangeCapture={()=>toggle(false)}>
  <div className="ju-sb-hero glass pearl">
    <select className="jd-channel" aria-label="เลือกประเภทข้อความ" value={mode} onChange={e=>changeMode(e.target.value as Mode)}>
      {modes.map(m=><option key={m} value={m}>{channel[m].sign} {channel[m].title} · {speakers.filter(k=>scene[m][k].enabled).length}/2</option>)}
    </select>
    {standalone?<small>V76 · immajuju</small>:<button className="btn-glass sm" onClick={()=>go('#/sticker-box')}>← เลือกตู้</button>}
  </div>
  <div className="jp-tools">
    <button className="btn-glass" disabled={!history.past.length} onClick={()=>{send('undo');toggle(false)}}>↶ ย้อน</button>
    <button className="btn-glass" disabled={!history.future.length} onClick={()=>{send('redo');toggle(false)}}>↷ ทำซ้ำ</button>
    <DialogProjects uid={uid} p={history.now} v={current} locks={locks} lock={lock} apply={apply}
     copy={npc?undefined:g=>setPair({...pair,[other]:transfer(pair[other],v,[g])})}
     load={p=>{send(p);pick(0);selectMode('talk');choose('character');show(p.cast.on?5:6);setSyncs({});pin('');toggle(false);notify('เปิดโปรเจกต์แล้ว','ok')}}
     pin={()=>{pin(doc);toggle(false);notify('เก็บภาพก่อนแต่งแล้ว','ok')}}/>
    {before&&<button className="btn-glass" aria-pressed={compare} onClick={()=>toggle(!compare)}>{compare?'ดูหลังแต่ง':'ดูก่อนแต่ง'}</button>}
    {ratio<4.5&&<small>⚠ {current.speaker} อาจอ่านยาก · สีพื้นประมาณ {ratio.toFixed(1)}:1</small>}
  </div>
  <EditDesk title="แต่งบทพูด" kind="sticker" active={tab} onTab={show} tabs={['แบบ','แต่ง','สี','ฟอนต์','อารมณ์','NPC','ลอง','รับโค้ด']}
   bar={<div className="ed-options">{['กลางคืน','กลางวัน','วอลเปเปอร์'].map((x,i)=>
    <button key={x} aria-pressed={room===i} onClick={()=>setRoom(i)}>{x}</button>)}</div>}
   preview={<ChatFrame key={repeat} side={tab===5?'character':side} doc={compare?before:doc}/>}>
   <section className="jd-form jd-frame-form">{controls}
     <div className="jd-mode-line">{common}
       <button aria-pressed={full} onClick={()=>overview(!full)}>{full?'ดูเฉพาะแบบ':'ดูรวม'}</button>
     </div>
     {mode==='talk'&&count<8&&<button className="jd-recap" onClick={enableAll}>＋ เปิดครบ 4 ประเภททั้ง Char และ User</button>}
     {!v.enabled&&<button className="jd-recap" onClick={()=>setPair({character:{...pair.character,enabled:true},user:{...pair.user,enabled:true}})}>＋ เปิด{channel[mode].title}ทั้งสองฝั่ง</button>}
     {mode==='hush'&&<small>เปิดกระซิบ 「…」 แล้วบทพูดฝั่งนั้นจะใช้ “…” จนกว่าจะปิดกระซิบ</small>}
     <div className="dv-filter duo-mode"><button aria-pressed={!duo} onClick={()=>duet(false)}>รายคน · 50 แบบ</button><button aria-pressed={duo} onClick={()=>duet(true)}>♡ ธีมคู่ · 20 คู่</button></div>
     {duo?<DuetShelf locks={locks} pair={pair} set={setPair}/>:<Library v={v} edit={edit} side={side}/>}
   </section>
   <section className="jd-form">{controls}
     {common}
     <label className="jd-check"><input type="checkbox" checked={v.showName} onChange={e=>edit({showName:e.target.checked})}/>ใส่ชื่อผู้พูด</label>
     {v.showName&&<label>ชื่อ {side==='user'?'User':'Char'}<input className="field" maxLength={48} value={v.speaker} placeholder={side==='user'?'User':'Char'} onChange={e=>edit({speaker:e.target.value})}/></label>}
     <Profile v={v} edit={edit}/>
     <div className="jd-two">{(['start','end'] as const).map(k=><label key={k}>{k==='start'?'คำ / อีโมจินำหน้า':'คำ / อีโมจิท้าย'}<input className="field" maxLength={64} placeholder={k==='start'?'✦':'♡'} value={v[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}</div>
     {v.frame==='vn'&&<label>สัญลักษณ์มุมกล่อง<input className="field" maxLength={16} value={v.cue} onChange={e=>edit({cue:e.target.value})}/></label>}
     <button className="btn-glass sm" onClick={()=>edit({start:'',end:'',cue:''})}>ล้างคำและอีโมจิตกแต่ง</button>
     <small>{linked?'ซิงก์ทรง ฟอนต์ ลุคและจังหวะสีวิ่ง ชื่อ สี และคำตกแต่งแยกกัน':'สองฝั่งแต่งแยกกันได้ เปิดซิงก์เพื่อใช้ทรงและฟอนต์จากฝั่งที่เลือก'}</small>
     <div className="jd-shapes" role="group" aria-label="รูปแบบบทพูด">
       {choices.map((key,i)=><button key={key} title={frames[key]} aria-label={frames[key]} aria-pressed={v.frame===key}
        onClick={()=>edit({frame:key,variant:0})}><i aria-hidden="true" className={'jd-example jd-'+key}/>{shortNames[i]}</button>)}
     </div>
     {v.frame!=='inline'&&<label>ความเข้มสีกล่อง · {v.opacity}<input type="range" min="0" max="100" value={v.opacity} onChange={e=>edit({opacity:+e.target.value})}/></label>}
     <div className="jd-pills">{looks.map((x,i)=><button key={x} aria-pressed={v.look===i} onClick={()=>edit({look:i})}>{x}</button>)}</div>
     {mode!=='talk'?<small>ใช้ {channel[mode].sign} สำหรับ{channel[mode].title}</small>:scene.hush[side].enabled?<small>ใช้ “…” เพราะ 「…」 เปิดเป็นกระซิบอยู่</small>:<label>จับคำพูดแบบไหน<select className="field" value={v.mark} onChange={e=>edit({mark:+e.target.value})}>{marks.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></label>}
     <small>Display Regex จับเฉพาะคำพูดในบรรทัดเดียว เว้นเครื่องหมาย " ตรงและคำบรรยายไว้ตามเดิม</small>
     <button className="btn-glass sm" onClick={()=>{const reset=newScene()[mode];for(const k of speakers)reset[k].enabled=pair[k].enabled;setPair(reset);sync(false);choose('character')}}>คืนลุคทั้งคู่เฉพาะประเภทนี้</button>
   </section>
   <section className="jd-form">{controls}
     {!v.enabled&&common}
     <div className="jd-pills">{['สีเดียว · ห้องมืด','สีเดียว · ห้องสว่าง'].map((x,i)=><button key={i} onClick={()=>{
       const ink=i?(side==='character'?'#932351':'#234786'):initialPair[side].ink;edit({ink,extra:[],motion:0});
     }}>{x}</button>)}</div>
     <Palette v={v} side={side} edit={edit}/>
     {v.look===0?<small>ลุคหมึกไม่มีเอฟเฟกต์เพิ่มบนตัวอักษร</small>:<label>ความเข้มเอฟเฟกต์ · {v.strength}<input type="range" min="0" max="100" value={v.strength} onChange={e=>edit({strength:+e.target.value})}/></label>}
   </section>
   <section className="jd-form">{controls}
     {!v.enabled&&common}
     <small>คลัง {FONTS.length} ฟอนต์ · ใช้ {quota}/8 กฎฟอนต์</small>
     <label>ขนาดพื้นฐาน · {v.size}px<input type="range" min="12" max="26" value={v.size} onChange={e=>edit({size:+e.target.value})}/></label>
     <div className="jd-pills">{[400,500,600,700].map(w=><button key={w} aria-pressed={v.weight===w} onClick={()=>edit({weight:w})}>{w}</button>)}
       <button aria-pressed={v.italic} onClick={()=>edit({italic:!v.italic})}>ตัวเอียง</button></div>
     <FontLibrary active={tab===3} v={v} edit={edit}/>
     {error&&<p role="alert">{error}</p>}
   </section>
   <section className="jd-form">{controls}
     {!v.enabled?common:<DialogMood v={v} index={feeling} select={pickFeeling} replay={()=>replay(n=>n+1)}
      edit={emotions=>setPair({...pair,[side]:{...v,emotions}})}
      both={emotions=>{setPair({character:{...pair.character,emotions},user:{...pair.user,emotions}});notify('คัดลอกอารมณ์ให้ทั้งคู่แล้ว','ok')}}/>}
   </section>
   <DialogCast cast={cast} set={setCast} index={who} pick={pick} quota={quota} error={error} replay={()=>replay(n=>n+1)}/>
   <section className="jd-form">
     {cast.on&&<small>NPC · ชื่อ: “บทพูด” คนละบรรทัด กดคืนตัวอย่างเพื่อโหลดรายชื่อล่าสุด</small>}
     {speakers.map(k=><label key={k}>{title[k]}{!modes.some(m=>scene[m][k].enabled)?' · ปิดอยู่':''}
       <textarea className="field" rows={3} onFocus={()=>choose(k)} value={lines[k]} maxLength={2000} onChange={e=>typeLines({...lines,[k]:e.target.value})}/></label>)}
     <div className="jd-pills">{['“…”','『…』','「…」','【…】'].map(x=><button key={x} onClick={()=>typeLines({...lines,[side]:lines[side]+x[0]+'ลองอีกครั้ง'+x[2]})}>+ {x}</button>)}</div>
     <small>เพิ่มข้อความให้ {side==='character'?'Char':'User'} · เขียนทีละคู่ในบรรทัดเดียว หลีกเลี่ยงการซ้อนเครื่องหมาย</small>
     <small>ข้อความที่พิมพ์ใช้ลองในหน้านี้เท่านั้น ไฟล์และตู้ใช้บทสนทนาตัวอย่าง</small>
     <button className="btn-glass sm" onClick={()=>typeLines({character:[...actors.map(npcLine),'“เดี๋ยวก่อน!” เขาเดินกลับมา “ยังฟังอยู่ไหม?”','“'+('มีเรื่องอยากเล่าให้ฟังอีกนิดนะ '.repeat(18))+'…”'].join('\n'),user:'“ได้สิ” ฉันยิ้ม “ค่อย ๆ เล่านะ♡”'})}>ลองฉากยาวหลายประโยค</button>
     <button className="btn-glass sm" onClick={()=>typeLines(null)}>คืนตัวอย่าง</button>
   </section>
   <section className="jd-form">
     <label>ชื่อชิ้นงาน<input className="field" value={name} maxLength={80} onChange={e=>rename(e.target.value)}/></label>
     <small>Display Regex · {pack.regex_rules.length} กฎ · ฟอนต์ {quota}/8 กฎ</small>
     {modes.map(m=>speakers.some(k=>scene[m][k].enabled)&&<button key={m} className="jd-recap" onClick={()=>changeMode(m)}>{channel[m].title} · {speakers.filter(k=>scene[m][k].enabled).map(k=>(k==='user'?'User':'Char')+' '+(m==='talk'?marks[scene.hush[k].enabled?1:scene[m][k].mark]:channel[m].sign)).join(' / ')} ›</button>)}
     {modes.some(m=>speakers.some(k=>scene[m][k].enabled&&scene[m][k].emotions?.enabled))&&<small>เปิดอารมณ์ · {modes.flatMap(m=>speakers.filter(k=>scene[m][k].enabled&&scene[m][k].emotions?.enabled).map(k=>channel[m].title+' '+(k==='user'?'User':'Char'))).join(' / ')}</small>}
     <small>เลือกประเภทจากเมนูด้านบนเพื่อเพิ่มกฎ แล้วเปิดใช้ฝั่งที่ต้องการ</small>
     {error&&<p role="alert">{error}</p>}
     {!standalone&&<button className="jelly" disabled={!!error} onClick={()=>save(pack)}>💾 เก็บเข้าตู้ของฉัน</button>}
     <div className="jd-two"><button className="btn-glass sm" disabled={!!error} onClick={()=>{downloadRubiiStylePackJson(pack,pack.name);notify('สร้างไฟล์บทพูดแล้ว','ok')}}>ดาวน์โหลด .json</button>
     {!standalone&&<button className="btn-glass sm" onClick={()=>go('#/vault')}>เปิดตู้ของฉัน →</button>}</div>
     <small>ตรวจว่าคำสั่งบอทมีพรอมต์นี้หลังนำเข้า หากยังไม่มีให้คัดลอกไปวางครั้งเดียว ปิดกฎเก่าที่จับซ้ำ</small>
     <button className="btn-glass sm" disabled={!!error} onClick={()=>copy(pack.prompt)}>คัดลอกพรอมต์บทพูด{cast.on?' + NPC':''}</button>
     <textarea aria-label="พรอมต์บทพูด" className="field" readOnly rows={6} value={pack.prompt}/>
     {!error&&<details><summary>ติดตั้งเอง · คัดลอกแยกช่อง</summary>
       {pack.regex_rules.map(r=><div key={r.name}><h3>{r.name} · Display</h3>
         {[r.expression,r.replacement].map((s,i)=><div key={i}><button className="btn-glass sm" onClick={()=>copy(s)}>คัดลอก {i?'Replacement':'Expression'}</button><textarea className="field" readOnly value={s}/></div>)}</div>)}
       <button className="btn-glass sm" onClick={()=>copy(pack.css)}>คัดลอก CSS กลาง</button><textarea className="field" readOnly value={pack.css}/>
     </details>}
   </section>
  </EditDesk>
 </div>
}
