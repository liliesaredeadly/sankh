import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BookmarkCheck, BookOpen, Check, ChevronRight, CookingPot,
  ExternalLink, Flower2, Info, ListChecks, Minus, Plus, ShoppingBag, Trash2, UsersRound
} from 'lucide-react'
import { useApp, useStored, type Region } from '../shared'
import { hasTranslation } from '../i18n'
import { Assistant } from '../Assistant'
import { keys, l, materials, matching, money, newId, pujas, recipe, regionalNote, regionKeys, summary, traditions, type Plan } from './model'
import { Checklist } from './Shopping'
import { Guide, stages } from './Guide'
import './planner.css'

const modes = {
  planner:l('Puja planner','पूजा की योजना','পুজোর পরিকল্পনা'),
  saved:l('Saved pujas','सहेजी गई पूजाएँ','সংরক্ষিত পুজো'),
  shopping:l('Shopping list','खरीदारी की सूची','কেনাকাটার তালিকা'),
  vidhi:l('Puja vidhi','पूजा विधि','পুজোর নিয়ম')
}

const useRecords = () => useStored<Plan[]>('plans', [])
export function usePlans() {
  const {lang} = useApp()
  const [plans] = useRecords()
  return plans.map(plan => ({id:plan.id, title:pujas[plan.puja].name[lang], ...summary(plan)}))
}

export type PlanProps = {plan: Plan, update: (patch: Partial<Plan>) => void}

function Disclaimer() {
  const { t } = useApp()
  return <p className="pp-notice"><Info size={17}/>{t(
    'This is a household guide. Confirm the timing, materials and ritual sequence with your family priest or a trusted traditional source.',
    'यह घरेलू पूजा का मार्गदर्शन है। समय, सामग्री और विधि की पुष्टि अपने पंडित या विश्वसनीय पारंपरिक स्रोत से करें।',
    'এটি ঘরোয়া পুজোর নির্দেশিকা। সময়, উপকরণ ও পদ্ধতি পারিবারিক পুরোহিত বা বিশ্বস্ত প্রথাগত সূত্রের সঙ্গে মিলিয়ে নিন।'
  )}</p>
}

function Meta({plan}: {plan:Plan}) {
  const {lang,t} = useApp()
  return <p className="pp-meta">
    {traditions[plan.region][lang]} · {plan.people.toLocaleString(lang)} {t(plan.people===1?'person':'people','लोग','জন')} · {new Date(plan.created).toLocaleDateString(lang+'-IN',{day:'numeric',month:'short',year:'numeric'})}
  </p>
}

function Saved({mode}: {mode:'shopping'|'vidhi'|'saved'}) {
  const {lang, t, toast} = useApp()
  const [plans, setPlans] = useRecords()
  const [confirm, setConfirm] = useState('')
  const isSaved = mode==='saved'
  return <div className="pp pp-narrow">
    <div className="pp-between">
      <h1>{modes[mode][lang]}</h1>
      {!!plans.length && <Link className="btn" to="/planner"><Plus size={17}/>{t('New puja','नई पूजा','নতুন পুজো')}</Link>}
    </div>
    {!!plans.length && !isSaved && <p className="pp-muted">{mode==='vidhi'
      ? t('Choose a ceremony to follow along step by step.','चरणबद्ध विधि के लिए पूजा चुनें।','ধাপে ধাপে নিয়ম জানতে পুজো বেছে নিন।')
      : t('Choose a plan to check supplies and edit prices.','सामग्री देखने और दाम बदलने के लिए पूजा चुनें।','উপকরণ দেখতে ও দাম বদলাতে পুজো বেছে নিন।')}</p>}
    {!plans.length && <div className="panel pp-empty">
      <img src={mode==='vidhi'?'/art/diya.webp':'/art/kalash.webp'} alt=""/>
      <h2>{mode==='vidhi'?t('Start a guided puja','विधि के साथ पूजा शुरू करें','ধাপে ধাপে পুজো শুরু করুন'):t('Plan your first puja','पहली पूजा की योजना बनाएँ','প্রথম পুজোর পরিকল্পনা করুন')}</h2>
      <p className="pp-muted">{t('Select a puja and a regional tradition to get a shopping list, a recipe and a step-by-step guide.','खरीदारी की सूची, प्रसाद की रेसिपी और पूजा विधि के लिए पूजा और परंपरा चुनें।','কেনাকাটার তালিকা, প্রসাদের রেসিপি ও পুজোর নিয়ম পেতে পুজো ও রীতি বেছে নিন।')}</p>
      <Link className="btn" to={'/planner'+(isSaved?'':'?next='+mode)}>{t('Choose a puja','पूजा चुनें','পুজো বেছে নিন')}<ArrowRight size={17}/></Link>
    </div>}
    {plans.map(plan=>{
      const puja = pujas[plan.puja]
      const {done,total} = summary(plan)
      return <div className="panel pp-list-card" key={plan.id}>
        <Link to={'/'+(isSaved?'puja':mode)+'/'+plan.id}>
          <img src={'/art/'+puja.art+'.webp'} alt=""/>
          <div><h2>{puja.name[lang]}</h2><Meta plan={plan}/>
            <span className="pp-count">{mode==='vidhi'
              ? [plan.step,stages(plan).length].map(n=>n.toLocaleString(lang)).join(' / ')+' '+t('steps','चरण','ধাপ')
              : [done,total].map(n=>n.toLocaleString(lang)).join(' / ')+' '+t('items ready','सामान तैयार','টি জিনিস প্রস্তুত')}</span>
          </div>
          <ChevronRight size={20}/>
        </Link>
        {isSaved && <button type="button" className="pp-icon" aria-label={t('Delete plan','योजना हटाएँ','পরিকল্পনা মুছুন')+' '+puja.name[lang]} onClick={()=>setConfirm(plan.id)}><Trash2 size={17}/></button>}
        {confirm===plan.id && <div className="pp-confirm">
          <p>{t('Delete this plan and its shopping list?','यह योजना और इसकी सूची हटाएँ?','এই পরিকল্পনা ও তালিকা মুছবেন?')}</p>
          <button className="btn secondary" onClick={()=>setConfirm('')}>{t('Cancel','रद्द करें','বাতিল')}</button>
          <button className="btn" onClick={()=>{
            setPlans(list=>list.filter(p=>p.id!==plan.id))
            setConfirm('')
            toast(t('Plan deleted','योजना हटा दी गई','পরিকল্পনা মুছে ফেলা হয়েছে'))
          }}>{t('Delete','हटाएँ','মুছুন')}</button>
        </div>}
      </div>
    })}
  </div>
}

