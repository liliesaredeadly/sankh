import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'

import {direction, isLanguage, translate, type Lang} from './i18n.ts'
import {regionKeys, type Region} from './planner/model.ts'
export {languages, langCodes, languageNames, type Lang} from './languages.ts'
export type {Region}
export type Preferences = {lang: Lang, translation: Lang, name: string, region: Region, onboarded: boolean}
export const defaults: Preferences = {lang:'en',translation:'en',name:'',region:'bengali',onboarded:false}
type Data = Record<string,unknown>
type Translate = (en:string,hi:string,bn:string)=>string
type App = Preferences & {
  t:Translate
  setTranslation:(lang:Lang)=>void
  update:(patch:Partial<Preferences>)=>void
  toast:(value:string)=>void
  data:Data
  setData:Dispatch<SetStateAction<Data>>
}
const Context = createContext<App|null>(null)
export function useApp(){
  const context = useContext(Context)
  if (!context) throw new Error('AppProvider required')
  return context
}
const storageKey = 'sankh.v1'
function object(value:unknown): value is Data {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}
export function validData(value:unknown):value is Data {
  if(!object(value) || !object(value.preferences)) return false
  const p = value.preferences
  return typeof p.name==='string' && p.name.length<=40 && isLanguage(p.lang) &&
    isLanguage(p.translation) && regionKeys.includes(p.region as Region) &&
    typeof p.onboarded==='boolean'
}
function read(){
  try {
    const raw = localStorage.getItem(storageKey)
    if(raw){
      const value:unknown = JSON.parse(raw)
      if(validData(value)) return {data:value,err:false}
      return {data:{preferences:defaults} as Data,err:true}
    }
  } catch { return {data:{preferences:defaults} as Data,err:true} }
  return {data:{preferences:defaults} as Data,err:false}
}

export function AppProvider({children}:{children:ReactNode}){
  const [initial] = useState(read)
  const [data,setData] = useState<Data>(initial.data)
  const [failed,setFailed] = useState(initial.err)
  const [message,setMessage] = useState('')
  const timer = useRef<number>(0)
  const pref = data.preferences as Preferences
  const {lang} = pref
  const t = useCallback<Translate>((en,hi,bn)=>translate(lang,en,hi,bn),[lang])
  const toast = useCallback((text:string)=>{
    window.clearTimeout(timer.current)
    setMessage(text)
    timer.current=window.setTimeout(()=>setMessage(''),3600)
  },[])
  const update = useCallback((patch:Partial<Preferences>)=>{
    setData(prev=>({...prev,preferences:{...(prev.preferences as Preferences),...patch}}))
  },[])
  const setTranslation=useCallback((translation:Lang)=>update({translation}),[update])
  useEffect(()=>{
    document.documentElement.lang=lang
    document.documentElement.dir=direction(lang)
  },[lang])
  useEffect(()=>{
    if(initial.err) return
    try{
      localStorage.setItem(storageKey,JSON.stringify(data))
      setFailed(false)
    }catch{setFailed(true)}
  },[data,initial.err])
  useEffect(()=>{
    function changed(e:StorageEvent){
      if (e.key===storageKey && e.newValue) {
        const latest=read()
        if(!latest.err) setData(latest.data)
      }
    }
    window.addEventListener('storage', changed)
    return ()=>window.removeEventListener('storage',changed)
  },[])
  const value=useMemo(()=>({...pref,t,update,setTranslation,toast,data,setData}),[pref,t,update,setTranslation,toast,data])
  return <Context.Provider value={value}>
    {failed && <p role="alert" className="storage-error">{t('Changes cannot be saved in this browser.','इस ब्राउज़र में बदलाव सहेजे नहीं जा रहे हैं।','এই ব্রাউজারে পরিবর্তনগুলি সংরক্ষণ করা যাচ্ছে না।')}</p>}
    {children}
    <div role="status" className={message?'app-toast active':'app-toast'}>{message}</div>
  </Context.Provider>
}

export function useStored<T>(key:string,initial:T):[T,Dispatch<SetStateAction<T>>]{
  const {data,setData}=useApp()
  const fallback=useRef(initial)
  const set=useCallback<Dispatch<SetStateAction<T>>>((action)=>{
    setData(prev=>{
      const current=(prev[key]??fallback.current) as T
      const next=typeof action==='function'?(action as (prev:T)=>T)(current):action
      return Object.is(current,next)?prev:{...prev,[key]:next}
    })
  },[key,setData])
  return [(data[key]??fallback.current) as T,set]
}
