import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, CalendarDays, ChevronRight, MapPin, Plus, Sun, BookOpen, Mic } from 'lucide-react'
import { useApp, useStored } from './shared'
import { usePlans } from './planner'
import { useReadings } from './shlokas'
import { useUpcoming } from './calendar'
import { labelDate } from './calendar/useCalendar'
import { InstallApp } from './InstallApp'
import './home.css'

function Lotus(){
  return <svg aria-hidden="true" className="greeting-lotus" viewBox="0 0 68 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    <path d="M34 40Q14 25 34 3Q54 25 34 40Z"/>
    <path d="M34 40Q10 36 11 12Q21 14 25 20M34 40Q58 36 57 12Q47 14 43 20"/>
    <path d="M34 40Q13 45 2 24L13 26M34 40Q55 45 66 24L55 26M18 44Q34 42 50 44"/>
  </svg>
}
function Featured(){
  const {t,toast}=useApp()
  const {recent,featured}=useReadings()
  const [saved,setSaved]=useStored<string[]>('savedShlokas',[])
  const marked=saved.includes(featured.id)
  const label=marked?t('Remove bookmark','बुकमार्क हटाएँ','বুকমার্ক সরান'):t('Save shloka','श्लोक सहेजें','শ্লোক সংরক্ষণ করুন')
  const isFirst=featured.id==='vakratunda'
  const art=isFirst?'ganesha':'temple'
  function bookmark(){
    setSaved(marked?saved.filter(id=>id!==featured.id):[featured.id,...saved])
    toast(marked?t('Bookmark removed','बुकमार्क हटा दिया','বুকমার্ক সরানো হয়েছে'):t('Shloka saved','श्लोक सहेजा गया','শ্লোক সংরক্ষিত হয়েছে'))
  }
  return <section className="featured-section">
    <div className="home-heading">
      <h2><BookOpen/>{recent.length?t('Continue reading','आगे पढ़ें','পড়া চালিয়ে যান'):t('Featured shloka','चुना हुआ श्लोक','নির্বাচিত শ্লোক')}</h2>
      <Link to="/shlokas">{t('Explore all','सभी देखें','সব দেখুন')}<ArrowRight/></Link>
    </div>
    <article className="reading-panel panel">
      <img alt="" src={'/art/'+art+'.webp'}/>
      <div className="read-content">
        <h3>{featured.title}</h3>
        <p className="sanskrit-preview" lang="sa">{featured.original}</p>
        <p className="meaning-preview" dir="auto" lang={featured.meaningLang}>{featured.meaning}</p>
        <Link className="read-link" to={'/shlokas/'+featured.id}>{t('Read line by line','पंक्ति दर पंक्ति पढ़ें','পঙ্‌ক্তি ধরে পড়ুন')}<ArrowRight size={17}/></Link>
      </div>
      <button type="button" className="home-save" title={label} aria-label={label} aria-pressed={marked} onClick={bookmark}><Bookmark size={19} fill={marked?'currentColor':'none'}/></button>
    </article>
  </section>
}

function Festivals({calendar}:{calendar:ReturnType<typeof useUpcoming>}){
  const {lang,t}=useApp()
  const {events,loading,error,city,retry}=calendar
  return <section className="festivals-section">
    <div className="home-heading">
      <h2><CalendarDays/>{t('Upcoming festivals','आने वाले पर्व','আসন্ন উৎসব')}</h2>
      <Link to="/calendar">{t('Calendar','पंचांग','পঞ্জিকা')}<ArrowRight/></Link>
    </div>
    <div className="upcoming panel" aria-busy={loading}>
      {loading?<p role="status">{t('Calculating dates…','तिथियों की गणना हो रही है…','তারিখ গণনা হচ্ছে…')}</p>:
      error?<p role="alert">{error} <button className="read-link" onClick={retry}>{t('Retry','फिर प्रयास करें','আবার চেষ্টা করুন')}</button></p>:
      events.length===0?<p>{t('No observances in the next 90 days.','अगले 90 दिनों में कोई पर्व नहीं है।','আগামী ৯০ দিনে কোনও উৎসব নেই।')}</p>:
      events.slice(0,3).map(event=><Link to={event.href} className="upcoming-item" key={event.id}>
        <time dateTime={event.date}><b>{labelDate(event.date,lang,{day:'numeric'})}</b>{labelDate(event.date,lang,{month:'short'})}</time>
        <div><h3>{event.title}</h3><p>{labelDate(event.date,lang,{weekday:'long'})}<span>·</span>{event.subtitle}</p></div>
        <ChevronRight size={18}/>
      </Link>)}
      <div className="upcoming-city"><MapPin size={13}/>{city} · {t('Local dates','स्थानीय तिथियाँ','স্থানীয় তারিখ')}</div>
    </div>
  </section>
}

