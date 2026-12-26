import {once} from 'node:events'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {vercelApp} from '../server/vercel.mjs'

const env = {
  GEMINI_API_KEY:'test-gemini', ELEVENLABS_API_KEY:'test-voice',
  SANKH_BACKUP_TOKEN:'test-backup', SUPABASE_URL:'https://example.invalid', SUPABASE_PUBLISHABLE_KEY:'test-db',
}

async function start(t, settings=env) {
  const calls = []
  const server = vercelApp(settings, async (url, options) => {
    calls.push({url, options})
    return Response.json({candidates:[{
      finishReason:'STOP', content:{parts:[{text:'{"status":"not_found","matches":[]}'}]},
    }]})
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const host = '127.0.0.1:' + server.address().port
  const send = (path, options) => fetch('http://' + host + path, options)
  const post = (path, body, origin='https://' + host) => send(path, {
    method:'POST', body,
    headers:{
      'Content-Type':'application/json', 'X-Forwarded-Proto':'https', 'X-Forwarded-For':'192.0.2.8',
      ...(origin ? {Origin:origin} : {}),
    },
  })
  return {send, post, calls}
}

test('standalone status exposes only feature flags and never trusts Sites identity headers', async t => {
  const {send,calls} = await start(t)
  for (const path of ['/api/status','/api?endpoint=status','/api/?endpoint=status','/api/index?endpoint=status']) {
    const response = await send(path, {headers:{'oai-authenticated-user-id':'sample-user'}})
    assert.equal(response.status, 200, path)
    assert.equal(response.headers.get('x-powered-by'), null)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await response.json(), {assistant:true})
  }
  assert.deepEqual(await (await send('/api?endpoint=voice')).json(), {enabled:true})
  for (const path of ['/api/backup', '/api?endpoint=backup', '/api?endpoint=unknown']) {
    const response = await send(path, {headers:{'oai-authenticated-user-id':'sample-user'}})
    assert.equal(response.status, 404, path)
    assert.deepEqual(await response.json(), {error:'not_found'})
  }
  assert.equal(calls.length, 0)
})

test('an HTTPS proxy preserves the original and rewritten discovery routes and request bodies', async t => {
  const {post,calls} = await start(t)
  for (const path of ['/api/explore-shlokas','/api?endpoint=explore-shlokas']) {
    const result = await post(path, JSON.stringify({query:'गीता',lang:'hi'}))
    assert.equal(result.status, 200, path)
    assert.deepEqual(await result.json(), {status:'not_found',matches:[]})
  }
  assert.equal(calls.length, 2)
  for (const {url, options} of calls) {
    assert.equal(new URL(url).origin, 'https://generativelanguage.googleapis.com')
    assert.equal(options.headers['x-goog-api-key'], env.GEMINI_API_KEY)
    assert.ok(!url.includes(env.GEMINI_API_KEY))
    const {contents,generationConfig}=JSON.parse(options.body)
    assert.deepEqual(JSON.parse(contents[0].parts[0].text), {query:'गीता',ui_language:'hi'})
    const matches=generationConfig.responseJsonSchema.properties.matches
    assert.equal(matches.maxItems, 3)
    assert.ok(matches.items.properties.id.enum.includes('gayatri'))
  }
})

test('all standalone POST routes reject missing or foreign origins and malformed JSON before contacting providers', async t => {
  const {post,calls} = await start(t)
  for (const [endpoint,error] of Object.entries({
    listen:'invalid_request', voice:'invalid_line', 'explore-shlokas':'invalid_query', assist:'invalid_input',
  })) {
    for (const origin of [null,'https://example.invalid']) {
      const denied = await post('/api/' + endpoint, '{}', origin)
      assert.equal(denied.status, 403, endpoint)
      assert.deepEqual(await denied.json(), {error:'origin'})
    }
    const bad = await post('/api?endpoint=' + endpoint, '{"broken":')
    assert.equal(bad.status, 400, endpoint)
    assert.deepEqual(await bad.json(), {error})
  }
  assert.equal(calls.length, 0)
})

test('unconfigured providers remain disabled without exposing any deployment environment', async t => {
  const {send,post,calls} = await start(t, {})
  assert.deepEqual(await (await send('/api/status')).json(), {assistant:false})
  assert.deepEqual(await (await send('/api/voice')).json(), {enabled:false})
  const response = await post('/api/assist', JSON.stringify({mode:'verse',lang:'en',context:'A short prayer'}))
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), {error:'not_configured'})
  const search = await post('/api/explore-shlokas',JSON.stringify({query:'Gayatri',lang:'en'}))
  assert.equal(search.status,503)
  assert.deepEqual(await search.json(), {error:'not_configured'})
  assert.equal(calls.length, 0)
})
