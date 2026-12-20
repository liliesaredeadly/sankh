import {useEffect, useEffectEvent, useMemo, useRef, useState} from 'react'
import {Link, useSearchParams} from 'react-router-dom'
import {ArrowLeft, ArrowUpRight, AudioLines, Check, ChevronDown, ChevronLeft, ChevronRight, List, LoaderCircle, Mic, Pause, Plus, Search, Square, Volume2, X} from 'lucide-react'
import {languages, languageNames, type Lang, useApp} from '../shared'
import {direction} from '../i18n.ts'
import {prayers as library} from '../shlokas/library'
import {meaningOf, readText} from '../shlokas/meanings'
import {exploreSources} from '../shlokas/exploreSources'
import {TranslationPicker} from '../shlokas/Translation'
import {Assistant} from '../Assistant'
import {Listener, type Discovery, type Engine, type Phase} from './listener.js'
import {ChantInsight} from './ChantInsight'
import {matchLine} from './match.js'
import {catalog,traditions,type Chant,type Cue} from './catalog'
import {findChants,identify,type Hit} from './find'
import {loadPersonal,locales,personalChant,savePersonal,type Personal} from './personal'
import {PersonalEditor,SpeechLocale} from './PersonalEditor'
import {useMeaningVoice} from './useMeaningVoice'
import './live.css'

const pad=(n:number)=>String(n).padStart(2,'0')
const readings = new Map(library.map(reading=>[reading.id,reading]))
function initialLocale(){
  try{
    const saved=localStorage.getItem('sankh.live.locale')
    if(saved&&locales.includes(saved))return saved
  }catch{}
  return 'hi-IN'
}
const sourceLanguage=(p:Chant)=>p.personal?'personal':(p.lang??'sa')
const languageLabel=(code:string)=>code==='awa'?'Awadhi':languages[code as Lang]??code

function linkedCue(prayer:Chant|undefined,value:string|null){
  if(!prayer||prayer.personal||!value||!/^\d+$/.test(value))return 0
  const index=Number(value)-1
  return index>=0&&index<prayer.lines.length?index:0
}

