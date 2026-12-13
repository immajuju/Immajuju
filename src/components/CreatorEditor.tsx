import React,{useEffect,useRef,useState} from 'react';
import {ACCENT_THEMES,type CreatorUser} from '../data/seedData';
import {contactUrl,preparePhoto,saveCreator,type Photos} from '../lib/creatorMedia';

function usePhoto(file:Blob|null|undefined,original?:string){
  const [src,set]=useState('');
  useEffect(()=>{
    if(!file)return;
    const url=URL.createObjectURL(file);
    set(url);
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  return file===undefined?original:file?src:'';
}

export function CreatorEditor({user,done,cancel}:{user:CreatorUser;done:(user:CreatorUser)=>void;cancel:()=>void}){
  const [draft,set]=useState(user);
  const [photos,change]=useState<Photos>({});
  const [busy,wait]=useState('');
  const [error,report]=useState('');
  const avatar=usePhoto(photos.avatar,user.avatar);
  const banner=usePhoto(photos.banner,user.banner);
  const form=useRef<HTMLFormElement>(null);
  useEffect(()=>{form.current?.scrollIntoView({block:'start'})},[]);
  const [a,b]=ACCENT_THEMES[draft.accent]||ACCENT_THEMES.pearl;

  async function pick(key:keyof Photos,file:File){
    report('');wait('กำลังเตรียมรูป…');
    try{
      const blob=await preparePhoto(file,key);
      change(prev=>({...prev,[key]:blob}));
    }catch(e){report((e as Error).message)}
    finally{wait('')}
  }
  async function save(e:React.FormEvent){
    e.preventDefault();
    if(busy)return;
    report('');
    const contacts=draft.contacts.filter(c=>c.label.trim()||c.url.trim()).map(c=>({...c,label:c.label.trim(),url:contactUrl(c.url)}));
    if(!draft.name.trim())return report('กรุณาตั้งชื่อครีเอเตอร์');
    if(contacts.some(c=>!c.label||!c.url))return report('กรอกชื่อและลิงก์ที่ขึ้นต้นด้วย https:// หรือ http:// ให้ครบทุกช่องทาง');
    wait('กำลังบันทึก…');
    try{
      const next=await saveCreator(user,{...draft,name:draft.name.trim(),bio:draft.bio.trim(),
        rules:draft.rules.map(r=>r.trim()).filter(Boolean),contacts},photos);
      done(next);
    }catch(err){report((err as Error).message)}
    finally{wait('')}
  }
  return <form className="paper lace jc-editor" ref={form} onSubmit={save}>
    <h2 className="cute">ตกแต่งโปรไฟล์ครีเอเตอร์</h2>
    <fieldset disabled={!!busy}>
      <div className="jc-demo" style={{background:'linear-gradient(125deg,'+a+','+b+')'}}>
        {banner&&<img className="jc-banner" src={banner} alt="ตัวอย่างแบนเนอร์"/>}
        <div>{avatar?<img className="av" src={avatar} alt="ตัวอย่างโปรไฟล์"/>:<span className="av av-e">{draft.emoji}</span>}
          <b>{draft.name}</b></div>
      </div>
      <div className="jc-picks">{(['avatar','banner'] as const).map(key=>{
        const label=key==='avatar'?'รูปโปรไฟล์':'แบนเนอร์';
        return <div key={key}>
          <label className="btn-glass sm">＋ เปลี่ยน{label}
            <input type="file" aria-label={'อัปโหลด'+label} accept="image/png,image/jpeg,image/webp" onChange={e=>{
              const file=e.target.files?.[0];e.target.value='';if(file)void pick(key,file);
            }}/>
          </label>
          {(key==='avatar'?avatar:banner)&&<button type="button" onClick={()=>change({...photos,[key]:null})}>ลบ{label}</button>}
        </div>
      })}</div>
      <small>รูปสาธารณะ · JPG, PNG, WebP ไม่เกิน 12 MB ต่อรูป แนะนำรูปโปรไฟล์สี่เหลี่ยมจัตุรัสและแบนเนอร์แนวนอน</small>
      <label>ชื่อครีเอเตอร์<input className="field" value={draft.name} required onChange={e=>set({...draft,name:e.target.value})}/></label>
      <label>แนะนำตัว<textarea className="field" rows={3} value={draft.bio} onChange={e=>set({...draft,bio:e.target.value})}/></label>
      <b>โทนสีโปรไฟล์</b>
      <div className="jc-swatches">{Object.entries(ACCENT_THEMES).map(([k,colors])=>
        <button type="button" key={k} aria-label={'ธีม '+k} aria-pressed={draft.accent===k} style={{background:'linear-gradient(135deg,'+colors.join(',')+')'}} onClick={()=>set({...draft,accent:k})}/>)}</div>
      {!avatar&&<div className="jc-swatches">{['🦋','🐚','🕷️','🌙','🎀','🐑','🍓','🕯️'].map(emoji=>
        <button key={emoji} type="button" aria-pressed={draft.emoji===emoji} onClick={()=>set({...draft,emoji})}>{emoji}</button>)}</div>}
      <h3>ช่องทางติดต่อ</h3>
      {draft.contacts.map((c,i)=><div className="jc-row" key={c.id}>
        <div>{(['label','url'] as const).map(k=><input key={k} className="field" aria-label={(k==='label'?'ชื่อช่องทาง ':'ลิงก์ติดต่อ ')+(i+1)}
          placeholder={k==='label'?'เช่น Discord หรือ Instagram':'https://…'} inputMode={k==='url'?'url':'text'} value={c[k]}
          onChange={e=>set({...draft,contacts:draft.contacts.map((item,j)=>i===j?{...item,[k]:e.target.value}:item)})}/>)}</div>
        <button type="button" aria-label={'ลบช่องทาง '+(i+1)} onClick={()=>set({...draft,contacts:draft.contacts.filter((_,j)=>i!==j)})}>✕</button>
      </div>)}
      <button className="btn-glass sm" type="button" onClick={()=>set({...draft,contacts:[...draft.contacts,{id:crypto.randomUUID(),label:'',url:''}]})}>＋ เพิ่มลิงก์ติดต่อ</button>
      <h3>กติกาการใช้โค้ด</h3>
      {draft.rules.map((rule,i)=><div className="jc-row" key={i}>
        <input className="field" value={rule} aria-label={'กติกาข้อ '+(i+1)} onChange={e=>set({...draft,rules:draft.rules.map((v,j)=>j===i?e.target.value:v)})}/>
        <button type="button" aria-label={'ลบกติกา '+(i+1)} onClick={()=>set({...draft,rules:draft.rules.filter((_,j)=>i!==j)})}>✕</button>
      </div>)}
      <button type="button" className="btn-glass sm" onClick={()=>set({...draft,rules:[...draft.rules,'']})}>＋ เพิ่มข้อกติกา</button>
    </fieldset>
    {error&&<p role="alert">{error}</p>}
    <div className="jv-actions"><button type="button" className="btn-glass sm" onClick={cancel} disabled={!!busy}>ยกเลิก</button>
      <button className="jelly sm" disabled={!!busy}>{busy||'บันทึกโปรไฟล์'}</button></div>
  </form>
}
