import {a} from './harness119.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=n=>JSON.parse(readFileSync('examples/'+n+'.json'))
const base=read('EverydayRomance118.box'),parts=a.starter119()
const project=a.project120(base.code,parts,'Rainy Evening',4)
const text=JSON.stringify(project)
assert.deepEqual(a.read120(text),project)
assert.equal(a.decodeRecipe(project.code,a.kit118(0)).boxTitle,'Everyday Romance')
assert.throws(()=>a.read120('{}'))
assert.throws(()=>a.read120(JSON.stringify({...project,rounds:9})))
assert.throws(()=>a.read120(JSON.stringify({...project,extras:{Sound:{}}})))
const pack=a.assemble119(project.name,{...project.extras,Footer:read('EverydayRomance118')},project.rounds).pack
const piece={slot:'footer',pack}
assert.equal(a.review120(piece).errors.length,0)
const copy=a.copy120(piece,'Copy')
assert.notEqual(copy.pack.name,pack.name)
copy.pack.tags[0].name='edited'
assert.notEqual(copy.pack.tags[0].name,pack.tags[0].name)
const id='a1234567-1234-1234-1234-123456789abc'
const derived=a.copy120({slot:'footer',pack:{...pack,intro:'JUJU100/'+id}},'Remix')
assert.equal(a.review120(derived).origin,id)
assert(a.review120({slot:'footer',pack:{...pack,prompt:'ก'.repeat(220000)}}).errors.length)
assert(a.review120({slot:'footer',pack:{...pack,css:'<script>'}}).errors.length)
assert(a.review120({slot:'footer',pack:a.assemble119('Frost',{...parts,Footer:read('ClearGlassFrost118')},4).pack}).errors.length)
if(process.argv.includes('--demo'))writeFileSync('examples/Rain120.remix.json',JSON.stringify(project))
console.log('PASS V120')