export function Planner() {
  const [params] = useSearchParams()
  return params.get('tab')==='saved' ? <Saved mode="saved"/> : <NewPlan key={params.toString()}/>
}

function NewPlan() {
  const {lang,region,t,toast} = useApp()
  const [,setPlans] = useRecords()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const query=(params.get('puja')||'').slice(0,160)
  const [text,setText] = useState(query)
  const [chosen,setChosen] = useState(()=>keys.find(key=>key===query))
  const [tradition,setTradition] = useState<Region>(region)
  const [people,setPeople] = useState('5')
  const [error,setError] = useState(false)
  const matches=chosen?[chosen]:matching(text)
  const selected=matches.length===1 ? matches[0] : undefined
  const next=params.get('next')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!selected || !Number.isInteger(+people) || +people<1 || +people>500) {
      setError(true)
      return
    }
    const plan:Plan = {
      id:newId(), puja:selected, people:+people, region:tradition,
      created:new Date().toISOString(), status:{}, prices:{}, custom:[], step:0
    }
    setPlans(old=>[plan,...old])
    toast(t('Your plan has been saved','आपकी योजना सहेज ली गई है','আপনার পরিকল্পনা সংরক্ষিত হয়েছে'))
    navigate('/'+(next==='shopping'||next==='vidhi'?next:'puja')+'/'+plan.id)
  }
  return <div className="pp">
    <div className="pp-between">
      <h1>{modes.planner[lang]}</h1>
      <Link className="pp-link" to="/planner?tab=saved"><BookmarkCheck size={17}/>{modes.saved[lang]}<ChevronRight size={16}/></Link>
    </div>
    <div className="pp-layout">
      <form onSubmit={submit} className="panel pp-box pp-form">
        <div>
          <label className="pp-label" htmlFor="ceremony">{t('Which puja are you planning?','आप कौन सी पूजा कर रहे हैं?','কোন পুজোর আয়োজন করছেন?')}</label>
          <input id="ceremony" className="field" required maxLength={160} value={chosen?pujas[chosen].name[lang]:text} onChange={e=>{setChosen(undefined); setText(e.target.value); setError(false)}}
            placeholder={t('Satyanarayana Puja at my home','घर पर सत्यनारायण पूजा','বাড়িতে সত্যনারায়ণ পুজো')}/>
          {((error&&!selected)||matches.length>1) && <p className="pp-error" role="alert">{matches.length>1
            ?t('We found several names. Choose one below.','कई नाम मिले। नीचे एक चुनें।','একাধিক নাম পাওয়া গেছে। নীচে একটি বেছে নিন।')
            :t('We don’t have this guide yet. Choose a puja below.','यह विधि अभी उपलब्ध नहीं है। नीचे एक पूजा चुनें।','এই পুজোর নিয়ম এখনও নেই। নীচে একটি পুজো বেছে নিন।')}</p>}
          <div className="pp-pills">{keys.map(key=><button type="button" key={key} aria-pressed={selected===key}
            onClick={()=>{setChosen(key); setError(false)}}>{pujas[key].name[lang]}</button>)}</div>
        </div>
        <fieldset>
          <legend className="pp-label">{t('Regional tradition','क्षेत्रीय परंपरा','আঞ্চলিক রীতি')}</legend>
          <div className="pp-traditions">
            {regionKeys.map(r=><label key={r} className={'pp-radio'+(tradition===r?' pp-selected':'')}>
              <input type="radio" name="tradition" value={r} checked={tradition===r} onChange={()=>setTradition(r)} required/>{traditions[r][lang]}
            </label>)}
          </div>
        </fieldset>
        <div className="pp-between pp-people">
          <div>
            <label className="pp-label" htmlFor="people">{t('Number of people','लोगों की संख्या','কত জন থাকবেন')}</label>
            <p className="pp-muted">{t('Prasad portions adjust automatically.','प्रसाद की मात्रा अपने आप बदलती है।','প্রসাদের পরিমাণ নিজে থেকেই বদলাবে।')}</p>
          </div>
          <div className="pp-counter">
            <button type="button" aria-label={t('Fewer people','संख्या घटाएँ','সংখ্যা কমান')} disabled={+people<=1} onClick={()=>setPeople(String(+people-1))}><Minus size={16}/></button>
            <input id="people" type="number" inputMode="numeric" min="1" max="500" required value={people} onChange={e=>setPeople(e.target.value)}/>
            <button type="button" aria-label={t('More people','संख्या बढ़ाएँ','সংখ্যা বাড়ান')} disabled={+people>=500} onClick={()=>setPeople(String(+people+1))}><Plus size={16}/></button>
          </div>
        </div>
        <button className="btn" type="submit">{t('Create puja plan','पूजा योजना बनाएँ','পরিকল্পনা তৈরি করুন')}<ArrowRight size={18}/></button>
      </form>
      <aside className="panel pp-box pp-preview" aria-live="polite">
        <img src={'/art/'+(selected?pujas[selected].art:'kalash')+'.webp'} alt=""/>
        <span className="eyebrow">{selected?traditions[tradition][lang]:t('Your plan','आपकी योजना','আপনার পরিকল্পনা')}</span>
        <h2>{selected?pujas[selected].name[lang]:t('A guide for your home','आपके घर की पूजा','আপনার ঘরের পুজো')}</h2>
        <p>{selected?regionalNote(selected,tradition)[lang]:t('Start with a household guide and add the items your family uses.','घरेलू विधि से शुरुआत करें और अपने परिवार की सामग्री जोड़ें।','ঘরোয়া পদ্ধতি দিয়ে শুরু করে আপনার পরিবারের উপকরণ যোগ করুন।')}</p>
        <ul>
          <li><ListChecks size={18}/>{t('Samagri checklist & budget','सामग्री सूची और बजट','উপকরণের তালিকা ও বাজেট')}</li>
          <li><CookingPot size={18}/>{t('Prasad recipe','प्रसाद की विधि','প্রসাদের রেসিপি')}</li>
          <li><BookOpen size={18}/>{t('Step-by-step vidhi','चरणबद्ध पूजा विधि','ধাপে ধাপে পুজোর নিয়ম')}</li>
        </ul>
      </aside>
    </div>
    <Disclaimer/>
  </div>
}

