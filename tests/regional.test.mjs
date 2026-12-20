import test from 'node:test'
import assert from 'node:assert/strict'
import {regional} from '../src/live/regional.js'
import {matchLine} from '../src/live/match.js'

const scripts = {
  ta: /\p{Script=Tamil}/u, mr: /\p{Script=Devanagari}/u,
  bn: /\p{Script=Bengali}/u, awa: /\p{Script=Devanagari}/u,
  or: /\p{Script=Oriya}/u, kn: /\p{Script=Kannada}/u,
  te: /\p{Script=Telugu}/u, gu: /\p{Script=Gujarati}/u,
}

test('the regional excerpts keep their source language and a separate speech locale', () => {
  assert.equal(new Set(regional.map(p => p.id)).size, regional.length)
  assert.deepEqual(new Set(regional.map(p => p.lang)), new Set(Object.keys(scripts)))
  for (const p of regional) {
    assert.equal(new URL(p.source).protocol, 'https:')
    assert.match(p.note, /excerpt/i)
    assert.ok(p.sourceName.trim() && p.aliases.length && p.lines.length >= 2)
    assert.equal(p.locale, p.lang === 'awa' ? 'hi-IN' : p.lang + '-IN')
    for (const {sa, roman, hi, bn, en} of p.lines) {
      assert.match(sa, scripts[p.lang])
      assert.match(roman, /\p{Script=Latin}/u)
      assert.match(hi, /\p{Script=Devanagari}/u)
      assert.match(bn, /\p{Script=Bengali}/u)
      assert.match(en, /[a-z]/i)
      assert.ok(sa !== hi && sa !== bn && en !== roman)
    }
  }
})

test('original script and Roman speech cues follow the same sequence', () => {
  for (const {id, lines} of regional) {
    for (const [index, {sa, roman}] of lines.entries()) {
      for (const phrase of [sa, roman]) {
        assert.equal(matchLine(phrase, lines, index - 1).index, index, id + ' / ' + phrase)
      }
    }
  }
})
