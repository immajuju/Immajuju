import React,{useEffect,useRef,useState} from 'react';
import {checkRubii,type Piece} from '../utils/vaultPack';

export function VaultPreview({pack,expand=true}:{pack:Piece['pack'];expand?:boolean}){
  const ref=useRef<HTMLDivElement>(null);
  const [doc,setDoc]=useState<string|null>('');
  useEffect(()=>{
    setDoc('');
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
          setDoc(`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https:; img-src https:; font-src https:; base-uri 'none'; form-action 'none'"><style>${pack.css}</style><style>body{margin:10px;background:#262237;color:#fff2fa;font:14px/1.55 system-ui;overflow-wrap:anywhere}img{max-width:100%}a{pointer-events:none}</style><body>${!expand?data:data.replace(/<details\b/gi,'<details open')}`);
        };
        worker.postMessage(pack);
      }catch{fail()}
    },{rootMargin:'160px'});
    observer.observe(ref.current!);
    return ()=>{observer.disconnect();stop()};
  },[pack,expand]);
  return <div ref={ref} className="jv-preview">
    {doc?<iframe title={'พรีวิว '+pack.name} sandbox="" referrerPolicy="no-referrer" srcDoc={doc}/>:
      doc===null?<p>{pack.sample||'แสดงตัวอย่างไม่ได้'}</p>:'กำลังเตรียมพรีวิว…'}
  </div>
}
