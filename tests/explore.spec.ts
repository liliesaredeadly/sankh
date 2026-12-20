import { expect, test, type Page } from '@playwright/test'
import { exploreSources } from '../src/shlokas/exploreSources'
import { prayers } from '../src/shlokas/library'
import { byId } from '../src/live/catalog'

const gayatri = prayers.find(prayer => prayer.id === 'gayatri')!
const explanation = 'A request for clarity of thought.'
const matched = { status: 'matched', matches: [{ id: 'gayatri', explanation, language: 'en' }] }

async function stubExplorer(page: Page, replies: { status?: number, json: unknown }[] = []) {
  const calls: unknown[] = []
  await page.route('**/api/explore-shlokas', route => {
    const request = route.request()
    const reply = replies[calls.length] ?? { json: matched }
    calls.push({ method: request.method(), body: request.postDataJSON() })
    return route.fulfill(reply)
  })
  return calls
}

test('home opens local search and Ask Gemini shows the sourced verse with all meanings', async ({ page }) => {
  const calls = await stubExplorer(page)
  await page.goto('/')
  await page.locator('.quick-link[href="/shlokas"]').click()
  const search = page.getByRole('searchbox', { name: 'Search shlokas' })
  await search.pressSequentially('gayatri')
  await expect(page.locator('.sl-card')).toHaveCount(1)
  await page.locator('.sl-card').getByRole('link').click()
  await expect(page).toHaveURL(/\/shlokas\/gayatri/)
  await page.goBack()
  await expect(search).toHaveValue('gayatri')
  const query = 'Which mantra asks for clarity of thought?'
  await search.fill(query)
  expect(calls).toEqual([])

  await page.getByRole('button', { name: 'Ask Gemini' }).click()
  const result = page.locator('.sl-exploration')
  await expect(result.getByRole('heading', { name: 'Gemini explanation' })).toBeVisible()
  await expect(result).toContainText(explanation)
  await expect(result).toContainText(gayatri.title.en)
  await expect(result.locator(`a[href="${exploreSources.gayatri.url}"]`)).toBeVisible()
  const details = result.locator('details')
  await expect(details).toHaveCount(gayatri.lines.length)
  for (const [i, line] of gayatri.lines.entries()) {
    for (const text of [line.sa, line.roman, ...Object.values(line.meaning)]) {
      await expect(result.getByText(text, { exact: true })).toBeVisible()
    }
    const words = details.nth(i)
    await words.locator('summary').click()
    for (const word of line.words) {
      await expect(words).toContainText(word.sa)
      await expect(words).toContainText(word.en)
    }
  }
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toHaveValue('')
  await expect(result).toBeHidden()
  await search.fill('    ')
  await search.press('Enter')
  await expect(page.locator('.sl-card')).toHaveCount(prayers.length)
  expect(calls).toEqual([{ method: 'POST', body: { query, lang: 'en' } }])
})

test('Enter retries a rate-limited search and uncertain results do not show an old verse', async ({ page }) => {
  const calls = await stubExplorer(page, [
    { status: 429, json: { error: 'rate_limited' } },
    { json: matched },
    { json: { status: 'uncertain', matches: [] } },
  ])
  await page.goto('/shlokas?q=gayatri')
  const search = page.getByRole('searchbox')
  const result = page.locator('.sl-exploration')
  await expect(search).toHaveValue('gayatri')
  expect(calls).toEqual([])
  await search.press('Enter')
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.locator('.sl-card')).toContainText(gayatri.title.en)
  await search.press('Enter')
  await expect(result).toContainText(explanation)
  await expect(page.getByRole('alert')).toBeHidden()
  const unknown = 'unidentified chant xyz'
  await search.fill(unknown)
  await expect(result).not.toContainText(explanation)
  await search.press('Enter')
  await expect(result).toContainText(/unsure|uncertain|couldn.t|cannot|no (?:clear |confident |reliable )?match|try another|more words/i)
  await expect(result).not.toContainText(gayatri.title.en)
  expect(calls).toEqual(['gayatri', 'gayatri', unknown].map(query => ({ method: 'POST', body: { query, lang: 'en' } })))
})

