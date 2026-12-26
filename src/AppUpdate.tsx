import {useEffect, useState} from 'react'
import {useLocation} from 'react-router-dom'
import {RefreshCw} from 'lucide-react'
import {useApp} from './shared'

export function AppUpdate(){
  const {t}=useApp()
  const location=useLocation()
  const [ready,setReady]=useState(false)

  useEffect(()=>{
    if(!import.meta.env.PROD||!('serviceWorker' in navigator))return
    const current=document.querySelector<HTMLMetaElement>('meta[name="sankh-release"]')?.content
    const service=navigator.serviceWorker
    let registration:ServiceWorkerRegistration|undefined
    function version(){service.controller?.postMessage('SANKH_RELEASE')}
    function received(event:MessageEvent){
      if(current&&event.source===service.controller&&event.data?.type==='SANKH_RELEASE'){
        setReady(event.data.release!==current)
      }
    }
    function check(){
      if(document.visibilityState!=='visible')return
      version()
      // A failed check (e.g. a captive portal) leaves the installed app usable.
      if(navigator.onLine&&registration&&!registration.installing)void registration.update().catch(()=>{})
    }
    function restored(event:PageTransitionEvent){
      if(event.persisted)check()
    }
    async function register(){
      try{
        registration=await service.register('/sw.js',{scope:'/',updateViaCache:'none'})
        check()
      }catch{
        console.warn('SANKH offline storage is unavailable in this browser.')
      }
    }
    service.addEventListener('message',received)
    service.addEventListener('controllerchange',version)
    if(document.readyState==='complete')void register()
    else window.addEventListener('load',register,{once:true})
    window.addEventListener('online',check)
    window.addEventListener('pageshow',restored)
    document.addEventListener('visibilitychange',check)
    const timer=window.setInterval(check,5*60*1000)
    return ()=>{
      service.removeEventListener('message',received)
      service.removeEventListener('controllerchange',version)
      window.removeEventListener('load',register)
      window.removeEventListener('online',check)
      window.removeEventListener('pageshow',restored)
      document.removeEventListener('visibilitychange',check)
      window.clearInterval(timer)
    }
  },[])

  // Never force a reload during a reading, a sign-in callback or an edit.
  // Every open window makes its own decision, even with a shared worker.
  useEffect(()=>{
    if(!ready||location.pathname!=='/'||location.search||location.hash)return
    function refreshHome(){
      if(document.visibilityState!=='visible'||window.location.pathname!=='/')return
      if(document.querySelector('dialog[open],[aria-expanded="true"],input:focus,textarea:focus,select:focus'))return
      window.location.reload()
    }
    refreshHome()
    document.addEventListener('visibilitychange',refreshHome)
    return ()=>document.removeEventListener('visibilitychange',refreshHome)
  },[ready,location])

  if(!ready)return null
  return <aside role="status" className="app-update-notice">
    <div className="wrap">
      <span>{t('Update ready. Save any edits before reloading.','अपडेट तैयार है। फिर से लोड करने से पहले बदलाव सहेजें।','আপডেট প্রস্তুত। আবার লোড করার আগে পরিবর্তনগুলি সংরক্ষণ করুন।')}</span>
      <button type="button" className="app-update" onClick={()=>window.location.reload()}>
        <RefreshCw size={16} aria-hidden="true"/>
        {t('Reload to update','अपडेट के लिए फिर से लोड करें','আপডেট করতে আবার লোড করুন')}
      </button>
    </div>
  </aside>
}
