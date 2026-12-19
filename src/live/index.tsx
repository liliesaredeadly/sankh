import {useEffect, useRef, useState} from 'react'
import {Link, useSearchParams} from 'react-router-dom'
import {ArrowLeft, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, List, LoaderCircle, Mic, Pause, Search, Square, Volume2, X} from 'lucide-react'
import {useApp} from '../shared'
import {Listener, type Engine, type Phase} from './listener.js'
import {matchLine} from './match.js'
import {prayers} from './prayers.js'
import {useMeaningVoice} from './useMeaningVoice'
import './live.css'

type Prayer = typeof prayers[number]
const compact=(s:string)=>s.normalize('NFC').toLowerCase().replace(/[\s-]/gu,'')
const pad=(n:number)=>String(n).padStart(2,'0')

export function Live(){
  const [params,setParams]=useSearchParams()
  const prayer=prayers.find(p=>p.id===params.get('prayer'))||prayers[0]
  return <LiveReader prayer={prayer} select={p=>setParams({prayer:p.id},{replace:true})}/>
}

function LiveReader({prayer,select}:{prayer:Prayer,select:(p:Prayer)=>void}){
  const {t}=useApp()
  const [query,setQuery]=useState(prayer.title)
  const [open,setOpen]=useState(false)
  const [active,setActive]=useState(0)
  const [index,setIndex]=useState(0)
  const [matched,setMatched]=useState(false)
  const [engine,setEngine]=useState<Engine>('gemini')
  const [available,setAvailable]=useState(true)
  const [state,setState]=useState<Phase>('idle')
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [all,setAll]=useState(false)
  const search=useRef<HTMLInputElement>(null)
  const ring=useRef<HTMLDivElement>(null)
  const cursor=useRef(-1)
  const listener=useRef<Listener|null>(null)
  const selected=useRef(prayer)
  const line=prayer.lines[index]
  const playback=useMeaningVoice('live',prayer.id)
  const stopVoice=playback.stop
  useEffect(()=>{stopVoice()},[index,all,stopVoice])
  const listening=state==='listening'
  const starting=state==='starting'
  const paused=state==='paused'
  const results=prayers.filter(p=>query===prayer.title||[p.title,p.deity,...p.aliases].some(name=>compact(name).includes(compact(query))))

  useEffect(()=>{
    function follow(i:number){
      if(i<0||!selected.current.lines[i])return
      cursor.current=i
      setMatched(true)
      setIndex(i)
      setMessage('')
    }
    const mic=new Listener({
      onLevel:v=>ring.current?.style.setProperty('--level',v.toFixed(2)),
      onState:phase=>{
        setState(phase)
        setMessage('')
        if(phase==='idle'){cursor.current=-1;setMatched(false)}
      },
      onError:setError,
      onNotice:setMessage,
      onLine:follow,
      onTranscript:text=>follow(matchLine(text,selected.current.lines,cursor.current).index)
    })
    listener.current=mic
    const controller=new AbortController()
    fetch('/api/status',{signal:controller.signal}).then(r=>r.json()).then(result=>{
      if(!result.assistant&&!controller.signal.aborted){
        mic.stop()
        setAvailable(false)
        setEngine('browser')
      }
    }).catch(()=>{})
    return ()=>{
      controller.abort()
      mic.stop()
      listener.current=null
    }
  },[])

  useEffect(()=>{
    if(selected.current.id===prayer.id)return
    listener.current?.stop()
    selected.current=prayer
    setQuery(prayer.title)
    setIndex(0)
    setError('')
  },[prayer])

  useEffect(()=>{
    if(!listening&&!starting)return
    const hide=()=>{if(document.hidden)listener.current?.pause()}
    document.addEventListener('visibilitychange',hide)
    return ()=>document.removeEventListener('visibilitychange',hide)
  },[listening,starting])

  function go(i:number){
    setMatched(false)
    setIndex((i+prayer.lines.length)%prayer.lines.length)
    setAll(false)
  }
  useEffect(()=>{
    function keyboard(e:KeyboardEvent){
      if(e.target===search.current||e.ctrlKey||e.metaKey||e.altKey)return
      if(e.key==='ArrowLeft')go(index-1)
      if(e.key==='ArrowRight')go(index+1)
      if(e.key==='Escape'){listener.current?.stop();stopVoice()}
    }
    window.addEventListener('keydown',keyboard)
    return ()=>window.removeEventListener('keydown',keyboard)
  },[index,stopVoice])

  function choose(p:Prayer){
    search.current?.blur()
    setOpen(false)
    setQuery(p.title)
    if(p.id!==selected.current.id){
      listener.current?.stop()
      selected.current=p
      setIndex(0)
      setError('')
      select(p)
    }
  }
  function toggle(){
    stopVoice()
    setError('')
    if(listening)listener.current?.pause()
    else if(starting)listener.current?.stop()
    else {
      if(open&&query.trim()&&query!==prayer.title&&!results.length){
        setError(t('Select a listed prayer first.','पहले सूची में से श्लोक चुनें।','আগে তালিকা থেকে একটি শ্লোক বেছে নিন।'))
        return
      }
      const target=open&&query.trim()&&query!==prayer.title?results[active]:prayer
      if(open)choose(target)
      void listener.current?.start(target.id,engine)
    }
  }
  function meaning(code:'bn'|'hi'){
    const current=playback.active===index+'-'+code
    const language=code==='bn'?t('Bengali','बांग्ला','বাংলা'):t('Hindi','हिन्दी','হিন্দি')
    const label=current?t('Stop playback','आवाज़ बंद करें','শোনা বন্ধ করুন'):
      code==='bn'?t('Play Bengali meaning','बांग्ला अर्थ सुनें','বাংলা অর্থ শুনুন'):
        t('Play Hindi meaning','हिन्दी अर्थ सुनें','হিন্দি অর্থ শুনুন')
    return <div>
      <h3><button type="button" className="lv-voice" aria-label={label} title={label} aria-pressed={current}
        onClick={()=>{
          if(listening||starting)listener.current?.pause()
          setError('')
          void playback.play(index,code)
        }}>
        {current?(playback.loading?<LoaderCircle className="lv-loading" size={16}/>:<Square size={13} fill="currentColor"/>):<Volume2 size={17}/>}
        {language}
      </button></h3>
      <p id={'live-'+code} lang={code}>{line[code]}</p>
    </div>
  }
  const action=starting?t('Cancel','रद्द करें','বাতিল'):listening?t('Pause listening','रोकें','বিরতি'):
    paused?t('Resume listening','फिर सुनें','আবার শুনুন'):t('Start listening','सुनना शुरू करें','শোনা শুরু করুন')
  const status=error||(starting?t('Allow microphone access…','माइक की अनुमति दें…','মাইকের অনুমতি দিন…'):
    paused?t('Microphone paused','माइक बंद है','মাইক বন্ধ আছে'):
    listening?(message||t('Listening for a line…','श्लोक सुन रहे हैं…','শ্লোক শুনছি…')):
    t('Chant one line at a time','एक बार में एक पंक्ति बोलें','একবারে একটি পঙ্‌ক্তি বলুন'))

  return <div className="live-page">
    <div className="lv-heading">
      <Link to="/shlokas"><ArrowLeft size={18}/>{t('Shlokas','श्लोक','শ্লোক')}</Link>
      <h1>{t('Live Shloka','लाइव श्लोक','লাইভ শ্লোক')}</h1>
    </div>
    <div className="lv-grid">
      <div className="lv-console">
        <div className="lv-picker">
          <div className="lv-input">
            <Search size={18}/>
            <input id="live-query" ref={search} value={query} autoComplete="off" role="combobox" aria-controls="live-options"
              aria-expanded={open} aria-label={t('Shloka name','श्लोक का नाम','শ্লোকের নাম')}
              aria-activedescendant={open&&results[active]?'lv-option-'+active:undefined}
              onFocus={e=>{e.target.select();setOpen(true);setActive(Math.max(0,results.findIndex(p=>p.id===prayer.id)))}}
              onClick={()=>setOpen(true)}
              onBlur={e=>{
                if(e.relatedTarget instanceof HTMLElement&&e.relatedTarget.closest('.lv-action'))return
                setOpen(false)
                setQuery(prayer.title)
              }}
              onChange={e=>{setQuery(e.target.value);setOpen(true);setActive(0)}}
              onKeyDown={e=>{
                if(e.nativeEvent.isComposing)return
                if(e.key==='Escape'){setOpen(false);setQuery(prayer.title)}
                if(e.key==='Enter'&&open&&results[active])choose(results[active])
                if(e.key==='ArrowDown'||e.key==='ArrowUp'){
                  e.preventDefault();setOpen(true)
                  if(results.length)setActive((active+results.length+(e.key==='ArrowDown'?1:-1))%results.length)
                }
              }}/>
            <button aria-label={t('Show shlokas','श्लोक देखें','শ্লোক দেখুন')} onPointerDown={e=>e.preventDefault()}
              onClick={()=>{if(open){setOpen(false);search.current?.blur()}else search.current?.focus()}}><ChevronDown size={18}/></button>
          </div>
          {open&&<div className="lv-options" role="listbox" id="live-options">
            {results.map((p,i)=><button id={'lv-option-'+i} key={p.id} role="option" aria-selected={i===active}
              onPointerDown={e=>e.preventDefault()} onClick={()=>choose(p)}>{p.title}{p.id===prayer.id&&<Check size={16}/>}</button>)}
            {!results.length&&<p>{t('Try Ganesh, Gayatri or Shiva.','गणेश, गायत्री या शिव खोजें।','গণেশ, গায়ত্রী বা শিব খুঁজুন।')}</p>}
          </div>}
        </div>
        <div className={'lv-action'+(listening?' active':'')}>
          <div className="lv-ring" ref={ring}>
            <svg viewBox="-150 -150 300 300" aria-hidden="true">
              <circle r="142" strokeDasharray="1 5"/><circle r="130"/><circle r="124"/>
              {Array.from({length:16},(_,n)=><g key={n} transform={'rotate('+n*22.5+')'}>
                <path d="M0-64Q-37-97 0-140Q37-97 0-64ZM0-80Q-19-99 0-120Q19-99 0-80Z"/>
                <path d="M0-91V-111"/><circle cy="-128" r="2"/>
              </g>)}
              <circle r="72"/><circle r="65" strokeDasharray="1 4"/>
            </svg>
            <button id="live-mic" onPointerDown={e=>e.preventDefault()} onClick={toggle} aria-label={action}>
              {listening?<Pause/>:starting?<X/>:<Mic/>}
            </button>
          </div>
          <div className="lv-status">
            <button onPointerDown={e=>e.preventDefault()} onClick={toggle}>{action}</button>
            <p role="status" className={error?'warn':''}>{status}</p>
          </div>
          {(paused||listening)&&<button className="lv-stop" aria-label={t('Stop','बंद करें','থামুন')} onClick={()=>listener.current?.stop()}><Square size={15} fill="currentColor"/></button>}
        </div>
        <div className="lv-service">
          <div className="lv-engines">
            {(['gemini','browser'] as const).map(id=><button key={id} disabled={id==='gemini'&&!available} aria-pressed={engine===id}
              onClick={()=>{if(id!==engine){listener.current?.stop();setEngine(id);setError('')}}}>
              {id==='gemini'?'Gemini AI':t('Browser','ब्राउज़र','ব্রাউজার')}</button>)}
          </div>
          <p>{engine==='gemini'?t('Sends 3-second audio clips to Gemini.','3 सेकंड की आवाज़ Gemini को भेजी जाती है।','৩ সেকেন্ডের অডিও Gemini-তে পাঠানো হয়।'):
            t('Uses your browser’s speech service.','ब्राउज़र की वॉइस सेवा का उपयोग होगा।','ব্রাউজারের ভয়েস পরিষেবা ব্যবহার করা হয়।')}</p>
        </div>
      </div>
      <section className="lv-reader panel">
        <div className="lv-bar">
          <span>{t('Line','पंक्ति','পঙ্‌ক্তি')} {pad(index+1)} / {pad(prayer.lines.length)}</span>
          <div aria-hidden="true">{prayer.lines.map((item,i)=><i key={item.sa} className={i<=index?'done':''}/>)}</div>
          <button aria-expanded={all} onClick={()=>setAll(!all)}>{all?<X size={17}/>:<List size={17}/>}{all?t('Close','बंद करें','বন্ধ করুন'):t('All lines','सभी पंक्तियाँ','সব পঙ্‌ক্তি')}</button>
        </div>
        {all?<div className="lv-list">{prayer.lines.map((row,i)=><button key={row.sa} aria-current={i===index} onClick={()=>go(i)}>
          <strong lang="sa">{row.sa}</strong><em>{row.roman}</em><span lang="bn">{row.bn}</span><span lang="hi">{row.hi}</span>
        </button>)}</div>:
        <div className="lv-caption" aria-live="polite" aria-atomic="true" key={index}>
          <div><h2 lang="sa" id="live-sa">{line.sa}</h2><em>{line.roman}</em></div>
          <div className="lv-divider" aria-hidden="true">✦</div>
          {meaning('bn')}
          {meaning('hi')}
        </div>}
        <div className="lv-controls">
          <button id="live-prev" aria-label={t('Previous line','पिछली पंक्ति','আগের পঙ্‌ক্তি')} onClick={()=>go(index-1)}><ChevronLeft/></button>
          <span role="status">{playback.error||(playback.loading?t('Preparing audio…','ऑडियो तैयार हो रहा है…','অডিও তৈরি হচ্ছে…'):
            playback.active?t('Playing','चल रहा है','চলছে')+' · '+playback.provider:
            matched?t('Matched','पहचाना गया','মিলেছে')+' · '+(engine==='gemini'?'Gemini':t('Browser','ब्राउज़र','ব্রাউজার')):
            t('Line by line','पंक्ति दर पंक्ति','পঙ্‌ক্তি ধরে'))}</span>
          <button id="live-next" aria-label={t('Next line','अगली पंक्ति','পরের পঙ্‌ক্তি')} onClick={()=>go(index+1)}><ChevronRight/></button>
        </div>
      </section>
    </div>
    <div className="lv-note">
      <span>{t('Matches spoken lines to prepared meanings for three prayers.','तीन मंत्रों की पंक्तियाँ पहचानकर उनके तैयार अर्थ दिखाता है।','তিনটি মন্ত্রের পঙ্‌ক্তি চিনে আগে থেকে লেখা অর্থ দেখায়।')}</span>
      <a href={prayer.source} target="_blank" rel="noopener noreferrer">{t('Sanskrit source','संस्कृत स्रोत','সংস্কৃত উৎস')}<ArrowUpRight size={15}/></a>
    </div>
  </div>
}
