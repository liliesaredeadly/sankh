import {defineConfig, loadEnv} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import express from 'express'
import {createApi} from './server/api.mjs'
import {offlineApp} from './scripts/offline-app.mjs'

export default defineConfig(({mode})=>{
  const env={...loadEnv(mode,process.cwd(),''),...process.env}
  const publicKey=env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (publicKey && !publicKey.startsWith('sb_publishable_')) {
    throw new Error('Use only a Supabase publishable key in VITE_SUPABASE_PUBLISHABLE_KEY.')
  }
  if (env.VITE_GEMINI_API_KEY || env.VITE_ELEVENLABS_API_KEY || env.VITE_SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Remove server credentials from VITE_ variables before starting SANKH.')
  }
  const api=express()
  api.disable('x-powered-by')
  api.use(createApi(env))
  const mount=server=>{server.middlewares.use('/api',api)}
  return {
    plugins:[react(),tailwindcss(),offlineApp(),{name:'sankh-api',configureServer:mount,configurePreviewServer:mount}],
    server:{port:5173},
    build:{rollupOptions:{output:{manualChunks(id){
      if(id.includes('node_modules/react')||id.includes('node_modules/scheduler')) return 'react'
    }}}}
  }
})
