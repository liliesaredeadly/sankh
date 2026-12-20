import { useEffect, useRef, useState } from 'react'
import {SiteSessionLink,useServiceStatus} from './SiteSession'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { useApp, validData, langCodes } from './shared'
import { keys, materials, regionKeys } from './planner/model'
import { stages } from './planner/Guide'
import { prayers } from './shlokas/library'
import { catalog } from './calendar/catalog'
import { cityKeys } from './calendar/locations'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
let connection: Promise<SupabaseClient> | undefined
function connect() {
  return connection ??= import('@supabase/supabase-js').then(({createClient}) =>
    createClient(url, key, {auth:{flowType:'pkce'}}))
}

// Accept only the current data model on both upload and restore. In particular,
// restored IDs become routes and keys into the curated puja and prayer records.
export async function parseBackup(value: unknown) {
  if (!validData(value)) return null
  const { z } = await import('zod')
  const language = z.enum(langCodes)
  const id = z.string().regex(/^\d{1,10}(-\d{1,10}){3}$/)
  const region = z.enum(regionKeys)
  const prayerIds = z.array(z.string().refine(id => prayers.some(p => p.id === id)))
    .max(prayers.length).refine(ids => new Set(ids).size === ids.length)
  const festivalKey = z.string().refine(key =>
    Object.hasOwn(catalog,key.slice(0,-13)) && /-\d{4}-\d{2}-\d{2}-[0-2]$/.test(key)
      && z.iso.date().safeParse(key.slice(-12,-2)).success)
  const plan = z.strictObject({
    id, region, puja:z.enum(keys), people:z.int().min(1).max(500), created:z.iso.datetime(),
    step:z.int().nonnegative(),
    status:z.record(z.string(), z.enum(['home','bought','skip'])),
    prices:z.record(z.string(),z.string().regex(/^(?:\d{1,7}(?:\.\d{0,2})?)?$/)),
    custom:z.array(z.strictObject({
      id, name:z.string().trim().min(1).max(70), quantity:z.string().trim().min(1).max(24),
    })),
  }).refine(p => {
    const items = materials(p)
    const allowed = new Map(items.map(item => [item.id, item.category]))
    return p.step <= stages(p).length && allowed.size === items.length &&
      Object.keys(p.prices).every(k => allowed.has(k)) &&
      Object.entries(p.status).every(([k,s]) => allowed.has(k) &&
        (s !== 'skip' || allowed.get(k) === 'regional' || allowed.get(k) === 'optional'))
  })
  const schema = z.strictObject({
    preferences:z.strictObject({
      name:z.string().max(40), lang:language, translation:language, region, onboarded:z.boolean(),
    }),
    plans:z.array(plan).refine(plans => new Set(plans.map(p=>p.id)).size===plans.length).optional(),
    history:prayerIds.optional(), savedShlokas:prayerIds.optional(),
    calendarCity:z.enum(['profile',...cityKeys]).optional(),
    festivals:z.record(festivalKey,z.boolean()).optional(),
  })
  const result = schema.safeParse(value)
  return result.success ? result.data : null
}

export function Cloud() {
  const {t}=useApp()
  return <section className="grid gap-3">
    <h2>{t('Storage & backup','संग्रह और बैकअप','সংরক্ষণ ও ব্যাকআপ')}</h2>
    {import.meta.env.VITE_SANKH_SITE==='1' ? <SiteAccount/> : url && key?.startsWith('sb_publishable_') ? <Account/> :
      <p>{t('Your plans, checklists and reading history stay in this browser. Clearing site data will remove them.',
        'आपकी योजनाएँ, सूचियाँ और पढ़ने का इतिहास इसी ब्राउज़र में रहते हैं। साइट का डेटा मिटाने से ये हट जाएँगे।',
        'আপনার পরিকল্পনা, তালিকা ও পড়ার ইতিহাস এই ব্রাউজারেই থাকে। সাইটের ডেটা মুছলে এগুলিও মুছে যাবে।')}</p>}
  </section>
}

