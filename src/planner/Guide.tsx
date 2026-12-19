import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleCheck, RotateCcw, Square, Volume2 } from 'lucide-react'
import { useApp } from '../shared'
import { l, materials, pujas, recipe, type Local, type Plan } from './model'
import type { PlanProps } from './index'

const practice={
  common:l('Common practice','सामान्य विधि','প্রচলিত পদ্ধতি'),
  regional:l('Regional custom','क्षेत्रीय परंपरा','আঞ্চলিক রীতি'),
  family:l('Optional family custom','वैकल्पिक पारिवारिक रीति','ঐচ্ছিক পারিবারিক রীতি'),
  confirm:l('Confirm with your priest','पंडित से पुष्टि करें','পুরোহিতের সঙ্গে মিলিয়ে নিন')
}

type Stage = {title:Local, body:Local, items:string[], practice:keyof typeof practice, prayer?:boolean}

export function stages(plan:Plan):Stage[] {
  const {puja,region}=plan
  const localItems={
    satyanarayana:['tulsi'],
    ganesh:['durva'],
    lakshmi:[region==='bengali'?'paste':'kheel'],
    saraswati:['book',region==='bengali'?'kul':'yellow']
  }
  const offerings={
    satyanarayana:l('Set out fresh flowers and tulsi leaves for Vishnu. Offer them with the prayer used in your home.','विष्णु के लिए फूल और तुलसी रखें। अपने घर की प्रार्थना के साथ अर्पित करें।','বিষ্ণুর জন্য তাজা ফুল ও তুলসীপাতা রাখুন। বাড়ির প্রার্থনার সঙ্গে নিবেদন করুন।'),
    ganesh:l('Place fresh flowers and durva grass before Ganesha as your family does.','घर की रीति के अनुसार गणेश जी को ताज़े फूल और दूर्वा अर्पित करें।','ঘরের রীতি মেনে গণেশকে ফুল আর দূর্বা দিন।'),
    lakshmi:l('Offer fresh flowers to Lakshmi. Include a lotus if available and customary.','लक्ष्मी जी को ताज़े फूल चढ़ाएँ। परंपरा हो और उपलब्ध हो तो कमल भी चढ़ाएँ।','লক্ষ্মীকে তাজা ফুল দিন। প্রচলন থাকলে আর পাওয়া গেলে পদ্মও দিন।'),
    saraswati:l('Set books and a pen near Saraswati. Offer flowers with a prayer for learning.','सरस्वती जी के पास पुस्तकें और कलम रखें। विद्या की प्रार्थना करते हुए फूल चढ़ाएँ।','সরস্বতীর কাছে বই ও কলম রাখুন। বিদ্যার প্রার্থনা করে ফুল নিবেদন করুন।'),
  }
  const steps:Stage[]=[
    {
      title:l('Prepare the space','पूजा स्थल तैयार करें','পুজোর জায়গা সাজান'),
      body:l('Clean the space. Place a cloth on a stable platform, arrange the image or murti and set out water and the offering tray.','स्थान साफ़ करें। चौकी पर कपड़ा बिछाकर चित्र या मूर्ति रखें। पास में जल और पूजा की थाली रखें।','জায়গা পরিষ্কার করে মজবুত পিঁড়িতে কাপড় বিছিয়ে ছবি বা প্রতিমা বসান। জল আর পুজোর থালা সাজান।'),
      items:['base','cloth','image','water','tray'],practice:'common'
    },
    {
      title:l('Arrange the offerings','भोग की तैयारी','নৈবেদ্য সাজান'),
      body:pujas[puja][region],items:[...localItems[puja],...recipe(plan).ingredients.map(i=>i.id)],practice:'regional'
    },
    {
      title:l('Open the puja','पूजा आरंभ करें','পুজোর সূচনা'),
      body:l('Sit together and state your intention. Ask your priest to lead any formal sankalpa, kalash setup and invocation. The linked prayer is an optional reading.','साथ बैठकर अपना भाव बताएं। औपचारिक संकल्प, कलश स्थापना और आवाहन के लिए पंडित का मार्गदर्शन लें। नीचे की प्रार्थना वैकल्पिक है।','একসঙ্গে বসে পুজোর উদ্দেশ্য স্মরণ করুন। আনুষ্ঠানিক সংকল্প, ঘটস্থাপন ও আবাহনে পুরোহিতের নির্দেশ নিন। নীচের প্রার্থনা ঐচ্ছিক।'),
      items:['water','rice','kalash','thread'],practice:'confirm',prayer:true
    },
    {
      title:l('Offer flowers','पुष्प अर्पित करें','ফুল নিবেদন করুন'),
      body:offerings[puja],items:['flowers','garland','durva','tulsi','lotus','book'],practice:'common'
    },
    {
      title:l('Light the lamp','दीप जलाएँ','প্রদীপ জ্বালান'),
      body:l('If customary, offer incense and light the lamp. Keep flames away from cloth and stay with the lamp.','परंपरा हो तो धूप दिखाएँ और दीया जलाएँ। लौ कपड़े से दूर रखें और दीया जलता न छोड़ें।','রীতি থাকলে ধূপ দেখান আর প্রদীপ জ্বালান। আগুন কাপড় থেকে দূরে রাখুন। জ্বলন্ত প্রদীপের কাছে থাকুন।'),
      items:['lamp','wick','ghee','matches','incense'],practice:'family'
    },
    {
      title:l('Present the food','नैवेद्य चढ़ाएँ','ভোগ নিবেদন করুন'),
      body:l('Set out fruit and the prepared dish on clean plates. Offer them with the words or quiet prayer your family uses.','साफ़ थालियों में फल और तैयार भोग रखें। अपने घर की प्रार्थना या मौन भाव से अर्पण करें।','পরিষ্কার থালায় ফল আর রান্না করা ভোগ সাজান। বাড়ির প্রার্থনা বলে বা নীরবে নিবেদন করুন।'),
      items:['fruit','coconut','tray','kheel','kul'],practice:'common'
    }
  ]
  if (puja==='satyanarayana') steps.push({
    title:l('Listen to the katha','कथा सुनें','ব্রতকথা শুনুন'),
    body:l('Read or listen to the Satyanarayana katha together. Follow your family’s text and confirm where this reading falls in your sequence.','मिलकर सत्यनारायण कथा पढ़ें या सुनें। परिवार में प्रचलित पाठ लें और कथा का क्रम पंडित से पूछें।','একসঙ্গে সত্যনারায়ণের পাঁচালি পড়ুন বা শুনুন। পরিবারে প্রচলিত বই ব্যবহার করুন এবং কখন পড়বেন তা পুরোহিতের সঙ্গে মিলিয়ে নিন।'),
    items:['katha'],practice:'confirm'
  })
  steps.push({
    title:l('Close and share prasad','समापन और प्रसाद वितरण','সমাপ্তি ও প্রসাদ বিতরণ'),
    body:l('Join in aarti if customary. Thank the deity and ask your priest about any formal closing rites. Share prasad with everyone present.','परंपरा हो तो आरती करें। आभार व्यक्त करें और समापन के विशेष नियम पंडित से पूछें। सबको प्रसाद बाँटें।','রীতি থাকলে আরতিতে যোগ দিন। কৃতজ্ঞতা জানিয়ে সমাপ্তির বিশেষ নিয়ম পুরোহিতকে জিজ্ঞেস করুন। সকলকে প্রসাদ দিন।'),
    items:['tray','lamp','bell'],practice:'confirm'
  })
  return steps
}

export function Guide({plan,update}:PlanProps) {
  const {lang,t,toast}=useApp()
  const [playing,setPlaying]=useState(false)
  const steps=stages(plan)
  const [current,setCurrent]=useState(plan.step)
  const stage=steps[current]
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
    const utterance=new SpeechSynthesisUtterance(stage.title[lang]+'. '+stage.body[lang])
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
      <p>{stage.body[lang]}</p>
      {stage.prayer&&<Link className="pp-link" to={'/shlokas/'+pujas[plan.puja].shloka}><BookOpen size={17}/>{t('Read the prayer','प्रार्थना पढ़ें','প্রার্থনা পড়ুন')}<ArrowRight size={16}/></Link>}
      <div className="pp-box pp-needs"><h3>{t('Keep nearby','पास रखें','কাছে রাখুন')}</h3>
        <p>{supplies.map(i=>i.name[lang]).join(' · ')}</p>
      </div>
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
