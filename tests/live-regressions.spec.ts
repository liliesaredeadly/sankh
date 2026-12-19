import { test, expect } from '@playwright/test'

test('Enter on the selected shloka keeps the current prayer', async ({page})=>{
  await page.goto('/live?prayer=gayatri')
  await page.locator('#live-query').focus()
  await page.locator('#live-query').press('Enter')
  await expect(page.locator('#live-query')).toHaveValue('Gayatri Mantra')
  await expect(page.locator('#live-sa')).toHaveText('ॐ भूर्भुवः स्वः')
})

test('browser speech owns the mic and keeps a match before a trailing partial result', async ({page})=>{
  await page.addInitScript(()=>{
    const state=window as typeof window & {captures:number}
    state.captures=0
    Object.defineProperty(navigator,'mediaDevices',{value:{
      getUserMedia:async()=>{state.captures++;throw new Error('Unexpected microphone request')}
    }})
    Object.defineProperty(window,'SpeechRecognition',{value:class {
      onstart=()=>{}
      onresult=(_e:unknown)=>{}
      start(){
        this.onstart()
        this.onresult({resultIndex:0,results:[[{transcript:'भर्गो देवस्य धीमहि'}],[{transcript:'अ'}]]})
      }
      abort(){}
    }})
  })
  await page.goto('/live?prayer=gayatri')
  await page.locator('.lv-engines button').last().click()
  await page.locator('#live-mic').click()
  await expect(page.locator('#live-sa')).toHaveText('भर्गो देवस्य धीमहि')
  expect(await page.evaluate(()=>(window as Window & {captures?:number}).captures)).toBe(0)
  await page.locator('.lv-stop').click()
})
