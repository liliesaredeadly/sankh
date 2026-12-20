import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, RotateCcw, Square, Volume2 } from 'lucide-react'
import { useApp } from '../shared'
import { hasTranslation } from '../i18n'
import { materials, pujas } from './model'
import { stages, practice } from './stages'
import type { PlanProps } from './index'
export { stages } from './stages'

export function Guide({plan,update}:PlanProps) {
  const {lang,t,toast}=useApp()
  const [playing,setPlaying]=useState(false)
  const steps=stages(plan)
  const [current,setCurrent]=useState(plan.step)
  const stage=steps[current]
  const showSummary=stage && !hasTranslation(lang,stage.body.en)
  const supplies=stage&&materials(plan).filter(item=>stage.items.includes(item.id)&&plan.status[item.id]!=='skip')
  const audio='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
  useEffect(()=>{
    setPlaying(false)
    return ()=>{ if (audio) window.speechSynthesis.cancel() }
  },[audio,current,lang])
  function speak() {
    if (playing) {
      window.speechSynthesis.cancel()
      setPlaying(false)
      return
    }
    const utterance=new SpeechSynthesisUtterance(stage.title[lang]+'. '+(showSummary?stage.summary[lang]:stage.body[lang]))
    utterance.lang=lang+'-IN'
    utterance.rate=.9
    utterance.onend=()=>setPlaying(false)
    utterance.onerror=e=>{
      setPlaying(false)
      if (!['canceled','interrupted'].includes(e.error)) toast(t('Voice unavailable on this device.','इस डिवाइस पर आवाज़ उपलब्ध नहीं है।','এই ডিভাইসে কণ্ঠস্বর পাওয়া যাচ্ছে না।'))
    }
    setPlaying(true)
    window.speechSynthesis.speak(utterance)
  }
  function go(step:number) {
    if (step>plan.step) update({step})
    setCurrent(step)
  }
  return <div className="pp-guide">
    <aside className="panel pp-box">
      <div className="pp-between">
        <h2>{t('Your progress','आपकी प्रगति','আপনার অগ্রগতি')}</h2>
        <span>{plan.step.toLocaleString(lang)} / {steps.length.toLocaleString(lang)}</span>
      </div>
      <progress value={plan.step} max={steps.length} aria-label={t('Steps complete','पूरे चरण','সম্পন্ন ধাপ')}/>
      <ol>{steps.map((s,i)=><li key={s.title.en}>
        <button disabled={i>plan.step} aria-current={current===i?'step':undefined} onClick={()=>go(i)}>
          <span>{i<plan.step?<Check size={15}/>:(i+1).toLocaleString(lang)}</span>{s.title[lang]}
        </button>
      </li>)}</ol>
    </aside>
    {stage?<section className="panel pp-box pp-stage" aria-live="polite">
      <div className="pp-between">
        <span className="eyebrow">{t('Step','चरण','ধাপ')} {(current+1).toLocaleString(lang)} · {practice[stage.practice][lang]}</span>
        {audio&&<button className="pp-link" onClick={speak}>{playing?<><Square size={15}/>{t('Stop','रोकें','থামান')}</>:<><Volume2 size={17}/>{t('Listen','सुनें','শুনুন')}</>}</button>}
      </div>
      <h2>{stage.title[lang]}</h2>
      {showSummary?<><p>{stage.summary[lang]}</p>
        <p className="pp-muted" lang="en" dir="ltr"><strong>English</strong> · {stage.body.en}</p></>:<p>{stage.body[lang]}</p>}
      {stage.prayer&&<Link className="pp-link" to={'/shlokas/'+pujas[plan.puja].shloka}><BookOpen size={17}/>{t('Read the prayer','प्रार्थना पढ़ें','প্রার্থনা পড়ুন')}<ArrowRight size={16}/></Link>}
      {supplies?.length>0&&<div className="pp-box pp-needs"><h3>{t('Keep nearby','पास रखें','কাছে রাখুন')}</h3>
        <p>{supplies.map(i=>i.name[lang]).join(' · ')}</p>
      </div>}
      <div className="pp-between">
        <button className="pp-link" disabled={!current} onClick={()=>go(current-1)}><ArrowLeft size={17}/>{t('Previous','पिछला','আগের ধাপ')}</button>
        <button className="btn" onClick={()=>go(current+1)}>{current===steps.length-1?t('Finish','समाप्त करें','শেষ করুন'):current<plan.step?t('Next','आगे','পরের ধাপ'):t('Complete step','चरण पूरा करें','ধাপ শেষ করুন')}<Check size={17}/></button>
      </div>
    </section>:<div className="panel pp-empty">
      <CircleCheck size={36}/>
      <h2>{t('All steps complete','सभी चरण पूरे हुए','সব ধাপ সম্পন্ন হয়েছে')}</h2>
      <Link className="btn" to={'/puja/'+plan.id}>{t('Back to plan','योजना पर लौटें','পরিকল্পনায় ফিরুন')}</Link>
      <button className="pp-link" onClick={()=>{update({step:0});setCurrent(0)}}><RotateCcw size={15}/>{t('Start again','फिर से शुरू करें','আবার শুরু করুন')}</button>
    </div>}
  </div>
}
