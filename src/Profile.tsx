import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {ArrowRight,Check} from 'lucide-react'
import {langCodes, languages, languageNames, useApp, type Region, type Lang} from './shared'
import {traditions, regionKeys} from './planner/model'
import {direction} from './languages'
import {Cloud} from './Cloud'
import {InstallApp} from './InstallApp'
import './profile.css'

function PreferencesForm({welcome}:{welcome:boolean}) {
  const {t, name, region, lang, translation, update, toast}=useApp()
  const [draftName,setDraftName]=useState(name)
  const [draftRegion,setDraftRegion]=useState<Region>(region)
  const [draftTranslation,setDraftTranslation]=useState<Lang>(translation)
  const navigate=useNavigate()
  const copy=t('Save preferences','पसंद सहेजें','পছন্দ সংরক্ষণ করুন')
  return <form className="panel prefs" onSubmit={e=>{
    e.preventDefault()
    update({name:draftName.trim(),region:draftRegion,translation:draftTranslation,onboarded:true})
    toast(t('Preferences saved','पसंद सहेजी गई','পছন্দ সংরক্ষিত হয়েছে'))
    if(welcome)navigate('/')
  }}>
    <label>{t('App language','ऐप की भाषा','অ্যাপের ভাষা')}
      <select className="field" value={lang} onChange={e=>update({lang:e.target.value as Lang})}>
        {langCodes.map(code=><option key={code} value={code} lang={code} dir={direction(code)}>
          {languages[code]}{code!=='en'&&' · '+languageNames[code]}
        </option>)}
      </select>
    </label>
    <label>{t('Preferred translation','अनुवाद की भाषा','অনুবাদের ভাষা')}
      <select value={draftTranslation} className="field" onChange={e=>setDraftTranslation(e.target.value as Lang)}>
        {langCodes.map(code=><option key={code} value={code} lang={code} dir={direction(code)}>{languages[code]}{code!=='en'&&' · '+languageNames[code]}</option>)}
      </select>
    </label>
    <label>{t('Family tradition','पारिवारिक परंपरा','পারিবারিক রীতি')}
      <select className="field" value={draftRegion} onChange={e=>setDraftRegion(e.target.value as Region)}>
        {regionKeys.map(key=><option key={key} value={key}>{traditions[key][lang]}</option>)}
      </select>
      <span>{t('You can choose a different tradition for each puja.','आप हर पूजा के लिए अलग परंपरा चुन सकते हैं।','প্রতিটি পুজোর জন্য আলাদা রীতি বেছে নিতে পারেন।')}</span>
    </label>
    <label>{t('First name (optional)','नाम (वैकल्पिक)','নাম (ঐচ্ছিক)')}
      <input className="field" type="text" maxLength={30} value={draftName} autoComplete="given-name" onChange={e=>setDraftName(e.target.value)}/>
    </label>
    <button className="btn" type="submit">{welcome?t('Get started','शुरू करें','শুরু করুন'):copy}{welcome?<ArrowRight size={17}/>:<Check size={16}/>}</button>
  </form>
}

export function Profile({welcome=false}:{welcome?:boolean}) {
  const {t,name,region,translation}=useApp()
  return <div className="profile-layout">
    <div className="profile-main">
      <div className="profile-heading">
        <p className="eyebrow">SANKH · <span lang="hi">शंख</span> · <span lang="bn">শঙ্খ</span></p>
        <h1>{welcome?t('Welcome to SANKH','शंख में आपका स्वागत है','শঙ্খে স্বাগতম'):t('Your preferences','आपकी पसंद','আপনার পছন্দ')}</h1>
        <p>{t('Plan a puja in your family tradition and choose how you’d like to read each shloka.','अपनी परंपरा के अनुसार पूजा की योजना बनाएँ और श्लोक का अर्थ अपनी भाषा में पढ़ें।','পারিবারিক রীতি মেনে পুজোর আয়োজন করুন আর নিজের ভাষায় শ্লোকের অর্থ পড়ুন।')}</p>
        <InstallApp/>
        <img alt="" src="/art/temple.webp"/>
      </div>
      <PreferencesForm welcome={welcome} key={JSON.stringify([name,region,translation])}/>
    </div>
    <div className="panel profile-cloud"><Cloud/></div>
  </div>
}
