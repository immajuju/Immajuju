import React,{useEffect,useRef,useState} from 'react';
import {checkRubii,type Piece} from '../utils/vaultPack';

export function VaultPreview({pack,expand=true,allowEvents=false,thumbnail=false,ivory=false,stagger=false,glass=false,loadingHint=false}:{pack:Piece['pack'];expand?:boolean;allowEvents?:boolean;thumbnail?:boolean;ivory?:boolean;stagger?:boolean;glass?:boolean;loadingHint?:boolean}){
  const [ready,loaded]=useState(false);
  const [revealed,reveal]=useState('');
  const hidden=pack.tags.some(t=>t.name.endsWith('_event')&&(!pack.sample.trim()||pack.sample.toLowerCase().includes('<'+t.name.toLowerCase()+'>')))&&!allowEvents&&revealed!==pack.tags.map(t=>t.id).join('.');
  const ref=useRef<HTMLDivElement>(null);
  const [doc,setDoc]=useState<string|null>('');
  useEffect(()=>{
    loaded(false);setDoc('');if(hidden)return;
    let worker:Worker|undefined;
    let timer:number;
    const stop=()=>{worker?.terminate();window.clearTimeout(timer)};
    const fail=()=>{stop();setDoc(null)};
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      observer.disconnect();
      try{
        checkRubii(pack);
        worker=new Worker(new URL('../utils/vaultPreview.worker.ts',import.meta.url),{type:'module'});
        worker.onerror=fail;
        timer=window.setTimeout(fail,3000);
        worker.onmessage=({data})=>{
          stop();
          if(!data)return fail();
          setDoc(`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https:; img-src https:; font-src https:; base-uri 'none'; form-action 'none'"><style>${pack.css}</style><style>body{margin:10px;background:${thumbnail||ivory?'transparent':glass?'#261a36a6':'#262237'};color:${ivory?'#651433':'#fff2fa'};font:14px/1.55 system-ui;overflow-wrap:anywhere}img{max-width:100%}a{pointer-events:none}${stagger?'@layer preview152{@media(prefers-reduced-motion:no-preference){@keyframes jShow152{from{opacity:0;translate:0 7px}}body>*:not(style,script){animation:jShow152 .26s ease-out backwards}body>:nth-child(2){animation-delay:.09s}body>:nth-child(3){animation-delay:.18s}body>:nth-child(n+4){animation-delay:.27s}}}':''}</style><body>${!expand?data:data.replace(/<details\b/gi,'<details open')}`);
        };
        worker.postMessage(pack);
      }catch{fail()}
    },{rootMargin:'160px'});
    observer.observe(ref.current!);
    return ()=>{observer.disconnect();stop()};
  },[pack,expand,hidden,ivory,stagger,glass]);
  if(hidden)return <button className="btn-glass" onClick={()=>reveal(pack.tags.map(t=>t.id).join('.'))}>แสดงการ์ดเหตุการณ์ · อาจโหลดภาพ</button>;
  return <div ref={ref} className="jv-preview">
    {loadingHint&&doc!==null&&!ready&&<div className="loading159" role="status">กำลังเตรียมพรีวิว…</div>}
    {doc?<iframe onLoad={loadingHint?()=>loaded(true):undefined} tabIndex={thumbnail?-1:undefined} title={'พรีวิว '+pack.name} sandbox="" referrerPolicy="no-referrer" srcDoc={doc}/>:
      doc===null?<p>{thumbnail?"เปิดดูรายละเอียดเพื่อดูตัวอย่าง":pack.sample||'แสดงตัวอย่างไม่ได้'}</p>:loadingHint?null:'กำลังเตรียมพรีวิว…'}
  </div>
}
