import React,{useState} from 'react';

function fromHex(hex:string){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),delta=hi-lo,l=(hi+lo)/2;
 const h=!delta?0:hi===r?(g-b)/delta:hi===g?2+(b-r)/delta:4+(r-g)/delta;
 return [Math.round((h*60+360)%360),Math.round(delta?100*delta/(1-Math.abs(2*l-1)):0),Math.round(l*100)];
}
function toHex([h,s,l]:number[]){
 const mid=l/100,amp=s/100*Math.min(mid,1-mid);
 return '#'+[0,8,4].map(n=>{
   const k=(n+h/30)%12;
   return Math.round(255*(mid-amp*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
 }).join('');
}
export function HslControls({name,color,change}:{name:string;color:string;change:(v:string)=>void}){
 const [last,set]=useState(()=>({color,values:fromHex(color)}));
 const values=last.color===color?last.values:fromHex(color);
 return <details className="pc-hsl">
  <summary><i style={{background:color}}/> ปรับ{name}ด้วย HSL</summary>
  {['เฉดสี','ความสด','ความสว่าง'].map((label,i)=><label key={label}>
    {label}<input type="range" aria-label={name+' '+label} min={0} max={i?100:360} value={values[i]} onChange={e=>{
      const next=[...values];next[i]=Number(e.target.value);
      const v=toHex(next);set({color:v,values:next});change(v);
    }}/><output>{values[i]}{i?'%':'°'}</output>
  </label>)}
 </details>
}
