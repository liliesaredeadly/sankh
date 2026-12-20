import {useEffect, useRef, useState, type FormEvent} from 'react'
import {ExternalLink} from 'lucide-react'
import {Link} from 'react-router-dom'
import {useApp, type Lang} from '../shared'
import {direction} from '../i18n.ts'
import {Meanings, TranslationPicker} from './Translation'
import {readText} from './meanings'
import {prayers} from './library'
import {exploreSources} from './exploreSources'
import {GeminiNote, LiveResult, StudyResult, type Interpretation, type LiveText, type Study} from './DiscoveryResults'

type Match = Interpretation & {id:string, line:number, live?:LiveText}
type Answer = {status:'matched'|'uncertain'|'not_found'|'study',matches:Match[],study?:Study}
type Result = Answer | {status:'loading'} | {status:'error', code:number}

function object(value:unknown){
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error()
  return value as Record<string,unknown>
}
function text(value:unknown,limit:number,optional=false){
  if(optional&&value===undefined)return ''
  if(typeof value!=='string'||value.length>limit||(!optional&&!value.trim())||
     /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069\ud800-\udfff]|https?:|www\.|javascript:|data:\/\//iu.test(value))throw Error()
  return value.trim()
}
function language(value:unknown){
  const code=text(value,24)
  return code.toLowerCase()==='hinglish'?'hi-Latn':Intl.getCanonicalLocales(code)[0]
}
function interpretation(row:Record<string,unknown>):Interpretation{
  return {language:language(row.language),explanation:text(row.explanation,4000),tradition:text(row.tradition,900,true)}
}

// Only the local catalog can supply a source link or the text of a matched
// passage. Leave its large chapter data out of ordinary library searches.
async function parseAnswer(value:unknown):Promise<Answer>{
  const data=object(value)
  const {status}=data
  if(status!=='matched'&&status!=='uncertain'&&status!=='not_found'&&status!=='study')throw Error()
  const rows=status==='study'&&data.matches===undefined?[]:data.matches
  if(!Array.isArray(rows)||rows.length>3)throw Error()
  let study:Study|undefined
  if(data.study!=null){
    if(rows.length||(status!=='study'&&status!=='uncertain'))throw Error()
    const row=object(data.study)
    const sourceLanguage=text(row.sourceLanguage,24,true)
    study={
      ...interpretation(row),title:text(row.title,200),passage:text(row.passage,1000,true),
      roman:text(row.roman,1200,true),sourceLanguage:sourceLanguage?language(sourceLanguage):'',
      searchTitle:text(row.searchTitle,120,true),
    }
    if(/[\r\n]/.test(study.title+study.searchTitle))throw Error()
  }
  if((status==='study'&&!study)||(status==='matched'&&!rows.length)||(status==='not_found'&&rows.length))throw Error()
  const matches:Match[]=[]
  for(const item of rows){
    const row=object(item)
    const id=text(row.id,120)
    const line=row.line===undefined?1:row.line
    if(typeof line!=='number'||!Number.isSafeInteger(line)||line<1||matches.some(m=>m.id===id&&m.line===line))throw Error()
    const match:Match={...interpretation(row),id,line}
    const original=prayers.find(p=>p.id===id)
    if(original){
      if(!original.lines[line-1])throw Error()
    }else{
      const {byId,traditions}=await import('../live/catalog')
      const chant=byId.get(id)
      if(!chant||!chant.lines[line-1])throw Error()
      match.live={chant,group:traditions[chant.tradition]??traditions.other}
    }
    matches.push(match)
  }
  return {status,matches,study}
}

export type ReplyLanguage=Lang|'hinglish'|''

export function useExploration(query:string,tab:string,replyLanguage:ReplyLanguage=''){
  const {lang}=useApp()
  const [result,setResult]=useState<Result|null>(null)
  const pending=useRef<AbortController|null>(null)
  const cached=useRef(new Map<string,Answer>())
  const term=query.trim().replace(/\r\n?/g,'\n')
  const key=lang+'|'+replyLanguage+'|'+term
  useEffect(()=>{
    setResult(null)
    return ()=>{
      pending.current?.abort()
      pending.current=null
    }
  },[key,tab])

  async function ask(event:FormEvent){
    event.preventDefault()
    if(!term||pending.current)return
    if(!/[\p{L}\p{N}]/u.test(term)||term.length>12000){
      setResult({status:'error',code:400})
      return
    }
    const previous=cached.current.get(key)
    if(previous){setResult(previous);return}
    const controller=new AbortController()
    pending.current=controller
    setResult({status:'loading'})
    const timer=setTimeout(()=>controller.abort(),30000)
    try{
      const response=await fetch('/api/explore-shlokas',{
        method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
        body:JSON.stringify({query:term,lang,replyLanguage:replyLanguage||undefined})
      })
      if(pending.current!==controller)return
      if(!response.ok){setResult({status:'error',code:response.status});return}
      const raw:unknown=await response.json()
      if(pending.current!==controller)return
      const data=await parseAnswer(raw)
      if(pending.current!==controller)return
      if(controller.signal.aborted)throw Error()
      if(cached.current.size>=3)cached.current.delete(cached.current.keys().next().value!)
      cached.current.set(key,data)
      setResult(data)
    }catch{
      if(pending.current===controller)setResult({status:'error',code:controller.signal.aborted?504:502})
    }finally{
      clearTimeout(timer)
      if(pending.current===controller)pending.current=null
    }
  }
  return {result,ask}
}

