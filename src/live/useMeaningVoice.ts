import {useCallback,useEffect,useRef,useState} from 'react'
import {useApp} from '../shared'
import {prayers as library} from '../shlokas/library'
import {prayers as live} from './prayers.js'

type Language='bn'|'hi'
type Session={
  id:string
  controller:AbortController
  source?:AudioBufferSourceNode
  utterance?:SpeechSynthesisUtterance
}

// No key or free-form text crosses the client API. Replay a recently heard cue
// from memory even if the phone loses its connection.
const recent=new Map<string,ArrayBuffer>()

export function useMeaningVoice(collection:'library'|'live',prayerId:string){
  const {t}=useApp()
  const current=useRef<Session|null>(null)
  const context=useRef<AudioContext|null>(null)
  const [active,setActive]=useState('')
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  const [provider,setProvider]=useState('')
  const enabled=useRef<boolean|undefined>(undefined)

  const stop=useCallback(()=>{
    const previous=current.current
    current.current=null
    if(previous){
      previous.controller.abort()
      if(previous.utterance)window.speechSynthesis?.cancel()
      if(previous.source){
        previous.source.onended=null
        previous.source.stop()
        previous.source.disconnect()
      }
    }
    setActive('')
    setLoading(false)
    setError('')
    setProvider('')
  },[])

  useEffect(()=>{
    const controller=new AbortController()
    fetch('/api/voice',{signal:controller.signal}).then(async result=>{
      if(!result.ok)return
      const settings=await result.json()
      if(!controller.signal.aborted)enabled.current=settings.enabled
    }).catch(()=>{})
    const hide=()=>{if(document.hidden)stop()}
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      controller.abort()
      document.removeEventListener('visibilitychange',hide)
      stop()
      void context.current?.close().catch(()=>{})
      context.current=null
    }
  },[stop,prayerId])

  async function play(line:number,lang:Language){
    const id=line+'-'+lang
    const toggleOff=current.current?.id===id
    stop()
    if(toggleOff)return
    const text=collection==='live'?live.find(p=>p.id===prayerId)?.lines[line]?.[lang]
      :library.find(p=>p.id===prayerId)?.lines[line]?.meaning[lang]
    if(!text)return
    const session:Session={id,controller:new AbortController()}
    current.current=session
    setLoading(true)
    setActive(id)
    const cacheKey=[collection,prayerId,id].join('.')
    const finish=()=>{if(current.current===session)stop()}
    const failed=()=>{
      if(current.current!==session)return
      stop()
      setError(t('Audio unavailable. Try again or enable a voice for this language on your device.',
        'ऑडियो उपलब्ध नहीं है। फिर कोशिश करें या डिवाइस में इस भाषा की आवाज़ चालू करें।',
        'অডিও পাওয়া যাচ্ছে না। আবার চেষ্টা করুন অথবা এই ভাষার ভয়েস চালু করুন।'))
    }
    function device(){
      if(current.current!==session)return
      const synth=window.speechSynthesis
      const match=synth?.getVoices().find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===lang)
      if(!match||!window.SpeechSynthesisUtterance)return failed()
      const utterance=new SpeechSynthesisUtterance(text)
      session.utterance=utterance
      utterance.lang=match.lang
      utterance.voice=match
      utterance.rate=.92
      utterance.onend=()=>{session.utterance=undefined;finish()}
      utterance.onerror=failed
      setLoading(false)
      setProvider(t('Device voice','डिवाइस की आवाज़','ডিভাইসের কণ্ঠ'))
      try{synth.speak(utterance)}catch{failed()}
    }
    let bytes=recent.get(cacheKey)
    if(!bytes&&enabled.current===false)return device()
    try{
      // Resume in the original tap, before waiting for speech synthesis.
      const AudioEngine=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
      if(!AudioEngine)return device()
      const audio=context.current??(context.current=new AudioEngine())
      const unlocked=audio.resume().then(()=>true,()=>false)
      if(!bytes){
        const response=await fetch('/api/voice',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({collection,prayerId,line,lang}),signal:session.controller.signal
        })
        if(current.current!==session)return
        if(!response.ok||!response.headers.get('content-type')?.startsWith('audio/'))return device()
        bytes=await response.arrayBuffer()
      }
      if(current.current!==session)return
      const decoded=await audio.decodeAudioData(bytes.slice(0))
      if(!await unlocked)return failed()
      if(current.current!==session)return
      if(recent.size>=24)recent.delete(recent.keys().next().value!)
      recent.set(cacheKey,bytes)
      const source=audio.createBufferSource()
      source.buffer=decoded
      source.connect(audio.destination)
      source.onended=()=>{source.disconnect();session.source=undefined;finish()}
      source.start()
      session.source=source
      setLoading(false)
      setProvider('ElevenLabs')
    }catch{
      if(current.current===session)device()
    }
  }
  return {play,stop,active,loading,error,provider}
}
