import assert from 'node:assert/strict'
import test from 'node:test'
import {gita} from '../src/live/gita.js'
import {matchLine} from '../src/live/match.js'

const lengths = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78]
const verse = (ch, n) => gita[ch - 1].lines.filter(line => line.verse === n)

test('the 701-verse edition keeps every chapter, verse, speaker and metrical cue in order', () => {
  assert.equal(gita.length, lengths.length)
  assert.equal(gita.flatMap(ch => ch.lines).length, 1572)
  for (const [i, chapter] of gita.entries()) {
    assert.equal(chapter.id, 'gita-chapter-' + (i + 1))
    assert.equal(chapter.tradition, 'vaishnava')
    assert.ok(chapter.source.endsWith('/ch-' + String(i+1).padStart(2, '0') + '.json'))
    assert.match(chapter.sourceName, /Anvaya Gītā/)
    assert.ok(chapter.note && chapter.aliases.includes('BG ' + (i + 1)))
    let number = 1
    let translation
    for (const {sa, roman, verse, en} of chapter.lines) {
      const reference = chapter.id + '.' + number
      assert.equal(verse, number, reference)
      assert.match(sa, /^[\p{Script=Devanagari} ।॥-]+$/u, reference)
      assert.match(roman, /^[\p{Script=Latin}\p{M}’ -]+$/u, reference)
      assert.ok(sa.length <= 58 && roman.length <= 65, reference)
      assert.ok(en?.trim(), reference)
      translation ??= en
      assert.equal(en, translation, reference)
      if (sa.endsWith('॥')) {
        number++
        translation = undefined
      }
    }
    assert.equal(number - 1, lengths[i])
    assert.equal(translation, undefined)
  }
})

test('the translation follows the Sanskrit across differing verse boundaries', () => {
  assert.match(verse(1, 20).at(-1).sa, /^हृषीकेशं/)
  assert.match(verse(1, 20).at(-1).en, /Hrishîkesha/)
  assert.match(verse(1, 21)[0].en, /^In the midst/)
  assert.match(verse(13, 1)[0].en, /^Matter and Spirit/)
  assert.match(verse(13, 2)[0].en, /^This body/)
  assert.match(verse(13, 35)[0].en, /eyes of Wisdom/)
  assert.match(verse(18, 78).at(-1).sa, /मतिर्मम ॥$/)
  assert.match(verse(18, 78).at(-1).en, /So I think\.$/)
})

test('a chant can be matched in either script midway through a long chapter', () => {
  const lines = gita[1].lines
  const first = lines.findIndex(line => line.verse === 47)
  assert.equal(lines[first].roman, 'karmaṇyevādhikāraste mā phaleṣu kadācana')
  assert.equal(matchLine('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन', lines).index, first)
  assert.equal(matchLine('karmaṇyevādhikāraste mā phaleṣu kadācana', lines).index, first)
  assert.equal(verse(11, 32)[1].roman, 'kālo’smi lokakṣayakṛtpravṛddho')
  assert.match(verse(17, 23)[0].roman, /^oṃ tatsaditi/)
})
