import { expect, test } from '@playwright/test'

test('server advertises availability without exposing a key',async({ request })=>{
  const response=await request.get('/api/status')
  expect(response.ok()).toBe(true)
  const result=await response.json()
  expect(result).toMatchObject({assistant:expect.any(Boolean)})
  expect(Object.keys(result).every(k=>['assistant','signIn'].includes(k))).toBe(true)
})

test('a failed AI request leaves the source usable and offers a retry',async({page})=>{
  let requests=0
  await page.route('**/api/status',route=>route.fulfill({json:{assistant:true}}))
  await page.route('**/api/assist',route=>{
    const body=route.request().postDataJSON()
    expect(body.mode).toBe('verse')
    expect(body.lang).toBe('bn')
    requests++
    return requests===1?route.fulfill({status:502,json:{error:'unavailable'}}):
      route.fulfill({json:{notes:[{heading:'Test heading',body:'Test body'}]}})
  })
  await page.goto('/shlokas/vakratunda')
  await page.locator('.sl-options select').selectOption('bn')
  await page.getByRole('button',{name:'Generate with AI'}).click()
  await expect(page.getByRole('alert')).toContainText('AI is unavailable')
  await expect(page.locator('.sl-line').first()).toContainText('वक्रतुण्ड महाकाय')
  await page.getByRole('button',{name:'Try again'}).click()
  await expect(page.locator('.assistant-box')).toContainText('Test body')
  expect(requests).toBe(2)
  await page.locator('.sl-options select').selectOption('en')
  await expect(page.locator('.assistant-box')).not.toContainText('Test body')
})

test('a plan can be used offline from Gemini and sends only approved data on opt-in',async({page})=>{
  await page.route('**/api/status',route=>route.fulfill({json:{assistant:true}}))
  let sent=false
  await page.route('**/api/assist',route=>{
    const {mode,context}=route.request().postDataJSON()
    expect(mode).toBe('plan')
    expect(context).toContain('Satyanarayana Puja')
    expect(context).toContain('12 participants')
    expect(context).not.toContain('Private note')
    sent=true
    return route.fulfill({json:{notes:[{heading:'Test schedule',body:'Test body'}]}})
  })
  await page.goto('/planner')
  await page.locator('#ceremony').fill('Satyanarayana Puja. Private note')
  await page.locator('#people').fill('12')
  await page.getByRole('button',{name:'Create puja plan'}).click()
  await expect(page.locator('.pp-ingredients')).toBeVisible()
  expect(sent).toBe(false)
  await page.getByRole('button',{name:'Generate with AI'}).click()
  await expect(page.locator('.assistant-box')).toContainText('Test schedule')
  expect(sent).toBe(true)
})
