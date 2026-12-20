import assert from 'node:assert/strict'
import test from 'node:test'
import {hymns} from '../src/live/hymns.js'

test('the long recitations include each verse and their closing blessings in order', () => {
  // Last two columns count the cues per main verse and the extra closing verses.
  const forms = [
    ['nirvana-shatkam', 6, 4, 0],
    ['mahalakshmi-ashtakam', 8, 3, 3],
    ['madhurashtakam', 8, 4, 0],
    ['shiva-panchakshara', 5, 4, 1],
    ['jagannathashtakam', 8, 4, 1],
    ['ganesha-pancharatnam', 5, 4, 1],
  ]
  for (const [id, verses, length, closing] of forms) {
    const {lines} = hymns.find(hymn => hymn.id === id)
    const extraLength = id === 'ganesha-pancharatnam' ? 4 : 2
    assert.equal(lines.length, verses * length + closing * extraLength, id)
    for (const [index, line] of lines.entries()) {
      const end = index < verses * length ? (index + 1) % length === 0 :
        (index + 1 - verses * length) % extraLength === 0
      assert.equal(line.sa.endsWith('॥'), end, id + ' / ' + line.sa)
    }
    if (['shiva-panchakshara', 'ganesha-pancharatnam'].includes(id)) continue
    for (let verse = 1; verse < verses; verse++) {
      assert.deepEqual(lines[(verse + 1) * length - 1], lines[length - 1], id)
    }
  }
})

test('each hymn has a distinct link, name and complete multilingual chant cues', () => {
  assert.equal(new Set(hymns.map(h => h.id)).size, hymns.length)
  assert.equal(new Set(hymns.map(h => h.source)).size, hymns.length)
  for (const hymn of hymns) {
    assert.equal(new URL(hymn.source).protocol, 'https:')
    for (const key of ['title', 'deity', 'sourceName', 'note']) assert.ok(hymn[key].trim())
    assert.ok(hymn.aliases.length)
    for (const {sa, roman, hi, bn, en} of hymn.lines) {
      assert.match(sa, /\p{Script=Devanagari}/u)
      assert.match(roman, /^[\p{Script=Latin} ']+$/u, sa)
      assert.match(hi, /\p{Script=Devanagari}/u)
      assert.match(bn, /\p{Script=Bengali}/u)
      assert.match(en, /[a-z]/i)
      assert.notEqual(hi, sa)
    }
  }
})

test('Roman cues retain Sanskrit short vowels, clusters, avagraha and long vowels', () => {
  const {lines} = hymns.find(h => h.id === 'nirvana-shatkam')
  assert.equal(lines[0].roman, 'mano buddhyahaṅkāra cittāni nāhaṃ')
  assert.equal(lines[3].roman, "cidānanda rūpaḥ śivo'haṃ śivo'ham")
  assert.equal(lines[4].roman, 'na ca prāṇa saṃjño na vai pañca vāyuḥ')
})
