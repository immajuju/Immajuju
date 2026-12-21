import {useEffect,useState} from 'react'
export function useRoomReady(url:string){
 const [ready,set]=useState(false)
 useEffect(()=>{
  let stopped=false,frame=0
  const img=new Image()
  const reveal=()=>{if(!stopped)frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>set(true))})}
  img.onerror=reveal
  img.onload=()=>img.decode?img.decode().then(reveal,reveal):reveal()
  img.src=url
  return ()=>{stopped=true;cancelAnimationFrame(frame);img.onload=img.onerror=null}
 },[url])
 return ready
}
