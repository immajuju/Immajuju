import {a} from './harness119.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=n=>JSON.parse(readFileSync('examples/'+n+'.json'))
const parts={...a.starter119(),Footer:read('EverydayRomance118')}
const out=a.assemble119('Rainy Evening',parts,4)
assert.equal(out.blocks.length,6)
for(const role of a.roles119)assert.equal(a.role119({slot:a.slots119[role],pack:parts[role]}),role)
for(const [name] of a.kits118){
 const footer=read(name.replaceAll(' ','')+'118')
 for(let n=1;n<=8;n++){
  const bundle=a.assemble119(name,{...parts,Footer:footer},n)
  assert.equal(bundle.blocks.length,6)
  const scene=bundle.preview(n,true).sample
  assert(scene.includes('_book>')&&scene.includes('_event>'))
  assert(scene.indexOf('_event>')<scene.indexOf('_box>')&&scene.indexOf('_box>')<scene.indexOf('_turn>'))
  assert(!bundle.preview(1,false).sample.includes('_event>'))
  if(n>1)assert(!bundle.preview(n-1,false).sample.includes('_book>'))
  a.checkRubii(a.readPack(bundle.pack))
 }
}
const conflict=a.assemble119('test',{Footer:parts.Footer,Header:parts.Footer},4)
assert(conflict.changes.length>0)
assert.throws(()=>a.assemble119('test',{Footer:parts.Footer,Event:a.event98({...a.preset98(1),enabled:true,gate:2,limit:6})},4))
if(process.argv.includes('--demo'))writeFileSync('examples/Rain119.json',JSON.stringify(out.pack,null,2))
console.log('PASS V119')
