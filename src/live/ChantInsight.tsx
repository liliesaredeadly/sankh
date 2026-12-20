import {useEffect, useState} from 'react'
import {Sparkles} from 'lucide-react'
import {languages, useApp, type Lang} from '../shared'
import {direction} from '../i18n.ts'
import type {Discovery} from './listener.js'

type Meaning={language:Lang,explanation:string,tradition?:string}

// Changing the meaning language should work after the microphone is stopped.
// Only the recognized words and optional title are reused, never the recording.
async function explain(heard:Discovery,language:Lang,signal:AbortSignal):Promise<Meaning>{
  const response=await fetch('/api/explore-shlokas',{
    method:'POST',headers:{'Content-Type':'application/json'},signal,
    body:JSON.stringify({
      query:[heard.title,heard.transcript].filter(Boolean).join('\n'),
      lang:language,replyLanguage:language,
    })
  })
  if(!response.ok)throw Error()
  const data=await response.json()
  const result=data.study??(data.matches?.length===1?data.matches[0]:null)
  if(!result||result.language!==language||typeof result.explanation!=='string'||!result.explanation.trim())throw Error()
  return {language,explanation:result.explanation,tradition:typeof result.tradition==='string'?result.tradition:''}
}

export function ChantInsight({heard,matched=false}:{heard:Discovery,matched?:boolean}){
  const {t,translation}=useApp()
  const [retry,setRetry]=useState(0)
  const [answer,setAnswer]=useState<{clip:Discovery,language:Lang,meaning?:Meaning}>()
  useEffect(()=>{
    if(translation===heard.language)return
    const controller=new AbortController()
    const timeout=AbortSignal.timeout(30000)
    const signal=AbortSignal.any([controller.signal,timeout])
    explain(heard,translation,signal).then(meaning=>{
      if(!signal.aborted)setAnswer({clip:heard,language:translation,meaning})
    }).catch(()=>{
      if(!controller.signal.aborted)setAnswer({clip:heard,language:translation})
    })
    return ()=>controller.abort()
  },[heard,translation,retry])
  const current=answer?.clip===heard&&answer.language===translation
  const meaning=translation===heard.language?heard:current?answer.meaning:undefined
  const certain=heard.status==='identified'&&heard.title
  return <article className={'lv-insight'+(matched?' lv-inline':'')} aria-live="polite">
    {!matched&&<>
      <p className="lv-kicker"><Sparkles size={15} aria-hidden="true"/>
        {certain?t('Gemini suggests','Gemini का सुझाव','Gemini-এর ধারণা'):
          t('Uncertain match','पहचान अनिश्चित है','শনাক্তকরণ অনিশ্চিত')}</p>
      <h2 dir="auto">{certain?heard.title:t('Which chant is this?','यह कौन सा पाठ है?','এটি কোন পাঠ?')}</h2>
      <div className="lv-heard">
        <h3>{t('Words heard','सुने गए शब्द','শোনা শব্দ')}</h3>
        <p dir="auto">{heard.transcript}</p>
      </div>
    </>}
    {(!meaning||meaning.explanation||meaning.tradition)&&<div className="lv-interpretation">
      <h3>{t('Gemini explanation','Gemini की व्याख्या','Gemini-এর ব্যাখ্যা')} · <bdi>{languages[translation]}</bdi></h3>
      {meaning?<div lang={translation} dir={direction(translation)}>
        {meaning.explanation&&<p>{meaning.explanation}</p>}
        {meaning.tradition&&<p className="lv-tradition">{meaning.tradition}</p>}
      </div>:current?<div role="alert">
        {t('Could not explain this in the selected language.','चुनी हुई भाषा में अर्थ नहीं मिला।','নির্বাচিত ভাষায় ব্যাখ্যা পাওয়া যায়নি।')}
        <button type="button" onClick={()=>{setAnswer(undefined);setRetry(n=>n+1)}}>{t('Try again','फिर कोशिश करें','আবার চেষ্টা করুন')}</button>
      </div>:<p role="status">{t('Preparing the explanation…','व्याख्या तैयार हो रही है…','ব্যাখ্যা তৈরি হচ্ছে…')}</p>}
    </div>}
    {!matched&&<small>{certain
      ?t('This identification may vary by version. Check it against your text.','पाठभेद से पहचान बदल सकती है। अपने पाठ से मिलाएँ।','পাঠভেদে পরিচয় বদলাতে পারে। আপনার পাঠের সঙ্গে মিলিয়ে নিন।')
      :t('The source is uncertain. Chant another distinctive line.','स्रोत स्पष्ट नहीं है। एक और विशिष्ट पंक्ति गाएँ।','সূত্র নিশ্চিত নয়। আরও একটি স্বতন্ত্র পঙ্‌ক্তি গেয়ে শুনান।')}</small>}
  </article>
}
