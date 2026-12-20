import {expect, test} from '@playwright/test'

test.skip(process.env.TEST_PWA!=='1','Requires an HTTPS or localhost production build')

test('mobile installation metadata, API, fresh deep links and offline readings',async({page,context,request})=>{
  await page.setViewportSize({width:390,height:844})
  const entry=await page.goto('/live?prayer=gayatri')
  expect(entry?.status()).toBe(200)
  await expect(page.locator('#live-sa')).toContainText('भूर्भुवः')
  const manifestPath=await page.locator('link[rel=manifest]').getAttribute('href')
  expect(manifestPath).toBe('/manifest.webmanifest')
  const response=await request.get(manifestPath!)
  expect(response.headers()['content-type']).toContain('manifest+json')
  const manifest=await response.json()
  expect(manifest).toMatchObject({id:'/',name:'SANKH',start_url:'/',scope:'/',display:'standalone'})
  for(const icon of manifest.icons){
    const png=await request.get(icon.src)
    expect(png.status()).toBe(200)
    expect(png.headers()['content-type']).toContain('image/png')
    const data=await png.body()
    expect(data.readUInt32BE(16)+'x'+data.readUInt32BE(20)).toBe(icon.sizes)
  }
  const status=await request.get('/api/status')
  expect(status.status()).toBe(200)
  expect(await status.json()).toEqual({assistant:expect.any(Boolean)})
  const origin=new URL(page.url()).origin
  const voice=await request.post('/api/voice',{headers:{Origin:origin},data:{}})
  expect(voice.status()).toBe(400)
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  const checks=await page.evaluate(async()=>{
    const resources=[]
    for(const key of await caches.keys()){
      const cache=await caches.open(key)
      for(const req of await cache.keys())resources.push(new URL(req.url).pathname)
    }
    return resources
  })
  expect(checks).toContain('/index.html')
  expect(checks.some(p=>p.startsWith('/api/'))).toBe(false)
  await context.setOffline(true)
  try{
    await page.goto('/planner')
    await expect(page.locator('main h1').first()).toBeVisible()
    await page.goto('/live?prayer=gita-chapter-18')
    await expect(page.locator('#live-sa')).toBeVisible()
    await expect(page.locator('#live-query')).toHaveValue(/Bhagavad Gita 18/)
    await page.goto('/')
    await expect(page.locator('.dashboard')).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  }finally{await context.setOffline(false)}
})
