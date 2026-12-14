// Card-based silhouettes. All positions follow the document flow on narrow phones.
const shapes=['ซองจดหมาย','กลีบกุหลาบ','ริบบิ้น','ตั๋วโค้ง','กระดาษพับ','กรอบรูป','ป้ายห้อย','สมุดมุมมน','หยดน้ำ','จดหมายรัก','พระจันทร์']
export const layouts=['หัวกลาง','หัวด้านล่าง','หัวแนวข้าง','หัวชิดขวา']
export const forms=[{name:'อิสระ · ไร้พื้นหลัง',icon:'🫧',mode:-1,shape:-1},...layouts.flatMap((v,mode)=>shapes.map((n,shape)=>({name:n+' · '+v,icon:['✉️','🌹','🎀','🎟️','📄','🖼️','🏷️','📓','💧','💌','🌙'][shape],mode,shape})))]
export const borders101=['ไข่มุกจิ๋ว','ฝีเข็มสั้น','ฝีเข็มยาว','คู่จิ๋ว','คู่ยาว','รหัสมอร์ส','หนึ่งสั้นสองยาว','ประสามจังหวะ','สร้อยลูกปัด','เส้นขาดบาง','สี่เหลี่ยมจิ๋ว','ลูกโซ่','ริบบิ้นคู่สี','พู่สองสี','สลับสั้นยาว','รุ้งไล่สี','คลื่นแสง','แถบคู่','ฟิล์ม','ด้ายถัก'].map((label,i)=>({id:('edge'+i) as `edge${number}`,code:'q'+String.fromCharCode(97+i),label}))
export function stroke101(i:number,a:string,b:string,angle:number){
 const stops=['1 4','3 5','13 18','2 4 6 12','8 10 18 25','2 5 14 17','2 5 11 14 20 24','2 4 6 8 10 17','1 4 8 11','18 20','3 7','6 8 10 12 14 16'][i]
 const paint=stops?stops.split(' ').map((n,j)=> (j%2?'transparent':a)+' '+(stops.split(' ')[j-1]||0)+'px '+n+'px').join(','):[
 a+' 0px 8px,'+b+' 8px 16px',a+' 0px 3px,transparent 3px 5px,'+b+' 5px 8px,transparent 8px 13px',a+' 0px 2px,'+b+' 2px 12px',a+' 0px,'+b+' 30px,'+a+' 60px',a+' 0px,transparent 10px,'+b+' 20px,'+a+' 30px',a+' 0px 5px,'+b+' 5px 7px,transparent 7px 9px',a+' 0px 7px,transparent 7px 10px,'+b+' 10px 11px,transparent 11px 14px',a+' 0px 3px,'+b+' 3px 6px,transparent 6px 7px'][i-12]
 return 'repeating-linear-gradient('+angle+'deg,'+paint+')'
}
export const moves101=['ส่ายข้าง','ลอยเฉียง','โบกเบา','โยกกลับ','เด้งขึ้น','เลื่อนลง','ลอยซ้าย','เฉียงลง','ผงกหัว','โอบเข้า','สั่นจิ๋ว'].map((label,i)=>({label,id:('move'+i) as `move${number}`}))
export const paths101=[[-4,0,4,0],[0,2,4,-4],[-3,2,3,-1],[3,2,-3,-1],[0,0,0,-8],[0,-2,0,4],[2,0,-5,-3],[-2,-2,3,4],[0,-1,0,2],[4,0,0,0],[-1,0,1,0],[0,0,0,-4],[-2,0,2,-5],[2,-4,-2,0],[0,2,0,-2]]
export function frames101(name:string,i:number){
 const [x,y,u,v]=paths101[i]
 return '@keyframes '+name+'{from{transform:translate('+x+'px,'+y+'px)}to{transform:translate('+u+'px,'+v+'px)}}'
}
export const positions=['อัตโนมัติ','เต็มแถว','ครึ่งแถว','ชิดซ้าย','กึ่งกลาง','ชิดขวา','พอดีเนื้อหา']
export function radius101(shape:number,r:number){
 return ['1 1 .2 .2','2 .2 2 .2','0 1 1 0','2 2 2 2','0 1 0 0','.2 .2 .2 .2','1 0 0 1','0 1.5 1.5 0','2 2 2 0','.3 2 .3 2','2 0 0 2'][shape].split(' ').map(n=>Math.round(+n*r)+'px').join(' ')
}
export function layout101(p:string,index:number,accent:string,r:number){
 const f=forms[index-1];if(!f)return ''
 const box='.'+p+'-box.'+p+'-box',head=box+' .'+p+'-head',body=box+' .'+p+'-body'
 const common=body+'{min-width:0 !important;overflow-wrap:anywhere;align-items:flex-start !important;}'+head+'{overflow-wrap:anywhere;min-width:0;flex-wrap:wrap;}'
 if(index===1)return common+box+'{background:transparent !important;border:none !important;box-shadow:none;padding:2px !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;}'+head+'{background:none !important;margin:0 !important;}'
 const {mode,shape}=f
 const radius=radius101(shape,r)
 const edge=['bottom','left','right','top','right','bottom','left','left','bottom','top','right'][shape]
 return common+box+'{border-radius:'+radius+' !important;flex-direction:'+['column','column-reverse','row','column'][mode]+' !important;gap:8px !important;align-items:stretch !important;}'+head+'{justify-content:'+['center','space-between','center','flex-end'][mode]+' !important;'+(mode===2?'flex:0 0 26% !important;flex-direction:column !important;':'')+'background:'+accent+'19 !important;border-'+edge+':'+(2+shape%4)+'px solid '+accent+' !important;border-radius:'+radius+' !important;padding:8px !important;margin:0 !important;box-sizing:border-box;}'+body+'{flex:1 1 auto !important;justify-content:'+['center','flex-start','flex-start','flex-end'][mode]+' !important;}'+box+' .'+p+'-det{min-width:0 !important;flex:1 1 auto !important;}'
}
