import express from 'express'
import {createApi} from '../server/api.mjs'

// This standalone deployment uses Supabase email sign-in. The ChatGPT Sites
// adapter and its platform-specific identity headers are never used here.
export function vercelApp(env,send=fetch){
  const app=express()
  app.disable('x-powered-by')
  app.set('trust proxy',1)
  app.use((req,res,next)=>{
    // Support both the source URL and the internal destination of a rewrite.
    if(req.path==='/api'||req.path==='/api/'||req.path==='/api/index'){
      const endpoint=req.query.endpoint
      if(typeof endpoint==='string'&&/^[a-z-]+$/.test(endpoint))req.url='/api/'+endpoint
    }
    if(req.method==='POST'&&req.get('origin')!==req.protocol+'://'+req.get('host')){
      return res.status(403).set('Cache-Control','no-store').json({error:'origin'})
    }
    next()
  })
  app.use('/api',createApi(env,send))
  app.use((_req,res)=>res.status(404).json({error:'not_found'}))
  return app
}

export default vercelApp(process.env)
