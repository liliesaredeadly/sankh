import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog, byId} from '../src/live/catalog.ts'
import {prayers} from '../src/shlokas/library.ts'
import {findChants,identify} from '../src/live/find.ts'
import {parseText, personalChant} from '../src/live/personal.ts'
import {api} from '../src/live/api.js'
import {voice} from '../server/voice.mjs'

test('all readings are followable and sourced, including the original short prayers',()=>{
  assert.equal(catalog.length,byId.size)
  for(const prayer of prayers){
    const live=byId.get(prayer.id)
    assert.deepEqual(live.lines.map(row=>row.sa),prayer.lines.map(l=>l.sa))
  }
  for(const p of catalog){
    assert.ok(p.lines.length&&p.note&&p.tradition&&p.sourceName,p.id)
    assert.equal(new URL(p.source).protocol,'https:')
    for(const cue of p.lines)assert.ok(cue.sa&&cue.roman&&cue.en,p.id)
  }
})

test('text, native digits and phonetic searches jump into the right Gita chapter',()=>{
  for(const query of ['18.66','Gita 18:66','गीता १८.६६','গীতা ১৮.৬৬','sarva dharman parityajya']){
    const [{prayer,index}]=findChants(catalog,query)
    assert.equal(prayer.id,'gita-chapter-18')
    assert.equal(prayer.lines[index].verse,66)
  }
  assert.deepEqual(findChants(catalog,'19.99'),[])
  assert.equal(findChants(catalog,'গায়ত্রী')[0].prayer.id,'gayatri')
  assert.equal(findChants(catalog,'Madhurashtakam')[0].prayer.id,'madhurashtakam')
  assert.equal(findChants(catalog,'surya koti sama prabha')[0].index,1)
  assert.equal(findChants(catalog,'nirvighnam kuru me deva')[0].index,2)
  assert.deepEqual(findChants(catalog,'ॐ भूर्भुवः स्वः').map(hit=>hit.prayer.id),['gayatri'])
})

test('identify only distinctive passages and retain alternate recitations',()=>{
  assert.deepEqual(identify(catalog,'Om'),[])
  assert.deepEqual(identify(catalog,'could you switch on the kitchen light'),[])
  assert.deepEqual(identify(catalog,'धर्मक्षेत्रे कुरुक्षेत्रे').map(h=>h.prayer.id),['gita-chapter-1'])
  assert.deepEqual(identify(catalog,'भर्गो देवस्य धीमहि').map(h=>h.prayer.id).sort(),['gayatri','savitr-3-62-10'])
  assert.deepEqual(identify(catalog,'hare rama hare rama').map(h=>h.prayer.id).sort(),['hare-krishna','hare-rama'])
  assert.equal(byId.get('hare-krishna').lines[1].sa,byId.get('hare-rama').lines[0].sa)
  assert.ok(identify(catalog,'chidananda roopah shivoham shivoham').length>1)
})

test('a personal version preserves script, order, repeats and optional notes',()=>{
  const body='हृदय में शांति :: Peace\nঅন্তরে শান্তি\nहृदय में शांति :: Peace'
  const p=personalChant({title:'Evening',tradition:'Home',body,locale:'bn-IN',id:'personal-a'})
  assert.equal(p.lines.length,3)
  assert.deepEqual(p.lines[0],p.lines[2])
  assert.equal(p.lines[0].gloss,'Peace')
  assert.equal(findChants([p],'অন্তরে')[0].index,1)
  assert.equal(parseText('तत्सवितुर्वरेण्यं । भर्गो देवस्य धीमहि ॥').length,2)
  for(const text of ['',':: only a note','a'.repeat(401),'line\n'.repeat(501)])assert.deepEqual(parseText(text),[])
})

const origin='https://sankh.example'
function post(path,payload){
  return new Request(origin+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(payload)})
}
function listen(id,answer,inspect=()=>{}){
  const wav=Buffer.alloc(8044)
  wav.write('RIFF')
  wav.writeUInt32LE(8036,4)
  wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16)
  wav.writeUInt16LE(1,20)
  wav.writeUInt16LE(1,22)
  wav.writeUInt32LE(16000,24)
  wav.writeUInt32LE(32000,28)
  wav.writeUInt16LE(2,32)
  wav.writeUInt16LE(16,34)
  wav.write('data',36)
  wav.writeUInt32LE(8000,40)
  return api(post('/api/listen',{audio:wav.toString('base64'),mimeType:'audio/wav',prayerId:id}),{GEMINI_API_KEY:'test-only'},async(_,options)=>{
    inspect(JSON.parse(options.body))
    return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(answer)}]}}]})
  })
}
test('cloud matching permits later indices and rejects indices outside this particular chant',async()=>{
  const id='nirvana-shatkam'
  const end=byId.get(id).lines.length-1
  const response=await listen(id,{index:end},body=>assert.equal(body.generationConfig.responseJsonSchema.properties.index.maximum,end))
  assert.deepEqual(await response.json(),{index:end})
  assert.equal((await listen(id,{index:end+1})).status,502)
  assert.equal((await listen('personal-abc',{index:0})).status,400)
  assert.equal((await voice(post('/api/voice',{collection:'live',prayerId:'personal-abc',lang:'bn',line:0}),{})).status,400)
})
test('identification accepts only a bounded transcript, never a generated verse or index',async()=>{
  const transcript='सर्वधर्मान्परित्यज्य'
  assert.deepEqual(await (await listen('identify',{transcript})).json(),{transcript})
  for(const item of [{index:1},{transcript:'x'.repeat(241)},{transcript:'test-only'}]){
    assert.equal((await listen('identify',item)).status,502)
  }
})
