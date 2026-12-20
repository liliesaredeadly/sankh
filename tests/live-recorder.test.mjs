import test from 'node:test'
import assert from 'node:assert/strict'
import {Listener} from '../src/live/listener.js'

const heard = transcript => ({
  status:'uncertain', transcript, language:'hi', title:'', explanation:'अर्थ', tradition:'',
})

async function recorder(t) {
  const calls=[], discoveries=[], transcripts=[]
  let processor, language='hi', stopped=0
  const track={stop(){stopped++}}
  const stream={getTracks:()=>[track],getAudioTracks:()=>[track]}
  const node=()=>({connect(){},disconnect(){}})
  class AudioContext {
    sampleRate=16000
    async resume(){}
    async close(){}
    createMediaStreamSource(){return node()}
    createScriptProcessor(){return processor=node()}
  }
  class FileReader {
    async readAsDataURL(blob){
      this.result='data:'+blob.type+';base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64')
      this.onload()
    }
  }
  const globals={
    window:Object.assign(new EventTarget(),{AudioContext}),
    navigator:{mediaDevices:{getUserMedia:async()=>stream}},
    FileReader,
    fetch:async (url,{body,signal})=>{
      const reply=Promise.withResolvers()
      calls.push({url,body:JSON.parse(body),signal,answer:data=>reply.resolve(Response.json(data))})
      return reply.promise
    },
  }
  const originals=new Map()
  for(const [key,value] of Object.entries(globals)){
    originals.set(key,Object.getOwnPropertyDescriptor(globalThis,key))
    Object.defineProperty(globalThis,key,{value,configurable:true})
  }
  const mic=new Listener({
    getLanguage:()=>language,
    onDiscovery:result=>discoveries.push(result),
    onTranscript:text=>transcripts.push(text),
  })
  t.after(async()=>{
    mic.stop()
    for(const call of calls)call.answer({})
    await tick()
    for(const [key,old] of originals){
      if(old)Object.defineProperty(globalThis,key,old)
      else delete globalThis[key]
    }
  })
  await mic.start('discover','gemini')
  async function clip(seconds=5,level=.1){
    const samples=new Float32Array(16000*seconds).fill(level)
    processor.onaudioprocess({inputBuffer:{getChannelData:()=>samples}})
    await tick()
    return calls.at(-1)
  }
  return {mic,calls,discoveries,transcripts,clip,setLanguage:code=>{language=code},stopped:()=>stopped}
}

const tick=()=>new Promise(resolve=>setImmediate(resolve))

test('discovery carries only the last two transcripts and reads the current meaning language',async t=>{
  const r=await recorder(t)
  for(const word of ['one','two','three']){
    const call=await r.clip()
    call.answer(heard(word))
    await tick()
  }
  r.setLanguage('ta')
  const last=await r.clip()
  assert.equal(last.url,'/api/listen')
  assert.equal(last.body.prayerId,'discover')
  assert.equal(last.body.lang,'ta')
  assert.equal(Buffer.from(last.body.audio,'base64').length,160044)
  assert.deepEqual(r.calls.map(c=>c.body.previous),[undefined,'one','one two','two three'])
  assert.deepEqual(r.discoveries.map(item=>item.transcript),['one','two','three'])
})

test('silence sends no audio and prevents an outstanding reply from restoring old context',async t=>{
  const r=await recorder(t)
  const pending=await r.clip()
  await r.clip(5,0)
  pending.answer(heard('old words'))
  await tick()
  const next=await r.clip()
  assert.equal(r.calls.length,2)
  assert.equal(next.body.previous,undefined)
})

test('locking a match ignores late discovery results and starts shorter transcript-only clips',async t=>{
  const r=await recorder(t)
  const pending=await r.clip()
  r.mic.followSelected()
  assert.ok(pending.signal.aborted)
  pending.answer(heard('late'))
  await tick()
  const following=await r.clip(3)
  assert.equal(following.body.prayerId,'identify')
  assert.equal(following.body.lang,undefined)
  assert.equal(following.body.previous,undefined)
  assert.equal(Buffer.from(following.body.audio,'base64').length,96044)
  following.answer({transcript:'a new line'})
  await tick()
  assert.deepEqual(r.discoveries,[])
  assert.deepEqual(r.transcripts,['a new line'])
  assert.equal(r.stopped(),0)
})

test('pause releases the microphone, discards queued audio and ignores a late answer',async t=>{
  const r=await recorder(t)
  const pending=await r.clip()
  await r.clip()
  r.mic.pause()
  assert.equal(r.stopped(),1)
  assert.ok(pending.signal.aborted)
  pending.answer(heard('late'))
  await tick()
  assert.equal(r.calls.length,1)
  assert.deepEqual(r.discoveries,[])
  await r.mic.start('discover','gemini')
  assert.equal((await r.clip()).body.previous,undefined)
})
