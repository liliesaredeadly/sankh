import type {Chant,Cue} from './catalog.ts'
import {referenceUrl,type Reference} from './wikisource.ts'

const storageKey='sankh.live.personal.v1'
export type Personal = {id:string,title:string,tradition:string,body:string,locale:string,ref?:Reference}
export const locales = ['hi-IN','sa-IN','bn-IN','as-IN','gu-IN','kn-IN','ml-IN','mr-IN','ne-NP','or-IN','pa-IN','ta-IN','te-IN','ur-IN','en-IN','brx-IN','doi-IN','ks-IN','kok-IN','mai-IN','mni-IN','sat-IN','sd-IN']

export function parseText(body:string):Cue[]{
  const lines:Cue[]=[]
  for(const raw of body.trim().split(/\r?\n/)){
    if(!raw.trim())continue
    const [verse,...meaning]=raw.split('::')
    const gloss=meaning.join('::').trim()
    const segments=gloss?[verse]:verse.split(/(?<=[।॥])\s*(?=\p{L})/u)
    for(const part of segments){
      const sa=part.trim()
      if(!/\p{L}/u.test(sa))continue
      if(sa.length>400||gloss.length>600)return []
      lines.push({sa,roman:'',gloss})
    }
  }
  return lines.length<=500?lines:[]
}

export function personalChant(p:Personal):Chant{
  return {id:p.id,title:p.title,deity:p.tradition,tradition:'personal',personal:true,
    source:referenceUrl(p.ref),sourceName:'Wikisource · '+p.title,note:p.tradition,aliases:[p.tradition],locale:p.locale,lines:parseText(p.body)}
}

export function loadPersonal():Personal[]{
  try{
    const items=JSON.parse(localStorage.getItem(storageKey)??'[]')
    if(!Array.isArray(items))return []
    return items.filter(p=>p&&typeof p.id==='string'&&/^personal-[a-z0-9-]+$/.test(p.id)
      &&typeof p.title==='string'&&p.title.trim()&&p.title.length<=90
      &&typeof p.tradition==='string'&&p.tradition.length<=90&&locales.includes(p.locale)
      &&typeof p.body==='string'&&p.body.length<=50000&&parseText(p.body).length>0)
  }catch{return []}
}

export function savePersonal(records:Personal[]){
  try{localStorage.setItem(storageKey,JSON.stringify(records));return true}
  catch{return false}
}
