import {expect, test, type Page} from '@playwright/test'

test.beforeEach(async ({page})=>{
  // Keep Chrome's own eligibility heuristics independent from these fixtures.
  await page.addInitScript(()=>{
    window.addEventListener('beforeinstallprompt', event=>{
      if(event.isTrusted){event.preventDefault();event.stopImmediatePropagation()}
    })
  })
})

async function offer(page:Page,outcome:'accepted'|'dismissed'|'failed'){
  const captured=await page.evaluate(choice=>{
    const event=new Event('beforeinstallprompt',{cancelable:true})
    Object.assign(event,{
      prompt:async()=>{
        const root=document.documentElement
        root.dataset.prompts=String(Number(root.dataset.prompts||0)+1)
        if(choice==='failed')throw new Error('Prompt unavailable')
      },
      userChoice:Promise.resolve({outcome:choice}),
    })
    return !window.dispatchEvent(event)
  },outcome)
  expect(captured).toBe(true)
}
const action=(page:Page)=>page.getByRole('button',{name:'Install SANKH',exact:true})

test('captures the offer before Profile mounts and prompts only on a tap',async({page})=>{
  await page.goto('/planner')
  await expect(page.locator('.profile-btn')).toBeVisible()
  await offer(page,'accepted')
  await page.locator('.profile-btn').click()
  await expect(action(page)).toBeVisible()
  expect(await page.locator('html').getAttribute('data-prompts')).toBeNull()
  await action(page).click()
  await expect(page.locator('html')).toHaveAttribute('data-prompts','1')
  await expect(action(page)).toHaveCount(0)
  await page.locator('.wordmark').click()
  await expect(page.locator('.dashboard')).toBeVisible()
  await expect(action(page)).toHaveCount(0)
})

test('dismissal consumes one offer and leaves instructions available on request',async({page})=>{
  await page.goto('/profile')
  await expect(action(page)).toBeVisible()
  await offer(page,'dismissed')
  await action(page).click()
  const steps=page.getByRole('button',{name:'Installation steps'})
  await expect(steps).toHaveAttribute('aria-expanded','false')
  await steps.click()
  await expect(page.locator('.install-help')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-prompts','1')
  await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')))
  await expect(steps).toHaveCount(0)
  await expect(page.locator('.install-help')).toHaveCount(0)
})

for(const phone of ['iPhone','Android']){
  test(phone+' shows the relevant installation steps on a narrow screen',async({page})=>{
    await page.setViewportSize({width:320,height:740})
    await page.addInitScript(userAgent=>{
      Object.defineProperty(navigator,'userAgent',{value:userAgent})
    },phone)
    await page.goto('/')
    await expect(action(page)).toBeVisible()
    if(phone==='Android')await offer(page,'failed')
    await action(page).click()
    const help=page.locator('.install-help')
    await expect(help).toContainText(phone==='iPhone'?'Open as Web App':'Install and create shortcut')
    await expect(help).not.toContainText(phone==='iPhone'?'Chrome':'Safari')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    await action(page).click()
    await expect(help).toHaveCount(0)
  })
}

test('standalone mode omits installation controls',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'standalone',{value:true})
  })
  await page.goto('/profile')
  await expect(page.locator('.profile-heading')).toBeVisible()
  await expect(action(page)).toHaveCount(0)
})
