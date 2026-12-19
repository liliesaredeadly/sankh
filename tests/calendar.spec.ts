import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('festival dates, saved checklist and calendar alarm', async ({ page }) => {
  await page.goto('/calendar')
  const calendar = page.locator('.fc-page')
  const upcoming = calendar.locator('.fc-summary')
  await expect(upcoming.nth(1)).toBeVisible({timeout:20_000})
  // The second or later date allows a future alarm even late in the day.
  const firstDate = await upcoming.first().locator('time').getAttribute('datetime')
  const next = upcoming.nth(2)
  const date = await next.locator('time').getAttribute('datetime')
  expect(date! > firstDate!).toBe(true)
  await next.click()
  const entry = calendar.locator('.fc-open')
  const task = entry.getByRole('checkbox').first()
  await task.check()
  await page.reload()
  await expect(task).toBeChecked({timeout:20_000})
  await task.uncheck()

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    entry.getByRole('link', {name:'Download .ics'}).click(),
  ])
  const contents = await readFile(await download.path(), 'utf8')
  expect(contents).toContain('DTSTART;VALUE=DATE:' + date!.replaceAll('-', ''))
  expect(contents).toContain('BEGIN:VALARM')
  expect(contents).toContain('TRIGGER:')
  expect(contents.split('\r\n').every(line=>Buffer.byteLength(line)<=75)).toBe(true)
})

test('regional dates, festival search, empty results and planner link', async ({ page }) => {
  await page.goto('/calendar')
  const calendar = page.locator('.fc-page')
  const location = calendar.getByRole('combobox', {name:'Calendar location'})
  await location.selectOption('north')
  await expect(calendar.locator('.fc-source')).toContainText('New Delhi')
  const grid = calendar.locator('.fc-days')
  await grid.getByRole('button',{disabled:false}).first().click({timeout:20_000})
  await expect(calendar.locator('.fc-entry').first()).toBeVisible()
  await calendar.getByRole('button', {name:'Bengali', exact:true}).click()
  const search = calendar.getByRole('searchbox')
  await search.fill('no matches for this')
  await expect(calendar.getByText(/No matching observances/)).toBeVisible()
  await search.fill('সরস্বতী')
  await calendar.getByRole('button', {name:/Saraswati Puja/}).first().click()
  await calendar.getByRole('link', {name:'Plan Saraswati Puja'}).click()
  await expect(page).toHaveURL(/planner\?puja=saraswati/)
})
