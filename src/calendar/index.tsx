import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CalendarDays, CalendarPlus, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, MapPin, Search, X } from 'lucide-react'
import { useApp, useStored } from '../shared'
import { hasTranslation } from '../i18n'
import { pujas as plans, traditions } from '../planner/model'
import { cityKeys, defaultCity, type City } from './locations'
import { checklist, type Category } from './catalog'
import { iso, labelDate, offsetDay, reference, useCalendar, type CalendarEvent } from './useCalendar'
import { calendarText } from './reminder'
import './calendar.css'

export { useUpcoming } from './useCalendar'

type Calendar = ReturnType<typeof useCalendar>
type Filter = 'all' | Exclude<Category, 'shared'>

function MonthGrid({calendar, month, selected, choose}: {
  calendar: Calendar
  month: string
  selected: string
  choose: (value: string) => void
}) {
  const {lang,t} = useApp()
  const {events, today, year, location} = calendar
  const first = month + '-01'
  const leading = new Date(first).getUTCDay()
  const adjacent = (delta:number) => {
    const date = new Date(first)
    date.setUTCMonth(date.getUTCMonth() + delta)
    return iso(date).slice(0,7)
  }
  const days = Number(offsetDay(adjacent(1)+'-01',-1).slice(-2))
  const labels = new Intl.DateTimeFormat(lang + '-IN', {weekday:'short',timeZone:'UTC'})
  return <aside className="fc-aside">
    <section className="fc-grid panel" aria-label={t('Choose a day','दिन चुनें','দিন বেছে নিন')}>
      <div className="fc-month">
        <button disabled={month === year + '-01'} onClick={()=>choose(adjacent(-1))} aria-label={t('Previous month','पिछला महीना','আগের মাস')}><ChevronLeft size={18}/></button>
        <h2 aria-live="polite">{labelDate(first,lang,{month:'long',year:'numeric'})}</h2>
        <button disabled={month === year+1 + '-12'} onClick={()=>choose(adjacent(1))} aria-label={t('Next month','अगला महीना','পরের মাস')}><ChevronRight size={18}/></button>
      </div>
      <div className="fc-days">
        {Array.from({length:7},(_,i)=><span key={i}>{labels.format(new Date(offsetDay(first,i-leading)))}</span>)}
        {Array.from({length:leading},(_,i)=><span key={i+'empty'}/>)}
        {Array.from({length:days},(_,i)=>{
          const date=offsetDay(first,i)
          const names=events.filter(event=>event.date===date).map(event=>event.title)
          return <button key={date} disabled={!names.length} aria-pressed={selected===date}
            aria-label={[labelDate(date,lang,{dateStyle:'long'}),...names].join(' · ')}
            aria-current={today===date?'date':undefined}
            onClick={()=>choose(selected===date?month:date)}>
              {(i+1).toLocaleString(lang + '-IN')}
          </button>
        })}
      </div>
      <div className="fc-legend">
        <span>{t('Observance','पर्व या व्रत','উৎসব বা ব্রত')}</span>
        <button onClick={()=>choose('')}>{t('Upcoming','आगामी','আসন্ন')} <ArrowRight size={15}/></button>
      </div>
    </section>
    <div className="fc-source">
      <p>{t('Dates calculated with','तिथि की गणना','তারিখ গণনা করেছে')} <a target="_blank" rel="noreferrer" href="https://dharmagya.app/docs/panchang-ts/festivals">panchang-ts</a> · {calendar.city} (IST)</p>
      <p>{t('Local dates and customs can differ. Confirm timings with a trusted Panchang or priest.','स्थानीय तिथियाँ और रीति अलग हो सकती हैं। समय की पुष्टि विश्वसनीय पंचांग या पुरोहित से करें।','স্থানীয় তারিখ ও রীতি আলাদা হতে পারে। নির্ভরযোগ্য পঞ্জিকা বা পুরোহিতের কাছে সময় নিশ্চিত করুন।')}</p>
      <a href={reference(location,first)} target="_blank" rel="noreferrer">{t('Check Drik Panchang','दृक पंचांग देखें','দৃক পঞ্জিকা দেখুন')} <ExternalLink size={13}/></a>
    </div>
  </aside>
}

