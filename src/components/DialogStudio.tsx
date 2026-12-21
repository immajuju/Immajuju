import {DialogProjects} from './DialogProjects';
import {contrast,fresh,step,transfer,type History,type Group,type Project} from '../utils/dialogProject';
import React,{useMemo,useState,useRef,useEffect} from 'react';
import {feelings} from '../utils/dialogEmotion';
import {trios102} from '../data/dialogDuets';
import {DialogCast,TrioShelf} from './DialogCast';
import {Profile,DuetShelf} from './DialogProfile';
import {DialogMood} from './DialogMood';
import {createPortal} from 'react-dom';
import {Ribbon154,Mirror154} from './Ribbon154';
import {FontLibrary,Library,Palette} from './DialogChoices';
import {FONTS} from '../data/fonts';
import {downloadRubiiStylePackJson,type RubiiStylePackV1} from '../utils/rubiiStylePack';
import {enabled102,subset102,roles102,type Role102,newCast,npcLine,frames,type Frame,type Pair,chatDoc,feelingLine,initialPair,linkedStyle,looks,makeScene,modes,newScene,channel,sceneLines,type Mode,marks,speakers,type Speaker,type Voice} from '../utils/dialogStudio';

type Go=(path:string)=>void;
const title={character:'Char · บอท',user:'User · ผู้เล่น'};
const planned=['NSFW · เนื้อหาเฉพาะ'];
export function StudioMenu({go}:{go:Go}){
 return <section className="jd-menu">
  <header><small>IMMAJUJU　✧　STUDIO</small><h1 className="cute">ตู้สติ๊กเกอร์</h1><p>เลือกส่วนของแชตที่อยากแต่ง</p></header>
  <div className="jd-doors">
    <button onClick={()=>go('#/sticker-box/header')}><img src="/pearl/studio104/header.webp" width="336" height="336" decoding="async" alt=""/><span><small>HEADER</small><b>กล่องสถานะ</b>บนสุดของการตอบกลับ</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/dialog')}><img src="/pearl/studio104/dialog.webp" width="336" height="336" decoding="async" alt=""/><span><small>CHAR + USER + NPC</small><b>บทพูดอัตโนมัติ</b>ระหว่างการบรรยาย</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/sound')}><img src="/pearl/studio104/sound.webp" width="336" height="336" decoding="async" alt=""/><span><small>SOUND FX</small><b>เสียงระหว่างบรรทัด</b>ระหว่างการบรรยาย</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/events')}><img src="/pearl/studio104/events.webp" width="336" height="336" decoding="async" alt=""/><span><small>EVENT STUDIO</small><b>เหตุการณ์พิเศษ</b>แทรกระหว่างฉากพิเศษ</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/design')}><img src="/pearl/studio104/design.webp" width="336" height="336" decoding="async" alt=""/><span><small>FOOTER STUDIO</small><b>กล่องท้ายฉาก</b>เพิ่มความสนุกท้ายฉาก</span><i>›</i></button>
    <button onClick={()=>go('#/sticker-box/memory')}><img src="/pearl/studio104/memory.webp" width="336" height="336" decoding="async" alt=""/><span><small>MEMORY</small><b>บันทึกท้ายฉาก</b>กล่องสรุปบันทึกเหตุการณ์</span><i>›</i></button>
  </div>
  <button className="jelly" onClick={()=>go('#/vault/workspace')}>🎀 โต๊ะประจำบอท</button>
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
function ribbonProject():Project{
 const p=fresh()
 p.name='คชา · คืนฝนตก'
 Object.assign(p.scene.talk.character,{speaker:'คชา',ink:'#75172f',tint:'#fb8aad',opacity:70})
 Object.assign(p.scene.talk.user,{speaker:'คุณ',ink:'#3b2352',tint:'#98caff',opacity:72})
 p.cast.guest.v.ink='#582484'
 p.custom={character:'“ฝนยังตกอยู่เลยนะ”',user:'“งั้นอยู่ต่ออีกนิดนะ”'}
 return p
}
export function DialogStudio({uid,go,save,notify,standalone}:Props){
 const [history,send]=React.useReducer(step,{past:[],now:ribbonProject(),future:[]} as History);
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
 const [tab,show]=useState(-1)
 const [target,choose]=useState<Role102>('character')
 const [skip,omit]=useState<Role102[]>([])
 const [selected,pick]=useState(0)
 const [room,setRoom]=useState(1)
 const [shelf,switchShelf]=useState(0)
 const [feeling,pickFeeling]=useState(0)
 const [repeat,replay]=useState(0)
 const [full,overview]=useState(false)
 const enabled=enabled102(scene,cast)
 const role=enabled.includes(target)?target:enabled[0]
 const side:Speaker=role==='user'?'user':'character'
 const other=side==='character'?'user':'character'
 const who=Math.min(selected,cast.people.length)
 const actors=cast.on?[...cast.people,cast.guest]:[]
 const npc=role==='npc'?actors[who]:null
 const v=npc?.v||pair[side]
 const linked=!npc&&enabled.includes(other)&&!!syncs[mode]
 const exporting=tab===7
 const kept=enabled.filter(k=>!skip.includes(k))
 const output=kept.length?kept:enabled
 const filtered=subset102(scene,cast,exporting?output:enabled)
 const {pack,quota,error}=useMemo(()=>makeScene(filtered.scene,name,filtered.cast),[scene,name,cast,output.join()])
 const labels={character:'Char',user:'User',npc:'NPC'}
 function focus(k:Role102){
  choose(k);selectMode(k==='npc'?'talk':mode);overview(false);toggle(false);switchShelf(0)
 }
 function changeMode(m:Mode){
  selectMode(m);overview(false);switchShelf(0)
  if(tab>=5||tab<0)show(0)
 }
 const last=useRef<Partial<Record<Speaker,Mode[]>>>({})
 function include(k:Role102,on:boolean){
  if(!on&&enabled.length===1)return
  if(k==='npc'){setCast({...cast,on});pick(cast.people.length)}
  else {
   const next={...scene}
   if(!on)last.current[k]=modes.filter(m=>scene[m][k].enabled)
   for(const m of modes)next[m]={...scene[m],[k]:{...scene[m][k],enabled:on&&(last.current[k]||['talk']).includes(m)}}
   update(next)
  }
  setSyncs({});omit([]);focus(on?k:enabled.find(x=>x!==k)!)
 }
 function patchActor(style:Voice){
  if(!npc)return
  const next={...npc,v:style}
  setCast(npc===cast.guest?{...cast,guest:next}:{...cast,people:cast.people.map(a=>a===npc?next:a)})
 }
 function edit(patch:Partial<Voice>){
  const next={...v,...patch}
  if(npc)return patchActor(next)
  setPair({...pair,[side]:next,[other]:linked?linkedStyle(next,pair[other]):pair[other]})
 }
 function theme(i:number){
  const styles=trios102[i].styles
  const dress=(voice:Voice,j:number)=>transfer({...voice,...styles[j]},voice,locks)
  const next={...pair}
  speakers.forEach((k,j)=>{if(enabled.includes(k))next[k]=dress(pair[k],j)})
  const actorStyle=(a:typeof cast.guest)=>({...a,v:dress(a.v,2)})
  send({scene:{...scene,[mode]:next},cast:cast.on?{...cast,people:cast.people.map(actorStyle),guest:actorStyle(cast.guest)}:cast})
  overview(true);toggle(false);notify('ใช้ธีม '+trios102[i].title+' แล้ว','ok')
 }
 const npcSamples=actors.map(a=>npcLine(a,a!==cast.guest))
 const demo=sceneLines(scene)
 const lines=custom||{...demo,character:[demo.character,...npcSamples].filter(Boolean).join('\n')}
 const only=mode==='talk'&&custom?custom:sceneLines(scene,mode)
 const preview=exporting?{...sceneLines(filtered.scene),character:[sceneLines(filtered.scene).character,...(filtered.cast.on?npcSamples:[])].filter(Boolean).join('\n')}
  :tab===6||tab===-1||tab===8||full&&tab!==4?{...lines,character:cast.on&&!lines.character.includes('<npc_dialog>')?[lines.character,...npcSamples].join('\n'):lines.character}
  :npc?{character:npcLine(tab===4?{...npc,line:feelings[feeling].sample}:npc,npc!==cast.guest),user:''}
  :{character:pair.character.enabled?(tab===4?feelingLine(scene,mode,'character',feeling):only.character):'',user:pair.user.enabled?(tab===4?feelingLine(scene,mode,'user',feeling):only.user):''}
 const doc=useMemo(()=>chatDoc(pack,preview,room),[pack,preview.character,preview.user,room])
 const controls=<div className="jd-switch">
  {enabled.map(k=><button key={k} aria-pressed={role===k} onClick={()=>focus(k)}>{labels[k]}</button>)}
  {npc&&actors.length>1&&<select aria-label="เลือก NPC" value={who} onChange={e=>pick(+e.target.value)}>{actors.map((a,i)=><option key={i} value={i}>{a===cast.guest?'ทั่วไป':a.v.speaker}</option>)}</select>}
  {!npc&&enabled.includes(other)&&<button aria-pressed={linked} onClick={()=>{
   if(!linked)setPair({...pair,[other]:linkedStyle(v,pair[other])})
   setSyncs({...syncs,[mode]:!linked})
  }}>{linked?'🔗 ซิงก์อยู่':'แยกอิสระ'}</button>}
 </div>
 const common=npc?<small>NPC · {'<npc_dialog>บทพูด</npc_dialog>'}</small>:<label className="jd-check"><input type="checkbox" checked={v.enabled} disabled={v.enabled&&modes.filter(m=>scene[m][side].enabled).length===1} onChange={e=>edit({enabled:e.target.checked})}/> เปิด{channel[mode].title}ฝั่ง {labels[role]}</label>
 function copy(text:string){
   if(!navigator.clipboard){notify('เลือกข้อความในช่องเพื่อคัดลอก','err');return}
   navigator.clipboard.writeText(text).then(()=>notify('คัดลอกแล้ว','ok')).catch(()=>notify('เลือกข้อความในช่องเพื่อคัดลอก','err'));
 }
 const current=npc?.v||v;
 const rgb=current.ink.slice(1).match(/../g)!.map(n=>parseInt(n,16));
 const background=current.frame==='inline'?(room===1?'#fff7f9':'#251f31'):(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>145?'#241e30':'#fffafd');
 const ratio=Math.min(...[current.ink,...current.extra].map(c=>contrast(c,background)));
 function apply(style:Voice){edit({...style,enabled:v.enabled})}
 const separated=output.length!==enabled.length
 const finalPack=useMemo(()=>{
  if(exporting||!separated)return {pack,error}
  const subset=subset102(scene,cast,output)
  return makeScene(subset.scene,name,subset.cast)
 },[pack,error,exporting,separated,scene,cast,name,output.join()])
 function selectRole(k:Role102){
  if(!enabled.includes(k))include(k,true)
  else if(k!=='npc'&&!scene.talk[k].enabled)update({...scene,talk:{...scene.talk,[k]:{...scene.talk[k],enabled:true}}})
  focus(k);selectMode('talk');show(8)
 }
 const rows=speakers.filter(k=>scene.talk[k].enabled).map(k=>({id:k as Role102,v:scene.talk[k],line:lines[k].replace(/<npc_dialog>.*?<\/npc_dialog>/g,'').replace(/[“”「」]/g,'').trim()||demo[k]}))
 if(npc)rows.splice(0,rows.length,{id:'npc',v:npc.v,line:npc.line})
 const meta=npc?<b>บทพูด NPC</b>:<select className="jd-channel" aria-label="เลือกประเภทข้อความ" value={mode} onChange={e=>changeMode(e.target.value as Mode)}>
      {modes.map(m=><option key={m} value={m}>{channel[m].sign} {channel[m].title} · {speakers.filter(k=>scene[m][k].enabled).length}/2</option>)}
    </select>
 const changeTab=(n:number)=>{
  if(n===-1||n===8){selectMode('talk');overview(false)}
  show(n);toggle(false)
 }
 return createPortal(<div className="ju-sb-page jd-page ribbon154" onChangeCapture={()=>toggle(false)}>
  <header className="top154">
   {!standalone?<button aria-label="กลับสมุดสติ๊กเกอร์" onClick={()=>go('#/sticker-box')}>‹ <span>สมุดสติ๊กเกอร์</span></button>:<span/>}
   <h1>ห้องออกแบบบทพูด</h1>
   <div className="save154">
    <DialogProjects uid={uid} p={history.now} v={current} locks={locks} lock={lock} apply={apply}
     copy={npc||!enabled.includes(other)?undefined:g=>setPair({...pair,[other]:transfer(pair[other],v,[g])})}
     load={p=>{send(p);pick(p.cast.people.length);last.current={};omit([]);focus(enabled102(p.scene,p.cast)[0]);show(-1);setSyncs({});pin('');toggle(false);notify('เปิดโปรเจกต์แล้ว','ok')}}
     pin={()=>{pin(doc);toggle(false);notify('เก็บภาพก่อนแต่งแล้ว','ok')}}/>
   </div>
  </header>
  <div className="project154">
   <input aria-label="ชื่อโปรเจกต์บทพูด" value={name} placeholder="ชื่อชิ้นงาน" maxLength={80} onChange={e=>rename(e.target.value)}/>
   <button aria-label="ย้อนกลับหนึ่งขั้น" disabled={!history.past.length} onClick={()=>{send('undo');toggle(false)}}>↶</button>
   <button aria-label="ทำซ้ำ" disabled={!history.future.length} onClick={()=>{send('redo');toggle(false)}}>↷</button>
   {before&&<button aria-pressed={compare} onClick={()=>toggle(!compare)}>{compare?'หลัง':'ก่อน'}</button>}
  </div>
  <Ribbon154 active={tab} change={changeTab} room={room} setRoom={setRoom} compare={compare}
   meta={<>{meta}{ratio<4.5&&<small>⚠ สีอาจอ่านยาก</small>}</>}
   role={role} v={v} select={selectRole} edit={frame=>{edit({frame,variant:0,enabled:true});toggle(false)}}
   narrate={()=>{changeTab(6);requestAnimationFrame(()=>document.querySelector<HTMLTextAreaElement>('.ribbon154 .ed-sheet textarea')?.focus())}}
   mirror={rows.length?<Mirror154 rows={rows} room={room} select={k=>{focus(k);changeTab(k==='npc'?1:6);requestAnimationFrame(()=>{const fields=document.querySelectorAll<HTMLTextAreaElement>('.ribbon154 .ed-sheet textarea');fields[k==='user'?fields.length-1:0]?.focus()})}}/>:<div className="real154"><ChatFrame doc={doc} side={side}/></div>}
   preview={<ChatFrame key={repeat} side={side} doc={compare?before:doc}/>}>
   <section className="jd-form start102">
    <b>เลือกฝั่งที่เปิดใช้งาน</b>
    <small>ติ๊กได้หลายฝั่ง แล้วแตะชื่อเพื่อเริ่มทีละคน ปิดฝั่งอื่นได้โดยเก็บลุคไว้</small>
    {roles102.map((k,i)=><div className="pick102" key={k}>
      <input type="checkbox" aria-label={'ใช้ '+labels[k]} checked={enabled.includes(k)} disabled={enabled.length===1&&enabled.includes(k)} onChange={e=>include(k,e.target.checked)}/>
      <button onClick={()=>{if(!enabled.includes(k))include(k,true);else focus(k);show(0)}}><b>{labels[k]} · {['ตัวละคร','ผู้เล่น','ตัวประกอบ'][i]}</b><small>{k==='npc'?'<npc_dialog>บทพูด</npc_dialog>':'เลือกแบบ สี ฟอนต์ และอารมณ์'}</small></button>
      <span>›</span>
    </div>)}
    <button className="jelly" onClick={()=>show(0)}>ถัดไป · เลือกแบบ {labels[role]}</button>
    <button className="btn-glass" onClick={()=>{const both={...scene.talk};for(const k of speakers)both[k]={...both[k],enabled:true};send({scene:{...scene,talk:both},cast:{...cast,on:true}});omit([]);focus('character');show(0);switchShelf(1)}}>เลือกธีมพร้อมกัน 3 ฝั่ง</button>
   </section>
   <section className="jd-form jd-frame-form">{controls}
    <div className="jd-mode-line">{common}<button aria-pressed={full} onClick={()=>overview(!full)}>{full?'ดูเฉพาะแบบ':'ดูรวม'}</button></div>
    {!npc&&mode==='hush'&&<small>เมื่อเปิดกระซิบ 「…」 บทพูดหลักใช้ “…”</small>}
    <div className="jd-pills">
     <button aria-pressed={!shelf} onClick={()=>switchShelf(0)}>รายคน · 200</button>
     <button aria-pressed={shelf===1} onClick={()=>switchShelf(1)}>ธีม 3 ฝั่ง · 50</button>
     {!npc&&enabled.includes(other)&&<button aria-pressed={shelf===2} onClick={()=>switchShelf(2)}>คู่เดิม · 20</button>}
    </div>
    {shelf===1?<TrioShelf apply={theme}/>:shelf===2&&!npc&&enabled.includes(other)?<DuetShelf locks={locks} pair={pair} set={setPair}/>:<Library npc={!!npc} v={v} edit={edit} side={side}/>}
   </section>
   <section className="jd-form">{controls}
     {npc?<DialogCast cast={cast} set={setCast} index={who} pick={pick}/>:common}
     <label className="jd-check"><input type="checkbox" checked={v.showName} onChange={e=>edit({showName:e.target.checked})}/>ใส่ชื่อผู้พูด</label>
     {v.showName&&(!npc||npc===cast.guest)&&<label>ชื่อ {labels[role]}<input className="field" maxLength={48} value={v.speaker} placeholder={labels[role]} onChange={e=>edit({speaker:e.target.value})}/></label>}
     <Profile v={v} edit={edit}/>
     <div className="jd-two">{(['start','end'] as const).map(k=><label key={k}>{k==='start'?'คำ / อีโมจินำหน้า':'คำ / อีโมจิท้าย'}<input className="field" maxLength={64} placeholder={k==='start'?'✦':'♡'} value={v[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}</div>
     {v.frame==='vn'&&<label>สัญลักษณ์มุมกล่อง<input className="field" maxLength={16} value={v.cue} onChange={e=>edit({cue:e.target.value})}/></label>}
     <button className="btn-glass sm" onClick={()=>edit({start:'',end:'',cue:''})}>ล้างคำและอีโมจิตกแต่ง</button>
     <small>{npc?'แต่ง NPC แยกจากบอทและผู้เล่น':linked?'ซิงก์ทรง ฟอนต์ ลุคและจังหวะสีวิ่ง ชื่อ สี และคำตกแต่งแยกกัน':'สองฝั่งแต่งแยกกันได้ เปิดซิงก์เพื่อใช้ทรงและฟอนต์จากฝั่งที่เลือก'}</small>
     <div className="jd-shapes" role="group" aria-label="รูปแบบบทพูด">
       {choices.map((key,i)=><button key={key} title={frames[key]} aria-label={frames[key]} aria-pressed={v.frame===key}
        onClick={()=>edit({frame:key,variant:0})}><i aria-hidden="true" className={'jd-example jd-'+key}/>{shortNames[i]}</button>)}
     </div>
     {v.frame!=='inline'&&<label>ความเข้มสีกล่อง · {v.opacity}<input type="range" min="0" max="100" value={v.opacity} onChange={e=>edit({opacity:+e.target.value})}/></label>}
     <div className="jd-pills">{looks.map((x,i)=><button key={x} aria-pressed={v.look===i} onClick={()=>edit({look:i})}>{x}</button>)}</div>
     {npc?null:mode!=='talk'?<small>ใช้ {channel[mode].sign} สำหรับ{channel[mode].title}</small>:scene.hush[side].enabled?<small>ใช้ “…” เพราะ 「…」 เปิดเป็นกระซิบอยู่</small>:<label>จับคำพูดแบบไหน<select className="field" value={v.mark} onChange={e=>edit({mark:+e.target.value})}>{marks.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></label>}
     <small>Display Regex จับเฉพาะคำพูดในบรรทัดเดียว เว้นเครื่องหมาย " ตรงและคำบรรยายไว้ตามเดิม</small>
     <button className="btn-glass sm" onClick={()=>{const reset=npc?newCast().guest.v:newScene()[mode][side];if(npc)patchActor({...reset,speaker:v.speaker});else setPair({...pair,[side]:{...reset,enabled:v.enabled}})}}>คืนลุคเฉพาะ {labels[role]}</button>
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
      edit={emotions=>edit({emotions})}
      both={npc||!enabled.includes(other)?undefined:emotions=>{setPair({character:{...pair.character,emotions},user:{...pair.user,emotions}});notify('คัดลอกอารมณ์ให้ทั้งคู่แล้ว','ok')}}/>}
   </section>
   <section className="jd-form">
     <b>ทดลองบทพูดและคำบรรยาย</b>
     <small>พิมพ์คำบรรยายนอกเครื่องหมายคำพูด เช่น เขายิ้ม “ฝนหยุดแล้ว” คำบรรยายจะแสดงเป็นข้อความปกติ</small>
     {cast.on&&<small>ใส่บทพูด NPC ในช่องบอทด้วย {'<npc_dialog>บทพูด</npc_dialog>'} เท่านั้น</small>}
     {speakers.filter(k=>enabled.includes(k)||k==='character'&&cast.on).map(k=><label key={k}>{k==='character'&&cast.on?'บอท / NPC':title[k]}
       <textarea className="field" rows={3} onFocus={()=>choose(k)} value={lines[k]} maxLength={2000} onChange={e=>typeLines({...lines,[k]:e.target.value})}/></label>)}
     {cast.on&&<button className="btn-glass" onClick={()=>typeLines({...lines,character:lines.character+'\n'+npcLine(cast.guest)})}>＋ บทพูด NPC</button>}
     {!npc&&<div className="jd-pills">{['“…”' ,'『…』','「…」','【…】'].map(x=><button key={x} onClick={()=>typeLines({...lines,[side]:lines[side]+x[0]+'ลองอีกครั้ง'+x[2]})}>+ {x}</button>)}</div>}
     {!npc&&<small>เพิ่มข้อความให้ {side==='character'?'Char':'User'} · เขียนทีละคู่ในบรรทัดเดียว หลีกเลี่ยงการซ้อนเครื่องหมาย</small>}
     <small>ข้อความที่พิมพ์ใช้ลองในหน้านี้เท่านั้น ไฟล์และตู้ใช้บทสนทนาตัวอย่าง</small>
     <button className="btn-glass sm" onClick={()=>typeLines({character:[...npcSamples,'“เดี๋ยวก่อน!” เขาเดินกลับมา “ยังฟังอยู่ไหม?”','“'+('มีเรื่องอยากเล่าให้ฟังอีกนิดนะ '.repeat(18))+'…”'].join('\n'),user:'“ได้สิ” ฉันยิ้ม “ค่อย ๆ เล่านะ♡”'})}>ลองฉากยาวหลายประโยค</button>
     <button className="btn-glass sm" onClick={()=>typeLines(null)}>คืนตัวอย่าง</button>
   </section>
   <section className="jd-form">
     <b>รับโค้ดเฉพาะฝั่งที่เลือก</b>
     <div className="jd-pills">{roles102.map(k=><label key={k} className="jd-check"><input type="checkbox" aria-label={'ส่งออก '+labels[k]} checked={output.includes(k)} disabled={!enabled.includes(k)||output.length===1&&output.includes(k)} onChange={e=>omit(e.target.checked?skip.filter(x=>x!==k):[...skip,k])}/>{labels[k]}</label>)}</div>
     <small>เปิดฝั่งเพิ่มที่ ผู้พูด › จัดการฝั่ง · ตัวเลือกนี้ใช้กับ JSON ตู้ของฉัน พรอมต์ และโค้ดแยก</small>
     <label>ชื่อชิ้นงาน<input className="field" value={name} maxLength={80} onChange={e=>rename(e.target.value)}/></label>
     <small>Display Regex · {pack.regex_rules.length} กฎ · ฟอนต์ {quota}/8 กฎ</small>
     {modes.map(m=>speakers.some(k=>filtered.scene[m][k].enabled)&&<button key={m} className="jd-recap" onClick={()=>{choose(speakers.find(k=>filtered.scene[m][k].enabled)!);changeMode(m)}}>{channel[m].title} · {speakers.filter(k=>filtered.scene[m][k].enabled).map(k=>(k==='user'?'User':'Char')+' '+(m==='talk'?marks[scene.hush[k].enabled?1:filtered.scene[m][k].mark]:channel[m].sign)).join(' / ')} ›</button>)}
     {modes.some(m=>speakers.some(k=>filtered.scene[m][k].enabled&&filtered.scene[m][k].emotions?.enabled))&&<small>เปิดอารมณ์ · {modes.flatMap(m=>speakers.filter(k=>filtered.scene[m][k].enabled&&filtered.scene[m][k].emotions?.enabled).map(k=>channel[m].title+' '+(k==='user'?'User':'Char'))).join(' / ')}</small>}
     <small>เลือกประเภทจากแต่งเพิ่มเพื่อเพิ่มกฎ แล้วเปิดใช้ฝั่งที่ต้องการ</small>
     {error&&<p role="alert">{error}</p>}
     {!standalone&&<button className="jelly" disabled={!!error} onClick={()=>save(pack)}>💾 เก็บเข้าตู้ของฉัน</button>}
     <div className="jd-two"><button className="btn-glass sm" disabled={!!error} onClick={()=>{downloadRubiiStylePackJson(pack,pack.name);notify('สร้างไฟล์บทพูดแล้ว','ok')}}>ดาวน์โหลด .json</button>
     {!standalone&&<button className="btn-glass sm" onClick={()=>go('#/vault')}>เปิดตู้ของฉัน →</button>}</div>
     <small>ตรวจว่าคำสั่งบอทมีพรอมต์นี้หลังนำเข้า หากยังไม่มีให้คัดลอกไปวางครั้งเดียว ปิดกฎเก่าที่จับซ้ำ</small>
     <button className="btn-glass sm" disabled={!!error} onClick={()=>copy(pack.prompt)}>คัดลอกพรอมต์บทพูด{filtered.cast.on?' + NPC':''}</button>
     <textarea aria-label="พรอมต์บทพูด" className="field" readOnly rows={6} value={pack.prompt}/>
     {!error&&<details><summary>ติดตั้งเอง · คัดลอกแยกช่อง</summary>
       {pack.regex_rules.map(r=><div key={r.name}><h3>{r.name} · Display</h3>
         {[r.expression,r.replacement].map((s,i)=><div key={i}><button className="btn-glass sm" onClick={()=>copy(s)}>คัดลอก {i?'Replacement':'Expression'}</button><textarea className="field" readOnly value={s}/></div>)}</div>)}
       <button className="btn-glass sm" onClick={()=>copy(pack.css)}>คัดลอก CSS กลาง</button><textarea className="field" readOnly value={pack.css}/>
     </details>}
   </section>
  </Ribbon154>
  <footer className="foot154">
   {separated&&<small>{output.map(k=>labels[k]).join(' + ')}</small>}
   {!standalone&&<button disabled={!!finalPack.error} onClick={()=>save(finalPack.pack)}><img alt="" src="/juju-v138/01-menu/vault.webp"/> เก็บเข้าตู้</button>}
   <button disabled={!!finalPack.error} onClick={()=>{downloadRubiiStylePackJson(finalPack.pack,finalPack.pack.name);notify('สร้างไฟล์บทพูดแล้ว','ok')}}>⤓ ส่งออก JSON</button>
  </footer>
 </div>,document.body)
}
