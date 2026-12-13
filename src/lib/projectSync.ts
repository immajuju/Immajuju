import {mergeShelf,readShelf,type Shelf} from '../utils/projectShelf';
import type {SupabaseClient} from '@supabase/supabase-js';
const table='juju_projects_v76';
export async function syncProjects(db:SupabaseClient,uid:string,base:Shelf,local:Shelf){
 for(let i=0;i<3;i++){
  const {data,error}=await db.from(table).select('revision,entries').eq('owner_id',uid).maybeSingle();
  if(error)throw error;
  const remote=readShelf(data?.entries||{});
  const entries=mergeShelf(base,local,remote);
  if(Object.keys(entries).length===Object.keys(remote).length&&Object.keys(entries).every(k=>entries[k].rev===remote[k].rev))return entries;
  const result=data?await db.from(table).update({revision:data.revision+1,entries,updated_at:new Date().toISOString()}).eq('owner_id',uid).eq('revision',data.revision).select('revision'):
   await db.from(table).insert({owner_id:uid,entries}).select('revision');
  if(result.error&&result.error.code!=='23505')throw result.error;
  if(result.data?.length)return entries;
 }
 throw Error('มีการแก้ไขพร้อมกัน');
}
