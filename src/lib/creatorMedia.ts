import {supabaseBrowser} from './supabase-browser';
import type {CreatorUser} from '../data/seedData';

export const mediaBucket='juju-creator-media';
export function contactUrl(input:string){
  try {
    const url=new URL(input.trim());
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return '';
    return url.href;
  }catch{return ''}
}

export async function preparePhoto(file:File,kind:'avatar'|'banner'){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)
    throw Error('เลือกรูป JPG, PNG หรือ WebP ไม่เกิน 12 MB');
  const image=new Image();
  const url=URL.createObjectURL(file);
  try{
    image.src=url;
    await image.decode();
    const scale=Math.min(1,(kind==='avatar'?600:1920)/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error();
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',.9));
    if(!blob||blob.size>5*1024*1024)throw Error();
    return blob;
  }catch{throw Error('อ่านรูปไม่ได้หรือไฟล์ใหญ่เกินไป ลองเปลี่ยนรูปอีกครั้ง')}
  finally{URL.revokeObjectURL(url)}
}

export type Photos=Partial<Record<'avatar'|'banner',Blob|null>>;
export async function saveCreator(original:CreatorUser,draft:CreatorUser,photos:Photos){
  const db=supabaseBrowser();
  if(!db)throw Error('ยังไม่ได้เชื่อมต่อ Supabase');
  const {data,error}=await db.auth.getUser();
  const uid=data.user?.id;
  if(error||!uid||data.user?.is_anonymous||uid!==original.id)throw Error('กรุณาเข้าสู่ระบบด้วยบัญชีเจ้าของโปรไฟล์');
  const storage=db.storage.from(mediaBucket);
  const created:string[]=[],old:string[]=[];
  const next={...draft};
  const root=storage.getPublicUrl(uid+'/').data.publicUrl;
  const patch:Record<string,unknown>={display_name:draft.name,bio:draft.bio,emoji:draft.emoji,
    rules:draft.rules,accent:draft.accent,contacts:draft.contacts};
  let updating=false;
  try{
    for(const key of ['avatar','banner'] as const){
      const file=photos[key];
      if(file===undefined)continue;
      const prior=original[key];
      if(prior?.startsWith(root)){
        const tail=prior.slice(root.length);
        if(/^(avatar|banner)-[a-f0-9-]+\.(webp|png)$/.test(tail))old.push(uid+'/'+tail);
      }
      let url='';
      if(file){
        const path=uid+'/'+key+'-'+crypto.randomUUID()+(file.type==='image/webp'?'.webp':'.png');
        const upload=await storage.upload(path,file,{contentType:file.type,upsert:false});
        if(upload.error)throw Error('อัปโหลดรูปไม่สำเร็จ ตรวจการเชื่อมต่อและการตั้งค่า Storage');
        created.push(path);
        url=storage.getPublicUrl(path).data.publicUrl;
      }
      next[key]=url;
      patch[key+'_url']=url;
    }
    updating=true;
    const result=await db.from('profiles').update(patch).eq('id',uid).select('id').single();
    if(result.error||result.data?.id!==uid){
      if(result.error?.code)updating=false;
      throw Error('บันทึกโปรไฟล์ไม่สำเร็จ ตรวจสิทธิ์บัญชีและการตั้งค่า Supabase');
    }
  }catch(e){
    if(created.length&&!updating)
      await storage.remove(created).catch(()=>{});
    throw e;
  }
  if(old.length)void storage.remove(old).catch(()=>{});
  return next;
}
