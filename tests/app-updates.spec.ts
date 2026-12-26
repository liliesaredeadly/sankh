import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import express from 'express'
import {test as base, expect} from '@playwright/test'

type Releases = {origin:string, first:string, next:string, publish:()=>void}
const test=base.extend<{releases:Releases}>({
  releases:async({page},use)=>{
    // Serve the same build twice with distinct release IDs. No repository files
    // change, and the browser exercises its real installation and cache lifecycle.
    const html=readFileSync('dist/index.html','utf8')
    const worker=readFileSync('dist/sw.js','utf8')
    const first=worker.match(/sankh-shell-([0-9a-f]{20})/)?.[1]
    if(!first||!html.includes(first))throw Error('Run npm run build before testing updates')
    const next=(first.startsWith('a')?'b':'a')+first.slice(1)
    let current=first
    const app=express()
    app.use('/api',(_req,res)=>res.json({assistant:false,enabled:false}))
    app.get(['/','/index.html','/shlokas','/live'],(_req,res)=>{
      res.set('Cache-Control','no-store').type('html').send(html.replaceAll(first,current))
    })
    app.get('/sw.js',(_req,res)=>{
      res.set('Cache-Control','no-store').type('js').send(worker.replaceAll(first,current))
    })
    app.use(express.static('dist'))
    const server=app.listen(0,'127.0.0.1')
    await once(server,'listening')
    try{
      const address=server.address()
      if(!address||typeof address==='string')throw Error('Missing test server address')
      const origin='http://127.0.0.1:'+address.port
      await page.context().route(url=>url.origin!==origin,route=>route.abort())
      await page.setViewportSize({width:390,height:844})
      await page.addInitScript(()=>{
        sessionStorage.setItem('loads',String(Number(sessionStorage.getItem('loads'))+1))
      })
      await use({origin,first,next,publish:()=>{current=next}})
    }finally{
      server.close()
      server.closeAllConnections()
    }
  },
})

test.skip(process.env.TEST_UPDATES!=='1','Requires a production build and loopback HTTP server')

test('idle Home updates once on reconnect and personal readings work offline',async({page,context,releases})=>{
  const version=page.locator('meta[name="sankh-release"]')
  await page.goto(releases.origin)
  await expect(page.locator('.dashboard')).toBeVisible()
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await expect(version).toHaveAttribute('content',releases.first)
  await expect(page.locator('.app-update')).toHaveCount(0)
  expect(await page.evaluate(()=>sessionStorage.getItem('loads'))).toBe('1')
  await page.evaluate(()=>localStorage.setItem('sankh.live.personal.v1',JSON.stringify([{
    id:'personal-update-test',title:'Evening prayer',body:'ॐ शान्तिः',locale:'hi-IN',tradition:'Home',
  }])))
  await context.setOffline(true)
  await page.waitForFunction(()=>!navigator.onLine)
  releases.publish()
  await context.setOffline(false)
  await expect(version).toHaveAttribute('content',releases.next,{timeout:20000})
  await expect(page.locator('.dashboard')).toBeVisible()
  expect(await page.evaluate(()=>sessionStorage.getItem('loads'))).toBe('2')
  await context.setOffline(true)
  try{
    await page.goto(releases.origin+'/live?prayer=personal-update-test')
    await expect(version).toHaveAttribute('content',releases.next)
    await expect(page.locator('#live-sa')).toHaveText('ॐ शान्तिः')
  }finally{await context.setOffline(false)}
})

test('a pending release preserves an unsent passage until the reader accepts the update',async({page,releases})=>{
  const version=page.locator('meta[name="sankh-release"]')
  await page.goto(releases.origin+'/shlokas')
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await page.getByRole('button',{name:'Long passage'}).click()
  const input=page.getByRole('searchbox')
  const draft='ॐ शान्तिः\n'.repeat(25)+'Explain the repetitions.'
  await input.fill(draft)
  releases.publish()
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
  const update=page.locator('.app-update')
  await expect(update).toBeVisible({timeout:20000})
  await expect(version).toHaveAttribute('content',releases.first)
  await expect(input).toHaveValue(draft)
  await input.clear()
  await update.click()
  await expect(version).toHaveAttribute('content',releases.next,{timeout:20000})
  await expect(input).toBeVisible()
  await expect(update).toHaveCount(0)
  expect(await page.evaluate(()=>sessionStorage.getItem('loads'))).toBe('2')
})
