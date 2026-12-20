import type {Lang} from '../languages'

export type Engine = 'gemini' | 'browser'
export type Phase = 'starting' | 'listening' | 'paused' | 'idle'
export type Discovery = {
  status:'identified'|'uncertain'|'none'
  transcript:string
  title:string
  explanation:string
  tradition:string
  language:Lang
}
export class Listener {
  constructor(events:{
    onTranscript:(text:string)=>void
    onDiscovery?:(result:Discovery)=>void
    getLanguage?:()=>Lang
    onLevel:(level:number)=>void
    onState:(state:Phase)=>void
    onError:(message:string)=>void
    onLine:(index:number)=>void
    onNotice:(message:string)=>void
  })
  start(prayerId:string, engine?:Engine, locale?:string, lineCount?:number):Promise<void>
  followSelected():void
  pause():void
  stop():void
}
