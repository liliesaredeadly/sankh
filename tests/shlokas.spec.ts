import { expect, test } from '@playwright/test'
import { prayers } from '../src/shlokas/library'
import { searchPrayers } from '../src/shlokas/search'

test('all source texts and transliterations can be found again', () => {
  expect(new Set(prayers.map(item => item.id)).size).toBe(prayers.length)
  for (const prayer of prayers) {
    expect(prayer.source).toMatch(/^https:\/\//)
    for (const field of ['sa', 'roman', 'bengali', 'hindi'] as const) {
      const text = prayer.lines.map(line => line[field]).join(' ')
      expect(searchPrayers(text)).toContain(prayer)
    }
    for (const line of prayer.lines) {
      expect(line.words.length).toBeGreaterThan(0)
      for (const meaning of Object.values(line.meaning)) expect(meaning.trim()).toBeTruthy()
    }
  }
})

test('search disambiguates partial input and recovers from no match', async ({ page }) => {
  await page.goto('/shlokas')
  const search = page.getByRole('searchbox', { name: 'Search shlokas' })
  const results = page.locator('.sl-card')
  await search.fill('ॐ')
  await expect(page.getByText(/Possible matches/)).toBeVisible()
  await expect(results.filter({ hasText: 'Gayatri Mantra' })).toBeVisible()
  await expect(results.filter({ hasText: 'Asato Ma' })).toBeVisible()
  await search.fill('unknown prayer xyz')
  await expect(results).toHaveCount(0)
  await expect(page.getByText(/No matching text/)).toBeVisible()
  await page.getByRole('button', { name: 'Browse all shlokas' }).click()
  await expect(search).toHaveValue('')
  for (const term of ['वक्रतुण्ड महाकाय', 'বক্রতুণ্ড মহাকায়', 'Vakratunda Mahakaya']) {
    await search.fill(term)
    await expect(results).toHaveCount(1)
    await expect(results).toContainText('Vakratunda Mahakaya')
  }
  await results.getByRole('link').click()
  await expect(page).toHaveURL(/\/shlokas\/vakratunda/)
  await page.locator('.sl-back').click()
  await expect(search).toHaveValue('Vakratunda Mahakaya')
})

test('source, transliterations, meanings and word glosses stay with each Sanskrit line', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/shlokas')
  await page.locator('.sl-card').getByRole('link', { name: /Vakratunda/ }).click()
  const prayer = prayers.find(item => item.id === 'vakratunda')!
  const rows = page.locator('.sl-line')
  await expect(rows).toHaveCount(prayer.lines.length)
  for (const [index, line] of prayer.lines.entries()) {
    const row = rows.nth(index)
    await expect(row.getByRole('heading')).toHaveText(line.sa)
    for (const text of [line.roman, line.bengali, line.hindi, ...Object.values(line.meaning)]) {
      await expect(row.getByText(text, { exact: true })).toBeVisible()
    }
  }
  await expect(page.locator('.sl-note a')).toHaveAttribute('href', prayer.source)
  await page.getByLabel('Show all languages').uncheck()
  await page.locator('.sl-options select').selectOption('bn')
  await expect(rows.first().locator('.sl-meaning p')).toHaveText(prayer.lines[0].meaning.bn)
  await rows.first().getByText('Word by word').click()
  await expect(rows.first().locator('dd').first()).toHaveText(prayer.lines[0].words[0].bn)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vakratunda Mahakaya')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.reload()
  await expect(page.locator('.sl-options select')).toHaveValue('bn')
  await expect(rows.first().locator('.sl-meaning p').first()).toHaveText(prayer.lines[0].meaning.bn)
  await page.locator('.language-trigger').click()
  await page.locator('.language-options button[lang="hi"]').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(prayer.title.hi)
  await expect(page.locator('.sl-options select')).toHaveValue('bn')
  await expect(rows.first().locator('.sl-meaning p').first()).toHaveText(prayer.lines[0].meaning.bn)
  await page.locator('.language-trigger').click()
  await page.locator('.language-options button[lang="bn"]').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(prayer.title.bn)
  await page.locator('.sl-options select').selectOption('hi')
  await expect(rows.first().locator('.sl-meaning p').first()).toHaveText(prayer.lines[0].meaning.hi)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('bookmarks and recent readings survive a reload independently', async ({ page }) => {
  await page.goto('/shlokas')
  const library = page.locator('.sl-library')
  await library.getByRole('button', { name: 'Saved', exact: true }).click()
  await expect(library.getByText(/Bookmark a shloka/)).toBeVisible()
  await library.getByRole('button', { name: 'All shlokas', exact: true }).click()
  await library.getByRole('link', { name: /Gayatri Mantra/ }).click()
  await page.getByRole('button', { name: 'Save · Gayatri Mantra' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Remove bookmark · Gayatri Mantra' })).toBeVisible()
  await page.locator('.sl-back').click()
  await library.getByRole('button', { name: 'Saved', exact: true }).click()
  await expect(library.locator('.sl-card')).toHaveCount(1)
  await library.getByRole('button', { name: 'Remove bookmark · Gayatri Mantra' }).click()
  await expect(library.locator('.sl-card')).toHaveCount(0)
  await library.getByRole('button', { name: 'Recent', exact: true }).click()
  await expect(library.locator('.sl-card')).toContainText('Gayatri Mantra')
})
