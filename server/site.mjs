import { assist } from './gemini.mjs'
import { api as listen } from '../src/live/api.js'
import { voice } from './voice.mjs'
import { exploreShlokas } from './explore.mjs'

const attempts = new Map()
function json(body,status=200) {
  return Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}

async function readBody(request,limit) {
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return
  if(Number(request.headers.get('content-length'))>limit || !request.body) return
  const reader=request.body.getReader()
  let size=0, text=''
  const decoder=new TextDecoder()
  for(;;){
    const {done,value}=await reader.read()
    if(done)break
    size+=value.length
    if(size>limit){await reader.cancel();return}
    text+=decoder.decode(value,{stream:true})
  }
  try{return JSON.parse(text+decoder.decode())}catch{return}
}

export async function backup(env,owner,method,payload,send=fetch) {
  if(!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SANKH_BACKUP_TOKEN) return json({error:'unavailable'},503)
  const url=new URL('/rest/v1/sankh_site_backups',env.SUPABASE_URL)
  const headers={
    apikey:env.SUPABASE_PUBLISHABLE_KEY,
    'x-sankh-owner':owner,
    'x-sankh-token':env.SANKH_BACKUP_TOKEN,
    'Content-Type':'application/json',
  }
  const save=method==='PUT'
  let body
  if(save){
    const snapshot=payload?.snapshot
    if(!snapshot?.preferences||typeof snapshot.preferences!=='object')return json({error:'invalid_input'},400)
    body=JSON.stringify({snapshot,owner_id:owner,saved_at:new Date().toISOString()})
    headers.Prefer='resolution=merge-duplicates,return=representation'
    url.searchParams.set('on_conflict','owner_id')
    url.searchParams.set('select','saved_at')
  }else{
    url.searchParams.set('owner_id','eq.'+owner)
    url.searchParams.set('select','snapshot,saved_at')
  }
  const res=await send(url,{method:save?'POST':'GET',headers,body,signal:AbortSignal.timeout(14000),redirect:'manual'})
  if(!res.ok)return json({error:'unavailable'},502)
  const rows=await res.json()
  if(!Array.isArray(rows)||rows.length>1||(save&&!rows[0]?.saved_at))return json({error:'unavailable'},502)
  return json(rows[0]??{snapshot:null})
}

export async function route(request,env,send=fetch) {
  const url=new URL(request.url)
  // This header is supplied by the Site dispatch layer. Never accept
  // an owner's identity from the URL, body or a forwarded customer header.
  const owner=request.headers.get('oai-authenticated-user-id')
  if(url.pathname==='/api/status' && request.method==='GET'){
    return json({assistant:!!env.GEMINI_API_KEY?.trim(),signIn:!owner})
  }
  // Public live matching accepts only short same-origin WAV clips and a
  // known prayer ID. Personal backups and the assistant still require sign-in.
  if(url.pathname==='/api/listen')return listen(request,env,send)
  if(url.pathname==='/api/voice')return voice(request,env,send)
  if(url.pathname==='/api/explore-shlokas'){
    return exploreShlokas(request,env,send,request.headers.get('CF-Connecting-IP')||owner||'shared')
  }
  if(!owner || owner.length>256)return json({error:'sign_in_required'},401)
  const method=request.method
  if(method!=='GET' && request.headers.get('Origin')!==url.origin)return json({error:'origin'},403)
  try{
    if(url.pathname==='/api/backup'&&(method==='GET'||method==='PUT')){
      return await backup(env,owner,method,method==='PUT'?await readBody(request,1048576):undefined,send)
    }
    if(url.pathname==='/api/assist'&&method==='POST'){
      const now=Date.now()
      if(attempts.size>500)for(const [id,times] of attempts)if(now-times.at(-1)>=60000)attempts.delete(id)
      const recent=(attempts.get(owner)||[]).filter(time=>now-time<60000)
      if(recent.length>=8)return json({error:'slow_down'},429)
      attempts.set(owner,[...recent,now])
      const {body,status}=await assist(env,await readBody(request,20480),send)
      return json(body,status)
    }
    return json({error:'not_found'},404)
  }catch{return json({error:'unavailable'},502)}
}

export function site(assets) {
  return {
    async fetch(request,env) {
      const path=new URL(request.url).pathname
      if(path.startsWith('/api/'))return route(request,env)
      if(!['HEAD','GET'].includes(request.method))return new Response(null,{status:405})
      const name=Object.hasOwn(assets,path)?path:!path.includes('.')?'/index.html':null
      if(!name)return new Response(null,{status:404})
      const [type,encoded]=assets[name]
      const data=request.method==='HEAD'?null:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
      return new Response(data,{headers:{
        'Content-Type':type,
        'Cache-Control':name.startsWith('/assets/')?'private, max-age=31536000, immutable':'private, no-cache',
        'X-Content-Type-Options':'nosniff',
        'Referrer-Policy':'strict-origin-when-cross-origin',
      }})
    }
  }
}
