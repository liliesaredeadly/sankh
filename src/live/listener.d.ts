export type Engine = 'gemini' | 'browser'
export type Phase = 'starting' | 'listening' | 'paused' | 'idle'
export class Listener {
  constructor(events:{
    onTranscript:(text:string)=>void
    onLevel:(level:number)=>void
    onState:(state:Phase)=>void
    onError:(message:string)=>void
    onLine:(index:number)=>void
    onNotice:(message:string)=>void
  })
  start(prayerId:string, engine:Engine):Promise<void>
  pause():void
  stop():void
}
