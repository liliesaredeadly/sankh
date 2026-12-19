import { expect, test, type Page } from '@playwright/test'

const gayatri = [
  { sa: 'ॐ भूर्भुवः स्वः', bn: 'ওঁ। পৃথিবী, অন্তরীক্ষ ও স্বর্গ।', hi: 'ॐ। पृथ्वी, अंतरिक्ष और स्वर्ग।' },
  { sa: 'तत्सवितुर्वरेण्यं', bn: 'সূর্যদেব সবিতার সেই বরণীয় আলো,', hi: 'सूर्यदेव सविता का वह पूजनीय प्रकाश,' },
]

async function expectLine(page: Page, line: typeof gayatri[number]) {
  for (const [language, text] of Object.entries(line)) {
    const field = page.locator('#live-' + language)
    await expect(field).toBeVisible()
    await expect(field).toHaveText(text)
  }
}

async function expectNoOverflow(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
}

test('home opens Live and manual navigation keeps both meanings with the Sanskrit line', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await page.locator('.banner-actions a[href="/live"]').click()
  await expect(page).toHaveURL(/\/live(?:[?#]|$)/)
  const live = page.locator('.live-page')
  await expect(live).toBeVisible()
  await live.locator('input#live-query').fill('Gayatri')
  const result = live.getByRole('option').first()
  await expect(result).toContainText('Gayatri Mantra')
  await expectNoOverflow(page)
  await result.click()
  await expectLine(page, gayatri[0])
  await live.locator('button#live-next').click()
  await expectLine(page, gayatri[1])
  await expectNoOverflow(page)
  await live.locator('button#live-prev').click()
  await expectLine(page, gayatri[0])
})

test('the shloka reader opens Live with Gayatri already selected', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/shlokas/gayatri')
  await page.locator('a[href="/live?prayer=gayatri"]').click()
  await expect(page).toHaveURL(/\/live\?prayer=gayatri$/)
  await expect(page.locator('.live-page')).toBeVisible()
  await expect(page.locator('input#live-query')).toHaveValue('Gayatri Mantra')
  await expectLine(page, gayatri[0])
  await expectNoOverflow(page)
})

test('a typed prayer can start with one mic tap without touching the suggestion', async ({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'mediaDevices',{value:{
      getUserMedia:()=>Promise.reject(new DOMException('Test microphone','NotAllowedError'))
    }})
  })
  await page.route('**/api/status',route=>route.fulfill({json:{assistant:true}}))
  await page.goto('/live')
  await page.locator('#live-query').fill('Gayatri')
  await page.locator('#live-mic').click()
  await expect(page.locator('#live-query')).toHaveValue('Gayatri Mantra')
  await expectLine(page,gayatri[0])
  await expect(page.locator('.lv-status')).toContainText('Allow microphone access')
})
