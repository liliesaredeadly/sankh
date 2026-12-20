import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { assist } from './gemini.mjs'
import { api as listen } from '../src/live/api.js'
import { voice } from './voice.mjs'
import { createExplorer } from './explore.mjs'

export function createApi(env, request=fetch) {
  const api=express.Router()
  const explore=createExplorer()
  api.use((req,res,next)=>{res.set('Cache-Control','no-store');next()})
  api.get('/status',(_req,res)=>res.json({assistant:!!env.GEMINI_API_KEY?.trim()}))
  api.get('/voice',(_req,res)=>res.json({enabled:!!env.ELEVENLABS_API_KEY?.trim()}))
  api.post('/explore-shlokas',async (req,res)=>{
    const headers=new Headers()
    for(const key of ['origin','content-type','content-length']){
      if(req.get(key))headers.set(key,req.get(key))
    }
    const controller=new AbortController()
    res.on('close',()=>{if(!res.writableEnded)controller.abort()})
    const incoming=new Request(req.protocol+'://'+req.get('host')+'/api/explore-shlokas',{
      method:'POST',headers,body:req,duplex:'half',signal:controller.signal
    })
    const result=await explore(incoming,env,request,req.ip)
    if(!res.destroyed)res.status(result.status).set(Object.fromEntries(result.headers)).send(await result.text())
  })
  api.post(['/listen','/voice'], async (req,res)=>{
    const headers=new Headers()
    for(const key of ['origin','content-type','content-length']){
      if(req.get(key))headers.set(key,req.get(key))
    }
    const isVoice=req.path.toLowerCase().replace(/\/$/,'')==='/voice'
    if(req.ip)headers.set('CF-Connecting-IP',req.ip)
    const url=req.protocol+'://'+req.get('host')+(isVoice?'/api/voice':'/api/listen')
    const controller=new AbortController()
    res.on('close',()=>{if(!res.writableEnded)controller.abort()})
    const incoming=new Request(url,{method:'POST',headers,body:req,duplex:'half',signal:controller.signal})
    const result=isVoice?await voice(incoming,env,request):await listen(incoming,env,request)
    if(!res.destroyed)res.status(result.status).set(Object.fromEntries(result.headers)).send(Buffer.from(await result.arrayBuffer()))
  })
  api.post('/assist',
    rateLimit({windowMs:60_000,limit:8,standardHeaders:true,legacyHeaders:false,message:{error:'slow_down'}}),
    express.json({limit:'20kb'}),
    async (req,res)=>{
      const {status,body}=await assist(env,req.body,request)
      res.status(status).json(body)
    })
  api.use((_req,res)=>res.status(404).json({error:'not_found'}))
  api.use((_error,_req,res,_next)=>res.status(400).json({error:'invalid_input'}))
  return api
}