export function PujaDetails() { return <PlanPage mode="puja"/> }
export function Shopping() { return <PlanPage mode="shopping"/> }
export function Vidhi() { return <PlanPage mode="vidhi"/> }

function PlanPage({mode}:{mode:'puja'|'shopping'|'vidhi'}) {
  const {id}=useParams()
  const [plans,setPlans]=useRecords()
  const {lang,t}=useApp()
  if (!id && mode!=='puja') return <Saved mode={mode}/>
  const plan=plans.find(p=>p.id===id)
  if (!plan) return <div className="panel pp pp-empty">
    <h1>{t('Plan not found','योजना नहीं मिली','পরিকল্পনা খুঁজে পাওয়া যায়নি')}</h1>
    <Link className="btn" to="/planner?tab=saved">{modes.saved[lang]}</Link>
  </div>
  const update=(patch:Partial<Plan>)=>setPlans(list=>list.map(p=>p.id===id?{...p,...patch}:p))
  const puja=pujas[plan.puja]
  const tabs=[
    {to:'puja',label:t('Overview','विवरण','বিবরণ'),icon:Flower2},
    {to:'shopping',label:modes.shopping[lang],icon:ShoppingBag},
    {to:'vidhi',label:modes.vidhi[lang],icon:BookOpen}
  ]
  return <div className="pp">
    <Link className="pp-link" to={mode==='puja'?'/planner?tab=saved':'/'+mode}><ArrowLeft size={16}/>{mode==='puja'?modes.saved[lang]:modes[mode][lang]}</Link>
    <div className="pp-head"><h1>{puja.name[lang]}</h1><Meta plan={plan}/></div>
    <nav className="pp-tabs">{tabs.map(({to,icon:Icon,label})=>
      <Link key={to} aria-current={mode===to?'page':undefined} to={'/'+to+'/'+id}><Icon size={17}/>{label}</Link>)}</nav>
    {mode==='puja'?<Overview plan={plan}/>:mode==='shopping'?<Checklist key={id} plan={plan} update={update}/>:<Guide key={id} plan={plan} update={update}/>}
    <Disclaimer/>
    {'sources' in puja && <div className="pp-sources">
      {t('References','संदर्भ','তথ্যসূত্র')}
      {Object.entries(puja.sources).map(([name,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}<ExternalLink size={12}/></a>)}
    </div>}
  </div>
}

function Overview({plan}:{plan:Plan}) {
  const {lang,t}=useApp()
  const puja=pujas[plan.puja]
  const {title,ingredients,steps}=recipe(plan)
  const {estimate,done,total}=summary(plan)
  const context = [
    puja.name.en, traditions[plan.region].en, plan.people+' participants',regionalNote(plan.puja,plan.region).en,
    'Prasad: '+title.en,
    ...materials({...plan,custom:[]}).filter(i=>plan.status[i.id]!=='skip').map(i=>[i.category,i.name.en,i.quantity.en,plan.status[i.id]??''].join(' ')),
  ].join('\n')
  return <div className="pp-layout">
    <div className="pp-stack">
      <div className="panel pp-box pp-lead">
        <div>
          <span className="eyebrow">{t('Regional custom','क्षेत्रीय परंपरा','আঞ্চলিক রীতি')}</span>
          <p>{regionalNote(plan.puja,plan.region)[lang]}</p>
          <p>{puja.offering[lang]}</p>
        </div>
        <img src={'/art/'+puja.art+'.webp'} alt=""/>
      </div>
      <section className="panel pp-box">
        <div className="pp-between">
          <div><span className="eyebrow">{t('Prasad','प्रसाद','প্রসাদ')}</span><h2>{title[lang]}</h2></div>
          <span className="pp-link"><UsersRound size={17}/>{plan.people.toLocaleString(lang)} {t('servings','हिस्से','জনের জন্য')}</span>
        </div>
        <dl className="pp-ingredients">{ingredients.map(i=><div key={i.id}><dt>{i.name[lang]}</dt><dd>{i.quantity[lang]}</dd></div>)}</dl>
        <h3>{t('Preparation','विधि','প্রণালী')}</h3>
        <ol className="pp-method">{steps.map(step=><li key={step.en} lang={hasTranslation(lang,step.en)?lang:'en'} dir="auto">{step[lang]}</li>)}</ol>
        {plan.puja==='satyanarayana'&&plan.region==='bengali'&&<a className="pp-link" href="https://www.fda.gov/food/buy-store-serve-safe-food/handling-flour-safely-what-you-need-know" target="_blank" rel="noopener noreferrer">{t('Flour safety · FDA','आटे की सुरक्षा · FDA','আটার নিরাপদ ব্যবহার · FDA')}<ExternalLink size={13}/></a>}
      </section>
    </div>
    <div className="pp-stack">
      <section className="panel pp-box pp-ready">
        <h2>{t('Puja samagri','पूजा सामग्री','পুজোর সামগ্রী')}</h2>
        <p>{done.toLocaleString(lang)} / {total.toLocaleString(lang)} {t('items ready','सामान तैयार','টি জিনিস প্রস্তুত')}</p>
        <progress value={done} max={total} aria-label={modes.shopping[lang]}/>
        <div className="pp-between"><span>{t('Estimated budget','अनुमानित बजट','আনুমানিক বাজেট')}</span><strong>{money(estimate,lang)}</strong></div>
        <Link className="btn" to={'/shopping/'+plan.id}><ShoppingBag size={17}/>{t('Open shopping list','खरीदारी की सूची खोलें','কেনাকাটার তালিকা খুলুন')}</Link>
        <Link className="btn secondary" to={'/vidhi/'+plan.id}>{plan.step===stages(plan).length?<Check size={17}/>:<BookOpen size={17}/>}{plan.step===0
          ? t('Start puja vidhi','पूजा विधि शुरू करें','পুজো শুরু করুন')
          : plan.step===stages(plan).length ? t('Review vidhi','विधि देखें','নিয়ম দেখুন') : t('Continue vidhi','विधि जारी रखें','পুজো চালিয়ে যান')}</Link>
      </section>
      <Assistant mode="plan" context={context}/>
    </div>
  </div>
}
