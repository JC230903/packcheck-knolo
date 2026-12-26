import "./cases.mjs"
import fs from 'node:fs'
import {resolve} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {createInterface} from 'node:readline'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {createKnowledgeImageV5} from '@knolo/core'
const write=(file,j)=>fs.writeFileSync(file, JSON.stringify(j,null,2)+'\n')
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const objects=['basis','identity','invalid','rounding','shrink'].map(k=>({
 kind:'chunk', bytes:fs.readFileSync('knowledge/'+k+'.md'),meta:{source:k+'.md',path:k+'.md'}
}))
const image=createKnowledgeImageV5({actor:'packcheck',sequence:1,objects,policy:read('policy.json')})
const pin={sha256:createHash('sha256').update(image.bytes).digest('hex'),stateRoot:image.stateRoot}
const build=process.argv.includes('--build')
if(build){write('pin.json',pin);fs.writeFileSync('packcheck.knolo',image.bytes)}
assert.deepEqual(pin,read('pin.json'))
assert.deepEqual(Buffer.from(image.bytes),fs.readFileSync('packcheck.knolo'))
fs.mkdirSync('.work',{recursive:true})
const temp=fs.mkdtempSync('.work/run-')
const cfg=resolve(temp,'mount.json')
write(cfg,{agentId:'mcp',auditDir:resolve(temp,'audit'),mounts:[{id:'packcheck',path:resolve('packcheck.knolo'),...pin,policyPath:resolve('policy.json'),agents:['mcp'],principal:'catalogue:reader'}]})
const server=spawn('node_modules/.bin/knolo-mcp',['--config',cfg],{stdio:['pipe','pipe','inherit']})
const lines=createInterface({input:server.stdout})[Symbol.asyncIterator]()
let seq=0
async function call(method,params){
 const id=++seq
 server.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n')
 for(;;){
  const {value,done}=await lines.next()
  assert(!done,'MCP process exited')
  const msg=JSON.parse(value)
  if(msg.id!==id)continue
  if(msg.error||msg.result.isError) throw Error(JSON.stringify(msg))
  return msg.result
 }
}
const timer=setTimeout(()=>server.kill(),20000)
try{
 await call('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'packcheck',version:'1.0.0'}})
 server.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n')
 const query=async q=>JSON.parse((await call('tools/call',{name:'knolo_search',arguments:{query:q}})).content[0].text)
 const result=await query('hidden unit increase')
 for(const [term,expected] of [['hidden unit increase','P01'],['identifier collision','P02'],['commercial basis','P04'],['missing quantities','P07'],['rounding masks','P09']]){
  const {hits}=await query(JSON.stringify(term))
  assert.equal(hits.length,1)
  assert(hits[0].excerpt.includes(expected))
  assert.equal(hits[0].stateRoot,pin.stateRoot)
 }
 assert.equal((await query('unrelatedword')).hits.length,0)
 const cli=(...args)=>execFileSync('node_modules/.bin/knolo',['receipt',...args],{encoding:'utf8'})
 const bundle=build?'receipt.json':temp+'/receipt.json'
 cli('export',result.receipts[0].receiptId,'--config',cfg,'--out',bundle)
 for(const mode of ['verify','cite']){
  const output=cli(mode,bundle,'--pack','packcheck.knolo')
  if(build) fs.writeFileSync(mode+'.txt',output)
  else assert.equal(cli(mode,'receipt.json','--pack','packcheck.knolo'),fs.readFileSync(mode+'.txt','utf8'))
  console.log(output)
 }
}finally{clearTimeout(timer);server.stdin.end()}
