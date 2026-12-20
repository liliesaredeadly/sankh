import {expect,test,type Page} from '@playwright/test'

// Exercise the browser audio graph and WAV encoder without opening a microphone.
async function fakeRecorder(page:Page){
  await page.setViewportSize({width:360,height:820})
  await page.route('**/api/status',r=>r.fulfill({json:{assistant:true}}))
  await page.addInitScript(()=>{
    const track={stop(){document.documentElement.dataset.mic='stopped'}}
    Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{
      document.documentElement.dataset.mic='active'
      return {getTracks:()=>[track],getAudioTracks:()=>[track]}
    }}})
    Object.defineProperty(window,'AudioContext',{value:class {
      sampleRate=16000
      resume=async()=>{}
      close=async()=>{}
      createMediaStreamSource(){return {connect(){},disconnect(){}}}
      createScriptProcessor(){
        const node={connect(){},disconnect(){document.removeEventListener('clip',clip)},
          onaudioprocess:undefined as undefined|((e:unknown)=>void)}
        function clip(){
          node.onaudioprocess?.({inputBuffer:{getChannelData:()=>new Float32Array(80000).fill(.1)}})
        }
        document.addEventListener('clip',clip)
        return node
      }
    }})
  })
}
async function sing(page:Page){
  await expect(page.locator('#live-mic')).toHaveAccessibleName('Pause listening')
  await page.evaluate(()=>document.dispatchEvent(new Event('clip')))
}
const chant={status:'identified',transcript:'जटाटवीगलज्जलप्रवाहपावितस्थले',title:'শিব তাণ্ডব স্তোত্র',
  language:'bn',explanation:'এখানে শিবের জটায় গঙ্গার প্রবাহের কথা বলা হয়েছে।',tradition:'শৈব স্তোত্র।'}

test('Gemini identifies an outside chant in the chosen meaning language and the result survives stop',async({page})=>{
  await fakeRecorder(page)
  const audioBodies:Record<string,string>[]=[]
  await page.route('**/api/listen',async r=>{
    audioBodies.push(r.request().postDataJSON())
    await r.fulfill({json:chant})
  })
  let question
  await page.route('**/api/explore-shlokas',r=>{
    question=r.request().postDataJSON()
    return r.fulfill({json:{status:'study',matches:[],study:{language:'ta',explanation:'சிவனின் சடையில் கங்கை பாய்கிறது.'}}})
  })
  await page.goto('/live')
  await page.getByRole('combobox',{name:'Meaning'}).selectOption('bn')
  await page.getByRole('button',{name:'Identify by chanting'}).click()
  await sing(page)
  const card=page.locator('.lv-insight')
  await expect(card).toContainText(chant.title)
  await expect(card).toContainText(chant.transcript)
  await expect(card.locator('[lang="bn"]')).toContainText(chant.explanation)
  await expect(page.locator('.lv-note')).toHaveCount(0)
  expect(audioBodies[0]).toMatchObject({prayerId:'discover',mimeType:'audio/wav',lang:'bn'})
  expect(Buffer.from(audioBodies[0].audio,'base64').length).toBe(160044)
  await page.locator('.lv-stop').click()
  await expect(page.locator('html')).toHaveAttribute('data-mic','stopped')
  await expect(card).toContainText(chant.explanation)
  await page.getByRole('combobox',{name:'Meaning'}).selectOption('ta')
  await expect(card.locator('[lang="ta"]')).toContainText('கங்கை')
  expect(question).toEqual({query:chant.title+'\n'+chant.transcript,lang:'ta',replyLanguage:'ta'})
  expect(audioBodies).toHaveLength(1)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.getByRole('button',{name:'Close',exact:true}).click()
  await expect(page.locator('#live-sa')).toBeVisible()
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain(chant.transcript)
  expect(page.url()).not.toContain('lookup')
})

test('Gemini keeps an uncertain fragment open until the next line and follows a known verse',async({page})=>{
  await fakeRecorder(page)
  const calls:Record<string,string>[]=[]
  await page.route('**/api/listen',r=>{
    calls.push(r.request().postDataJSON())
    const result=calls.length===1
      ?{...chant,status:'uncertain',language:'en',title:'',transcript:'ॐ',explanation:'A sacred syllable.',tradition:''}
      :{...chant,language:'en',title:'Bhagavad Gita',transcript:'धर्मक्षेत्रे कुरुक्षेत्रे',explanation:'On the field of dharma.',tradition:''}
    return r.fulfill({json:result})
  })
  await page.goto('/live')
  await page.getByRole('combobox',{name:'Meaning'}).selectOption('en')
  await page.locator('#live-mic').click()
  await sing(page)
  await expect(page.locator('.lv-insight')).toContainText('The source is uncertain')
  await sing(page)
  await expect(page.locator('#live-sa')).toContainText('धर्मक्षेत्रे')
  await expect(page.locator('.lv-inline')).toContainText('On the field of dharma.')
  expect(calls[1].previous).toBe('ॐ')
  await page.locator('#live-next').click()
  await expect(page.locator('.lv-inline')).toHaveCount(0)
  await page.locator('.lv-stop').click()
})
