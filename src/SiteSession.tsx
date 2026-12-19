import {useEffect,useState} from 'react'
import {useApp} from './shared'

export function useServiceStatus(){
  const [state,setState]=useState<{assistant:boolean,signIn?:boolean}|null>(null)
  useEffect(()=>{
    const controller=new AbortController()
    fetch('/api/status',{signal:controller.signal,cache:'no-store'})
      .then(r=>r.json())
      .then(r=>setState({assistant:r.assistant===true,signIn:r.signIn===true}))
      .catch(()=>{if(!controller.signal.aborted)setState({assistant:false})})
    return ()=>controller.abort()
  },[])
  return state
}

export function SiteSessionLink({signOut=false}:{signOut?:boolean}){
  const {t}=useApp()
  const returnPath=location.pathname.startsWith('//')?'/':location.pathname
  const endpoint=signOut?'/signout-with-chatgpt':'/signin-with-chatgpt'
  return <a className="btn secondary w-fit" target="_top" href={endpoint+'?return_to='+encodeURIComponent(returnPath)}>
    {signOut?t('Sign out','साइन आउट करें','সাইন আউট করুন'):t('Sign in with ChatGPT','ChatGPT से साइन इन करें','ChatGPT দিয়ে সাইন ইন করুন')}
  </a>
}
