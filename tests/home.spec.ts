import {expect,test} from '@playwright/test'

test('home links, onboarding, language and returning user',async({page})=>{
  const pageErrors:string[]=[]
  page.on('pageerror',error=>pageErrors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading',{level:1})).toContainText('Namaste')
  await expect(page.locator('.upcoming-item')).toHaveCount(3,{timeout:20000})
  const first=page.locator('.upcoming-item').first()
  const name=await first.locator('h3').textContent()
  await first.click()
  await expect(page.locator('.fc-open')).toContainText(name!,{timeout:20000})
  await page.locator('.profile-btn').click()
  await expect(page).toHaveURL(/welcome/)
  await page.getByLabel('First name').fill('Anjali')
  await page.getByLabel('Preferred translation').selectOption('bn')
  await page.getByLabel('Family tradition').selectOption('north')
  await page.getByRole('button',{name:'Get started'}).click()
  await page.reload()
  await expect(page.locator('h1')).toContainText('Namaste, Anjali')
  await expect(page.locator('.meaning-preview')).toHaveAttribute('lang','bn')
  await page.locator('.home-save').click()
  await expect(page.locator('.home-save')).toHaveAttribute('aria-pressed','true')
  await page.locator('.read-link').click()
  await expect(page.locator('.sl-options select')).toHaveValue('bn')
  await page.locator('.wordmark').click()
  await expect(page.getByRole('heading',{name:'Continue reading'})).toBeVisible()
  await page.getByRole('link',{name:'Plan a puja'}).click()
  await expect(page.getByRole('radio',{name:'North Indian'})).toBeChecked()
  await page.getByRole('button',{name:'Ganesh Puja'}).click()
  await page.getByRole('button',{name:'Create puja plan'}).click()
  await page.locator('.wordmark').click()
  await expect(page.locator('.activity-item').first()).toContainText('Ganesh')
  await page.locator('.quick-link').last().click()
  await expect(page.locator('.pp-cart')).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('responsive navigation and local fonts for all three languages',async({page})=>{
  await page.goto('/')
  for(const size of [320,390,768,1024,1440]){
    await page.setViewportSize({width:size,height:850})
    for(const lang of ['bn','hi','en']){
      await page.locator('.language-trigger').click()
      await page.locator('.language-options button[lang='+lang+']').click()
      await expect(page.locator('html')).toHaveAttribute('lang',lang)
      await page.evaluate(()=>document.fonts.ready)
      const sizes=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
      expect(sizes[0],lang+' at '+size).toBeLessThanOrEqual(sizes[1])
    }
  }
})
