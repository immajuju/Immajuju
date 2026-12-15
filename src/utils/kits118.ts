import {INITIAL_VERIFIED_STICKERS as catalog,type StickerPartConfig} from '../data/stickerPartsCatalog'
import {themes} from './design88'
import {app111,device111} from './device111'
import {kinds113,start113} from './daily113'
import {choices112,start112} from './social112'
import {start114} from './circle114'
import {presets109} from './gauge109'
import {blank116,default116} from './rules116'
import {fx115} from './motion115'
import {newAlbum} from './album108'
export const kits118:[string,string,number,number,string,string,string,number][]=[
 ['Clear Glass Frost','🫧',8,0,'mindfeel mindneed mindinner moodBar relation /peek1 peek8 peek19 /mindmask mindwish /device111','bank notice line ig search ai','ค้นตัว|ระบบภายใน|โทรศัพท์และเรดาร์',0],
 ['Kacha Private Life','🖤',3,3,'mindinner moodBar /peek6 peek17 peek21 /device111 /minddraft mindsecret','line ig fb gallery search notes bank music calendar shop notice ai','ค้นตัว|ชีวิตในมือถือ|ความลับ',3],
 ['Coquette Diary','🎀',0,4,'mindfeel mindneed minddiary moodBar /minddraft sealedLetter /peek21 peek24 device111','notes gallery','จดหมายที่ซ่อน|ลิ้นชัก',0],
 ['iOS Crystal','🍎',4,0,'mindinner moodBar /device111','notice line ig gallery music calendar','หน้าจอส่วนตัว',2],
 ['Vampire Instinct','🩸',6,6,'mindintrude moodBar /peek12 peek13 peek14 /mindsecret mindcover','','สัญชาตญาณ|ความลับของรัตติกาล',3],
 ['Tsundere Detector','🐶',7,4,'mindmask mindinner moodBar /mindversus mindcaught mindexcuse /mindalmost mindtell','', 'เครื่องตรวจจับคำโกหก|เสียอาการ',1],
 ['Billionaire Lifestyle','💳',5,3,'relation moodBar /peek6 peek18 peek28 /device111','bank shop calendar','ทรัพย์สิน|บัญชีส่วนตัว',2],
 ['Secret Investigation','🔎',3,7,'mindcover moodBar /clue peek29 peek27 /device111','ai search','หลักฐาน|เรดาร์พยาน',2],
 ['RPG Companion','🎮',2,5,'rpgStatus moodBar /quest inventory /peek16 peek20','','ภารกิจ|กระเป๋าไอเทม',2],
 ['Everyday Romance','🌷',1,1,'mindfeel mindneed mindinner moodBar /mindrecall minddiary /device111','calendar notes music','ความทรงจำ|ชีวิตประจำวัน',0]
]
export function kit118(index:number){
 const [boxTitle,cornerEmoji,theme,skin,body,apps,groups,gauge]=kits118[index]
 const studio116=blank116()
 studio116.footer=true
 const scene:Record<string,string>=[
 {location:'หน้าลิฟต์ · สายฝนพรำ',relation:'เริ่มสนิท · ยังไม่กล้าบอก'},
 {location:'คอนโดคชา · ชั้น 19',mindinner:'อย่าบอกนะว่าข้อความเมื่อกี้ส่งไปแล้ว',minddraft:'พรุ่งนี้มาหาเราได้ไหม',mindsecret:'ปักหมุดแชตเธอไว้คนเดียว'},
 {location:'โต๊ะเขียนจดหมาย',minddiary:'เก็บกลีบกุหลาบไว้ระหว่างหน้าที่เราพบกัน',minddraft:'ขอยืมวันอาทิตย์ของเธอได้ไหม'},
 {location:'สถานีรถไฟฟ้า',mindinner:'แบตเหลือพอให้โทรหาเธอก่อนขึ้นรถ'},
 {location:'คฤหาสน์ริมผา · คืนเดือนดับ',mindintrude:'เสียงหัวใจของใครดังผ่านผนังหิน',peek12:'กลั้นหายใจ',peek13:'กลิ่นสนเปียกฝน',peek14:'รอยเขี้ยวเก่า',mindsecret:'จำกลิ่นเลือดของเธอได้แม้ห่างกันร้อยปี',mindcover:'ดึงปกเสื้อขึ้นบังรอยเขี้ยว'},
 {location:'ใต้ชายคาร้านกาแฟ',mindinner:'อุตส่าห์อ้อมมาตั้งไกล อย่าเพิ่งกลับสิ'},
 {location:'เพนต์เฮาส์ · ถนนวิทยุ',relation:'คนโปรด',peek6:'นาฬิกาแพลทินัม',peek18:'กระเป๋าหนังสลักชื่อ',peek28:'กุญแจรถคันใหม่'},
 {location:'หอจดหมายเหตุ · ห้องปิดตาย',mindcover:'เก็บรอยนิ้วมือบนซองไว้ก่อน',peek29:'ตราประทับหักครึ่ง',peek27:'แฟ้มคดีที่หายไป'},
 {location:'ประตูเมืองจันทรา',quest:'นำกุญแจไปเปิดหอคอยก่อนพระอาทิตย์ขึ้น',inventory:'กุญแจเงิน · ยาฟื้นพลังสองขวด',peek16:'กุญแจเงิน',peek20:'ยาฟื้นพลัง'},
 {location:'หน้าร้านขนมปัง',mindinner:'จำได้ว่าเธอชอบชิ้นที่มีอัลมอนด์',mindrecall:'คืนแรกที่แบ่งขนมกันใต้ร่มคันเดียว'}
 ][index]
 studio116.fx={box:fx115(10),open:fx115(16),moodBar:fx115(6)}
 const ids=['time','location',...body.replaceAll('/','').split(' ')]
 const book108={albums:[] as ReturnType<typeof newAlbum>[],anchor:ids.includes('minddiary')?'minddiary':'mindinner'}
 if([0,2].includes(index)){
  const album=newAlbum('อารมณ์',[])
  album.rows=album.rows.filter(r=>['neutral','happy','shy'].includes(r.code)).map((r,i)=>({...r,url:'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/'+['1f431','1f63a','1f63b'][i]+'.png'}))
  book108.albums.push(album)
 }
 const active=ids.map((id):StickerPartConfig=>{
  const base=catalog.find(x=>x.id===id)!
  const group=body.split('/').findIndex(g=>g.trim().split(' ').includes(id))
  const s={...base,enabled:true,section:group>0?groups.split('|')[group-1]:'',line106:0,span106:0}
  if(['mindfeel','mindneed'].includes(id)){s.line106=1;s.span106=50}
  if(scene[id])s.sampleValue=scene[id]
  if(id==='time')s.sampleValue='21:45 น.'
  if(id==='moodBar'){
   const g=structuredClone(presets109[gauge])
   if(index===4){g.title='กระหายเลือด';g.detail!.rise='ได้กลิ่นเลือด';g.detail!.fall='ควบคุมสัญชาตญาณได้'}
   if(index===8){g.title='พลังเวท';g.detail!.rise='ได้พัก';g.detail!.fall='ใช้เวทมนตร์'}
   if(index===6){g.title='ความเอ็นดู';g.detail!.rise='มีช่วงเวลาดีด้วยกัน';g.detail!.fall='ผิดสัญญา'}
   s.meter109=g;s.label=g.title;s.sampleValue=g.start
  }
  if(id==='device111'){
   s.label='โทรศัพท์ส่วนตัว'
   s.device111={...device111(),skin,apps:apps.split(' ').map(k=>{
    const a=app111(k)
    if(kinds113[k])a.daily113=start113(k)
    if(choices112[k])a.social112=start112(a)
    if(index===6&&k==='bank'&&a.daily113){a.daily113.opening='3800000000';a.daily113.account='Private · 709';a.daily113.items[0].values=['เงินปันผล','12500000','11:15'];a.daily113.items[1].values=['ช่อกุหลาบ','45000','18:30']}
    if(k==='ai'){
     a.circle114=start114()
     if(index===7){a.circle114.ai=false;a.circle114.group=false;a.circle114.people.forEach((p,j)=>{p.role=j?'ผู้ดูแลห้อง':'พยาน';p.thought=j?'ต้องรีบเก็บกุญแจ':'เห็นใครอยู่หน้าห้องเมื่อครู่';p.place=j?'ข้างตู้เอกสาร':'หน้าประตู'})}
    }
    return a
   })}
  }
  if(id==='location'||id==='minddiary'||id==='mindrecall')studio116.rules[id]={...default116(),mode:id==='location'?2:id==='minddiary'?3:1}
  if(id===ids[2])studio116.fx[id]=fx115([1,8,2,16,21,9,10,15,17,1][index])
  return s
 })
 if(index===0||index===5){
  const base=active.find(s=>s.id==='moodBar')!
  const g=structuredClone(presets109[index===0?2:4])
  active.push({...base,id:'moodBar_copy1' as StickerPartConfig['id'],origin:'moodBar',shortKey:base.shortKey+'c1',section:index===0?'ระบบภายใน':'เสียอาการ',label:g.title,sampleValue:g.start,meter109:g})
 }
 const stickers=[...active,...catalog.filter(s=>!ids.includes(s.id)).map(s=>({...s,enabled:false}))]
 const [,bg,accent,ink,font]=themes[theme]
 return {stickers,studio116,boxTitle,cornerEmoji,book108,look107:{theme,shape:[2,24,31,4,17,13,22,6,10,35][index]},shellId:'card',form101:0,showTitle:true,showCorner:true,surfaceId:'pastel-cream',accentColor:accent,secondaryColor:ink,borderColor:accent,borderWidth:1,borderKind:'solid',glowSize:0,glowColor:bg,transparentBox:false,bgImageUrl:'',bgPatternId:'',bgOverlayOpacity:45,borderRadius:16,motionKind:'none',motionSpeed:2,fontPairId:'sweet-coquette',headingFontId:font,bodyFontId:font,splitFontMode:false,enableFooterGuardRegex:false,packNameCustom:boxTitle,packIntroCustom:book108.albums.length?'Twemoji © Twitter and other contributors · https://github.com/twitter/twemoji · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/':'',packAuthor:'immajuju',density:'normal',collapsible:false,room:'light'}
}
