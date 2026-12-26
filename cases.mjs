import assert from 'node:assert/strict'
import {compare} from './compare.mjs'
const old = {sku:'0012',amount:2400,count:12,unit:'bottle',currency:'USD',tax:'net',line:'old:4'}
const row = changes => ({...old,line:'new:7',...changes})
const cases = [
  ['P01',old,[row({amount:1800,count:6})],'REVIEW'],
  ['P02',old,[row({sku:'12'})],'UNMATCHED'],
  ['P03',old,[row({}),row({line:'new:8',count:2})],'DUPLICATE'],
  ['P04',old,[row({currency:'EUR'})],'BASIS'],
  ['P05',old,[row({tax:'gross'})],'BASIS'],
  ['P06',old,[row({unit:'can'})],'BASIS'],
  ['P07',old,[row({count:null})],'INVALID'],
  ['P08',old,[row({count:0})],'INVALID'],
  ['P09',{...old,amount:1000,count:300},[row({amount:1001,count:300})],'REVIEW'],
  ['P10',old,[row({amount:1200,count:6})],'PACK']
]
for (const [id,before,revision,expected] of cases) {
  const result=compare(before,revision)
  assert.equal(result.status,expected,id)
  if(id==='P01')assert.equal(BigInt(result.change[0])*2n,BigInt(result.change[1]))
  if(id==='P03')assert.deepEqual(result.rows,['new:7','new:8'])
  if(id==='P09')assert.deepEqual(result.change,['300','300000'])
  console.log(id, result)
}
