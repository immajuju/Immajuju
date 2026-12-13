import React,{useEffect,useRef} from 'react';

const key='immajuju.read.codehub-v67';
export function unseen(){
  try{return localStorage.getItem(key)!=='1'}catch{return true}
}
export function rememberUpdate(){
  try{localStorage.setItem(key,'1')}catch{}
}
export const newsTitle='✨ อัปเดตใหญ่! CodeHub by immajuju โฉมใหม่ ✨';
export function HubUpdate({close}:{close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
   const dialog=ref.current!;
   dialog.showModal();
   return ()=>dialog.close();
 },[]);
 return <dialog ref={ref} className="pc-news" aria-labelledby="pc-news-title" onCancel={e=>{e.preventDefault();close()}}>
   <header><img src="/pearl/request.webp" alt=""/><h2 id="pc-news-title">{newsTitle}</h2>
     <button type="button" aria-label="ปิดประกาศ" onClick={close}>×</button></header>
   <section tabIndex={0} aria-label="เนื้อหาประกาศ">
    <p>สวัสดีคับทุกคน! จูจูอัปเดตเว็บใหม่รอบใหญ่ ทั้งฟีเจอร์ แนวทางเว็บ และหน้าตา UI ให้ใช้งานง่ายและสนุกกว่าเดิมคับ 🫶🏻🧚🏻‍♀️</p>
    <h3>🧭 แนวทางใหม่ของเว็บ</h3>
    <p>จากเดิมที่เป็นคลังรวมโค้ดและเทมเพลต ตอนนี้จูขยับแนวทางไปเป็น “พื้นที่ DIY ครบวงจรสำหรับสายสร้างบอท” เน้นให้ทุกคนเข้ามาแต่ง พรีวิว ปรับสี-ฟอนต์ และจัดชุดบอทได้จบไวในที่เดียว พร้อมต่อยอดเครื่องมือใหม่ๆ ช่วยทำบอทในอนาคตด้วยน้า</p>
    <h3>🆕 ฟีเจอร์ใหม่ทั้งหมด</h3>
    <ul>
      <li><b>ตู้สติ๊กเกอร์ DIY &amp; พรีวิวสด (Click-to-Edit)</b> — แตะแก้ข้อความบนการ์ดแล้วดูผลลัพธ์จริงได้ทันที</li>
      <li><b>ปรับสีอิสระด้วย HSL Color Controls</b> — เปลี่ยนโทนสีการ์ดให้เข้ากับบอทแบบเรียลไทม์ ไม่ต้องงมหาโค้ดสีเอง</li>
      <li><b>รวมฟอนต์ไทย–อังกฤษ 113 ฟอนต์</b> — เทสต์แล้วว่าขึ้นจริงใน Rubii ลองเปลี่ยนดูได้เลย</li>
      <li><b>คลังชุดบอท .json &amp; การ์ดตัวละคร</b> — จัดระเบียบใหม่ ค้นหาง่าย พร้อมนำไปปรับแต่งต่อได้สะดวก</li>
    </ul>
    <h3>🎨 อัปเกรด UI ความสวยงาม &amp; ความใช้ง่าย</h3>
    <ul>
      <li>ปรับดีไซน์หน้าเว็บใหม่ทั้งหมดให้สวยละมุน มีมิติ และอ่านสบายตามากขึ้น</li>
      <li>จัดระเบียบปุ่มและเมนูใหม่ ลดขั้นตอนยุ่งยาก กดแต่งและใช้งานคล่องขึ้น</li>
      <li>ปรับสเกลหน้าจอให้ลื่นทั้งบนมือถือและ iPad ไม่เบี้ยวไม่ล้น</li>
    </ul>
    <p>ลองเล่นกันดูนะคับ ถ้าเจอบั๊กหรืออยากรีเควสฟีเจอร์ไหน ทักบอกจูได้เลย ฝากเด็กๆ บ้านจู (#immajuju) ด้วยน้า 🧚🏻‍♀️✨</p>
   </section>
   <footer><small>อ่านย้อนหลังได้ที่กระดิ่ง</small><button className="jelly sm" onClick={close}>อ่านแล้ว ♡</button></footer>
 </dialog>
}

export const StarField=React.memo(function StarField(){
 return <div className="pc-sky" aria-hidden="true">
   {Array.from({length:78},(_,i)=><i key={i} style={{
     left:((i*47+3)%101)+'%',top:((i*i*7+i*31+2)%103)*.81+'%',
     fontSize:(i%5===0?17:6+i%6)+'px',animationDelay:-(i*1.77%7)+'s',
     animationDuration:(3.8+i%8*.55)+'s'
   }}>✦</i>)}
 </div>
});
