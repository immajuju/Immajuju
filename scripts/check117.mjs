import {a,output} from './harness115.mjs'
import assert from 'node:assert/strict'
const kit=a.kit118(0),pack=output(kit),items=kit.stickers.filter(x=>x.enabled),sample=a.sample117(pack)
const issues=s=>a.audit117(pack,items,s,sample)
assert.deepEqual(issues(sample),[])
for(const [from,to] of [['25414.50','25413.00'],['21:45 น.','03:00 น.'],[':40|0|',':99|0|'],[':40|0|',':101|0|'],['</xx_box>',''],[':เชิ้ตสีขาว',':เสื้อแดง'],['|3|ช่อง','|7|ช่อง']]){
 assert(issues(sample.replace(from,to)).length,from)
}
let raw=sample
for(let n=0;n<8;n++){
 const next=a.advance117(raw,items,kit.studio116,{...a.turn117(),event:'เปิดใจ',delta:15,location:'ห้อง '+n})
 assert(next.includes('<xx_loc>ห้อง '+n+'</xx_loc>'))
 assert(next.includes('[xx_bar:'+(45+5*n)+'|+5|'))
 assert.deepEqual(a.audit117(pack,items,next,raw,true),[])
 raw=next
}

const paid=a.advance117(sample,items,kit.studio116,{...a.turn117(),time:'22:55',cash:'-14.50',event:'จ่ายค่ารถ'})
assert(paid.includes('|25400.00|')&&paid.includes('22:55|78'))
assert.deepEqual(a.audit117(pack,items,paid,sample,true),[])
const credit=a.advance117(paid,items,kit.studio116,{...a.turn117(),cash:'500.25',event:'รับเงิน'})
assert(credit.includes('|25900.25|'))
assert.deepEqual(a.audit117(pack,items,credit,paid,true),[])

console.log('PASS V117')