export function Live(){
  const [params,setParams]=useSearchParams()
  const {t,lang,translation}=useApp()
  const [personal,setPersonal]=useState(loadPersonal)
  const [editing,setEditing]=useState<'new'|Personal|null>(null)
  const [lookup,setLookup]=useState<{query:string,edition?:string}>()
  const prayers=useMemo(()=>[...catalog,...personal.map(personalChant)],[personal])
  const requested=prayers.find(p=>p.id===params.get('prayer'))
  const prayer=requested??prayers[0]
  const linkedIndex=linkedCue(requested,params.get('line'))
  const reading=readings.get(prayer.readingId??'')
  const versions=prayer.family?prayers.filter(p=>p.family===prayer.family):[]
  function title(p:Chant){
    const record=readings.get(p.id)
    return record?readText(record.title,lang).text:p.title
  }
  const name=title(prayer)
  const [query,setQuery]=useState(name)
  const [filter,setFilter]=useState('')
  const [source,setSource]=useState('')
  const [open,setOpen]=useState(false)
  const [active,setActive]=useState(0)
  const [position,setIndex]=useState(linkedIndex)
  const index=prayer.lines[position]?position:0
  const [matched,setMatched]=useState(false)
  const [engine,setEngine]=useState<Engine>(prayer.personal?'browser':'gemini')
  const [locale,setLocale]=useState(()=>prayer.locale??initialLocale())
  const [available,setAvailable]=useState(true)
  const [state,setState]=useState<Phase>('idle')
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [all,setAll]=useState(false)
  const [scanning,setScanning]=useState(false)
  const [choices,setChoices]=useState<Hit[]>([])
  const [heard,setHeard]=useState<Discovery>()
  const [identifiedLine,setIdentifiedLine]=useState<Discovery>()
  const discovering=useRef(false)
  const search=useRef<HTMLInputElement>(null)
  const ring=useRef<HTMLDivElement>(null)
  const cursor=useRef(linkedIndex)
  const previousLink=useRef(linkedIndex)
  const listener=useRef<Listener|null>(null)
  const selected=useRef(prayer)
  const line=prayer.lines[index]
  const playback=useMeaningVoice('live',prayer.id,prayer.lines)
  const stopVoice=playback.stop
  useEffect(()=>{stopVoice()},[index,all,translation,stopVoice])
  const listening=state==='listening'
  const starting=state==='starting'
  const paused=state==='paused'
  const showingSearch=scanning||!!heard
  const defaultIdentify=engine==='gemini'&&!requested&&!prayer.personal&&index===0
  const isGita=prayer.id.startsWith('gita-chapter-')
  const scope=useMemo(()=>prayers.filter(p=>(!filter||p.tradition===filter)&&(!source||sourceLanguage(p)===source)),[prayers,filter,source])
  const results=useMemo(()=>findChants(scope,query===name?'':query),[scope,query,name])

  function scan(value:boolean){
    discovering.current=value
    setScanning(value)
    setChoices([])
  }
  function follow(i:number){
    if(i<0||!selected.current.lines[i])return
    if(cursor.current!==i)setIdentifiedLine(undefined)
    cursor.current=i
    setMatched(true)
    setIndex(i)
    setMessage('')
  }
  function select(p:Chant,i=0,automatic=false){
    if(!automatic)listener.current?.stop()
    if(automatic)listener.current?.followSelected()
    stopVoice()
    setHeard(undefined)
    setIdentifiedLine(undefined)
    scan(false)
    selected.current=p
    // Internal selections carry their own hit, even when removing a linked line.
    previousLink.current=0
    cursor.current=i
    setIndex(i)
    setMatched(automatic)
    setError('')
    setMessage('')
    setAll(false)
    setQuery(title(p))
    if(p.personal)setEngine('browser')
    if(!automatic)setLocale(p.locale??initialLocale())
    setParams({prayer:p.id},{replace:true})
  }
  const transcript=useEffectEvent((text:string,result?:Discovery)=>{
    if(!discovering.current){
      follow(matchLine(text,selected.current.lines,cursor.current).index)
      return
    }
    const matches=identify(scope.filter(p=>!p.personal||engine==='browser'),text)
    if(matches.length===1){
      select(matches[0].prayer,matches[0].index,true)
      if(result?.explanation)setIdentifiedLine(result)
    }else if(matches.length){
      if(result)setHeard(result)
      setChoices(matches.slice(0,6))
      setMessage(t('Several matches. Choose one or keep chanting.','कई पाठ मिले। एक चुनें या पाठ जारी रखें।','একাধিক মিল আছে। একটি বাছুন বা পাঠ চালিয়ে যান।'))
    }else{
      setChoices([])
      if(result)setHeard(result)
      setMessage(result?.status==='identified'
        ?t('Chant recognized · Listening for the next line','पाठ पहचाना गया · अगली पंक्ति सुन रहे हैं','পাঠ শনাক্ত হয়েছে · পরের পঙ্‌ক্তি শুনছি')
        :t('No clear match. Try another line.','स्पष्ट मेल नहीं मिला। अगली पंक्ति बोलें।','স্পষ্ট মিল নেই। অন্য লাইন বলুন।'))
    }
  })
  const meaningLanguage=useEffectEvent(()=>translation)
  const receiveDiscovery=useEffectEvent((result:Discovery)=>{
    if(!discovering.current||engine!=='gemini'||prayer.personal)return
    if(result.status==='none'||!result.transcript.trim()){
      setMessage(t('Chant another line…','एक और पंक्ति बोलें…','আরও একটি পঙ্‌ক্তি বলুন…'))
      return
    }
    transcript(result.transcript,result)
  })

  const unavailable=useEffectEvent(()=>{
    if(engine==='gemini')listener.current?.stop()
    setAvailable(false)
    setEngine('browser')
  })
  useEffect(()=>{
    const mic=new Listener({
      onLevel:v=>ring.current?.style.setProperty('--level',v.toFixed(2)),
      onState:phase=>{
        setState(phase)
        setMessage('')
        if(phase==='idle'){scan(false);cursor.current=-1;setMatched(false)}
      },
      onError:setError,
      onNotice:setMessage,
      onLine:follow,
      getLanguage:()=>meaningLanguage(),
      onDiscovery:result=>receiveDiscovery(result),
      onTranscript:text=>transcript(text)
    })
    listener.current=mic
    const controller=new AbortController()
    fetch('/api/status',{signal:controller.signal}).then(r=>r.json()).then(result=>{
      if(!result.assistant&&!controller.signal.aborted){
        unavailable()
      }
    }).catch(()=>{if(!controller.signal.aborted)unavailable()})
    return ()=>{
      controller.abort()
      mic.stop()
      listener.current=null
    }
  },[])

  useEffect(()=>{
    setQuery(name)
    if(selected.current.id===prayer.id&&previousLink.current===linkedIndex)return
    listener.current?.stop()
    setHeard(undefined)
    setIdentifiedLine(undefined)
    selected.current=prayer
    previousLink.current=linkedIndex
    cursor.current=linkedIndex
    if(prayer.personal)setEngine('browser')
    setLocale(prayer.locale??initialLocale())
    setIndex(linkedIndex)
    setAll(false)
    setError('')
  },[prayer,name,linkedIndex])
  useEffect(()=>{
    if(open)document.getElementById('lv-option-'+active)?.scrollIntoView({block:'nearest'})
  },[open,active])
  useEffect(()=>{
    if(all)document.querySelector('.lv-list [aria-current="true"]')?.scrollIntoView({block:'nearest'})
  },[index,all])

  useEffect(()=>{
    if(!listening&&!starting)return
    const hide=()=>{if(document.hidden)listener.current?.pause()}
    document.addEventListener('visibilitychange',hide)
    return ()=>document.removeEventListener('visibilitychange',hide)
  },[listening,starting])


  function go(i:number){
    setIdentifiedLine(undefined)
    const next=(i+prayer.lines.length)%prayer.lines.length
    cursor.current=next
    setMatched(false)
    setIndex(next)
    setAll(false)
  }
  useEffect(()=>{
    function keyboard(e:KeyboardEvent){
      if(e.key==='Escape'&&showingSearch&&!editing){listener.current?.stop();return}
      if(editing||showingSearch||e.target===search.current||e.target instanceof HTMLSelectElement||e.ctrlKey||e.metaKey||e.altKey)return
      const step=direction(lang)==='rtl'?-1:1
      if(e.key==='ArrowLeft')go(index-step)
      if(e.key==='ArrowRight')go(index+step)
      if(e.key==='Escape'){listener.current?.stop();stopVoice()}
    }
    window.addEventListener('keydown',keyboard)
    return ()=>window.removeEventListener('keydown',keyboard)
  },[index,lang,stopVoice,editing,showingSearch,prayer])

  function choose({prayer:p,index:i}:Hit){
    search.current?.blur()
    setOpen(false)
    if(p.id===prayer.id&&query===name&&requested&&!showingSearch)return
    select(p,i)
  }
  function start(p:Chant,discovery:boolean){
    const mic=listener.current
    stopVoice()
    setError('')
    scan(discovery)
    if(!paused||!discovery)setHeard(undefined)
    setIdentifiedLine(undefined)
    const service=p.personal||filter==='personal'?'browser':engine
    // Only discovery asks Gemini to interpret the audio. Ordinary following
    // keeps the existing short-phrase matcher and long-chapter transcription.
    const mode=discovery&&service==='gemini'?'discover':discovery||p.lines.length>16?'identify':p.id
    const speech=p.id===prayer.id?locale:p.locale??initialLocale()
    void mic?.start(mode,service,speech,p.lines.length)
  }
  function toggle(){
    stopVoice()
    setError('')
    if(listening)listener.current?.pause()
    else if(starting)listener.current?.stop()
    else {
      const hit=open&&query!==name?results[active]:{prayer,index}
      if(!hit){
        setError(t('Select a listed prayer first.','पहले सूची में से श्लोक चुनें।','আগে তালিকা থেকে একটি শ্লোক বেছে নিন।'))
        return
      }
      if(open)choose(hit)
      cursor.current=hit.index
      start(hit.prayer,!open&&(showingSearch||defaultIdentify))
    }
  }
  function edit(entry:'new'|Personal,query?:string,edition?:string){
    listener.current?.stop()
    setHeard(undefined)
    setIdentifiedLine(undefined)
    stopVoice()
    setLookup(query===undefined?undefined:{query,edition})
    setOpen(false)
    setQuery(name)
    setEditing(entry)
  }
  const openLookup=useEffectEvent((title:string,edition?:string)=>edit('new',title,edition))
  useEffect(()=>{
    if(!params.has('lookup'))return
    const title=params.get('lookup')?.trim().slice(0,120)
    if(title)openLookup(title,params.get('edition')??undefined)
    // Consume the suggestion once. Neither user edits nor the lookup title
    // belong in a bookmarked reading. Only the search button sends a query.
    const readingParams=new URLSearchParams(params)
    readingParams.delete('lookup')
    readingParams.delete('edition')
    setParams(readingParams,{replace:true})
  },[params,setParams])
  function browse(tradition:string,language:string){
    listener.current?.stop()
    setHeard(undefined)
    setIdentifiedLine(undefined)
    const group=prayers.filter(p=>(!tradition||p.tradition===tradition)&&(!language||sourceLanguage(p)===language))
    setFilter(tradition)
    setSource(language)
    if(group.length&&!group.includes(prayer))select(group[0])
    requestAnimationFrame(()=>{
      search.current?.focus()
      setOpen(true)
      setQuery('')
      setActive(0)
    })
  }
  function save(entry:Personal|null){
    const updated=personal.filter(p=>editing==='new'||p.id!==editing?.id)
    if(entry)updated.push(entry)
    if(!savePersonal(updated))return false
    setPersonal(updated)
    setEditing(null)
    setFilter('')
    setSource('')
    select(entry?personalChant(entry):catalog[0])
    return true
  }
  function selectedMeaning(row:Cue,list=false){
    if(row.gloss)return <p dir="auto">{row.gloss}</p>
    if((translation==='hi'||translation==='bn')&&row[translation])return null
    const record=reading?.lines.find(l=>l.sa===row.sa)
    const result=record?meaningOf(record,translation):row.en?{code:'en' as const,text:row.en}:null
    if(!result)return null
    const {code,text}=result
    if(list)return <span lang={code} dir={direction(code)}>{text}</span>
    return <div>
      <h3 lang={code}>{languages[code]}{isGita&&' · Full verse'}</h3>
      <p id={'live-meaning-'+code} lang={code} dir={direction(code)}>{text}</p>
    </div>
  }
  function meaning(code:'bn'|'hi'){
    if(!line[code])return null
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
      <p id={'live-'+code} lang={code} dir="ltr">{line[code]}</p>
    </div>
  }
  const action=starting?t('Cancel','रद्द करें','বাতিল'):listening?t('Pause listening','रोकें','বিরতি'):
    paused?t('Resume listening','फिर सुनें','আবার শুনুন'):t('Start listening','सुनना शुरू करें','শোনা শুরু করুন')
  const status=error||(starting?t('Allow microphone access…','माइक की अनुमति दें…','মাইকের অনুমতি দিন…'):
    paused?t('Microphone paused','माइक बंद है','মাইক বন্ধ আছে'):
    listening?(message||(scanning?t('Chant a distinctive phrase…','कोई विशिष्ट पंक्ति बोलें…','একটি আলাদা পঙ্‌ক্তি বলুন…'):t('Listening for a line…','श्लोक सुन रहे हैं…','শ্লোক শুনছি…'))):
    defaultIdentify||heard?t('Chant a few words to identify a prayer','पहचान के लिए पाठ के कुछ शब्द बोलें','চিনতে পাঠের কয়েকটি শব্দ বলুন'):
    t('Start anywhere in this text','कहीं से भी पाठ शुरू करें','যেখান থেকে ইচ্ছা শুরু করুন'))

  const fallback=!reading&&line.en&&translation!=='en'&&
    !((translation==='hi'||translation==='bn')&&line[translation])
  const note=prayer.readingId===prayer.id?readText(exploreSources[prayer.id].note,lang).text:prayer.note
  const tag=(p:Chant)=>p.personal?p.deity||t(...traditions.personal):
    [t(...(traditions[p.tradition]??traditions.other)),p.lang&&languageLabel(p.lang)].filter(Boolean).join(' · ')
  return <div className="live-page">
    <div className="lv-heading">
      <Link to="/shlokas"><ArrowLeft size={18}/>{t('Shlokas','श्लोक','শ্লোক')}</Link>
      <h1>{t('Live Shloka','लाइव श्लोक','লাইভ শ্লোক')}</h1>
      <button className="lv-add" onClick={()=>edit('new')}><Plus size={16}/>{t('Add my version','अपना पाठ जोड़ें','নিজের পাঠ যোগ করুন')}</button>
    </div>
    {editing&&<PersonalEditor initial={editing==='new'?undefined:editing} query={lookup?.query} edition={lookup?.edition} locale={locale} close={()=>setEditing(null)} save={save}/>}
    <div className="lv-grid">
      <div className="lv-console">
        <div className="lv-picker">
          <div className="lv-input">
            <Search size={18}/>
            <input id="live-query" ref={search} value={query} dir="auto" maxLength={240} autoComplete="off" placeholder={t('Title, words or Gita 2.47','नाम, शब्द या गीता 2.47','নাম, শব্দ বা গীতা 2.47')} role="combobox" aria-controls="live-options"
              aria-expanded={open} aria-label={t('Shloka name','श्लोक का नाम','শ্লোকের নাম')}
              aria-activedescendant={open&&results[active]?'lv-option-'+active:undefined}
              onFocus={e=>{e.target.select();setOpen(true);setActive(Math.max(0,results.findIndex(p=>p.prayer.id===prayer.id)))}}
              onClick={()=>setOpen(true)}
              onBlur={e=>{
                if(e.relatedTarget instanceof HTMLElement&&e.relatedTarget.closest('.lv-action,.lv-lookup'))return
                setOpen(false)
                setQuery(name)
              }}
              onChange={e=>{setQuery(e.target.value);setOpen(true);setActive(0)}}
              onKeyDown={e=>{
                if(e.nativeEvent.isComposing)return
                if(e.key==='Escape'){setOpen(false);setQuery(name)}
                if(e.key==='Enter'&&open&&results[active]){e.preventDefault();choose(results[active])}
                if(e.key==='ArrowDown'||e.key==='ArrowUp'){
                  e.preventDefault();setOpen(true)
                  if(results.length)setActive((active+results.length+(e.key==='ArrowDown'?1:-1))%results.length)
                }
              }}/>
            <button aria-label={t('Show shlokas','श्लोक देखें','শ্লোক দেখুন')} onPointerDown={e=>e.preventDefault()}
              onClick={()=>{if(open){setOpen(false);search.current?.blur()}else search.current?.focus()}}><ChevronDown size={18}/></button>
          </div>
          {open&&<div className="lv-options" role="listbox" id="live-options">
            {results.map(({prayer:p,index:i},n)=><button id={'lv-option-'+n} key={p.id} role="option" aria-selected={n===active}
              onPointerDown={e=>e.preventDefault()} onClick={()=>choose({prayer:p,index:i})}>
              <span><bdi>{title(p)}</bdi><small>{tag(p)} · {i>0?p.lines[i].sa:p.lines.length+' '+(p.lines.length===1?t('line','पंक्ति','পঙ্‌ক্তি'):t('lines','पंक्तियाँ','পঙ্‌ক্তি'))}</small></span>
              {p.id===prayer.id&&<Check size={16}/>}</button>)}
            {!results.length&&<p>{t('No match in this selection. Try all traditions or add your version.','यहाँ मेल नहीं मिला। सभी परंपराएँ देखें या अपना पाठ जोड़ें।','মিল নেই। সব পরম্পরা দেখুন বা নিজের পাঠ যোগ করুন।')}</p>}
          </div>}
          {open&&!results.length&&<button className="lv-lookup" onPointerDown={e=>e.preventDefault()} onClick={()=>edit('new',query)}>
            {t('Find on Wikisource','विकिस्रोत पर खोजें','উইকিসংকলনে খুঁজুন')} <ArrowUpRight size={15}/>
          </button>}
        </div>
        <div className="lv-scope">
          <select aria-label={t('Browse by tradition','परंपरा से खोजें','পরম্পরা দিয়ে খুঁজুন')} value={filter}
            onChange={e=>browse(e.target.value,'')}>
            <option value="">{t('All traditions','सभी परंपराएँ','সব পরম্পরা')}</option>
            {Object.keys(traditions).filter(key=>prayers.some(p=>p.tradition===key)).map(key=>
              <option key={key} value={key}>{t(...traditions[key])}</option>)}
          </select>
          <select aria-label={t('Text language','पाठ की भाषा','পাঠের ভাষা')} value={source} disabled={filter==='personal'} onChange={e=>browse(filter,e.target.value)}>
            <option value="">{t('All languages','सभी भाषाएँ','সব ভাষা')}</option>
            {Array.from(new Set(prayers.filter(p=>!p.personal&&(!filter||p.tradition===filter)).map(sourceLanguage))).map(code=>
              <option key={code} value={code}>{languageLabel(code)}{code!=='awa'&&' · '+languageNames[code as Lang]}</option>)}
          </select>
        </div>
        <button className="lv-identify" aria-pressed={scanning} onClick={()=>{
          listener.current?.stop()
          if(scanning)return
          setHeard(undefined)
          setAll(false)
          start(prayer,true)
        }}><AudioLines size={17}/>{scanning?t('Stop identifying','खोज रोकें','খোঁজা থামান'):t('Identify by chanting','पाठ से पहचानें','পাঠ শুনে চিনুন')}</button>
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
            {(['gemini','browser'] as const).map(id=><button key={id} disabled={id==='gemini'&&(!available||prayer.personal||filter==='personal')} aria-pressed={engine===id}
              onClick={()=>{if(id!==engine){listener.current?.stop();setHeard(undefined);setIdentifiedLine(undefined);setEngine(id);setError('')}}}>
              {id==='gemini'?'Gemini AI':t('Browser','ब्राउज़र','ব্রাউজার')}</button>)}
          </div>
          <p>{engine==='gemini'?t('Gemini receives 5-second clips to identify chants and 3-second clips to follow a text.',
            'पहचान के लिए 5 सेकंड और चुने पाठ के लिए 3 सेकंड की आवाज़ Gemini को भेजी जाती है।',
            'শনাক্ত করতে ৫ সেকেন্ড আর পাঠ অনুসরণ করতে ৩ সেকেন্ডের অডিও Gemini-তে পাঠানো হয়।'):
            t('Uses your browser’s speech service.','ब्राउज़र की वॉइस सेवा का उपयोग होगा।','ব্রাউজারের ভয়েস পরিষেবা ব্যবহার করা হয়।')}</p>

        </div>
        {engine==='browser'&&<SpeechLocale value={locale} onChange={v=>{
          listener.current?.stop()
          setError('')
          setLocale(v)
          try{localStorage.setItem('sankh.live.locale',v)}catch{}
        }}/>}
      </div>
      <section className="lv-reader panel">
        {showingSearch?<>
          {engine==='gemini'&&<div className="lv-bar lv-discovery-bar">
            <span>{t('Meaning','अर्थ','অর্থ')}</span>
            <TranslationPicker/>
            <button type="button" onClick={()=>{listener.current?.stop();setHeard(undefined)}}>
              <X size={16}/>{t('Close','बंद करें','বন্ধ করুন')}
            </button>
          </div>}
          {heard&&<ChantInsight heard={heard}/>}
          {(!heard||choices.length>0)&&<div className="lv-scan">
          {!heard&&<>
          <AudioLines size={36}/>
          <h2>{t('Which chant is this?','यह कौन सा पाठ है?','এটি কোন পাঠ?')}</h2>
          {engine==='gemini'?<p>{t('Chant a full line. Gemini can explain chants beyond this collection. Pause to read the result.',
            'एक पूरी पंक्ति बोलें। Gemini संग्रह के बाहर के पाठ का अर्थ भी बता सकता है। पढ़ने के लिए माइक रोकें।',
            'একটি পুরো পঙ্‌ক্তি বলুন। Gemini এই সংগ্রহের বাইরের পাঠও ব্যাখ্যা করতে পারে। পড়তে মাইক থামান।')}</p>:<>
          <span>{scope.length} {t('texts in this selection','चुने हुए पाठ','নির্বাচিত পাঠ')}</span>
          <p>{t('Chant a few words from the middle or start. Shared lines may match more than one version.',
            'शुरू या बीच से कुछ शब्द बोलें। एक पंक्ति कई पाठों से मेल खा सकती है।',
            'শুরু বা মাঝখান থেকে কয়েকটি শব্দ বলুন। একই পঙ্‌ক্তি একাধিক পাঠে থাকতে পারে।')}</p>
          </>}</>}
          {choices.length>0&&<p>{t('Possible versions','संभावित पाठ','সম্ভাব্য পাঠ')}</p>}
          {choices.map(hit=><button className="btn secondary" key={hit.prayer.id+':'+hit.index} onClick={()=>select(hit.prayer,hit.index,true)}>
            {title(hit.prayer)} · {t('Line','पंक्ति','পঙ্‌ক্তি')} {hit.index+1}</button>)}
          </div>}
        </>:<>
        <div className="lv-bar">
          <span>{t('Line','पंक्ति','পঙ্‌ক্তি')} {pad(index+1)} / {pad(prayer.lines.length)}</span>
          {!prayer.personal&&<TranslationPicker/>}
          <button aria-expanded={all} onClick={()=>setAll(!all)}>{all?<X size={17}/>:<List size={17}/>}{all?t('Close','बंद करें','বন্ধ করুন'):t('All lines','सभी पंक्तियाँ','সব পঙ্‌ক্তি')}</button>
        </div>
        <div className="lv-context">
          <span>{tag(prayer)}</span>
          {versions.length>1&&<select value={prayer.id} aria-label={t('Recitation version','पाठ का रूप','পাঠের ধরন')} onChange={e=>select(versions.find(p=>p.id===e.target.value)!)}>
            {versions.map(p=><option key={p.id} value={p.id}>{p.edition}</option>)}
          </select>}
          {isGita&&<select aria-label={t('Verse','श्लोक','শ্লোক')} value={line.verse} onChange={e=>go(prayer.lines.findIndex(row=>String(row.verse)===e.target.value))}>
            {Array.from(new Set(prayer.lines.map(row=>row.verse))).map(v=>
              <option key={v} value={v}>{t('Verse','श्लोक','শ্লোক')} {prayer.id.split('-').at(-1)}.{v}</option>)}
          </select>}
          {prayer.personal&&<button onClick={()=>edit(personal.find(p=>p.id===prayer.id)!)}>{t('Edit my version','पाठ बदलें','পাঠ সম্পাদনা')}</button>}
          {fallback&&<small>{t('This meaning is available in English.','इस पाठ का अर्थ अंग्रेज़ी में उपलब्ध है।','এই পাঠের অর্থ ইংরেজিতে পাওয়া যাচ্ছে।')}</small>}
        </div>
        {all?<div className="lv-list">{prayer.lines.map((row,i)=><button key={i} aria-current={i===index} onClick={()=>go(i)}>
          <small>{pad(i+1)}{row.verse&&' · '+t('Verse','श्लोक','শ্লোক')+' '+row.verse}</small>
          <strong lang={prayer.personal?undefined:(prayer.lang??'sa')} dir="auto">{row.sa}</strong>{row.roman&&<em lang={(prayer.lang??'sa')+'-Latn'} dir="ltr">{row.roman}</em>}
          {(!isGita||row.verse!==prayer.lines[i-1]?.verse)&&selectedMeaning(row,true)}
          {row.bn&&<span lang="bn" dir="ltr">{row.bn}</span>}{row.hi&&<span lang="hi" dir="ltr">{row.hi}</span>}
        </button>)}</div>:
        <div className={'lv-caption'+(isGita||line.sa.length>30?' lv-long':'')} aria-live="polite" aria-atomic="true" key={index}>
          <div dir="auto"><h2 lang={prayer.personal?undefined:(prayer.lang??'sa')} id="live-sa">{line.sa}</h2>{line.roman&&<em lang={(prayer.lang??'sa')+'-Latn'}>{line.roman}</em>}</div>
          {identifiedLine&&<ChantInsight heard={identifiedLine} matched/>}
          {(line.en||line.gloss||line.hi||line.bn)&&<div className="lv-divider" aria-hidden="true">✦</div>}
          {selectedMeaning(line)}
          {meaning('bn')}
          {meaning('hi')}
          {isGita&&<small><a href="https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)" target="_blank" rel="noopener noreferrer">Annie Besant · 1922</a></small>}
        </div>}
        <div className="lv-controls">
          <button id="live-prev" aria-label={t('Previous line','पिछली पंक्ति','আগের পঙ্‌ক্তি')} onClick={()=>go(index-1)}><ChevronLeft/></button>
          <span role="status">{playback.error||(playback.loading?t('Preparing audio…','ऑडियो तैयार हो रहा है…','অডিও তৈরি হচ্ছে…'):
            playback.active?t('Playing','चल रहा है','চলছে')+' · '+playback.provider:
            matched?t('Matched','पहचाना गया','মিলেছে')+' · '+(engine==='gemini'?'Gemini':t('Browser','ब्राउज़र','ব্রাউজার')):
            t('Line by line','पंक्ति दर पंक्ति','পঙ্‌ক্তি ধরে'))}</span>
          <button id="live-next" aria-label={t('Next line','अगली पंक्ति','পরের পঙ্‌ক্তি')} onClick={()=>go(index+1)}><ChevronRight/></button>
        </div>
        </>}
      </section>
    </div>
    {!showingSearch&&<div className="lv-note">
      <span>{prayer.personal?t('My version · Saved on this device','मेरा पाठ · इस डिवाइस पर सहेजा गया','আমার পাঠ · এই ডিভাইসে রাখা আছে'):note}</span>
      {prayer.source&&<a href={prayer.source} target="_blank" rel="noopener noreferrer">{prayer.sourceName}<ArrowUpRight size={15}/></a>}
    </div>}
    {!prayer.personal&&!showingSearch&&!all&&line.en&&!reading&&
      <Assistant mode="verse" context={[prayer.title,prayer.note,line.en].join('\n')}/>}
  </div>
}
