import {prayers as live} from '../src/live/prayers.js'
import {prayers as library} from '../src/shlokas/library.ts'

// Keep this public endpoint limited to known translations. No microphone data,
// visitor-supplied text, account information or voice IDs are forwarded.
// The owner can choose another voice available to their account without
// exposing arbitrary paid voices to public callers.
const defaultVoice='EXAVITQu4vr4xnSDxMaL'
const minute=[]
const cache=new Map()
let cachedBytes=0
const json=(status,error)=>Response.json({error},{status,headers:{'Cache-Control':'no-store'}})
const audio=bytes=>new Response(bytes,{headers:{
  'Content-Type':'audio/mpeg','X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=86400'
}})

async function parse(request){
  if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return
  if(!request.body || Number(request.headers.get('content-length'))>512)return
  const reader=request.body.getReader()
  const decoder=new TextDecoder()
  let size=0, raw=''
  while(true){
    const {value,done}=await reader.read()
    if(done)break
    size+=value.byteLength
    if(size>512){await reader.cancel();return}
    raw+=decoder.decode(value,{stream:true})
  }
  const input=JSON.parse(raw+decoder.decode())
  if(!input || Object.keys(input).length!==4)return
  const {collection,prayerId,line,lang}=input
  if(!['live','library'].includes(collection)||!['bn','hi'].includes(lang)||!Number.isInteger(line)||line<0)return
  const row=(collection==='live'?live:library).find(p=>p.id===prayerId)?.lines[line]
  if(!row)return
  return {lang,text:collection==='live'?row[lang]:row.meaning[lang]}
}

function allow(ip){
  const now=Date.now()
  while(minute.length&&minute[0].time<=now-60000)minute.shift()
  if(minute.length>=36||minute.filter(call=>call.ip===ip).length>=12)return false
  minute.push({time:now,ip})
  return true
}

export async function voice(request,env={},send=fetch){
  const key=env.ELEVENLABS_API_KEY?.trim()
  if(request.method==='GET')return Response.json({enabled:!!key},{headers:{'Cache-Control':'no-store'}})
  if(request.method!=='POST')return json(405,'method')
  if(request.headers.get('origin')!==new URL(request.url).origin)return json(403,'origin')
  let cue
  try{cue=await parse(request)}catch{}
  if(!cue?.text)return json(400,'invalid_line')
  if(!key)return json(503,'not_configured')
  const voiceId=env.ELEVENLABS_VOICE_ID?.trim()||defaultVoice
  if(!/^[a-zA-Z0-9_-]{8,64}$/.test(voiceId))return json(503,'voice_not_configured')
  const {text,lang}=cue
  const id=voiceId+'|'+lang+'|'+text
  const hit=cache.get(id)
  if(hit)return audio(hit)
  if(!allow(request.headers.get('CF-Connecting-IP')||'shared'))return json(429,'slow_down')
  try{
    const endpoint='https://api.elevenlabs.io/v1/text-to-speech/'+voiceId+'?output_format=mp3_44100_128'
    const result=await send(endpoint,{
      method:'POST',redirect:'manual',signal:AbortSignal.timeout(20000),
      headers:{'Content-Type':'application/json','Accept':'audio/mpeg','xi-api-key':key},
      body:JSON.stringify({text,model_id:'eleven_v3',language_code:lang}),
    })
    if(result.status===429)return json(429,'slow_down')
    if(!result.ok||!result.headers.get('content-type')?.startsWith('audio/')||
       Number(result.headers.get('content-length'))>1024*1024)return json(502,'voice_unavailable')
    const bytes=await result.arrayBuffer()
    if(!bytes.byteLength||bytes.byteLength>1024*1024)return json(502,'invalid_audio')
    // Cache only generated audio for the fixed catalog, bounded per worker.
    if(!cache.has(id)){
      while(cachedBytes+bytes.byteLength>8*1024*1024){
        const oldest=cache.keys().next().value
        cachedBytes-=cache.get(oldest).byteLength
        cache.delete(oldest)
      }
      cache.set(id,bytes)
      cachedBytes+=bytes.byteLength
    }
    return audio(bytes)
  }catch{return json(502,'voice_unavailable')}
}
