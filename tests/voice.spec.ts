import {expect,test,type Page} from '@playwright/test'

// A short silent PCM WAV exercises Web Audio decoding without using the API.
function fixture(){
  const data=Buffer.alloc(44+64000)
  data.write('RIFF')
  data.writeUInt32LE(data.length-8,4)
  data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16)
  data.writeUInt16LE(1,20)
  data.writeUInt16LE(1,22)
  data.writeUInt32LE(16000,24)
  data.writeUInt32LE(32000,28)
  data.writeUInt16LE(2,32)
  data.writeUInt16LE(16,34)
  data.write('data',36)
  data.writeUInt32LE(data.length-44,40)
  return data
}
async function setup(page:Page){
  const calls:unknown[]=[]
  await page.route('**/api/voice',async route=>{
    if(route.request().method()==='GET')return route.fulfill({json:{enabled:true}})
    calls.push(route.request().postDataJSON())
    await route.fulfill({body:fixture(),contentType:'audio/wav'})
  })
  await page.setViewportSize({width:360,height:800})
  return calls
}
test('live playback pauses recognition, toggles, replays from memory and stops on navigation',async({page})=>{
  const calls=await setup(page)
  await page.addInitScript(()=>{
    Object.defineProperty(window,'SpeechRecognition',{value:class {
      onstart=()=>{}
      start(){this.onstart()}
      abort(){}
    }})
  })
  await page.goto('/live?prayer=gayatri')
  await page.locator('.lv-engines button').last().click()
  await page.locator('#live-mic').click()
  await expect(page.locator('#live-mic')).toHaveAccessibleName('Pause listening')
  const bn=page.locator('.lv-voice').first()
  const hi=page.locator('.lv-voice').last()
  await bn.click()
  await expect(page.locator('.lv-controls')).toContainText('Playing · ElevenLabs')
  await expect(page.locator('#live-mic')).toHaveAccessibleName('Resume listening')
  await bn.click()
  await expect(bn).toHaveAttribute('aria-pressed','false')
  await bn.click()
  await expect(bn).toHaveAttribute('aria-pressed','true')
  await hi.click()
  await expect(bn).toHaveAttribute('aria-pressed','false')
  await expect(hi).toHaveAttribute('aria-pressed','true')
  await page.locator('#live-next').click()
  await expect(hi).toHaveAttribute('aria-pressed','false')
  expect(calls).toEqual(['bn','hi'].map(lang=>({collection:'live',prayerId:'gayatri',line:0,lang})))
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
test('library sends identifiers only and stops speech when a translation is hidden',async({page})=>{
  const calls=await setup(page)
  await page.goto('/shlokas/vakratunda')
  await page.locator('.sl-options input').check()
  await page.getByRole('button',{name:'Play Hindi meaning · Line 2'}).click()
  await expect(page.locator('#sl-audio-1-hi')).toContainText('ElevenLabs')
  await page.getByRole('button',{name:'Play Bengali meaning · Line 1'}).click()
  await expect(page.locator('#sl-audio-0-bn')).toContainText('ElevenLabs')
  await expect(page.locator('#sl-audio-1-hi')).toBeEmpty()
  await page.locator('.sl-options input').uncheck()
  await expect(page.locator('.sl-meaning-play')).toHaveCount(0)
  expect(calls).toEqual([
    {collection:'library',prayerId:'vakratunda',line:1,lang:'hi'},
    {collection:'library',prayerId:'vakratunda',line:0,lang:'bn'},
  ])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
