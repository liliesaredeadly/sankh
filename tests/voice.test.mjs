import {test} from 'node:test'
import assert from 'node:assert/strict'
import {voice} from '../server/voice.mjs'
import {prayers as live} from '../src/live/prayers.js'
import {prayers as library} from '../src/shlokas/library.ts'

const origin = 'https://sankh.example'
const env = {ELEVENLABS_API_KEY:'test-only-voice-key'}
const selection = {collection:'live', prayerId:'vakratunda', line:1, lang:'hi'}

function request(data, from = origin) {
  const headers = {'Content-Type':'application/json'}
  if (from !== null) headers.Origin = from
  return new Request(origin + '/api/voice', {
    method:'POST', headers, body:typeof data === 'string' ? data : JSON.stringify(data)
  })
}

for (const collection of ['live', 'library']) {
  for (const lang of ['hi', 'bn']) {
    test(`voice sends only the selected ${collection} meaning in ${lang} and returns MP3 bytes`, async () => {
      const data = {...selection, collection, line:lang === 'hi' ? 0 : 1, lang}
      const list = collection === 'live' ? live : library
      const line = list.find(prayer => prayer.id === data.prayerId).lines[data.line]
      const text = collection === 'live' ? line[lang] : line.meaning[lang]
      const audio = Uint8Array.of(0x49, 0x44, 0x33, 0, 0xff, 0x80)
      const sent = []
      const response = await voice(request(data), env, async (url, options) => {
        sent.push(new Request(url, options))
        return new Response(audio, {headers:{'Content-Type':'audio/mpeg'}})
      })
      assert.equal(sent.length, 1)
      const [outbound] = sent
      const target = new URL(outbound.url)
      assert.equal(target.origin, 'https://api.elevenlabs.io')
      assert.match(target.pathname, /^\/v1\/text-to-speech\/[^/]+/)
      assert.ok(!outbound.url.includes(env.ELEVENLABS_API_KEY))
      assert.equal(outbound.method, 'POST')
      assert.equal(outbound.headers.get('xi-api-key'), env.ELEVENLABS_API_KEY)
      assert.match(outbound.headers.get('content-type'), /^application\/json\b/)
      assert.deepEqual(await outbound.json(), {model_id:'eleven_v3', text, language_code:lang})
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-type'), /^audio\/mpeg\b/)
      assert.deepEqual(new Uint8Array(await response.arrayBuffer()), audio)
    })
  }
}

async function expectBlocked(input, status, config = env) {
  let calls = 0
  const response = await voice(input, config, async () => {
    calls++
    return new Response(null, {status:500})
  })
  assert.equal(calls, 0)
  assert.equal(response.status, status)
}

test('voice rejects missing, opaque and cross-site origins before synthesis', async () => {
  for (const from of [null, 'null', origin + '.example.org', 'http://sankh.example']) {
    await expectBlocked(request(selection, from), 403)
  }
})

test('voice rejects malformed input, unknown lines and client-supplied speech', async () => {
  for (const invalid of [
    '{', null, [], {},
    {...selection, lang:'en'}, {...selection, collection:'custom'},
    {...selection, prayerId:'unknown'}, {...selection, prayerId:1},
    {...selection, line:-1}, {...selection, line:4},
    {...selection, line:0.5}, {...selection, line:'1'},
    {...selection, text:'Read this arbitrary message instead'}
  ]) {
    await expectBlocked(request(invalid), 400)
  }
})

test('voice without a key is unavailable and sends nothing', async () => {
  await expectBlocked(request({...selection, line:2}), 503, {})
})

test('voice hides provider details and preserves rate-limit status', async () => {
  for (const [line, upstream, expected] of [[1, 401, 502], [2, 500, 502], [3, 429, 429], [0, null, 502]]) {
    const message = 'private-provider-detail ' + env.ELEVENLABS_API_KEY
    const data = {...selection, line, lang:'bn', prayerId:'gayatri'}
    let calls = 0
    const response = await voice(request(data), env, async () => {
      calls++
      if (upstream === null) throw new Error(message)
      return Response.json({detail:message}, {status:upstream})
    })
    assert.equal(calls, 1)
    assert.equal(response.status, expected)
    const output = await response.text() + JSON.stringify([...response.headers])
    assert.ok(!output.includes(env.ELEVENLABS_API_KEY))
    assert.ok(!output.includes('private-provider-detail'))
  }
})
