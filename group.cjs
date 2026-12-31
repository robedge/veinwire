// One local T3 protocol v2 command. Keep the short-lived session in memory.
const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const {randomUUID} = require('node:crypto')
const dir = path.join(process.env.T3CODE_HOME, 'userdata')
const [threadId, id, name, previous, mode] = process.argv.slice(2)
const fork = mode === 'side-chat'
function run(binary, args) {
  return execFileSync(binary, args, {encoding:'utf8',timeout:4000,stdio:['ignore','pipe','pipe']}).trim()
}
function groupFor(column, key) {
  const sql = "SELECT json_extract(payload_json,'$.group') FROM orchestration_v2_projection_threads WHERE deleted_at IS NULL AND archived_at IS NULL AND "+column+"='"+key.replaceAll("'","''")+"' LIMIT 1"
  return JSON.parse(run('/usr/bin/sqlite3',['-readonly','-init','/dev/null',path.join(dir,'statev2.sqlite'),sql]) || 'null')
}
async function dispatch(port, token, payload) {
  const res = await fetch('http://127.0.0.1:'+port+'/api/auth/websocket-ticket/rpc', {
    method:'POST',signal:AbortSignal.timeout(4000),redirect:'error',headers:{Authorization:'Bearer '+token}
  })
  if (!res.ok) throw Error()
  const {ticket} = await res.json()
  const ws = new WebSocket('ws://127.0.0.1:'+port+'/ws?orchestrationProtocol=2&wsTicket='+encodeURIComponent(ticket))
  try {
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error()),6000)
      ws.onopen=()=>ws.send(JSON.stringify({_tag:'Request',id:'1',tag:'orchestration.dispatchCommand',payload,headers:[]})+'\n')
      ws.onerror=ws.onclose=()=>{clearTimeout(timer); reject(Error())}
      ws.onmessage=event=>{
        try {
          for (const line of String(event.data).trim().split('\n')) {
            const msg=JSON.parse(line)
            if (msg._tag!=='Exit' || msg.requestId!=='1') continue
            clearTimeout(timer)
            if (msg.exit._tag==='Success') resolve()
            else reject(Error('refused'))
          }
        } catch {clearTimeout(timer);reject(Error())}
      }
    })
  } finally {ws.close()}
}
async function main() {
  const {port}=JSON.parse(fs.readFileSync(path.join(dir,'server-runtime.json')))
  if (!Number.isInteger(port) || !threadId) throw Error()
  const expectedGroup=fork ? null : groupFor('thread_id',threadId)
  if ((expectedGroup?.id || '')!==previous) throw Error()
  const group=id ? groupFor("json_extract(payload_json,'$.group.id')",id) : name ? {id:randomUUID(),name} : null
  if (id && !group) throw Error()
  const child=randomUUID()
  const payload = fork ? {
    type:'thread.fork',commandId:randomUUID(),createdBy:'user',creationSource:'web',
    sourceThreadId:threadId,targetThreadId:child,sourcePoint:{type:'latest_stable'},
    sideChat:true,title:name || 'Side chat'
  } : {type:'thread.group.set',commandId:randomUUID(),threadId,group,expectedGroup}
  const session=JSON.parse(run('t3',['auth','session','issue','--json','--ttl','1m','--label','Veinwire workspace','--scope','orchestration:read','--scope','orchestration:operate']))
  try {
    await dispatch(port,session.token,payload)
    console.log(fork ? child : (group?.id || ''))
  } finally {
    try {run('t3',['auth','session','revoke',session.sessionId])} catch { /* expires within one minute */ }
  }
}
main().catch(e=>{
  console.error(fork ? 'Could not fork this thread. Check T3 before retrying.' : e.message==='refused'?'T3 declined the change. Check Thread groups in Settings.':'Group update failed. Refresh and check T3.')
  process.exitCode=1
})
