import {expect,test} from '@playwright/test'

test.beforeEach(async({page})=>{
  await page.setViewportSize({width:375,height:812})
  await page.route('**/api/status',route=>route.fulfill({json:{assistant:false}}))
  await page.route('**/api/voice',route=>route.fulfill({json:{enabled:false}}))
})

test('a built-in cue link starts on the requested line, including its audio and manual controls',async({page})=>{
  const voice:unknown[]=[]
  await page.route('**/api/voice',route=>{
    if(route.request().method()==='GET')return route.fulfill({json:{enabled:true}})
    voice.push(route.request().postDataJSON())
    return route.fulfill({status:503})
  })
  await page.goto('/live?prayer=gayatri&line=3')
  await expect(page.locator('#live-sa')).toHaveText('भर्गो देवस्य धीमहि')
  await expect(page.locator('.lv-bar')).toContainText('Line 03 / 04')
  await page.getByRole('button',{name:'Play Bengali meaning'}).click()
  await expect.poll(()=>voice).toEqual([{collection:'live',prayerId:'gayatri',line:2,lang:'bn'}])
  await page.locator('#live-next').click()
  await expect(page.locator('.lv-bar')).toContainText('Line 04 / 04')
  await page.getByLabel('Recitation version').selectOption('savitr-3-62-10')
  await expect(page.locator('.lv-bar')).toContainText('Line 01 / 03')
  await expect(page).toHaveURL(/\/live\?prayer=savitr-3-62-10$/)
})

test('invalid prayer or cue does not jump into the fallback reading',async({page})=>{
  for(const line of ['0','-1','3.5','5','2e0']){
    await page.goto('/live?prayer=gayatri&line='+line)
    await expect(page.locator('#live-sa')).toHaveText('ॐ भूर्भुवः स्वः')
  }
  await page.goto('/live?prayer=no-such-reading&line=3')
  await expect(page.locator('#live-sa')).toHaveText('वक्रतुण्ड महाकाय')
})

test('a source suggestion opens the editor without searching or transmitting private fields',async({page})=>{
  const requests:string[]=[]
  await page.route('https://*.wikisource.org/**',route=>{
    requests.push(route.request().url())
    return route.fulfill({json:{query:{search:[]}},headers:{'access-control-allow-origin':'*'}})
  })
  const title='শিবের গান'
  await page.goto('/live?'+new URLSearchParams({lookup:title,edition:'bn'}))
  const dialog=page.getByRole('dialog')
  await expect(dialog.getByLabel('Wikisource search')).toHaveValue(title)
  await expect(dialog.getByLabel('Wikisource edition')).toHaveValue('bn')
  await expect(page).toHaveURL(/\/live$/)
  await dialog.getByLabel('Family, region').fill('private custom')
  expect(requests).toEqual([])
  await dialog.getByRole('button',{name:'Search Wikisource'}).click()
  await expect(dialog.getByRole('status')).toContainText('No results')
  expect(requests).toHaveLength(1)
  const url=new URL(requests[0])
  expect(url.hostname).toBe('bn.wikisource.org')
  expect(url.searchParams.get('srsearch')).toBe(title)
  expect(url.searchParams.toString()).not.toContain('private')
  await dialog.getByRole('button',{name:'Close'}).click()
  await page.getByRole('button',{name:'Add my version'}).click()
  await expect(dialog.getByLabel('Wikisource search')).toHaveValue('')
  await page.goto('/live?lookup=another&edition=unsupported')
  await expect(dialog.getByLabel('Wikisource edition')).toHaveValue('sa')
  expect(requests).toHaveLength(1)
})
