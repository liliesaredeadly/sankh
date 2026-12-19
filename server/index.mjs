import express from 'express'
import { fileURLToPath } from 'node:url'
import { createApi } from './api.mjs'

const app=express()
const root=fileURLToPath(new URL('../dist/',import.meta.url))
app.disable('x-powered-by')
app.use((_req,res,next)=>{
  res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY'})
  next()
})
app.use('/api',createApi(process.env))
app.use(express.static(root))
app.get('/{*path}',(req,res,next)=> req.accepts('html') ? res.sendFile('index.html',{root}) : next())
const port=Number(process.env.PORT||4173)
app.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('SANKH running on port '+port))