export function Home(){
  const {t,lang,name,onboarded}=useApp()
  const {recent}=useReadings()
  const plans=usePlans()
  const calendar=useUpcoming()
  const {today}=calendar
  const quick=[
    {to:'/planner?tab=saved',art:'kalash',name:t('My pujas','मेरी पूजाएँ','আমার পুজো'),hint:t('Saved plans','सहेजी योजनाएँ','সংরক্ষিত পরিকল্পনা')},
    {to:'/shlokas',art:'book',name:t('Shlokas','श्लोक खोजें','শ্লোক খুঁজুন'),hint:t('Line by line','अर्थ सहित','পঙ্‌ক্তি ধরে অর্থ')},
    {to:'/vidhi'+(plans.length===1?'/'+plans[0].id:''),art:'diya',name:t('Puja vidhi','पूजा विधि','পুজোর নিয়ম'),hint:t('Step-by-step guide','चरणबद्ध मार्गदर्शन','ধাপে ধাপে নির্দেশিকা')},
    {to:'/shopping'+(plans.length===1?'/'+plans[0].id:''),art:'basket',name:t('Shopping list','खरीदारी सूची','কেনাকাটার তালিকা'),hint:t('Samagri & budget','सामग्री और बजट','উপকরণ ও বাজেট')},
  ]
  return <div className="dashboard">
    <section className="welcome-banner">
      <div className="banner-content">
        <p className="today-label"><Sun size={18}/><time dateTime={today}>{labelDate(today,lang,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</time></p>
        <h1>{t('Namaste','नमस्ते','নমস্কার')}{name?', '+name.split(' ')[0]:''}<Lotus/></h1>
        <p className="tagline">{t('Traditions, understood. Rituals, simplified.','परंपराओं को समझें। पूजा को सरल बनाएँ।','ঐতিহ্যকে জানুন। পুজো হোক সহজ।')}</p>
        <div className="banner-actions">
          <Link className="btn" to="/planner"><Plus size={19}/>{t('Plan a puja','पूजा की योजना बनाएँ','পুজোর পরিকল্পনা করুন')}</Link>
          <Link className="btn read-btn" to="/live"><Mic size={18}/>{t('Live Shloka','लाइव श्लोक','লাইভ শ্লোক')}</Link>
        </div>
      </div>
    </section>
    <nav className="quick-links" aria-label={t('Quick access','त्वरित पहुँच','সহজে খুঁজুন')}>
      {quick.map(card=><Link key={card.art} to={card.to} className="quick-link panel">
        <img src={'/art/'+card.art+'.webp'} alt=""/>
        <div><h2>{card.name}</h2><p>{card.hint}</p></div>
        <ChevronRight size={17}/>
      </Link>)}
    </nav>
    <InstallApp home/>
    <div className="home-columns"><Featured/><Festivals calendar={calendar}/></div>
    {(plans.length>0||recent.length>0)&&<div className="home-columns activity-columns">
      {plans.length>0&&<section>
        <div className="home-heading"><h2>{t('Saved pujas','सहेजी गई पूजाएँ','সংরক্ষিত পুজো')}</h2><Link to="/planner?tab=saved">{t('View all','सभी देखें','সব দেখুন')}<ArrowRight/></Link></div>
        {plans.slice(0,3).map(plan=><div key={plan.id} className="panel activity-item">
          <Link to={'/puja/'+plan.id}>{plan.title}</Link>
          <Link to={'/shopping/'+plan.id}>{plan.done.toLocaleString(lang)}/{plan.total.toLocaleString(lang)} {t('ready','तैयार','প্রস্তুত')} <ChevronRight size={16}/></Link>
        </div>)}
      </section>}
      {recent.length>0&&<section>
        <div className="home-heading"><h2>{t('Recently explored','हाल में पढ़े','সম্প্রতি পড়া')}</h2><Link to="/shlokas?list=recent">{t('History','इतिहास','ইতিহাস')}<ArrowRight/></Link></div>
        {recent.slice(0,3).map(entry=><Link className="panel activity-item" to={'/shlokas/'+entry.id} key={entry.id}>{entry.title}<ChevronRight size={16}/></Link>)}
      </section>}
    </div>}
    {!onboarded&&<Link className="personalise panel" to="/welcome">
      <img src="/art/lotus.webp" alt=""/>
      <div><h2>{t('Make SANKH yours','अपनी पसंद चुनें','নিজের মতো করে সাজান')}</h2>
        <p>{t('Choose your language, translations and family tradition.','भाषा, अनुवाद और पारिवारिक परंपरा चुनें।','ভাষা, অনুবাদ ও পারিবারিক রীতি বেছে নিন।')}</p>
      </div>
      <ArrowRight size={19}/>
    </Link>}
  </div>
}