function SiteAccount(){
  const {t}=useApp()
  const service=useServiceStatus()
  if(!service)return <p role="status">{t('Checking account…','खाता जाँच रहे हैं…','অ্যাকাউন্ট দেখা হচ্ছে…')}</p>
  return service.signIn?<>
    <p>{t('Your changes are saved on this device. Sign in to back up to Supabase or restore a backup from another device.','आपके बदलाव इस डिवाइस पर सहेजे गए हैं। Supabase पर बैकअप बनाने या दूसरे डिवाइस से बहाल करने के लिए साइन इन करें।','পরিবর্তনগুলি এই ডিভাইসে সংরক্ষিত আছে। Supabase-এ ব্যাকআপ রাখতে বা অন্য ডিভাইসের ব্যাকআপ ফেরাতে সাইন ইন করুন।')}</p>
    <SiteSessionLink/>
  </>:<><HostedBackup/><SiteSessionLink signOut/></>
}

type Snapshot = NonNullable<Awaited<ReturnType<typeof parseBackup>>>
type Pending = {action:'save'|'restore'; date:string; snapshot:Snapshot}

function HostedBackup() {
  const {data,setData,t,lang}=useApp()
  const [pending,setPending]=useState<Pending|null>(null)
  const [busy,setBusy]=useState(false)
  const [note,setNote]=useState('')
  const request=useRef<AbortController|null>(null)
  useEffect(()=>()=>request.current?.abort(),[])

  async function run(action:'save'|'restore', confirmed?:Pending) {
    if (busy) return
    const controller=new AbortController()
    request.current=controller
    setBusy(true)
    setNote('')
    setPending(null)
    const options: RequestInit={cache:'no-store',credentials:'same-origin',redirect:'error',signal:controller.signal}
    try {
      if (confirmed?.action==='restore') {
        setData(confirmed.snapshot)
        setNote(t('Backup restored.','बैकअप बहाल हुआ।','ব্যাকআপ ফিরিয়ে আনা হয়েছে।'))
        return
      }
      let snapshot = confirmed?.snapshot
      if (!snapshot) {
        const response=await fetch('/api/backup',options)
        if(!response.ok) throw new Error()
        const row=await response.json()
        if (row.snapshot===null && action==='restore') {
          setNote(t('No backup yet.','अभी कोई बैकअप नहीं है।','এখনও কোনও ব্যাকআপ নেই।'))
          return
        }
        snapshot=await parseBackup(action==='save' ? JSON.parse(JSON.stringify(data)) : row.snapshot) ?? undefined
        if(!snapshot) {
          setNote(t('This data is incompatible. Nothing changed.','यह डेटा संगत नहीं है। कोई बदलाव नहीं हुआ।','এই ডেটা ব্যবহারযোগ্য নয়। কোনও পরিবর্তন হয়নি।'))
          return
        }
        if(row.snapshot!==null) {
          if(!row.snapshot || typeof row.snapshot!=='object' || typeof row.saved_at!=='string' || !Number.isFinite(Date.parse(row.saved_at))) throw new Error()
          setPending({action,snapshot,date:new Date(row.saved_at).toLocaleString(lang+'-IN')})
          return
        }
      }
      if(action!=='save') throw new Error()
      const saved=await fetch('/api/backup',{...options,method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({snapshot})})
      if(!saved.ok) throw new Error()
      const result=await saved.json()
      if(typeof result.saved_at!=='string' || !Number.isFinite(Date.parse(result.saved_at))) throw new Error()
      setNote(t('Backup saved.','बैकअप सहेजा गया।','ব্যাকআপ সংরক্ষিত হয়েছে।'))
    } catch {
      setNote(t('Backup unavailable. Check your ChatGPT sign-in and connection. Your browser data is unchanged.',
        'बैकअप उपलब्ध नहीं है। ChatGPT लॉगिन और इंटरनेट जाँचें। ब्राउज़र का डेटा नहीं बदला है।',
        'ব্যাকআপ পাওয়া যাচ্ছে না। ChatGPT লগইন ও ইন্টারনেট সংযোগ দেখুন। ব্রাউজারের ডেটা বদলায়নি।'))
    } finally {setBusy(false)}
  }

  return <>
    <p>{t('Keep one private backup of your saved preferences, plans, checklists and reading history with your ChatGPT account. Back up manually after making changes.',
      'अपने ChatGPT खाते में सहेजी गई पसंद, योजनाओं, सूचियों और पढ़ने के इतिहास का एक निजी बैकअप रखें। बदलाव के बाद खुद बैकअप बनाएँ।',
      'আপনার ChatGPT অ্যাকাউন্টে সংরক্ষিত পছন্দ, পরিকল্পনা, তালিকা ও পড়ার ইতিহাসের একটি ব্যক্তিগত ব্যাকআপ রাখুন। পরিবর্তনের পর নিজেই ব্যাকআপ নিন।')}</p>
    {pending ? <div role="group" aria-labelledby="backup-confirm" className="grid gap-3">
      <p id="backup-confirm">{pending.action==='save'
        ? t('Replace your backup from '+pending.date+' with this browser’s saved data?',pending.date+' का बैकअप इस ब्राउज़र के सहेजे डेटा से बदलें?',pending.date+' এর ব্যাকআপ এই ব্রাউজারের সংরক্ষিত ডেটা দিয়ে বদলাবেন?')
        : t('Replace all SANKH data in this browser with the backup from '+pending.date+'?', 'इस ब्राउज़र का सारा SANKH डेटा '+pending.date+' के बैकअप से बदलें?', 'এই ব্রাউজারে SANKH-এর সব ডেটা '+pending.date+' এর ব্যাকআপ দিয়ে বদলাবেন?')}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn secondary" type="button" onClick={()=>setPending(null)}>{t('Cancel','रद्द करें','বাতিল')}</button>
        <button className="btn" type="button" onClick={()=>run(pending.action,pending)}>{pending.action==='save'
          ? t('Replace backup','बैकअप बदलें','ব্যাকআপ বদলান') : t('Replace browser data','ब्राउज़र डेटा बदलें','ব্রাউজারের ডেটা বদলান')}</button>
      </div>
    </div> : <div className="flex flex-wrap gap-2">
      <button className="btn" type="button" disabled={busy} onClick={()=>run('save')}>{t('Back up now','बैकअप बनाएँ','ব্যাকআপ নিন')}</button>
      <button className="btn secondary" type="button" disabled={busy} onClick={()=>run('restore')}>{t('Restore backup','बैकअप बहाल करें','ব্যাকআপ ফেরান')}</button>
    </div>}
    {(busy || note) && <p role="status">{busy?t('Working…','कृपया प्रतीक्षा करें…','একটু অপেক্ষা করুন…'):note}</p>}
  </>
}

