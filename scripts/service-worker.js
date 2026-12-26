// cacheName and paths are set by the production build.
const files=new Set(paths)
const prefix='sankh-shell-'
const release=cacheName.slice(prefix.length)
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    await cache.addAll(paths.map(path=>new Request(path,{cache:'reload'})))
    // A second deployment can land while the first one is downloading.
    const html=await (await cache.match('/index.html')).text()
    if(!html.includes(`name="sankh-release" content="${release}"`)){
      await caches.delete(cacheName)
      throw Error('SANKH release changed during installation')
    }
    await self.skipWaiting()
  })())
})

// Keep the previous build's lazy chunks for open readings and drafts. Only
// the current cache may serve a navigation or a non-versioned asset.
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const older=(await caches.keys()).filter(n=>n.startsWith(prefix)&&n!==cacheName)
    await Promise.all(older.slice(0,-1).map(n=>caches.delete(n)))
    await self.clients.claim()
  })())
})

self.addEventListener('message',event=>{
  if(event.data==='SANKH_RELEASE')event.source?.postMessage({type:'SANKH_RELEASE',release})
})

self.addEventListener('fetch',event=>{
  const {request}=event
  if(request.method!=='GET'||request.headers.has('Range'))return
  const url=new URL(request.url)
  if(url.origin!==self.location.origin)return
  const appRoute=request.mode==='navigate'&&/^\/(?:$|(?:live|welcome|planner|puja|shopping|shlokas|vidhi|calendar|profile)(?:\/|$))/.test(url.pathname)
  const path=appRoute?'/index.html':url.pathname
  // Never cache account requests, audio, transcripts or external responses.
  const previousChunk=!files.has(path)&&/^\/assets\/[\w.-]+\.(?:css|js|woff2)$/.test(path)
  if(!files.has(path)&&!previousChunk)return
  event.respondWith((async()=>{
    try{
      const names=previousChunk?(await caches.keys()).filter(n=>n.startsWith(prefix)&&n!==cacheName):[cacheName]
      for(const name of names){
        const response=await caches.match(path,{cacheName:name})
        if(response)return response
      }
    }catch{}
    return fetch(request)
  })())
})
