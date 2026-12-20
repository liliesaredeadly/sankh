import assert from 'node:assert/strict'
import test from 'node:test'
import {api} from '../src/live/api.js'
import {langCodes} from '../src/languages.ts'

const origin = 'https://example.test'
const env = {GEMINI_API_KEY:'test-only-secret',GEMINI_MODEL:'gemini-test-audio'}
const wav = Buffer.alloc(8044)
wav.write('RIFF')
wav.writeUInt32LE(wav.length-8,4)
wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16)
wav.writeUInt16LE(1,20)
wav.writeUInt16LE(1,22)
wav.writeUInt32LE(16000,24)
wav.writeUInt32LE(32000,28)
wav.writeUInt16LE(2,32)
wav.writeUInt16LE(16,34)
wav.write('data',36)
wav.writeUInt32LE(wav.length-44,40)
const clip = {prayerId:'discover',audio:wav.toString('base64'),mimeType:'audio/wav',lang:'hi'}
const heard = {
  status:'identified',transcript:'ମୋ ଆଖିର ତାରା',language:'hi',title:'एक भजन',
  explanation:'यहाँ प्रिय को आँखों का तारा कहा गया है।',tradition:'',
}

function discover(changes,send,client='test') {
  return api(new Request(origin+'/api/listen',{
    method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':client},
    body:JSON.stringify({...clip,...changes}),
  }),env,send)
}

function provider(result,finishReason='STOP') {
  const parts = [{thought:true,text:'internal'},{text:JSON.stringify(result)}]
  return async () => Response.json({candidates:[{finishReason,content:{parts}}]})
}

test('discovery sends only the current clip and bounded prior context, never a fixed reading list',async () => {
  const previous = 'ଆହେ ପ୍ରଭୁ'
  let sent
  const response = await discover({previous},async (url,options) => {
    sent = {url,options,body:JSON.parse(options.body)}
    return provider(heard)()
  })
  assert.equal(response.status,200)
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.deepEqual(await response.json(),heard)
  assert.match(sent.url,/\/models\/gemini-test-audio:generateContent$/)
  assert.equal(sent.options.headers['x-goog-api-key'],env.GEMINI_API_KEY)
  assert.ok(!sent.url.includes(env.GEMINI_API_KEY) && !sent.options.body.includes(env.GEMINI_API_KEY))
  assert.equal(sent.options.redirect,'manual')
  const system = sent.body.systemInstruction.parts[0].text
  assert.match(system,/Hindi/)
  assert.ok(!system.includes(previous))
  assert.doesNotMatch(system,/gita-chapter|vakratunda|Gayatri/)
  const [context,media] = sent.body.contents[0].parts
  assert.deepEqual(JSON.parse(context.text),{previous})
  assert.deepEqual(media.inlineData,{mimeType:clip.mimeType,data:clip.audio})
  assert.deepEqual(sent.body.generationConfig.responseJsonSchema.properties.language.enum,['hi'])
})

test('uncertain words retain a meaning without a guessed title, and silence never exposes speech',async () => {
  const uncertain = await discover({},provider({...heard,status:'uncertain'}))
  assert.deepEqual(await uncertain.json(),{...heard,status:'uncertain',title:''})
  for (const lang of langCodes) {
    const response = await discover({lang},provider({...heard,status:'none',language:lang}),lang)
    assert.deepEqual(await response.json(),{status:'none',transcript:'',title:'',explanation:'',tradition:'',language:lang})
  }
})

test('unsupported language, bad audio and invalid context stay local',async () => {
  let calls = 0
  for (const input of [
    {lang:undefined},{lang:'toString'},{lang:'xx'},{previous:null},{previous:'x'.repeat(481)},
    {previous:'bad\u0000text'},{previous:'https://example.test/'},{audio:'AAAA'},{history:'private'},
  ]) {
    const result = await discover(input,async () => {calls++})
    assert.equal(result.status,400)
  }
  assert.equal(calls,0)
  assert.equal((await discover({previous:'x'.repeat(480)},provider(heard))).status,200)
})

test('unsafe or incomplete model answers fail closed without returning upstream details',async () => {
  for (const change of [
    {transcript:'x'.repeat(241)},{transcript:''},{status:'matched'},{language:'en'},
    {title:''},{explanation:null},{tradition:env.GEMINI_API_KEY},{title:'<b>title</b>'},
    {explanation:'More at https://example.test/'},{transcript:'example.com'},{additional:'extra'},
  ]) {
    const bad = await discover({},provider({...heard,...change}),'invalid')
    assert.equal(bad.status,502)
    assert.deepEqual(await bad.json(),{error:'bad_result'})
  }
  assert.equal((await discover({},provider(heard,'MAX_TOKENS'))).status,502)
  const rate = await discover({},async () => new Response(env.GEMINI_API_KEY,{status:429}))
  assert.equal(rate.status,429)
  assert.deepEqual(await rate.json(),{error:'rate_limited'})
})

test('discovery times out after 16 seconds and respects the existing per-client quota',async t => {
  t.mock.timers.enable({apis:['setTimeout']})
  const timeout = await discover({},async (_,options) => {
    t.mock.timers.tick(16_000)
    options.signal.throwIfAborted()
    return provider(heard)()
  },'limited')
  assert.equal(timeout.status,504)
  t.mock.timers.reset()
  for (let i=1;i<24;i++) {
    assert.equal((await discover({},provider(heard),'limited')).status,200)
  }
  const limited = await discover({},provider(heard),'limited')
  assert.equal(limited.status,429)
  assert.deepEqual(await limited.json(),{error:'rate_limited'})
})