function Reminder({event,calendar}: {event:CalendarEvent;calendar:Calendar}) {
  const {lang,t} = useApp()
  // For an all-day event the reminder uses local calendar time. Only offer
  // offsets which are in the future on the device making the calendar file.
  const options = [
    {trigger:'-PT15H',hours:-15,label:t('One day before, 9 am','एक दिन पहले, सुबह ९ बजे','এক দিন আগে, সকাল ৯টা')},
    {trigger:'-PT63H',hours:-63,label:t('Three days before, 9 am','तीन दिन पहले, सुबह ९ बजे','তিন দিন আগে, সকাল ৯টা')},
    {trigger:'PT8H',hours:8,label:t('On the day, 8 am','उसी दिन, सुबह ८ बजे','সেই দিন, সকাল ৮টা')},
  ] as const
  const valid = options.filter(({hours})=> {
    const local = new Date(event.date + 'T00:00:00')
    return local.setHours(hours) > Date.now()
  })
  const [choice,setChoice]=useState('')
  if (!valid.length) return null
  const trigger = (valid.find(o=>o.trigger===choice) ?? valid[0]).trigger
  const contents = calendarText({
    ...event, description:event.info.detail[lang], nextDate:offsetDay(event.date,1),
    city:calendar.city, source:reference(calendar.location,event.date), trigger,
  })
  return <div className="fc-reminder">
    <label htmlFor={'time-'+event.id}>{t('Calendar reminder','कैलेंडर रिमाइंडर','ক্যালেন্ডার রিমাইন্ডার')}</label>
    <div>
      <select className="field" id={'time-'+event.id} value={trigger} onChange={e=>setChoice(e.target.value)}>
        {valid.map(option=><option key={option.trigger} value={option.trigger}>{option.label}</option>)}
      </select>
      <a className="btn secondary" download={'sankh-'+event.id+'.ics'} href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(contents)}>
        <CalendarPlus size={17}/>{t('Download .ics','डाउनलोड .ics','.ics ডাউনলোড')}
      </a>
    </div>
    <small>{t('Open the file in your calendar and check that alerts are enabled. Times use your calendar’s time zone.','फ़ाइल अपने कैलेंडर में खोलकर सूचनाएँ जाँचें। समय आपके कैलेंडर के समय क्षेत्र के अनुसार है।','ক্যালেন্ডারে ফাইলটি খুলে বিজ্ঞপ্তি চালু আছে কি না দেখুন। সময় আপনার ক্যালেন্ডারের সময় অঞ্চল অনুযায়ী।')}</small>
  </div>
}

function FestivalDetails({event,calendar}: {event:CalendarEvent;calendar:Calendar}) {
  const {lang,t} = useApp()
  const [tasks,setTasks]=useStored<Record<string,boolean>>('festivals',{})
  const {info,date}=event
  const pujas: Partial<Record<keyof typeof plans,string>> = {
    ganesh:t('Plan Ganesh Puja','गणेश पूजा की तैयारी','গণেশপূজার প্রস্তুতি'),
    lakshmi:t('Plan Lakshmi Puja','लक्ष्मी पूजा की तैयारी','লক্ষ্মীপূজার প্রস্তুতি'),
    saraswati:t('Plan Saraswati Puja','सरस्वती पूजा की तैयारी','সরস্বতী পূজার প্রস্তুতি'),
  }
  return <div className="fc-details">
    <div className="fc-detail-text">
      <img width="114" height="114" loading="lazy" src={'/art/'+info.art+'.webp'} alt=""/>
      <p lang={hasTranslation(lang,info.detail.en)?lang:'en'} dir="auto">{info.detail[lang]}</p>
      <a href={reference(calendar.location,date)} target="_blank" rel="noreferrer">
        {t('Check local dates','स्थानीय तिथियाँ देखें','স্থানীয় তারিখ দেখুন')} · Drik Panchang <ExternalLink size={13}/>
      </a>
    </div>
    <h3>{t('Before the day','पहले की तैयारी','আগাম প্রস্তুতি')}</h3>
    {checklist(info).map((task,i)=>{
      const key=event.id + '-' + i
      return <label key={key} className="fc-task">
        <input type="checkbox" checked={!!tasks[key]} onChange={()=>setTasks(old=>({...old,[key]:!old[key]}))}/>
        <span lang={hasTranslation(lang,task.en)?lang:'en'} dir="auto">{task[lang]}</span>
      </label>
    })}
    {info.puja && <Link className="fc-plan" to={'/planner?puja='+info.puja}>
      {(['en','bn','hi'].includes(lang)&&pujas[info.puja]) || t('Plan a puja','पूजा की योजना बनाएँ','পুজোর পরিকল্পনা করুন')+' · '+plans[info.puja].name[lang]}
      <ArrowRight size={16}/></Link>}
    <Reminder event={event} calendar={calendar}/>
  </div>
}