test('changing the reply language requests a fresh interpretation of the same question',async({page})=>{
  const calls=await stubExplorer(page,[{json:matched},{json:{status:'matched',matches:[{
    id:'gayatri',language:'ta',explanation:'நல்லறிவு வேண்டுதல்',
  }]}}])
  await page.setViewportSize({width:360,height:830})
  await page.goto('/shlokas')
  const query='What does the Gayatri Mantra ask for?'
  await page.getByRole('searchbox').fill(query)
  const button=page.getByRole('button',{name:'Ask Gemini'})
  await button.click()
  await expect(page.locator('.sl-gemini')).toContainText(explanation)
  await page.getByLabel('Reply language').selectOption('ta')
  await expect(page.locator('.sl-gemini')).toHaveCount(0)
  await button.click()
  await expect(page.locator('.sl-gemini [lang="ta"]')).toContainText('நல்லறிவு வேண்டுதல்')
  expect(calls).toEqual([{method:'POST',body:{query,lang:'en'}},{method:'POST',body:{query,lang:'en',replyLanguage:'ta'}}])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('a matched chapter opens the exact Gita verse with its original text and source',async({page})=>{
  const chapter=byId.get('gita-chapter-18')!
  const line=chapter.lines.findIndex(cue=>cue.verse===66)+1
  await stubExplorer(page,[{json:{status:'matched',matches:[{
    id:chapter.id,line,language:'ta',explanation:'சரணடைதலின் பொருள்',tradition:'ஸ்ரீவைஷ்ணவ மரபு',
  }]}}])
  await page.setViewportSize({width:360,height:830})
  await page.goto('/shlokas')
  await page.getByRole('searchbox').fill('Explain भगवद्गीता १८.६६ in Tamil')
  await page.getByRole('button',{name:'Ask Gemini'}).click()
  const card=page.locator('.sl-live-result')
  await expect(card).toContainText('18.66')
  await expect(card).toContainText('ஸ்ரீவைஷ்ணவ மரபு')
  await expect(card.locator('.sl-original')).toHaveText(chapter.lines.filter(cue=>cue.verse===66).map(cue=>cue.sa))
  await expect(card.locator('.read-link')).toHaveAttribute('href',chapter.source)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await card.getByRole('link',{name:'Open in Live Shloka'}).click()
  await expect(page.locator('#live-sa')).toHaveText(chapter.lines[line-1].sa)
})

test('long questions preserve line breaks, keep passages out of the URL and offer edition lookup',async({page})=>{
  const study={
    title:'Shiva Tandava Stotram',language:'en',sourceLanguage:'sa',searchTitle:'शिवताण्डवस्तोत्रम्',
    explanation:'An interpretation of the opening compound.',tradition:'A Shaiva hymn.',
    passage:'जटाटवीगलज्जलप्रवाहपावितस्थले',roman:'Jaṭāṭavīgalajjalapravāhapāvitasthale',
  }
  const calls=await stubExplorer(page,[{json:{status:'study',matches:[],study}}])
  await page.setViewportSize({width:360,height:830})
  await page.goto('/shlokas')
  await page.getByRole('button',{name:'Long passage'}).click()
  const input=page.getByRole('searchbox')
  const query=(study.passage+'\n').repeat(26)+'Can you unpack the compound?'
  await input.fill(query)
  expect(calls).toEqual([])
  await page.getByRole('button',{name:'Ask Gemini'}).click()
  const card=page.locator('.sl-study')
  await expect(card).toContainText('Outside the SANKH collection')
  await expect(card).toContainText(study.explanation)
  await expect(card).toContainText(study.passage)
  await expect(card).toContainText(study.roman)
  await expect(card.locator('a[target=_blank]')).toHaveCount(0)
  expect(calls).toEqual([{method:'POST',body:{query,lang:'en'}}])
  await expect(page).toHaveURL(/\/shlokas$/)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await card.getByRole('link',{name:'Find in Live Shloka'}).click()
  await expect(page.getByLabel('Wikisource search')).toHaveValue(study.searchTitle)
  await expect(page.getByLabel('Wikisource edition')).toHaveValue('sa')
})

for (const [lang, query, width] of [['hi', 'गायत्री मंत्र', 360], ['bn', 'গায়ত্রী মন্ত্র', 390]] as const) {
  test(`mobile search submits the selected ${lang} language and fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 })
    const calls = await stubExplorer(page)
    await page.goto('/shlokas')
    await page.locator('.language-trigger').click()
    await page.locator(`.language-options button[lang="${lang}"]`).click()
    const search = page.getByRole('searchbox')
    await search.fill(query)
    await expect(page.getByRole('button', { name: lang==='hi'?'Gemini से पूछें':'Gemini-কে জিজ্ঞাসা করুন' })).toBeVisible()
    await expect(page.locator('.sl-card')).toContainText(gayatri.title[lang])
    expect(calls).toEqual([])
    await search.press('Enter')
    const result = page.locator('.sl-exploration')
    await expect(result).toContainText(gayatri.title[lang])
    await expect(result).toContainText(gayatri.lines[0].meaning[lang])
    await result.locator('details summary').first().click()
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(calls).toEqual([{ method: 'POST', body: { query, lang } }])
  })
}
