import {useRef,useEffect,useState} from 'react'
import {Search} from 'lucide-react'
import {languages,languageNames,useApp,type Lang} from '../shared'
import {editions,nativeTitle,loadSource,searchSource,type Result} from './wikisource'

type Imported=Awaited<ReturnType<typeof loadSource>>
export function SourceLookup({query,edition='sa',onLoad}:{query?:string,edition?:string,onLoad:(page:Imported)=>void}){
  const {t}=useApp()
  const [language,setLanguage]=useState(()=>editions.includes(edition)?edition:'sa')
  const [value,setValue]=useState(query?.slice(0,120)??'')
  const [results,setResults]=useState<Result[]>([])
  const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(false)
  const task=useRef<AbortController|null>(null)
  useEffect(()=>()=>task.current?.abort(),[])
  function reset(){
    task.current?.abort()
    setLoading(false)
    setMessage('')
    setResults([])
  }
  async function run(choice?:Result){
    if(!value.trim()||loading)return
    const controller=new AbortController()
    task.current=controller
    setLoading(true)
    setMessage('')
    const timer=setTimeout(()=>controller.abort('timeout'),15000)
    try{
      if(choice){
        const page=await loadSource(language,choice,controller.signal)
        if(!controller.signal.aborted)onLoad(page)
      }else{
        setResults([])
        const found=await searchSource(language,value,controller.signal)
        if(controller.signal.aborted)return
        setResults(found)
        if(!found.length)setMessage(t('No results. Try a title in its original script.','मूल लिपि में शीर्षक खोजें।','মূল লিপিতে শিরোনাম খুঁজুন।'))
      }
    }catch{
      if(!controller.signal.aborted||controller.signal.reason==='timeout')setMessage(t('Could not load this text. Open the source or paste your version below.','पाठ नहीं मिला। स्रोत खोलें या नीचे अपना पाठ लिखें।','পাঠ পাওয়া যায়নি। উৎস খুলুন বা নীচে নিজের পাঠ লিখুন।'))
    }finally{
      clearTimeout(timer)
      if(task.current===controller)setLoading(false)
    }
  }
  return <details className="lv-online" open={query!==undefined}>
    <summary>{t('Find a text on Wikisource','विकिस्रोत पर पाठ खोजें','উইকিসংকলনে পাঠ খুঁজুন')}</summary>
    <p>{t('Search sends only the title or words you enter here to Wikisource. Select a text to review its lines.',
      'खोजने पर सिर्फ़ यहाँ लिखे शब्द विकिस्रोत को भेजे जाएँगे। पंक्तियाँ देखने के लिए पाठ चुनें।',
      'খুঁজলে শুধু এখানে লেখা শব্দগুলি উইকিসংকলনে পাঠানো হবে। লাইন দেখতে পাঠ বাছুন।')}</p>
    <select className="field" aria-label="Wikisource edition" value={language} onChange={e=>{reset();setLanguage(e.target.value)}}>
      {editions.map(code=><option key={code} value={code}>{languages[code as Lang]} · {languageNames[code as Lang]}</option>)}
    </select>
    <div><input dir="auto" className="field" aria-label="Wikisource search" maxLength={120} value={value}
      placeholder={language==='sa'?'शिवताण्डवस्तोत्रम्':t('Title or words','शीर्षक या शब्द','শিরোনাম বা শব্দ')}
      onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();void run()}}}
      onChange={e=>{reset();setValue(e.target.value)}}/>
      <button className="btn" type="button" aria-label={t('Search Wikisource','विकिस्रोत पर खोजें','উইকিসংকলনে খুঁজুন')} disabled={!value.trim()||loading} onClick={()=>void run()}><Search size={18}/></button>
    </div>
    {nativeTitle(value,language)!==value&&<small>{nativeTitle(value,language)}</small>}
    <p role="status">{loading?t('Loading…','लोड हो रहा है…','লোড হচ্ছে…'):message}</p>
    {results.map(row=><div key={row.pageid}>
      <button type="button" disabled={loading} className="lv-source-title" onClick={()=>void run(row)}>{row.title}</button>
      <a target="_blank" rel="noopener noreferrer" href={'https://'+language+'.wikisource.org/?curid='+row.pageid}>{t('Source','स्रोत','উৎস')} ↗</a>
    </div>)}
  </details>
}
