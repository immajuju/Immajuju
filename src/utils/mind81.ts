import {art128} from './art128'
import {build111} from './device111'
import {build110,continuity110} from './search110'
import {album108,type Book} from './album108'
import {finish107,hide107,ruleKey107,validate107} from './look107'
import {base88,paint88,themes,type Design} from './design88';
import {life87,off87,type Life87} from './life87';
import {chat86,off86,type Chat86} from './chat86';
import {money85,off85,type Wallet85} from './money85';
import {social84,off84,type Social84} from './social84';
import {phone83,off83,type Phone83} from './phone83';
import {emotion82,empty82,type Board} from './emotion82';
import {displayText} from './dialogText';
import {FONTS,generateFontCss} from '../data/fonts';
import {makeRubiiPackId,type RubiiStylePackV1} from './rubiiStylePack';
import {checkRubii,readPack} from './vaultPack';
import {validImage} from './assets80';

export const mindFonts=FONTS.filter(f=>{const css=generateFontCss(f);return !/script/i.test(css.headCss+css.bodyFontFamily)});
import {rooms} from '../data/thoughts108'
export {rooms}

export const palettes=themes;
export const start81={title:'ห้องลับในใจ',person:'',tone:'',photo:'',prefix:'jumi',font:'mali',palette:0,fold:true,keys:['mask','inner','tell','draft']};
export type Mind=typeof start81 & {book108?:Book};
// Sample dialogue belongs in the preview, never in the roleplay instructions.
export function footerSchema130(sample:string){
 return sample.split(/(<\/?[a-zA-Z0-9_]+>|\[[^\]]+\])/g).map((piece,index)=>{
  if(index%2===0)return piece.trim()?'◇':piece
  if(!piece.startsWith('['))return piece
  const split=piece.indexOf(':')
  if(split<0)return piece
  return piece.slice(0,split+1)+piece.slice(split+1,-1).split('|').map(()=>'◇').join('|')+']'
 }).join('')
}
export function mind(s:Mind,board:Board=empty82,phone:Phone83=off83,social:Social84=off84,wallet:Wallet85=off85,chat:Chat86=off86,life:Life87=off87,design:Design=base88){
 const p=s.prefix;
 if(!/^[a-z][a-z0-9]{1,9}$/.test(p))throw Error('Prefix ใช้ a–z ขึ้นต้น ตามด้วยตัวอักษรเล็กหรือตัวเลข รวม 2–10 ตัว');
 if(!s.title.trim()||/[<>$|&"\[\]\r\n]/.test(s.title+s.person+s.tone))throw Error('ใส่ชื่อและข้อความธรรมดาโดยไม่มีเครื่องหมายพิเศษ');
 if(s.photo&&!validImage(s.photo))throw Error('ตรวจ URL รูป ใช้ HTTPS แบบลิงก์ดิบ');
 const album=album108(s.book108,p)
 const parts=rooms.filter(([id])=>s.keys.includes(id));
 const tone=(i:number)=>design.styles[i]?.accent||palettes[s.palette][2];
 const hidden=life87(p,life,tone(0));
 const drawers:{id:string,html:string}[]=[]
 const entries=life.search110||[]
 if(entries.length){
  const groups=new Map<string,typeof entries>()
  const keys=new Set<string>()
  hidden.prompt+='\n'+continuity110
  const css=new Set<string>()
  for(const r of entries){
   const section=r.section?.trim()||''
   if(keys.has(r.shortKey))throw Error('รหัสค้นตัวซ้ำกัน')
   keys.add(r.shortKey)
   if(!groups.has(section))groups.set(section,[])
   groups.get(section)!.push(r)
  }
  for(const [name,rows] of groups){
   let body=''
   for(const r of rows){
    const built=build110(r,p,tone(0)),rx=built.regexRule!
    body+=built.sampleLine
    built.cssLines.forEach(line=>css.add(line))
    hidden.rules.push({id:makeRubiiPackId(),name:rx.name,expression:rx.expression,replacement:rx.replacement,target:'character',scope:'display',enabled:true})
    hidden.prompt+='\n'+rx.purpose
   }
   if(name){
    const id='drawer'+(drawers.length+1)
    drawers.push({id,html:'<details '+(rows[0].expanded106?'open ':'')+'class="'+p+'-row"><summary class="'+p+'-sum">'+name+' ▾</summary>$1</details>'})
    hidden.prompt+='\nคงแท็ก '+p+'_'+id+' ครอบรายการในหมวด '+name
    body='<'+p+'_'+id+'>'+body+'</'+p+'_'+id+'>'
   }
   hidden.sample+=body
  }
  hidden.css+=[...css].join('')
 }
 const inbox=chat86(p,chat,tone(1),s.person);
 const cash=money85(p,wallet,tone(2));
 const feed=social84(p,social,tone(3));
 const [,bg,accent,ink]=palettes[s.palette];
 const art=design.art?art128(p,design.art,bg,accent,ink,design.motion):undefined
 const launcher=art||(!design.art&&phone.ids.length?art128(p,0,bg,accent,ink,0):undefined)
 const mobile=phone83(p,phone,tone(4),launcher?.app);
 const dock=launcher&&mobile.sample?launcher.dock:''
 if(dock){
  if(!art&&launcher)mobile.css+=launcher.dockCss
  const width=design.art===2?'48%':phone.ids.length===1?'98%':phone.ids.length===2?'48%':phone.ids.length===3?'31%':'23%'
  const tile='.'+p+'-box .'+p+'-app'
  mobile.css+='.'+p+'-box .'+p+'-apps{display:block !important;text-align:center !important;width:100% !important;}'+
   tile+'{display:inline-block !important;vertical-align:top !important;box-sizing:border-box !important;width:'+width+' !important;max-width:'+width+' !important;margin:3px 0.5% !important;padding:2px 0 !important;background:transparent !important;text-align:center !important;}'+
   tile+'[open]{display:block !important;width:100% !important;max-width:100% !important;margin:5px 0 !important;}'+
   tile+' summary{display:block !important;padding:0 !important;list-style:none !important;white-space:normal !important;overflow-wrap:anywhere !important;}'
  mobile.sample='<'+p+'_dock>'+mobile.sample+'</'+p+'_dock>'
  mobile.prompt+='\nคงแท็ก '+p+'_dock ครอบรายการแอปตามตัวอย่าง'
 }
 const device=phone.show111&&phone.device?build111(phone.device,p):undefined
 if(device){
  mobile.rules.push(...device.rules)
  mobile.css+=device.css
  mobile.sample+=device.sample
  mobile.prompt+='\n'+device.prompt
 }
 if(!album.sample&&!parts.length&&!board.gauges.length&&!mobile.sample&&!feed.sample&&!cash.sample&&!inbox.sample&&!hidden.sample)throw Error('เลือกอย่างน้อยหนึ่งหัวข้อ');

 const gauges=emotion82(p,board,tone(5));
 const groups=[hidden,inbox,cash,feed,mobile,gauges,{sample:'',prompt:''}];
 const enabled=groups.map((g,i)=>i===6?parts.length||album.sample.length:g.sample.length).flatMap((n,i)=>n?[i]:[]);
 const extra=paint88(design,p,enabled,accent);
 const look=design.look107||{}
 validate107(look)
 const items=look.items||{}
 const activeKeys=new Set([...parts.map(x=>'t:'+x[0]),...(cash.panel?['t:bank']:[]),...inbox.panels.map(([k])=>'t:'+k),...[hidden,inbox,cash,feed,mobile,gauges].flatMap(g=>g.rules.map(r=>ruleKey107(r.name)))])
 const f=generateFontCss(s.font,undefined,[...enabled.map(i=>design.styles[i]?.font),...Array.from(activeKeys,k=>items[k]?.font)].filter(Boolean) as string[]);
 if(!f.isRubiiSafe)throw Error('เกิน 8 กฎฟอนต์ ลองใช้ฟอนต์ร่วมกัน');
 const css=f.headCss+'\n.'+p+'-init{display:none !important;}.'+p+'-box br{display:none !important;}.'+p+'-box p{margin:0 !important;padding:0 !important;display:inline !important;}.'+p+'-ghost{font-size:1px !important;color:transparent !important;}'+
 '.'+p+'-box{padding:13px !important;margin:10px auto !important;background:'+bg+' !important;color:'+ink+' !important;font-family:'+f.bodyFontFamily+';font-size:14px !important;line-height:1.65 !important;border:1px solid '+accent+'44 !important;border-radius:21px !important;overflow-wrap:anywhere !important;}'+
 '.'+p+'-sum{list-style:none !important;cursor:pointer !important;}.'+p+'-sum::-webkit-details-marker{display:none !important;}.'+p+'-head{display:flex !important;align-items:center !important;gap:9px !important;color:'+accent+' !important;font-weight:700 !important;}.'+p+'-pic{width:44px !important;height:44px !important;object-fit:cover !important;border-radius:50% !important;}.'+p+'-row{padding:8px 11px !important;border-radius:13px !important;margin-top:8px !important;background:'+accent+'10 !important;}.'+p+'-label{display:block !important;color:'+accent+' !important;font-size:12px !important;font-weight:700 !important;}';
 const head=art?art.title(s.title,s.person,s.photo,s.fold,enabled.length):'<span class="'+p+'-head">'+(s.photo?'<img class="'+p+'-pic" src="'+s.photo+'" alt="">':'♡ ')+s.title+(s.person?' · '+s.person:'')+(s.fold?' ▾':'')+'</span>';
 const tag=(id:string,html:string)=>({id:makeRubiiPackId(),target:'character' as const,name:p+'_'+id,html});
 const wrap=(id:string,v:string)=>'<'+p+'_'+id+'>'+v+'</'+p+'_'+id+'>';
 const tags=[tag('box','<div class="'+p+'-box">'+(s.fold?'<details><summary class="'+p+'-sum">'+head+'</summary>$1</details>':head+'$1')+'</div>'),
 ...parts.map(([id,label],n)=>tag(id,'<div class="'+p+'-row">'+(id==='secret'?'<details><summary class="'+p+'-sum">🔒 '+label+' ▾</summary>$1</details>':art?art.thought(label,n):'<span class="'+p+'-label">'+label+'</span>$1')+'</div>'))];
 if(dock)tags.push(tag('dock',dock))
 if(device){
  tags.push(tag('device',device.template))
  for(const x of device.panels)tags.push(tag(x.key.slice(p.length+1),x.html))
 }
 for(const d of drawers)tags.push(tag(d.id,d.html))
 if(cash.panel)tags.push(tag('bank',cash.panel));
 for(const [id,panel] of inbox.panels)tags.push(tag(id,panel));
 const anchor=parts.find(x=>x[0]===s.book108?.anchor)||parts.find(x=>x[0]==='inner')||parts[0]
 if(album.sample&&anchor)tags.splice(1,0,tag('pair108','<div class="'+p+'-pair108">$1</div>'))
 groups[6]={sample:!anchor?album.sample:parts.map(([id,,,v])=>album.sample&&id===anchor[0]?wrap('pair108',album.sample+wrap(id,v)):wrap(id,v)).join(''),prompt:parts.map(([id,,rule])=>p+'_'+id+' · '+rule).join('\n')};
 const sample=wrap('box',design.order.map(i=>groups[i].sample).join(''));
 const decorate=(value:string,i:number)=>design.styles[i]?value.replace('class="'+p+'-', 'class="'+p+'-paint'+i+' '+p+'-'):value;
 for(const t of tags.slice(1)){
  const i=t.name===p+'_dock'||t.name.startsWith(p+'_device')?4:t.name.startsWith(p+'_drawer')?0:t.name===p+'_bank'?2:inbox.panels.some(([key])=>t.name===p+'_'+key)?1:6;
  t.html=decorate(t.html,i);
 }
 for(const [i,g] of [hidden,inbox,cash,feed,mobile,gauges].entries()){
  if(i!==1&&i!==2)for(const r of g.rules)r.replacement=decorate(r.replacement,i);
 }
 if(art)for(const r of gauges.rules)r.replacement=r.replacement.replace('class="'+p+'-fill" style="width:$1% !important;"></span>','class="'+p+'-fill" style="width:$1% !important;"><span class="'+p+'-shine"></span></span>')
 const prompt=['ท้ายฉากของ '+(s.person||'{{char}}')+' หลังบทบรรยายทุกเทิร์น ก่อนส่วนสรุปถ้ามี',
 'ส่งหนึ่งบรรทัดต่อเนื่องตามผัง ครบทุกแท็กตามลำดับ ปิดทุกคู่ ห้ามใส่แท็กหรือเครื่องหมายคำพูดในค่า เขียนสั้นช่องละหนึ่งวลี เว้นแต่ระบุไว้',
 'เขียนจากสิ่งที่ตัวละครรับรู้เท่านั้น ผู้เล่นอ่านได้แต่คนในเรื่องไม่ได้ยินความคิดนี้ ห้ามสวมบทผู้เล่น ปรับตามเหตุการณ์จริง ใช้ข้อมูลในฉากปัจจุบัน',
 album.prompt,s.tone?'น้ำเสียง '+s.tone:'',...design.order.map(i=>groups[i].prompt.replaceAll('ตามตัวอย่าง','ตามผัง')),
 'ผังท้ายฉาก · แทน ◇ ทุกจุดด้วยค่าตามลำดับช่องด้านบน ใช้ข้อความสั้นตามเหตุการณ์ ห้ามส่ง ◇ จริง คงชื่อแท็กและตัวคั่น ปิดทุกวงเล็บและแท็กให้ครบ',
 footerSchema130(sample)].filter(Boolean).join('\n');
 const pack:RubiiStylePackV1={format:'rubii-style-pack',version:1,name:s.title+(s.person?' · '+s.person:''),by:'immajuju',intro:hidden.sample?'Footer · Secret Life Room':inbox.sample?'Footer · Secret Chat Room':cash.sample?'Footer · Money Room':feed.sample?'Footer · Social Room':mobile.sample?'Footer · Phone Room':'Footer · Mind Room',tags,css:css+gauges.css+mobile.css+feed.css+cash.css+inbox.css+hidden.css+(art?.css||'')+extra+album.css,sample,prompt,regex_rules:[...album.rules,...gauges.rules,...mobile.rules,...feed.rules,...cash.rules,...inbox.rules,...hidden.rules]};
 pack.css+='.'+p+'-box summary{list-style:none !important;}.'+p+'-box summary::-webkit-details-marker{display:none !important;}.'+p+'-box summary::marker{content:"" !important;}.'+p+'-sum{display:block !important;}'
 if(art)pack.regex_rules.unshift({id:makeRubiiPackId(),name:p+'-art129',scope:'display',target:'character',enabled:true,expression:'/'+art.ornament+'/g',replacement:art.illustration})
 const classes=new Map<string,string>()
 function finish(key:string,html:string){
  const a=items[key]
  if(!a)return html
  if(!classes.has(key)){
   const cls=p+'-item'+classes.size,sel='.'+cls+'.'+cls+'.'+cls
   classes.set(key,cls)
   pack.css+=finish107(sel,a)+(a.hide?hide107(sel,p):'')
  }
  return html.replace('class="','class="'+classes.get(key)+' ')
 }
 for(const t of tags.slice(1))t.html=finish('t:'+t.name.slice(p.length+1),t.html)
 for(const r of pack.regex_rules)r.replacement=finish(ruleKey107(r.name),r.replacement)
 checkRubii(readPack(pack));
 let html=sample;
 for(const t of tags)html=html.replace(new RegExp('<'+t.name+'>(.*?)</'+t.name+'>'),t.html);
 for(const r of pack.regex_rules)html=displayText(html,new RegExp(r.expression.slice(1,-2),'g'),r.replacement,r.target);
 return {pack,html};
}
