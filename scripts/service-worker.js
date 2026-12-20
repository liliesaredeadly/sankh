// cacheName and paths are set by the production build.
const files=new Set(paths)
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    await cache.addAll(paths.map(path=>new Request(path,{cache:'reload'})))
  })())
})

// Wait for old windows to close before replacing their matching shell and chunks.
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys()
    await Promise.all(names.filter(n=>n.startsWith('sankh-shell-')&&n!==cacheName).map(n=>caches.delete(n)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch',event=>{
  const {request}=event
  if(request.method!=='GET'||request.headers.has('Range'))return
  const url=new URL(request.url)
  if(url.origin!==self.location.origin)return
  const appRoute=request.mode==='navigate'&&/^\/(?:$|(?:live|welcome|planner|puja|shopping|shlokas|vidhi|calendar|profile)(?:\/|$))/.test(url.pathname)
  const path=appRoute?'/index.html':url.pathname
  // Never cache account requests, audio, transcripts or external responses.
  if(!files.has(path))return
  event.respondWith((async()=>{
    try{
      const cache=await caches.open(cacheName)
      const response=await cache.match(path)
      if(response)return response
    }catch{}
    return fetch(request)
  })())
})
