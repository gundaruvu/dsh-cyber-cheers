import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {apply,tokens,dayKey,previousDays,dailyGoal,DEFAULT_MAX} from './index.js'
test('usage includes disjoint cache buckets, without adding reasoning twice',()=>{
  assert.equal(tokens({inputTokens:21,cacheReadTokens:17,cacheWriteTokens:5,outputTokens:7,reasoningTokens:4}),50)
  assert.equal(tokens({inputTokens:21,totalTokens:22}),22)
  assert.equal(tokens({totalTokens:-1,outputTokens:Infinity}),0)
  assert.equal(tokens(),0)
  assert.notEqual(dayKey(new Date(2026,11,31,23,59)),dayKey(new Date(2027,0,1)))
})
test('events, long poll, cancellation, persistence, day rollover, artwork',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'dsh-praise-'))
  process.env.DSH_HOME=dir
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const routes={},hooks={}
  const mount=()=>apply({connection:{fetch:{register(r){routes[r.path.split('.').pop()]=r.fetch}}},on(k,f){hooks[k]=f}})
  mount()
  const emit=(type,data={})=>hooks['session/event']({}, {type,data})
  const get=async(v='')=>(await routes.today(new Request('http://localhost/?after='+v))).json()
  const state=await get()
  assert.equal(state.tokens,0)
  const pending=get(state.version)
  emit('turn/start')
  assert.equal((await pending).effect,'send')
  emit('assistant/message',{usage:{totalTokens:123}})
  emit('assistant/message',{usage:{outputTokens:23}})
  emit('turn/end',{reason:{kind:'cancelled'}})
  assert.equal((await get()).turns,0)
  emit('turn/end',{reason:{kind:'completed'}})
  assert.equal((await get()).effect,'done')
  hooks.dispose()
  const f=join(dir,'dsh-praise-token','today.json')
  assert.deepEqual(JSON.parse(readFileSync(f)),{tokens:146,turns:1,day:dayKey(),history:{}})
  mount();assert.equal((await get()).tokens,146)
  writeFileSync(f,JSON.stringify({tokens:400,day:'2000-1-1'}))
  mount();assert.equal((await get()).tokens,0)
  for (const name of ['forest','camp','jump','kittens','city','concert'])assert.equal((await routes[name]()).headers.get('content-type'),'image/png')
})
test('goal respects calendar dates, zero samples, missing data and rounding',()=>{
  const date=new Date(2027,0,2,9)
  const [a,b,c]=previousDays(date)
  assert.deepEqual([a,b,c],['2027-01-01','2026-12-31','2026-12-30'])
  assert.deepEqual(dailyGoal({[a]:40e6,[b]:50e6,[c]:60e6,[dayKey(date)]:900e6},date),{tokenMax:40e6,goalSource:'recent'})
  assert.equal(dailyGoal({[a]:0,[b]:100,[c]:100},date).tokenMax,53)
  assert.equal(DEFAULT_MAX,50e6)
  for(const bad of [undefined,NaN,-1,'45',null]){
    assert.equal(dailyGoal({[a]:12,[b]:3,[c]:bad},date).tokenMax,DEFAULT_MAX)
  }
  assert.equal(dailyGoal({[a]:0,[b]:0,[c]:0},date).tokenMax,DEFAULT_MAX)
})
test('optional cache, local history, overlap, rollover and malformed input', async t=>{
  const tmp=mkdtempSync(join(tmpdir(),'cyber-cheers-'))
  process.env.DSH_HOME=tmp
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  const dir=join(tmp,'dsh-praise-token'),st=join(tmp,'dsh-profile-stats')
  mkdirSync(dir);mkdirSync(st)
  const file=join(dir,'today.json'),cache=join(st,'cache.json')
  const now=new Date(),[a,b,c]=previousDays(now),d=dayKey(now)
  const hooks={},routes={}
  async function boot(){
    apply({connection:{fetch:{register(r){routes[r.path.split('.').pop()]=r.fetch}}},on(k,f){hooks[k]=f}})
    return (await routes.today(new Request('http://localhost/'))).json()
  }
  const profile={generatedAt:Date.now(),complete:true,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,
    sessions:{one:{perDay:{[a]:300,[b]:100,[c]:400,[d]:29}},two:{perDay:{[b]:100,[c]:200,[d]:15}}}}
  writeFileSync(cache,JSON.stringify(profile))
  let res=await boot()
  assert.equal(res.tokenMax,293);assert.equal(res.tokens,44)
  assert.equal(res.goalSource,'recent');assert.equal('history' in res,false)
  hooks['session/event']({}, {type:'assistant/message',data:{usage:{totalTokens:57}}})
  hooks.dispose()
  assert.equal((await boot()).tokens,101)
  writeFileSync(cache,'broken')
  assert.equal((await boot()).tokenMax,293)
  writeFileSync(file,JSON.stringify({day:a,tokens:60,turns:2,history:{[b]:90,[c]:150,'2000-01-01':9001}}))
  res=await boot()
  assert.equal(res.tokenMax,80);assert.equal(res.tokens,0);assert.equal(res.turns,0)
  assert.deepEqual(JSON.parse(readFileSync(file)).history,{[a]:60,[b]:90,[c]:150})
  writeFileSync(file,'{}')
  assert.equal((await boot()).tokenMax,DEFAULT_MAX)
  writeFileSync(cache,JSON.stringify({...profile,complete:false}))
  assert.equal((await boot()).tokenMax,DEFAULT_MAX)
  writeFileSync(cache,JSON.stringify({...profile,timeZone:'invalid'}))
  assert.equal((await boot()).tokenMax,DEFAULT_MAX)
})
