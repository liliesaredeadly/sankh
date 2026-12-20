import test from 'node:test'
import assert from 'node:assert/strict'
import {createExplorer} from '../server/explore.mjs'
import {byId} from '../src/live/catalog.ts'

const env = {GEMINI_API_KEY:'test-only', GEMINI_MODEL:'gemini-test-model'}
const query = {query:'गायत्री मंत्र का अर्थ क्या है?',lang:'hi'}
const match = {id:'gayatri',language:'hi',explanation:'यह मंत्र हमारी बुद्धि को सही दिशा देने की प्रार्थना है।'}

function ask(send,body=query) {
  return createExplorer()(new Request('https://example.test/api/explore-shlokas', {
    method:'POST',headers:{Origin:'https://example.test','Content-Type':'application/json'},
    body:JSON.stringify(body),
  }), env, send)
}

function candidate(matches, finishReason='STOP') {
  const parts = [{thought:true,text:'Internal only'}, {text:JSON.stringify({status:'matched',matches})}]
  return {candidates:[{finishReason,content:{role:'model',parts}}]}
}

test('discovery uses the configured Gemini model and returns only the localized answer', async () => {
  let request
  const result = await ask(async (url,options) => {
    request = {url,options}
    return Response.json(candidate([match]))
  })
  assert.equal(result.status, 200)
  assert.deepEqual(await result.json(), {status:'matched',matches:[match]})
  assert.match(request.url, /\/models\/gemini-test-model:generateContent$/)
  assert.equal(new Headers(request.options.headers).get('x-goog-api-key'), env.GEMINI_API_KEY)
  const body = JSON.parse(request.options.body)
  assert.deepEqual(JSON.parse(body.contents[0].parts[0].text), {query:query.query,ui_language:query.lang})
  assert.equal(body.generationConfig.responseMimeType, 'application/json')
  assert.equal(body.generationConfig.responseJsonSchema.properties.matches.maxItems, 3)
  assert.deepEqual(body.generationConfig.responseJsonSchema.properties.matches.items.properties.id.enum,[...byId.keys()])
})

test('a precise Gita reference starts at its first line and cannot be replaced by another text',async()=>{
  const input={query:'Explain Bhagavad Gita १८.६६ in Tamil',lang:'en'}
  const id='gita-chapter-18'
  const tamil={id,verse:66,language:'ta',explanation:'சரணடைதலின் பொருள்'}
  const result=await ask(async()=>Response.json(candidate([tamil])),input)
  const {matches}=await result.json()
  const {line}=matches[0]
  assert.equal(matches[0].id,id)
  assert.equal(byId.get(id).lines[line-1].verse,66)
  assert.notEqual(byId.get(id).lines[line-2].verse,66)
  const wrong=await ask(async()=>Response.json(candidate([{...tamil,id:'gayatri'}])),input)
  assert.equal(wrong.status,502)
  const wrongVerse=await ask(async()=>Response.json(candidate([{...tamil,verse:65}])),input)
  assert.equal(wrongVerse.status,502)
})

test('a language selection overrides auto-detection and constrains both result types',async()=>{
  const prompt={query:'Explain Gayatri in Tamil',lang:'en'}
  let request
  const send=async (_url,options)=>{
    request=JSON.parse(options.body)
    return Response.json(candidate([match]))
  }
  assert.equal((await ask(send,prompt)).status,502)
  const fields=request.generationConfig.responseJsonSchema.properties
  assert.deepEqual(fields.matches.items.properties.language.enum,['ta'])
  assert.deepEqual(fields.study.properties.language.enum,['ta'])
  assert.equal((await ask(send,{...prompt,replyLanguage:'hi'})).status,200)
  assert.equal(JSON.parse(request.contents[0].parts[0].text).reply_language,'hi')
  assert.equal((await ask(()=>assert.fail(),{...prompt,replyLanguage:'x'})).status,400)
  await ask(send,{query:'Gayatri in Tamil tradition',lang:'en'})
  assert.equal(JSON.parse(request.contents[0].parts[0].text).reply_language,undefined)
})

test('two verses in one chapter remain distinct for a comparison',async()=>{
  const id='gita-chapter-18'
  const rows=[65,66].map(verse=>({...match,id,verse}))
  const response=await ask(async()=>Response.json(candidate(rows)),{query:'Compare Gita 18.65 and 18.66',lang:'en'})
  const {matches}=await response.json()
  assert.deepEqual(matches.map(m=>byId.get(m.id).lines[m.line-1].verse),[65,66])
})

test('a regional version can include a distinct tradition note with original source lines supplied locally',async()=>{
  const row={id:'tiruppavai-1',language:'ta',explanation:'தோழிகளை அழைக்கிறார்.',tradition:'ஸ்ரீவைஷ்ணவ மரபு'}
  const response=await ask(async()=>Response.json(candidate([{...row,source:'https://example.invalid'}])),
    {query:'மார்கழித் திங்கள்',lang:'ta'})
  assert.deepEqual(await response.json(),{status:'matched',matches:[{...row,line:1}]})
})

test('outside studies accept long multiline input without accepting invented source links',async()=>{
  const study={
    title:'Shiva Tandava Stotram',language:'en',sourceLanguage:'sa',searchTitle:'शिवताण्डवस्तोत्रम्',
    explanation:'The compound describes flowing water.\nIt evokes Shiva’s matted hair.',
    tradition:'Shaiva imagery',passage:'जटाटवीगलज्जलप्रवाहपावितस्थले',roman:'',
  }
  const input={query:('जटाटवीगलज्जलप्रवाहपावितस्थले\n').repeat(100)+'Explain in English',lang:'en'}
  const answer={status:'study',matches:[],study}
  let request
  const send=async (_url,options)=>{
    request=JSON.parse(options.body)
    const payload=candidate([])
    payload.candidates[0].content.parts[1].text=JSON.stringify(answer)
    return Response.json(payload)
  }
  const response=await ask(send,input)
  assert.deepEqual(await response.json(),answer)
  assert.equal(JSON.parse(request.contents[0].parts[0].text).query,input.query)
  assert.ok(!request.systemInstruction.parts[0].text.includes(input.query))
  for(const bad of ['https://example.invalid','<b>text</b>',env.GEMINI_API_KEY]){
    answer.study={...study,explanation:bad}
    assert.equal((await ask(send,input)).status,502)
  }
  assert.equal((await ask(()=>assert.fail(),{...input,query:'क'.repeat(12001)})).status,400)
})

test('discovery rejects unknown or duplicate IDs and incomplete or blocked answers', async () => {
  for (const payload of [
    candidate([{...match,id:'not-in-the-library'}]), candidate([match,match]),
    candidate([match],'MAX_TOKENS'), candidate([match],'SAFETY'),
    {promptFeedback:{blockReason:'SAFETY'}},
  ]) {
    const result = await ask(async () => Response.json(payload))
    assert.equal(result.status, 502)
    assert.deepEqual(await result.json(), {error:'unverified_response'})
  }
})

test('discovery preserves provider throttling without returning the provider error body', async () => {
  const result = await ask(async () => Response.json({error:'upstream details'}, {status:429}))
  assert.equal(result.status, 429)
  assert.deepEqual(await result.json(), {error:'rate_limited'})
})
