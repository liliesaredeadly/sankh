import {lazy, StrictMode, Suspense, useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter, Link, NavLink, Route, Routes, useLocation} from 'react-router-dom'
import {BookOpen, CalendarDays, Check, ChevronDown, CircleUserRound, Globe, House, ListChecks, Sparkle, UserRound} from 'lucide-react'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/noto-sans-bengali'
import '@fontsource-variable/noto-sans-devanagari'
import '@fontsource-variable/noto-serif-bengali'
import '@fontsource-variable/noto-serif-devanagari'
import './styles.css'
import {AppProvider, languages, languageNames, langCodes, useApp} from './shared'
import {direction} from './languages'
import {Planner, PujaDetails, Shopping, Vidhi} from './planner'
import {Shlokas, ShlokaDetails} from './shlokas'
import {CalendarPage} from './calendar'
import {Profile} from './Profile'
import {Home} from './Home'
const Live=lazy(()=>import('./live').then(({Live})=>({default:Live})))

function LanguageMenu(){
  const {lang, t, update}=useApp()
  const [open,setOpen]=useState(false)
  const [query,setQuery]=useState('')
  const search=useRef<HTMLInputElement>(null)
  const matches=langCodes.filter(code=>
    [code,languages[code],languageNames[code]].some(name=>name.normalize().toLowerCase().includes(query.trim().normalize().toLowerCase())))
  const element=useRef<HTMLDivElement>(null)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!open)return
    setQuery('')
    search.current?.focus({preventScroll:true})
    function dismiss(e:Event){if(!element.current?.contains(e.target as Node))setOpen(false)}
    function keyboard(e:KeyboardEvent){if(e.key==='Escape'){setOpen(false); toggle.current?.focus()}}
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    document.addEventListener('keydown',keyboard)
    return ()=>{
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
      document.removeEventListener('keydown',keyboard)
    }
  },[open])
  return <div className="language-menu" ref={element}>
    <button className="language-trigger" ref={toggle} aria-expanded={open} aria-controls={open?'language-list':undefined} aria-label={t('Language','भाषा','ভাষা')+' · '+languages[lang]} onClick={()=>setOpen(v=>!v)}>
      <Globe size={18}/>{languages[lang]}<ChevronDown size={15}/>
    </button>
    {open&&<div className="language-options panel" id="language-list">
      <input ref={search} type="search" dir="auto" className="field" aria-label={t('Language','भाषा','ভাষা')}
        placeholder={t('Language','भाषा','ভাষা')+' / English'} value={query} onChange={e=>setQuery(e.target.value)}/>
      <div className="language-results">
        {matches.map(code=><button key={code} lang={code} aria-pressed={code===lang}
          onClick={()=>{update({lang:code});setOpen(false);toggle.current?.focus()}}>
          <bdi dir={direction(code)}>{languages[code]}</bdi>
          {code!=='en'&&<small lang="en">{languageNames[code]}</small>}
          {code===lang&&<Check size={17}/>}
        </button>)}
        {!matches.length&&<p role="status">{t('No matches','कोई मिलान नहीं','কোনও মিল নেই')}</p>}
      </div>
      <Link to="/welcome" onClick={()=>setOpen(false)}>{t('Language settings','भाषा सेटिंग','ভাষার সেটিংস')}</Link>
    </div>}
  </div>
}