function Account() {
  const {data,setData,t,lang}=useApp()
  const [client,setClient]=useState<SupabaseClient>()
  const [user,setUser]=useState<User|null>()
  const owner=useRef<string|null>(null)
  const [email,setEmail]=useState('')
  const [busy,setBusy]=useState(false)
  const [failed,setFailed]=useState(false)
  const [note,setNote]=useState('')
  const [linkError,setLinkError]=useState(()=>/[?#&](code|error)=/.test(location.href))
  useEffect(()=>{
    let active=true
    let unsubscribe: (()=>void)|undefined
    connect().then(service=>{
      if (!active) return
      setClient(service)
      const {data:{subscription}}=service.auth.onAuthStateChange((event, session)=>{
        if (!active) return
        owner.current=session?.user.id ?? null
        setUser(session?.user ?? null)
        if (event==='SIGNED_IN' || event==='SIGNED_OUT') {setLinkError(false);setNote('')}
      })
      unsubscribe=()=>subscription.unsubscribe()
    }).catch(()=>{if(active) setFailed(true)})
    return ()=>{active=false; owner.current=null; unsubscribe?.()}
  },[])
  const unavailable=t('Cloud backup is unavailable. Your browser copy is unchanged.','क्लाउड बैकअप उपलब्ध नहीं है। ब्राउज़र की प्रति सुरक्षित है।','ক্লাউড ব্যাকআপ পাওয়া যাচ্ছে না। ব্রাউজারের কপি অপরিবর্তিত রয়েছে।')
  if(failed) return <p role="alert">{unavailable}</p>
  if(!client || user===undefined) return <p role="status">{t('Checking account…','खाता जाँच रहे हैं…','অ্যাকাউন্ট দেখা হচ্ছে…')}</p>
  async function run(action:'login'|'logout'|'save'|'restore') {
    if(!client || busy) return
    setBusy(true)
    setNote('')
    setLinkError(false)
    try {
      if(action==='login') {
        const {error}=await client.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:location.origin+'/profile'}})
        if(error) throw error
        setEmail('')
        setNote(t('Check your email and open the link in this browser.','ईमेल में मिला लिंक इसी ब्राउज़र में खोलें।','ইমেল দেখে এই ব্রাউজারেই লিঙ্কটি খুলুন।'))
      } else if(action==='logout') {
        const {error}=await client.auth.signOut({scope:'local'})
        if(error) throw error
      } else if(user && action==='save') {
        if(!window.confirm(t('Replace your cloud backup with the data in this browser?','ब्राउज़र के डेटा से क्लाउड बैकअप बदलें?','ব্রাউজারের ডেটা দিয়ে ক্লাউড ব্যাকআপ বদলাবেন?'))) return
        const snapshot=await parseBackup(JSON.parse(JSON.stringify(data)))
        if(!snapshot || user.id!==owner.current) throw new Error()
        const {error}=await client.from('sankh_backups').upsert({user_id:user.id,snapshot,saved_at:new Date().toISOString()})
        if(error) throw error
        setNote(t('Backup saved.','बैकअप सहेजा गया।','ব্যাকআপ সংরক্ষিত হয়েছে।'))
      } else if(user) {
        const {data:row,error}=await client.from('sankh_backups').select('snapshot,saved_at').eq('user_id',user.id).maybeSingle()
        if(error) throw error
        if(!row) return setNote(t('No backup yet.','अभी कोई बैकअप नहीं है।','এখনও কোনও ব্যাকআপ নেই।'))
        const snapshot=await parseBackup(row.snapshot)
        if(!snapshot) return setNote(t('This backup is incompatible. Nothing changed.','यह बैकअप संगत नहीं है। कोई बदलाव नहीं हुआ।','এই ব্যাকআপটি ব্যবহারযোগ্য নয়। কোনও পরিবর্তন হয়নি।'))
        const date=new Date(row.saved_at).toLocaleString(lang+'-IN')
        if(user.id!==owner.current || !window.confirm(t(
          'Replace all SANKH data in this browser with the backup from '+date+'?',
          'इस ब्राउज़र का सारा SANKH डेटा '+date+' के बैकअप से बदलें?',
          'এই ব্রাউজারে SANKH-এর সব ডেটা '+date+' এর ব্যাকআপ দিয়ে বদলাবেন?'))) return
        setData(snapshot)
        setNote(t('Backup restored.','बैकअप बहाल हुआ।','ব্যাকআপ ফিরিয়ে আনা হয়েছে।'))
      }
    } catch {
      setNote(action==='login' ? t('Could not send the link. Check your email address and try again later.','लिंक नहीं भेज सके। ईमेल जाँचकर बाद में फिर कोशिश करें।','লিঙ্ক পাঠানো যায়নি। ইমেল ঠিকানা দেখে পরে আবার চেষ্টা করুন।') : unavailable)
    } finally { setBusy(false) }
  }
  return <>
    <p>{t('Save one copy of your preferences, plans, checklists and reading history. Backups are manual. Signing out keeps the browser copy.',
      'पसंद, योजनाएँ, सूचियाँ और पढ़ने का इतिहास सहेजें। बैकअप स्वयं बनाना होगा। साइन आउट करने पर भी ब्राउज़र की प्रति रहेगी।',
      'পছন্দ, পরিকল্পনা, তালিকা ও পড়ার ইতিহাসের একটি কপি রাখুন। নিজেকেই ব্যাকআপ নিতে হবে। সাইন আউট করলেও ব্রাউজারে কপি থাকবে।')}</p>
    {user ? <>
      <strong className="break-all">{user.email}</strong>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={busy} onClick={()=>run('save')}>{t('Back up now','बैकअप बनाएँ','ব্যাকআপ নিন')}</button>
        <button type="button" className="btn secondary" disabled={busy} onClick={()=>run('restore')}>{t('Restore backup','बैकअप बहाल करें','ব্যাকআপ ফেরান')}</button>
        <button type="button" className="btn secondary" disabled={busy} onClick={()=>run('logout')}>{t('Sign out','साइन आउट','সাইন আউট')}</button>
      </div>
    </> : <form className="flex flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();void run('login')}}>
      <label className="grid grow gap-1">{t('Email address','ईमेल पता','ইমেল ঠিকানা')}
        <input required type="email" className="field" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/>
      </label>
      <button className="btn" disabled={busy}>{t('Send sign-in link','लॉगिन लिंक भेजें','সাইন ইনের লিঙ্ক পাঠান')}</button>
    </form>}
    {(busy || note || (!user && linkError)) && <p role="status">{busy ? t('Working…','कृपया प्रतीक्षा करें…','একটু অপেক্ষা করুন…') :
      note || t('Link unavailable. Request a new one.','नया लिंक माँगें।','নতুন লিঙ্ক অনুরোধ করুন।')}</p>}
  </>
}
