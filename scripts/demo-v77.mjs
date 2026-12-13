import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
const code=await build({stdin:{contents:`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {StickerBoxBuilder} from './src/components/StickerBoxBuilder';
import {DialogStudio} from './src/components/DialogStudio';
let timer;
const notify=(msg)=>{let tip=document.getElementById('tip');tip.textContent=msg;tip.hidden=false;clearTimeout(timer);timer=setTimeout(()=>tip.hidden=true,2500)};
function Demo(){
const [box,set]=React.useState(true);
return <><nav style={{display:'flex',gap:8}}><button className="btn-glass sm" onClick={()=>set(true)}>กล่องสถานะ</button><button className="btn-glass sm" onClick={()=>set(false)}>บทพูด</button></nav>
{box?<StickerBoxBuilder onNotify={notify} onBackHome={()=>set(false)} onVault={()=>notify('เดโมใช้ปุ่มดาวน์โหลด JSON แทนตู้บัญชี')} openVault={()=>notify('ตู้บัญชีอยู่ในเว็บไซต์ฉบับเต็ม')}/>:<DialogStudio standalone notify={notify}/>}</>}
createRoot(document.getElementById('app')).render(<Demo/>);
`,loader:'tsx',resolveDir:process.cwd()},bundle:true,write:false,minify:true,define:{'import.meta.env':'{}','process.env.NODE_ENV':'"production"'}})
const icon=readFileSync('public/pearl/stickers.webp').toString('base64');
const css=readFileSync('src/styles/global.css','utf8').replace(/url\([^)]*\)/g,'none')
writeFileSync('../immajuju-v77-demo.html',`<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ตู้สติ๊กเกอร์ · immajuju V77</title><style>${css}
body[data-theme]{background:linear-gradient(145deg,#fff3f6,#eae6fd);margin:0;min-height:100dvh;padding:0}
#app{max-width:1250px;margin:auto;padding:6px 10px}
#app .ju-sb-hero{display:flex;align-items:center;justify-content:space-between;gap:4px;margin:0;border-radius:17px}
#app .ju-sb-title{font:600 19px system-ui;margin:0}
#app .ed-desk{margin:3px 0;height:calc(100dvh - 205px)}
#app .ed-mini{grid-template-columns:minmax(0,1fr)}
#tip{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);background:#502f54;color:white;padding:10px 16px;border-radius:18px;z-index:99}
@media(max-width:420px){#app{padding:5px}#app .ju-sb-title{font-size:15px}#app .ju-sb-hero small{font-size:11px}}
</style><body data-theme="light"><main id="app"></main><aside id="tip" role="status" hidden></aside><script>${code.outputFiles[0].text.replaceAll('"/pearl/"+','"data:image/webp;base64,'+icon+'"||"/pearl/"+').replaceAll('</script','<\\/script')}</script></body></html>`)