function Layout(){
  const {t,name,onboarded,lang}=useApp()
  const location=useLocation()
  const links=[
    {url:'/',label:t('Home','होम','হোম'),icon:House},
    {url:'/planner',label:t('Puja Planner','पूजा की योजना','পুজোর পরিকল্পনা'),short:t('Planner','योजना','পরিকল্পনা'),icon:ListChecks},
    {url:'/shlokas',label:t('Shlokas','श्लोक','শ্লোক'),icon:BookOpen},
    {url:'/vidhi',label:t('Puja Vidhi','पूजा विधि','পুজোর নিয়ম'),short:t('Vidhi','विधि','বিধি'),icon:Sparkle},
    {url:'/calendar',label:t('Calendar','पंचांग','পঞ্জিকা'),icon:CalendarDays},
  ]
  const page=location.pathname.split('/')[1]
  const planRoute=page==='puja'||page==='shopping'
  const title=page==='live'?t('Live Shloka','लाइव श्लोक','লাইভ শ্লোক'):links.find(l=>l.url==='/'+page)?.label || (planRoute?links[1].label:t('Your preferences','आपकी पसंद','আপনার পছন্দ'))
  useEffect(()=>{document.title=title+' · SANKH'},[title])
  useEffect(()=>{
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  },[location.pathname])
  return <>
    <a className="skip" href="#content">{t('Skip to content','विषय पर जाएँ','বিষয়বস্তুতে যান')}</a>
    <header className="topbar">
      <div className="wrap top-inner">
        <Link to="/" className="wordmark" aria-label="SANKH"><img alt="" src="/conch.svg"/>SANKH</Link>
        <nav className="navigation" aria-label={t('Main','मुख्य','প্রধান')}>
          {links.map(({url,label,short,icon:Icon})=><NavLink key={url} to={url} end={url==='/'}
            className={({isActive})=>isActive||(url==='/planner'&&planRoute)||(url==='/shlokas'&&page==='live')?'current':''}>
            <Icon size={21}/><span>{label}</span><span>{short||label}</span>
          </NavLink>)}
        </nav>
        <div className="account-nav">
          <LanguageMenu/>
          <Link className="profile-btn" aria-label={t('Profile and preferences','प्रोफ़ाइल और पसंद','প্রোফাইল ও পছন্দ')} to={onboarded?'/profile':'/welcome'}>
            {name?Array.from(name)[0].toLocaleUpperCase(lang):<UserRound size={21}/>}
          </Link>
        </div>
      </div>
    </header>
    <main className="wrap" id="content" tabIndex={-1}>
      {!['en','bn','hi'].includes(lang)&&<div className="language-note">
        <Globe size={14}/>{t('Some text is shown in English.','कुछ पाठ अंग्रेज़ी में है।','কিছু লেখা ইংরেজিতে দেখানো হচ্ছে।')}
      </div>}
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/welcome" element={<Profile welcome/>}/>
        <Route path="/profile" element={<Profile/>}/>
        <Route path="/planner" element={<Planner/>}/>
        <Route path="/puja/:id" element={<PujaDetails/>}/>
        <Route path="/shopping/:id?" element={<Shopping/>}/>
        <Route path="/shlokas" element={<Shlokas/>}/>
        <Route path="/live" element={<Suspense fallback={<p role="status">{t('Loading…','लोड हो रहा है…','লোড হচ্ছে…')}</p>}><Live/></Suspense>}/>
        <Route path="/shlokas/:id" element={<ShlokaDetails/>}/>
        <Route path="/vidhi/:id?" element={<Vidhi/>}/>
        <Route path="/calendar" element={<CalendarPage/>}/>
        <Route path="*" element={<div className="not-found"><h1>{t('Page not found','पृष्ठ नहीं मिला','পাতাটি খুঁজে পাওয়া যায়নি')}</h1><Link className="btn" to="/">{links[0].label}</Link></div>}/>
      </Routes>
    </main>
    <footer className="wrap footer">
      <Link to="/" className="mini-brand"><img alt="" src="/conch.svg"/>SANKH <span>·</span> <span lang="hi">शंख</span> <span>·</span> <span lang="bn">শঙ্খ</span></Link>
      <Link to={onboarded?'/profile':'/welcome'}><CircleUserRound size={17}/>{onboarded?t('Preferences','पसंद','পছন্দ'):t('Personalise SANKH','अपनी पसंद चुनें','নিজের পছন্দ বেছে নিন')}</Link>
    </footer>
  </>
}

createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><AppProvider><Layout/></AppProvider></BrowserRouter></StrictMode>)

if(import.meta.env.PROD && 'serviceWorker' in navigator){
  const register=()=>navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'})
    .catch(()=>console.warn('SANKH offline storage is unavailable in this browser.'))
  if(document.readyState==='complete')void register()
  else window.addEventListener('load',register,{once:true})
}
