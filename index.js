import { readFile } from 'node:fs/promises'
import { mkdirSync, readFileSync, writeFileSync, renameSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const inject = ['connection']
const pad = n => String(n).padStart(2,'0')
export const dayKey = (d = new Date()) => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const normalize = key => String(key).replace(/-(\d)(?=-|$)/g,'-0$1')
export const DEFAULT_MAX = 50_000_000
export const previousDays = d => [1,2,3].map(n =>
  dayKey(new Date(d.getFullYear(),d.getMonth(),d.getDate()-n,12)))
export function dailyGoal(history,now=new Date()){
  const days=previousDays(now).map(day=>history[day])
  if(days.every(v=>Number.isSafeInteger(v)&&v>=0)){
    const mean=days.reduce((sum,v)=>sum+v,0)/3
    if(mean>0)return {tokenMax:Math.max(1,Math.round(mean*.8)),goalSource:'recent'}
  }
  return {tokenMax:DEFAULT_MAX,goalSource:'fallback'}
}
// Optional, local-only import of daily totals. No conversation logs or identifiers are saved.
function profileDays(file,now){
  try{
    if(statSync(file).size>32*1024*1024)return {}
    const cache=JSON.parse(readFileSync(file,'utf8'))
    if(cache.complete!==true||!cache.sessions||cache.timeZone!==Intl.DateTimeFormat().resolvedOptions().timeZone||
       !Number.isSafeInteger(cache.generatedAt)||cache.generatedAt>now.getTime()+60000)return {}
    const recorded=dayKey(new Date(cache.generatedAt))
    const days=previousDays(now).filter(day=>day<recorded)
    if(recorded===dayKey(now))days.push(recorded)
    const totals={}
    for(const session of Object.values(cache.sessions)){
      if(!session?.perDay||typeof session.perDay!=='object')return {}
      for(const day of days){
        if(!Object.hasOwn(session.perDay,day))continue
        const value=session.perDay[day]
        if(!Number.isSafeInteger(value)||value<0)return {}
        totals[day]=(totals[day]??0)+value
        if(!Number.isSafeInteger(totals[day]))return {}
      }
    }
    return totals
  }catch{return {}}
}
const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0
export function tokens(u) {
  return count(u?.totalTokens) || ['inputTokens','outputTokens','cacheReadTokens','cacheWriteTokens']
    .reduce((sum,k)=>sum+count(u?.[k]),0)
}

export function apply(ctx) {
  const home = process.env.DSH_HOME || join(homedir(),'.dsh')
  const dir = join(home,'dsh-praise-token')
  const file = join(dir,'today.json')
  const cacheFile = join(home,'dsh-profile-stats','cache.json')
  let saved={}
  try { saved=JSON.parse(readFileSync(file,'utf8'))||{} } catch {}
  let state={day:normalize(saved.day),tokens:count(saved.tokens),turns:count(saved.turns)}
  let history={},goal,lastCheck=0
  for(const [k,v] of Object.entries(saved.history||{})){
    if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isSafeInteger(v)&&v>=0)history[k]=v
  }
  function startDay(now){
    const day=dayKey(now),cached=profileDays(cacheFile,now)
    lastCheck=now.getTime()
    if(state.day!==day){
      if(state.tokens>0)history[state.day]=state.tokens
      state={day,tokens:0,turns:0}
    }
    // Both sources can observe the same events. Never add their daily totals.
    state.tokens=Math.max(state.tokens,cached[day]??0)
    const recent={}
    for(const d of previousDays(now)){
      if(history[d]!=null||cached[d]!=null)recent[d]=Math.max(history[d]??0,cached[d]??0)
    }
    history=recent
    goal=dailyGoal(history,now)
  }
  startDay(new Date())
  let version = Date.now(), effect = '', at = 0, pending
  const waiters = new Set()
  function flush() {
    clearTimeout(pending)
    pending = null
    try {
      mkdirSync(dir,{recursive:true})
      writeFileSync(file+'.tmp',JSON.stringify({...state,history}))
      renameSync(file+'.tmp',file)
    } catch { /* Read-only profiles still work in memory. */ }
  }
  function publish(kind) {
    version++
    if (kind) { effect = kind; at = Date.now() }
    for (const wake of waiters) wake()
  }
  function today() {
    const now=new Date()
    if (state.day === dayKey(now)) {
      if(goal.goalSource==='fallback'&&now.getTime()-lastCheck>=300000){
        const before=state.tokens
        startDay(now)
        if(goal.goalSource==='recent'||before!==state.tokens){flush();publish('')}
      }
      return
    }
    startDay(now)
    effect = ''; at = 0
    flush()
    publish('')
  }
  if(saved.day&&normalize(saved.day)!==state.day)flush()
  ctx.on('session/event', (_,e) => {
    if (!['turn/start','turn/end','assistant/message'].includes(e.type)) return
    today()
    if (e.type === 'turn/start') return publish('send')
    if (e.type === 'turn/end') {
      if (e.data.reason?.kind !== 'completed') return
      state.turns++
      publish('done')
    } else {
      const n = tokens(e.data.usage)
      if (!n) return
      state.tokens += n
      publish('')
    }
    if (!pending) pending = setTimeout(flush,350)
  })
  ctx.on('dispose', () => {
    if (pending) flush()
    for (const wake of waiters) wake()
  })
  const get = (name,fetch) => ctx.connection.fetch.register({
    path:'/api/dsh-praise-token.'+name, methods:['GET'], requestBody:'buffered', fetch
  })
  for (const name of ['forest','camp','jump','kittens','city','concert']) get(name, async () =>
    new Response(await readFile(new URL('./art/'+name+'.png',import.meta.url)), {
      headers:{'content-type':'image/png','cache-control':'private, max-age=86400'}
    }))
  get('today', async request => {
    today()
    if (new URL(request.url).searchParams.get('after') === String(version) &&
        !request.signal.aborted && waiters.size < 12) {
      await new Promise(resolve=>{
        function wake() {
          clearTimeout(timer)
          waiters.delete(wake)
          request.signal.removeEventListener('abort',wake)
          resolve()
        }
        const timer=setTimeout(wake,15000)
        waiters.add(wake)
        request.signal.addEventListener('abort',wake,{once:true})
      })
    }
    today()
    return Response.json({...state,...goal,version,at,effect},{headers:{'cache-control':'no-store'}})
  })
}
