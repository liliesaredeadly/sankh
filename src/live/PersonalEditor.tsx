import {useEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import {languages,languageNames,useApp,type Lang} from '../shared'
import {locales,parseText,type Personal} from './personal'
import {SourceLookup} from './SourceLookup'
import {referenceUrl} from './wikisource'

export function SpeechLocale({value,onChange}:{value:string,onChange:(locale:string)=>void}){
  const {t}=useApp()
  return <label className="lv-locale">{t('Speech language','बोलने की भाषा','কথার ভাষা')}
    <select value={value} onChange={e=>onChange(e.target.value)}>
      {locales.map(locale=>{
        const code=locale.split('-')[0] as Lang
        return <option key={locale} value={locale}>{languages[code]}{code!=='en'&&' · '+languageNames[code]}</option>
      })}
    </select>
  </label>
}

export function PersonalEditor({initial,locale,query,edition,close,save}:{initial?:Personal,locale:string,query?:string,edition?:string,close:()=>void,save:(entry:Personal|null)=>boolean}){
  const dialog=useRef<HTMLDialogElement>(null)
  const {t}=useApp()
  const [title,setTitle]=useState(initial?.title??'')
  const [tradition,setTradition]=useState(initial?.tradition??'')
  const [speech,setSpeech]=useState(initial?.locale??locale)
  const [body,setBody]=useState(initial?.body??'')
  const [ref,setRef]=useState(initial?.ref)
  const [error,setError]=useState('')
  const [confirm,setConfirm]=useState(false)
  useEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>el.close()
  },[])
  function submit(entry:Personal|null){
    if(!save(entry))setError(t('This browser could not save your changes. Check device storage.','ब्राउज़र में जगह की जाँच करें।','ব্রাউজারে খালি জায়গা আছে কি না দেখুন।'))
  }
  return <dialog ref={dialog} className="lv-editor" aria-labelledby="version-title" onCancel={close}>
    <form onSubmit={e=>{
      e.preventDefault()
      if(!title.trim()||!parseText(body).length){
        setError(t('Enter a name and 1–500 lines. Keep each line under 400 characters and each meaning under 600.',
          'नाम और 1–500 पंक्तियाँ दें। हर पंक्ति 400 और अर्थ 600 अक्षरों तक रखें।',
          'নাম ও ১–৫০০টি লাইন দিন। প্রতি লাইনে ৪০০ এবং অর্থে ৬০০ অক্ষর পর্যন্ত লিখুন।'))
        return
      }
      const id=initial?.id??'personal-'+(crypto.randomUUID?.()??Date.now().toString(36))
      submit({id,title:title.trim(),tradition:tradition.trim(),locale:speech,body:body.trim(),ref})
    }}>
      <header><h2 id="version-title">{initial?t('Edit my version','पाठ बदलें','পাঠ সম্পাদনা'):t('Add my version','अपना पाठ जोड़ें','নিজের পাঠ যোগ করুন')}</h2>
        <button type="button" onClick={close} aria-label={t('Close','बंद करें','বন্ধ করুন')}><X size={20}/></button></header>
      <p>{t('Saved in this browser only. Listening uses your browser’s speech service. Language support varies by device.',
      'पाठ सिर्फ़ इस ब्राउज़र में रहेगा। सुनने के लिए ब्राउज़र की वॉइस सेवा का उपयोग होगा। भाषाएँ डिवाइस पर निर्भर हैं।',
      'পাঠ শুধু এই ব্রাউজারে থাকবে। শোনার সময় ব্রাউজারের ভয়েস পরিষেবা ব্যবহার হয়। ভাষার সুবিধা ডিভাইস অনুযায়ী বদলায়।')}</p>
      {!initial&&!body&&!ref&&<SourceLookup query={query} edition={edition} onLoad={page=>{
        setTitle(page.title)
        setRef(page.ref)
        setBody(page.body)
        setSpeech(page.ref.language==='sa'?'hi-IN':page.ref.language+'-IN')
        setError('')
      }}/>}
      {ref&&<p><a className="lv-ref" href={referenceUrl(ref)} target="_blank" rel="noopener noreferrer">Wikisource ↗</a> · {t('Review the lines below. Remove headings or commentary before saving.','पंक्तियाँ जाँचें। शीर्षक और टीका हटा दें।','লাইনগুলি দেখুন। শিরোনাম ও টীকা সরিয়ে রাখুন।')}</p>}
      <label>{t('Title','शीर्षक','শিরোনাম')}<input dir="auto" className="field" maxLength={90} required value={title} onChange={e=>setTitle(e.target.value)}/></label>
      <label>{t('Family, region or tradition (optional)','परिवार, क्षेत्र या परंपरा (वैकल्पिक)','পরিবার, অঞ্চল বা পরম্পরা (ঐচ্ছিক)')}
        <input dir="auto" className="field" maxLength={90} value={tradition} onChange={e=>setTradition(e.target.value)}/></label>
      <SpeechLocale value={speech} onChange={setSpeech}/>
      <label>{t('Chant text','पाठ','পাঠ')}
        <textarea dir="auto" className="field" rows={6} maxLength={50000} required value={body} onChange={e=>setBody(e.target.value)}
          placeholder={t('One line at a time. Add a meaning with :: after a line.','हर पंक्ति अलग लिखें। अर्थ से पहले :: लगाएँ।','একটি করে লাইন লিখুন। অর্থের আগে :: দিন।')}/>
      </label>
      <p>{t('Keep refrains in their original order. Use a new line for each phrase, with an optional meaning after ::','टेक को क्रम में दोहराएँ। हर अंश अलग पंक्ति में रखें और चाहें तो :: के बाद अर्थ लिखें।','ধুয়া সঠিক ক্রমে রাখুন। প্রতি অংশ নতুন লাইনে লিখে চাইলে :: দিয়ে অর্থ যোগ করুন।')}</p>
      {error&&<p role="alert">{error}</p>}
      <footer>
        {initial&&<button type="button" className="lv-delete" onClick={()=>confirm?submit(null):setConfirm(true)}>
          {confirm?t('Confirm removal','हटाने की पुष्टि करें','মুছে ফেলা নিশ্চিত করুন'):t('Remove','हटाएँ','মুছুন')}</button>}
        <button type="submit" className="btn">{t('Save and follow','सहेजें और पढ़ें','সংরক্ষণ করে পড়ুন')}</button>
      </footer>
    </form>
  </dialog>
}
