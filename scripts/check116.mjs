import {a,output} from './harness115.mjs'
import assert from 'node:assert/strict'
const k=a.kit118(0)
for(let mode=0;mode<10;mode++){
 const rule={...a.default116(),mode,note:'ทดสอบเฉพาะตัว'}
 k.studio116.rules.mindinner=rule
 k.studio116.length=mode%4
 const back=a.decodeRecipe(a.encodeRecipe(k),k)
 assert.deepEqual(back.studio116,k.studio116)
 const p=output(back)
 assert(p.prompt.includes(a.instruction116(rule))&&p.prompt.includes(a.lengths116[mode%4]))
 assert(!output(k,k.stickers.filter(s=>s.enabled&&s.id!=='mindinner')).prompt.includes(rule.note))
}
const legacy={...k}
delete legacy.studio116
assert.deepEqual(a.decodeRecipe(a.encodeRecipe(legacy),k).studio116,a.blank116())
k.studio116.rules.mindinner.note='<script>'
assert.throws(()=>output(k))
console.log('PASS V116')
