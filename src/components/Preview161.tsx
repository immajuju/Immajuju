import React,{useEffect,useMemo,useState} from 'react'

// Only the preview uses these fonts. The Rubii pack keeps its original imports.
const mali='/juju-v161/fonts/mali.css'
const cache=new Map<string,Promise<string>>()
function loadFaces(url:string){
 const cached=cache.get(url)
 if(cached)return cached
 const request=fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
  .then(async response=>{
   if(!response.ok)throw Error('Font unavailable')
   const css=await response.text()
   if(url===mali)return css
   // Keep only font declarations and resolve relative paths in CDN stylesheets.
   return (css.match(/@font-face\s*\{[^{}]*\}/gi)||[]).map(face=>{
    if(/[<>]|@import/i.test(face))return ''
    return face.replace(/font-display\s*:[^;}]+;?/gi,'')
     .replace(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi,(_,path)=>{
      const src=new URL(path,response.url)
      return src.protocol==='https:'?'url("'+src.href+'")':'none'
     }).replace(/}$/, ';font-display:swap;}')
   }).join('\n')
  }).catch(()=>{cache.delete(url);return ''})
 cache.set(url,request)
 return request
}

export function usePreview161(doc:string){
 const [faces,setFaces]=useState<Record<string,string>>({})
 const {base,urls}=useMemo(()=>{
  const urls=new Set<string>()
  // Process the generated CSS header only, never the user's preview text.
  const base=doc.replace(/^<style>((?:@import url\('[^']+'\);\s*)+)/,(_,head:string)=>{
   for(const m of head.matchAll(/@import url\('([^']+)'\);/g)){
    const u=new URL(m[1])
    if(u.origin==='https://fonts.googleapis.com'){
     const parts=u.search.slice(1).split('&')
     if(parts.includes('family=Mali:wght@400;600;700')){
      urls.add(mali)
      u.search=parts.filter(x=>!x.startsWith('family=Mali:')).join('&')
     }
     if(u.searchParams.has('family'))urls.add(u.href)
    }else if(u.origin==='https://cdn.jsdelivr.net')urls.add(u.href)
   }
   return '<style>'
  })
  return {base,urls:[...urls]}
 },[doc])
 const sources=urls.join('\n')
 useEffect(()=>{
  let active=true
  for(const url of new Set([mali,...sources.split('\n').filter(Boolean)])){
   loadFaces(url).then(css=>{
    if(active)setFaces(old=>old[url]===css?old:{...old,[url]:css})
   })
  }
  return ()=>{active=false}
 },[sources])
 const css=urls.map(url=>faces[url]||'').join('\n')
 return {html:base.replace(/^<style>/,()=>'<style>'+css+'\nbody{font-family:system-ui,sans-serif}\n'),
  pending:urls.some(url=>faces[url]===undefined)}
}

export function Preview161({html,pending,title='Live Preview ห้องลับในใจ'}:{html:string;pending:boolean;title?:string}){
 const [opening,setOpening]=useState(true)
 const [waiting,setWaiting]=useState(true)
 useEffect(()=>{
  const intro=setTimeout(()=>setOpening(false),850)
  const limit=setTimeout(()=>setWaiting(false),4500)
  return ()=>{clearTimeout(intro);clearTimeout(limit)}
 },[])
 return <>
  <iframe title={title} sandbox="" referrerPolicy="no-referrer" srcDoc={html}/>
  {(opening||(pending&&waiting))&&<span className="glint161" aria-hidden="true">✦ <i>♥</i> ✦</span>}
 </>
}
