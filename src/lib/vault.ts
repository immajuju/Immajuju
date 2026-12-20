import {useEffect,useState,useRef} from 'react';
import {supabaseBrowser} from './supabase-browser';
import {order,readPack, type Piece,type Outfit} from '../utils/vaultPack';
import {makeRubiiPackId} from '../utils/rubiiStylePack';

type Value=Piece|Outfit|null;
type Entries=Record<string,{at:number;value:Value}>;
const base='immajuju.vault.v1.';
const guest=base+'guest';
const table='juju_vault_v1';
function decode(input:unknown):Entries{
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('อ่านข้อมูลตู้ไม่ได้');
  const result:Entries={};
  for(const [id,row] of Object.entries(input as Entries)){
    const v=row.value;
    if(!/^[\w-]{21}$/.test(id)||!Number.isSafeInteger(row.at))throw Error('ข้อมูลตู้ไม่ครบ');
    if(v!==null){
      if('pack' in v){
        if(!order.includes(v.slot))throw Error('ไม่พบประเภทชิ้นงาน');
        v.pack=readPack(v.pack);
      }else{
        if(typeof v.name!=='string'||!v.items||typeof v.items!=='object'||!Number.isInteger(v.rounds))throw Error('อ่านชุดไม่ได้');
        // v62 stored a single key per category.
        const items:unknown=v.items;
        if(!Array.isArray(items)){
          const old=items as Partial<Record<string,string>>;
          if(Object.keys(old).some(k=>!order.some(s=>s===k)))throw Error('อ่านชุดไม่ได้');
          v.items=order.flatMap(k=>old[k]===undefined?[]:[old[k]!]);
        }
        if(v.items.some(x=>typeof x!=='string'||!/^[\w-]{21}$/.test(x)))throw Error('อ่านชุดไม่ได้');
        v.items=[...new Set(v.items)];
      }
    }
    result[id]=row;
  }
  return result;
}
function read(key:string){return decode(JSON.parse(localStorage.getItem(key)??'{}'))}
export function mergeRows(a:Entries,b:Entries){
  const out={...a};
  for(const [id,row] of Object.entries(b)){
    if(!out[id]||row.at>out[id].at||(row.at===out[id].at&&JSON.stringify(row)>JSON.stringify(out[id])))out[id]=row;
  }
  return out;
}
const same=(a:Entries,b:Entries)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]?.at===b[k]?.at&&JSON.stringify(a[k])===JSON.stringify(b[k]));
export function useVault(uid:string|null){
  const key=uid?base+uid:guest;
  const [rows,show]=useState<Entries>({});
  const [status,setStatus]=useState('กำลังเปิดตู้…');
  const [version,retry]=useState(0);
  const tick=()=>retry(x=>x+1);
  const cache=useRef<Entries>({});
  function update(data:Entries){cache.current=data;show(data)}
  function save(value:Value,id=makeRubiiPackId(),expected?:string){
    const all=mergeRows(cache.current,read(key));
    if(expected!==undefined&&JSON.stringify(all[id]?.value)!==expected)throw Error('ชุดเปลี่ยนจากอีกหน้าต่าง กดบันทึกสำเนาเพื่อเก็บงานทั้งสอง');
    all[id]={at:Math.max(Date.now(),(all[id]?.at||0)+1),value};
    try{localStorage.setItem(key,JSON.stringify(all))}catch{throw Error('บันทึกไม่สำเร็จ พื้นที่เบราว์เซอร์เต็มหรือถูกปิดไว้')}
    update(all);tick();return id;
  }
  useEffect(()=>{
    const storage=(e:StorageEvent)=>{if(e.key===key)tick()};
    window.addEventListener('storage',storage);
    window.addEventListener('online',tick);
    window.addEventListener('focus',tick);
    return ()=>{window.removeEventListener('storage',storage);window.removeEventListener('online',tick);window.removeEventListener('focus',tick)};
  },[key]);
  useEffect(()=>{
    let cancelled=false;
    async function run(){
      let local=read(key);
      if(uid&&localStorage.getItem(guest)){
        local=mergeRows(local,read(guest));
        localStorage.setItem(key,JSON.stringify(local));
        localStorage.removeItem(guest);
      }
      update(local);
      if(!uid){setStatus('อยู่ในเครื่องนี้ · ล็อกอินเพื่อซิงก์');return}
      setStatus('กำลังซิงก์…');
      const db=supabaseBrowser();
      if(!db)throw Error();
      // Compare-and-swap prevents a stale tab overwriting another device.
      for(let i=0;i<4;i++){
        const {data,error}=await db.from(table).select('revision,entries').eq('owner_id',uid).maybeSingle();
        if(cancelled)return;
        if(error)throw error;
        const remote=decode(data?.entries??{});
        const joined=mergeRows(remote,read(key));
        if(!same(remote,joined)){
          const patch={entries:joined,revision:(data?.revision??0)+1,updated_at:new Date().toISOString()};
          const q=data?db.from(table).update(patch).eq('owner_id',uid).eq('revision',data.revision)
            :db.from(table).insert({owner_id:uid,...patch});
          const result=await q.select('revision').maybeSingle();
          if(cancelled)return;
          if(result.error?.code==='23505')continue;
          if(result.error)throw result.error;
          if(!result.data)continue;
        }
        const latest=mergeRows(joined,read(key));
        if(!same(latest,joined))continue;
        if(!same(latest,local))localStorage.setItem(key,JSON.stringify(latest));
        update(latest);setStatus('ซิงก์กับบัญชีแล้ว');return;
      }
      throw Error();
    }
    run().catch(e=>{if(!cancelled)setStatus(e?.name==='QuotaExceededError'?'พื้นที่เต็ม · ซิงก์ไม่ครบ':uid?'ยังไม่ซิงก์ · ตรวจการเชื่อมต่อหรือ SQL':'เปิดพื้นที่จัดเก็บในเบราว์เซอร์ก่อน')});
    return ()=>{cancelled=true};
  },[uid,key,version]);
  const pieces:Record<string,Piece>={},outfits:Record<string,Outfit>={};
  for(const [id,{value}] of Object.entries(rows).sort((a,b)=>b[1].at-a[1].at)){
    if(value){if('pack' in value)pieces[id]=value;else outfits[id]=value}
  }
  return {save,pieces,outfits,status,tick,time143:(id:string)=>rows[id]?.at??0};
}
export type Vault=ReturnType<typeof useVault>;