function Discovery({match}:{match:Match}){
  const {t,lang}=useApp()
  const prayer=prayers.find(p=>p.id===match.id)
  const source=exploreSources[match.id]
  if(!prayer||!source)return null
  const reference=readText(source.reference,lang)
  const note=readText(source.note,lang)
  const edition=readText(prayer.edition,lang)
  return <article className="mb-6">
    <header className="sl-title">
      <h2><Link to={'/shlokas/'+prayer.id}>{readText(prayer.title,lang).text}</Link></h2>
      <a className="read-link" href={source.url} target="_blank" rel="noopener noreferrer" lang={reference.code} dir={direction(reference.code)}>
        {reference.text} <ExternalLink size={15}/>
      </a>
    </header>
    <GeminiNote answer={match}>
      <p className="sl-voice">{t('Gemini offers one interpretation. The Sanskrit text and source come from SANKH’s collection.',
        'यह Gemini की एक व्याख्या है। संस्कृत पाठ और स्रोत SANKH के संग्रह से हैं।',
        'এটি Gemini-এর একটি ব্যাখ্যা। সংস্কৃত পাঠ ও সূত্র SANKH-এর সংগ্রহ থেকে নেওয়া।')}</p>
    </GeminiNote>
    <section className="panel sl-note mb-4">
      <h3>{t('Text and recitation','पाठ और उच्चारण','পাঠ ও আবৃত্তি')}</h3>
      <p lang={note.code} dir={direction(note.code)}>{note.text}</p>
      <a href={prayer.source} target="_blank" rel="noopener noreferrer" lang={edition.code} dir={direction(edition.code)}>{edition.text} <ExternalLink size={15}/></a>
    </section>
    {prayer.lines.map((line,i)=><section className="panel sl-line" key={i}>
      <header><span className="eyebrow">{t('Sanskrit','संस्कृत','সংস্কৃত')} · {i+1} / {prayer.lines.length}</span></header>
      <h2 lang="sa" dir="ltr">{line.sa}</h2>
      <p className="sl-roman mb-4" lang="sa-Latn" dir="ltr">{line.roman}</p>
      <Meanings line={line} showAll/>
    </section>)}
  </article>
}

export function Exploration({result}:{result:Result}){
  const {t}=useApp()
  if(result.status==='loading')return <p className="sl-match" role="status">{t('Gemini is finding relevant verses…','Gemini संबंधित श्लोक खोज रहा है…','Gemini প্রাসঙ্গিক শ্লোক খুঁজছে…')}</p>
  if(result.status==='error'){
    const message=result.code===429?t('Too many requests. Wait a minute before asking again.','कुछ देर बाद फिर पूछें।','এক মিনিট পরে আবার প্রশ্ন করুন।'):
      result.code===400?t('Enter a title, passage or question of up to 12,000 characters.','शीर्षक, पाठ या प्रश्न 12,000 अक्षरों तक लिखें।','১২,০০০ অক্ষরের মধ্যে শিরোনাম, পাঠ বা প্রশ্ন লিখুন।'):
      result.code===503?t('Gemini is unavailable. Search the collection by name or opening words.','Gemini उपलब्ध नहीं है। नाम या शुरुआती शब्दों से संग्रह में खोजें।','Gemini এখন উপলব্ধ নয়। নাম বা প্রথম কয়েকটি শব্দ দিয়ে সংগ্রহে খুঁজুন।'):
      t('Gemini could not return a reliable answer. Try again or browse the local matches.','Gemini से विश्वसनीय उत्तर नहीं मिला। दोबारा पूछें या संग्रह में खोजें।','Gemini থেকে নির্ভরযোগ্য উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন বা সংগ্রহে খুঁজুন।')
    return <p className="sl-match" role="alert">{message}</p>
  }
  return <>
    {!result.study&&result.matches.some(match=>!match.live) && <div className="sl-options">
      <label>{t('Meaning','अर्थ','অর্থ')}<TranslationPicker/></label>
    </div>}
    {!result.study&&result.status!=='matched'&&<p className="sl-match" role="status">{result.matches.length
      ?t('These are possible matches. The identification is uncertain.','ये संभावित पाठ हैं। पहचान निश्चित नहीं है।','এগুলি সম্ভাব্য মিল। সঠিক পাঠ নিশ্চিত নয়।')
      :t('I couldn’t identify a reliable match in this collection. Try more words, a deity or a scripture name.',
        'संग्रह में पक्की पहचान नहीं हो सकी। कुछ और शब्द, देवता या ग्रंथ का नाम लिखें।',
        'এই সংগ্রহে নিশ্চিত মিল পাওয়া যায়নি। আরও কিছু শব্দ, দেবতা বা গ্রন্থের নাম লিখুন।')}</p>}
    {result.study&&<StudyResult study={result.study} uncertain={result.status==='uncertain'}/>}
    {result.matches.map(match=>match.live
      ?<LiveResult key={match.id+':'+match.line} source={match.live} line={match.line} answer={match}/>
      :<Discovery key={match.id+':'+match.line} match={match}/>)}
  </>
}
