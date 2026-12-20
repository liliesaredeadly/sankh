import {test} from 'node:test'
import assert from 'node:assert/strict'
import {route} from '../server/site.mjs'
const env={GEMINI_API_KEY:'configured-test',SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'example-key',SANKH_BACKUP_TOKEN:'test-token'}
const url='https://sankh.test'
const request=(path,method='GET',body,headers={})=>new Request(url+path,{
  headers:{'Content-Type':'application/json',Origin:url,...headers},method,body:body?JSON.stringify(body):undefined,
})
const owner={'oai-authenticated-user-id':'owner-a'}
test('guest can see service availability but cannot access backup or Gemini',async()=>{
  const never=()=>assert.fail('guest upstream request')
  const status=await route(request('/api/status'),env,never)
  assert.deepEqual(await status.json(),{assistant:true,signIn:true})
  for(const req of [request('/api/assist','POST',{}),request('/api/backup'),request('/api/backup','PUT',{})]){
    assert.equal((await route(req,env,never)).status,401)
  }
})
test('site writes check origin and take identity only from dispatch',async()=>{
  const payload={owner_id:'spoofed',snapshot:{preferences:{lang:'bn'}}}
  const blocked=await route(request('/api/backup','PUT',payload,{...owner,Origin:'https://other.test'}),env,()=>assert.fail())
  assert.equal(blocked.status,403)
  let hit=false
  const ok=await route(request('/api/backup','PUT',payload,{...owner,'x-sankh-owner':'spoofed'}),env,async(url,init)=>{
    assert.equal(url.hostname,'example.supabase.co')
    assert.equal(init.headers['x-sankh-owner'],'owner-a')
    assert.equal(init.headers['x-sankh-token'],'test-token')
    assert.equal(JSON.parse(init.body).owner_id,'owner-a')
    hit=true
    return Response.json([{saved_at:'2026-01-01T00:00:00Z'}])
  })
  assert.equal(hit,true)
  assert.equal(ok.status,200)
  assert.deepEqual(await ok.json(),{saved_at:'2026-01-01T00:00:00Z'})
})
test('logged-in Gemini call uses the private binding and validates the response',async()=>{
  const req=request('/api/assist','POST',{mode:'verse',lang:'bn',context:'An invocation'},owner)
  const result=await route(req,env,async(_url,params)=>{
    assert.equal(params.headers['x-goog-api-key'],env.GEMINI_API_KEY)
    return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({notes:[{heading:'Title',body:'Explanation'}]})}]}}]})
  })
  assert.equal(result.status,200)
  assert.deepEqual(await result.json(),{notes:[{heading:'Title',body:'Explanation'}]})
})
