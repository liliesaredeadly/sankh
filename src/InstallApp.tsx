import {useId, useState, useSyncExternalStore} from 'react'
import {ChevronDown, Download, EllipsisVertical, Share} from 'lucide-react'
import {useApp} from './shared'
import './install.css'

type Choice = {outcome:'accepted'|'dismissed'}
type InstallPrompt = Event & {
  prompt:()=>Promise<Choice|void>
  userChoice?:Promise<Choice>
}
type Phase = 'manual'|'ready'|'prompting'|'dismissed'|'installed'

// The prompt can arrive on any route. It is valid for one user gesture only.
let pending:InstallPrompt|undefined
let phase:Phase='manual'
const standalone=window.matchMedia('(display-mode: standalone)')
const observers=new Set<()=>void>()
function subscribe(update:()=>void){
  observers.add(update)
  return ()=>{observers.delete(update)}
}
function notify(){observers.forEach(update=>update())}
function snapshot(){
  return standalone.matches||(navigator as Navigator & {standalone?:boolean}).standalone?'installed':phase
}
function capture(event:Event){
  if(snapshot()==='installed'||typeof (event as InstallPrompt).prompt!=='function')return
  event.preventDefault()
  pending=event as InstallPrompt
  phase='ready'
  notify()
}
function installed(){
  pending=undefined
  phase='installed'
  notify()
}
window.addEventListener('beforeinstallprompt',capture)
window.addEventListener('appinstalled',installed)
standalone.addEventListener?.('change',notify)
if(import.meta.hot)import.meta.hot.dispose(()=>{
  window.removeEventListener('beforeinstallprompt',capture)
  window.removeEventListener('appinstalled',installed)
  standalone.removeEventListener?.('change',notify)
})

const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||
  (/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1)
const android=/Android/i.test(navigator.userAgent)

export function InstallApp({home=false}:{home?:boolean}){
  const {t}=useApp()
  const state=useSyncExternalStore(subscribe,snapshot)
  const [expanded,setExpanded]=useState(false)
  const helpId=useId()
  const manual=state==='manual'||state==='dismissed'
  if(state==='installed'||(home&&(state==='dismissed'||(manual&&!ios&&!android))))return null

  async function install(){
    if(!pending){setExpanded(value=>!value);return}
    const request=pending
    pending=undefined
    phase='prompting'
    notify()
    try{
      const choice=await request.prompt()??await request.userChoice
      if(snapshot()!=='prompting')return
      if(choice?.outcome==='accepted'){installed();return}
      phase='dismissed'
      setExpanded(false)
    }catch{
      if(snapshot()!=='prompting')return
      phase='manual'
      setExpanded(true)
    }
    notify()
  }
  return <div className="install-app">
    <button type="button" className="install-action" onClick={install} disabled={state==='prompting'}
      aria-expanded={manual?expanded:undefined} aria-controls={manual&&expanded?helpId:undefined}>
      <Download aria-hidden size={17}/>
      {state==='dismissed'?t('Installation steps','इंस्टॉल करने का तरीका','ইনস্টল করার উপায়'):
        t('Install SANKH','शंख इंस्टॉल करें','শঙ্খ ইনস্টল করুন')}
      {manual&&<ChevronDown aria-hidden size={15}/>}
    </button>
    {manual&&expanded&&<div className="install-help" id={helpId}>
      {!android&&<section>
        <strong><Share aria-hidden size={16}/>iPhone &amp; iPad · Safari</strong>
        <p>{t('Open SANKH in Safari and tap Share. Choose Add to Home Screen. Turn on Open as Web App if shown, then tap Add.',
          'Safari में शंख खोलें और शेयर पर टैप करें। होम स्क्रीन पर जोड़ें चुनें। वेब ऐप के रूप में खोलें दिखे तो उसे चालू करें और जोड़ें पर टैप करें।',
          'Safari-তে শঙ্খ খুলে শেয়ার চাপুন। হোম স্ক্রিনে যোগ করুন বেছে নিন। ওয়েব অ্যাপ হিসেবে খোলার বিকল্প থাকলে চালু করে যোগ করুন চাপুন।')}</p>
      </section>}
      {!ios&&<section>
        <strong><EllipsisVertical aria-hidden size={16}/>Android · Chrome</strong>
        <p>{t('Open SANKH in Chrome. Tap the three dots, then Install and create shortcut or Add to Home screen. Choose Install.',
          'Chrome में शंख खोलें। तीन बिंदुओं पर टैप करके इंस्टॉल करें और शॉर्टकट बनाएँ या होम स्क्रीन पर जोड़ें चुनें। फिर इंस्टॉल करें।',
          'Chrome-এ শঙ্খ খুলুন। তিনটি বিন্দু চেপে ইনস্টল ও শর্টকাট তৈরি অথবা হোম স্ক্রিনে যোগ করুন বেছে নিন। এরপর ইনস্টল চাপুন।')}</p>
      </section>}
      {!ios&&!android&&<p>{t('On a computer, look for the install icon in the address bar in Chrome or Edge.',
        'कंप्यूटर पर Chrome या Edge के पता बार में इंस्टॉल का चिह्न देखें।',
        'কম্পিউটারে Chrome বা Edge-এর অ্যাড্রেস বারে ইনস্টল আইকন খুঁজুন।')}</p>}
    </div>}
  </div>
}
