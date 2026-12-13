import React,{useState} from 'react';
import type {Piece} from '../utils/vaultPack';

export type SharePiece=(piece:Piece,title:string,desc:string)=>Promise<void>;
export function VaultShare({piece,share,login}:{piece:Piece;share?:SharePiece;login:()=>void}){
  const [open,show]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,report]=useState('');
  const [title,setTitle]=useState('');
  const [desc,setDesc]=useState('');
  if(!open)return <button className="jv-share-btn" onClick={()=>{
    setTitle(piece.pack.name);setDesc(piece.pack.intro);report('');show(true);
  }}>↗ แบ่งปันลงคลังโค้ด</button>;
  return <div className="jv-share">
    <strong>แบ่งปันลงคลังโค้ด</strong>
    {share?<form onSubmit={async e=>{
      e.preventDefault();
      if(busy)return;
      setBusy(true);report('');
      try{await share(piece,title,desc);show(false)}
      catch(err){report(err instanceof Error?err.message:'โพสต์ไม่สำเร็จ ลองอีกครั้ง')}
      finally{setBusy(false)}
    }}>
      <label>ชื่อโพสต์<input className="field" required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <label>คำอธิบาย<textarea className="field" rows={3} maxLength={300} value={desc} onChange={e=>setDesc(e.target.value)}/></label>
      <small>ทุกคนจะดูและดาวน์โหลดโค้ด ข้อความตัวอย่าง และ Prompt ได้ โปรดตรวจข้อมูลส่วนตัวและสิทธิ์เผยแพร่ก่อนโพสต์</small>
      <details><summary>ตรวจ Prompt ก่อนโพสต์</summary><p>{piece.pack.prompt||'ไม่มี Prompt'}</p></details>
      {error&&<p role="alert">{error}</p>}
      <button className="jelly sm" disabled={!title.trim()||busy}>{busy?'กำลังโพสต์…':'ยืนยันโพสต์สาธารณะ'}</button>
    </form>:<>
      <span>เข้าสู่ระบบก่อนโพสต์ชิ้นงานนี้ในคลังสาธารณะ</span>
      <button className="jelly sm" onClick={login}>เข้าสู่ระบบเพื่อแบ่งปัน</button>
    </>}
    <button disabled={busy} className="btn-glass sm" onClick={()=>show(false)}>ยกเลิก</button>
  </div>
}
