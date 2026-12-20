import assert from 'node:assert/strict'
import test from 'node:test'
import { langCodes } from '../languages.ts'
import { prayers as live } from '../live/prayers.js'
import { prayers } from './library.ts'
import { readText, meaningOf } from './meanings.ts'
import { searchPrayers } from './search.ts'

test('every local title can be searched in each available language', () => {
  for (const prayer of prayers) for (const lang of langCodes) {
    const title = readText(prayer.title,lang)
    assert.equal(title.code,lang)
    assert.ok(searchPrayers(title.text).includes(prayer),title.text)
  }
})

test('each reading unit has a locally prepared meaning in every language', () => {
  for (const {id,lines} of prayers) for (const line of lines) for (const lang of langCodes) {
    const result = meaningOf(line,lang)
    assert.equal(result.code,lang, id+' / '+line.sa+' / '+lang)
    assert.ok(result.text.trim())
    if (lang!=='en') assert.notEqual(result.text,line.meaning.en)
  }
})

test('every Live cue has a local meaning in each language and matches its library source', () => {
  for (const prayer of live) {
    const reading = prayers.find(item => item.id === prayer.id)
    for (const [i,cue] of prayer.lines.entries()) {
      const line = reading.lines[i]
      assert.equal(cue.sa,line.sa)
      for (const code of langCodes) {
        const result = meaningOf(line,code)
        assert.equal(result.code,code)
        assert.ok(result.text.trim())
        assert.notEqual(result.text, line.sa)
      }
    }
  }
})

test('original Sanskrit words are distinct from Sanskrit glosses and fallback is labelled', () => {
  const record = {sa:'मा',en:'me',hi:'मुझे',bn:'আমাকে'}
  const gloss = readText(record, 'sa')
  if (gloss.code === 'en') assert.equal(gloss.text,'me')
  assert.notEqual(gloss.text,record.sa)
  assert.deepEqual(readText({en:'New text', hi:'नया पाठ',bn:'নতুন পাঠ'},'te'),{code:'en',text:'New text'})
})
