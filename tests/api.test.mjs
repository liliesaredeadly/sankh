import {test} from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import {createApi} from '../server/api.mjs'

async function start(t,env,handler){
  const app=express()
  app.use('/api',createApi(env,handler))
  const server=app.listen(0,'127.0.0.1')
  await new Promise(resolve=>server.once('listening',resolve))
  t.after(()=>server.close())
  const root='http://127.0.0.1:'+server.address().port+'/api/'
  return {
    status:()=>fetch(root+'status').then(r=>r.json()),
    submit:body=>fetch(root+'assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  }
}
const payload={mode:'plan',lang:'bn',context:'Five participants, flowers, fruit'}
const env={GEMINI_API_KEY:'test-only-value'}
test('unconfigured AI does not send anything',async t=>{
  const api=await start(t,{},()=>assert.fail())
  assert.deepEqual(await api.status(),{assistant:false})
  assert.equal((await api.submit(payload)).status,503)
})
test('validates data, sends language instructions and returns structured notes only',async t=>{
  let calls=0
  const notes=[{heading:'প্রস্তুতি',body:'ফুল ও ফল এক জায়গায় রাখুন।'}]
  const api=await start(t,env,async(url,params)=>{
    calls++
    assert.ok(!url.includes(env.GEMINI_API_KEY))
    assert.equal(params.headers['x-goog-api-key'],env.GEMINI_API_KEY)
    const data=JSON.parse(params.body)
    assert.match(data.systemInstruction.parts[0].text,/Bengali/)
    assert.ok(data.generationConfig.responseJsonSchema.properties.notes)
    return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({notes})}]}}]})
  })
  assert.deepEqual(await api.status(),{assistant:true})
  for (const invalid of [{...payload,mode:'chat'},{...payload,lang:'es'},{...payload,context:'x'.repeat(4001)}]){
    assert.equal((await api.submit(invalid)).status,400)
  }
  assert.deepEqual(await (await api.submit(payload)).json(),{notes})
  assert.equal(calls,1)
})
test('invalid model output and upstream failure never leak credentials',async t=>{
  const api=await start(t,env,async()=>Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({apiKey:env.GEMINI_API_KEY})}]}}]}))
  const result=await api.submit({...payload,mode:'verse'})
  assert.equal(result.status,502)
  assert.deepEqual(await result.json(),{error:'unavailable'})
  const retry=await start(t,env,async()=>{throw new Error(env.GEMINI_API_KEY)})
  assert.deepEqual(await (await retry.submit(payload)).json(),{error:'unavailable'})
})
