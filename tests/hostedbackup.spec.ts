import { expect, test } from '@playwright/test'

test.skip(process.env.TEST_SITE !== '1', 'Requires a VITE_SANKH_SITE=1 build')

test('private site backups require confirmation for replacements', async ({page}) => {
  const saved_at=new Date().toISOString()
  let snapshot:unknown=null
  let writes=0
  await page.route('**/api/backup', async route=>{
    const request=route.request()
    if(request.method()==='GET') return route.fulfill({json:snapshot?{snapshot,saved_at}:{snapshot:null}})
    expect(request.method()).toBe('PUT')
    expect(Object.keys(request.postDataJSON())).toEqual(['snapshot'])
    snapshot=request.postDataJSON().snapshot
    writes++
    await route.fulfill({json:{saved_at}})
  })
  await page.goto('/profile')
  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  const name=page.getByLabel('First name (optional)')
  await expect(page.getByRole('textbox',{name:'Email address'})).toHaveCount(0)
  await button('Restore backup').click()
  await expect(page.getByText('No backup yet.')).toBeVisible()
  await name.fill('Sample')
  await button('Save preferences').click()
  await button('Back up now').click()
  await expect(page.getByText('Backup saved.')).toBeVisible()
  expect(snapshot).toMatchObject({preferences:{name:'Sample'}})
  await name.fill('Changed')
  await button('Save preferences').click()
  await button('Back up now').click()
  await button('Cancel').click()
  expect(writes).toBe(1)
  await button('Restore backup').click()
  await button('Cancel').click()
  await expect(name).toHaveValue('Changed')
  await button('Restore backup').click()
  await button('Replace browser data').click()
  await expect(name).toHaveValue('Sample')
  await page.reload()
  await expect(name).toHaveValue('Sample')
  await button('Back up now').click()
  await button('Replace backup').click()
  await expect(page.getByText('Backup saved.')).toBeVisible()
  expect(writes).toBe(2)
})

test('site backup failures and corrupt restores preserve local data', async ({page}) => {
  let mode:'unauthorized'|'malformed'|'rejected'='unauthorized'
  await page.route('**/api/backup', async route=>{
    if(mode==='unauthorized') return route.fulfill({status:401,json:{snapshot:null}})
    if(mode==='malformed') return route.fulfill({json:{snapshot:{history:'wrong'},saved_at:new Date().toISOString()}})
    if(route.request().method()==='GET') return route.fulfill({json:{snapshot:null}})
    return route.fulfill({status:503,json:{saved_at:new Date().toISOString()}})
  })
  await page.goto('/profile')
  const name=page.getByLabel('First name (optional)')
  await name.fill('Local')
  await page.getByRole('button',{name:'Save preferences'}).click()
  const restore=page.getByRole('button',{name:'Restore backup'})
  await restore.click()
  await expect(page.getByText(/Backup unavailable/)).toBeVisible()
  mode='malformed'
  await restore.click()
  await expect(page.getByText(/This data is incompatible/)).toBeVisible()
  mode='rejected'
  await page.getByRole('button',{name:'Back up now'}).click()
  await expect(page.getByText(/Backup unavailable/)).toBeVisible()
  await expect(name).toHaveValue('Local')
})
