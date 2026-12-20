import test from 'node:test'
import assert from 'node:assert/strict'
import { direction, isLanguage, langCodes, languageNames, languages, localized } from '../src/i18n.ts'
import { cities, cityKeys, defaultCity } from '../src/calendar/locations.ts'
import { catalog } from '../src/calendar/catalog.ts'
import { calculate } from '../src/calendar/panchang.ts'
import { keys, materials, pujas, recipe, regionKeys } from '../src/planner/model.ts'
import { stages } from '../src/planner/stages.ts'
import { prayers } from '../src/shlokas/library.ts'

const scheduled = 'as bn brx doi gu hi kn ks kok mai ml mni mr ne or pa sa sat sd ta te ur'.split(' ')

test('language preferences accept only the scheduled languages and English', () => {
  assert.deepEqual(new Set(langCodes), new Set(['en', ...scheduled]))
  for (const code of langCodes) {
    assert.ok(isLanguage(code) && languages[code] && languageNames[code])
    assert.equal(direction(code), ['ks','sd','ur'].includes(code) ? 'rtl' : 'ltr')
  }
  for (const value of ['toString', '__proto__', 'x', null, 0, {}]) assert.equal(isLanguage(value), false)
  const sample = localized('untranslated text', 'हिन्दी', 'বাংলা')
  assert.equal(sample.bn, 'বাংলা')
  assert.equal(sample.hi, 'हिन्दी')
  assert.equal(sample.ta, sample.en)
})

function checkText(text) {
  for (const code of scheduled) {
    assert.ok(text[code]?.trim() && text[code] !== text.en, code+' / '+text.en)
  }
}

test('the calendar has local names, computable dates and valid planner links', () => {
  assert.equal(cityKeys.length, 11)
  for (const region of regionKeys) assert.ok(cityKeys.includes(defaultCity(region)))
  for (const [en,hi,bn,lat,lon] of Object.values(cities)) {
    checkText(localized(en,hi,bn))
    assert.ok(Number.isFinite(lat) && Number.isFinite(lon))
  }
  const dates = calculate({city:'tamil',first:'2026-01-01',last:'2026-12-31'})
  const observed = new Set(dates.map(day => day.key))
  assert.ok(Object.keys(catalog).length >= 33)
  for (const [id,event] of Object.entries(catalog)) {
    assert.ok(observed.has(id), id)
    assert.ok(['vrat','shared',...cityKeys].includes(event.category))
    for (const city of event.also ?? []) assert.ok(cityKeys.includes(city))
    if (event.puja) assert.ok(keys.includes(event.puja), id)
    checkText(event.title)
    checkText(event.subtitle)
  }
})

test('guides link to existing prayers and localize steps, supplies and recipe titles', () => {
  const texts = new Map()
  function collect(text) { texts.set(text.en,text) }
  for (const puja of keys) {
    const prayer = pujas[puja].shloka
    if (prayer) assert.ok(prayers.some(p => p.id === prayer), prayer)
    for (const region of regionKeys) {
      const plan = {puja,region,people:3,custom:[],prices:{},status:{}}
      for (const stage of stages(plan)) {
        collect(stage.title)
        collect(stage.body)
      }
      for (const item of materials(plan)) collect(item.name)
      collect(recipe(plan).title)
    }
  }
  for (const text of texts.values()) checkText(text)
})