export function CalendarPage() {
  const {lang,t,region}=useApp()
  const calendar=useCalendar()
  const {events,today,loading,error}=calendar
  const [params,setParams]=useSearchParams()
  const currentId=params.get('event')
  const [scope,setScope]=useState('')
  const [filter,setFilter]=useState<Filter>('all')
  const [query,setQuery]=useState('')
  const [limit,setLimit]=useState(8)
  const q=query.trim().toLowerCase().normalize()
  const selected=events.find(e=>e.id===currentId)
  const month=(selected?.date||scope||today).slice(0,7)
  const list=events.filter(event=>{
    if (event===selected) return true
    if (scope ? !event.date.startsWith(scope) : !q && event.date<today) return false
    if (filter!=='all' && event.info.category!==filter && (filter==='vrat'||!event.info.also?.includes(filter))) return false
    return !q || [...Object.values(event.info.title),...Object.values(event.info.subtitle),event.info.aliases].join(' ').toLowerCase().normalize().includes(q)
  })
  const filters = {
    all:t('All','सभी','সব'), vrat:t('Vrat','व्रत','ব্রত'),
  }
  function reset() {
    if (currentId) setParams({}, {replace:true})
    setScope('')
    setFilter('all')
    setQuery('')
    setLimit(8)
  }
  function choose(date:string) {
    reset()
    setScope(date)
  }
  useEffect(()=>{
    if (selected) {
      document.getElementById('fc-'+selected.id)?.scrollIntoView({block:'start'})
    }
  },[selected?.id])

  return <div className="fc-page">
    <header className="fc-header">
      <div>
        <h1>{t('Festival calendar','पर्व कैलेंडर','উৎসবের পঞ্জিকা')}</h1>
        <p>{t('Explore festivals, pujas and vrats for your family.','अपने परिवार के लिए पर्व, पूजा और व्रत खोजें।','আপনার পরিবারের জন্য উৎসব, পূজা ও ব্রত খুঁজুন।')}</p>
      </div>
      <label className="fc-city">
        <MapPin size={17}/>
        <select aria-label={t('Calendar location','पंचांग का स्थान','পঞ্জিকার স্থান')} value={calendar.selection}
          onChange={e=>{calendar.setCity(e.target.value as City|'profile');reset()}}>
          <option value="profile">{calendar.cityName(defaultCity(region))} · {t('Profile','प्रोफ़ाइल','প্রোফাইল')}</option>
          {cityKeys.map(id=><option key={id} value={id}>{calendar.cityName(id)}</option>)}
        </select>
        <ChevronDown size={15}/>
      </label>
    </header>
    <div className={'fc-content' + (q || filter!=='all' ? ' fc-filtering':'')}>
      <MonthGrid calendar={calendar} month={month} selected={scope} choose={choose}/>
      <section className="fc-list">
        <div className="fc-search">
          <Search size={19}/>
          <input type="search" className="field" aria-label={t('Search festivals','पर्व खोजें','উৎসব খুঁজুন')} value={query}
            placeholder={t('Search festivals by name','पर्व के नाम से खोजें','উৎসবের নাম দিয়ে খুঁজুন')}
            onChange={e=>{if(currentId)setParams({}, {replace:true});setScope('');setLimit(8);setQuery(e.target.value)}}/>
        </div>
        <div className="fc-filters">
          {(['all','vrat',...cityKeys] as Filter[]).map(id=>
            <button key={id} aria-pressed={filter===id} onClick={()=>{
              if (currentId) setParams({}, {replace:true})
              setFilter(id);setScope('');setLimit(8)
            }}>{id==='all'||id==='vrat'?filters[id]:traditions[id][lang]}</button>
          )}
          {scope && <button className="fc-clear" onClick={reset}>
            {labelDate(scope.length===7?scope+'-01':scope,lang,{day:scope.length===7?undefined:'numeric',month:'short',year:'numeric'})}<X size={15}/>
          </button>}
        </div>
        {loading ? <p className="fc-status panel" role="status"><CalendarDays size={22}/>{t('Calculating dates…','तिथियों की गणना हो रही है…','তারিখ গণনা হচ্ছে…')}</p>
          : error ? <div className="fc-status panel" role="alert">{error}<button className="btn secondary" onClick={calendar.retry}>{t('Try again','फिर कोशिश करें','আবার চেষ্টা করুন')}</button></div>
          : !list.length || (currentId && !selected) ? <div className="fc-status panel" role="status">
            {t('No matching observances in this calendar.','इस पंचांग में कोई मेल नहीं मिला।','এই পঞ্জিকায় কোনও মিল পাওয়া যায়নি।')}
            <button className="btn secondary" onClick={reset}>{t('View upcoming','आगामी पर्व देखें','আসন্ন উৎসব দেখুন')}</button>
          </div> : <>
            {list.slice(0,Math.max(limit,selected?list.indexOf(selected)+1:0)).map(event=>{
              const open=event===selected
              return <article key={event.id} className={'fc-entry panel'+(open?' fc-open':'')} id={'fc-'+event.id}>
                <button className="fc-summary" aria-expanded={open} onClick={()=>setParams(open?{}:{event:event.id},{replace:true})}>
                  <time dateTime={event.date}>
                    <strong>{labelDate(event.date,lang,{day:'2-digit'})}</strong>
                    {labelDate(event.date,lang,{month:'short'})}
                  </time>
                  <span className="fc-title">
                    <strong>{event.title}</strong>
                    <span>{labelDate(event.date,lang,{weekday:'long'})} · {labelDate(event.date,lang,{year:'numeric'})} · {event.subtitle}</span>
                  </span>
                  <ChevronDown size={20}/>
                </button>
                {open&&<FestivalDetails event={event} calendar={calendar}/>}
              </article>
            })}
            {list.length>limit && <button className="btn secondary fc-more" onClick={()=>setLimit(limit+8)}>{t('Show more','और दिखाएँ','আরও দেখুন')} <ChevronDown size={16}/></button>}
          </>}
      </section>
    </div>
  </div>
}
