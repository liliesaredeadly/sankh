// Optional offline import. The checked-in data is enough to run and build SANKH.
// Run from the repo root after downloading these files into .cache.
// Extract https://codeload.github.com/cancelei-org/anvaya-gita/zip/36d4186901a7eb95f1e377b15618defbc9546a90
// into .cache/gita-import/ and save these two sources as gita-besant.json and gita-besant-ch13.html
// https://raw.githubusercontent.com/tiwari91/hindi-library/ac6d803eb0b4cb0efdf0685dec8275bc74f21584/sources/en-pd/gita-besant.json
// https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)/Discourse_13
import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'

const chapterDir = '.cache/gita-import/anvaya-gita-36d4186901a7eb95f1e377b15618defbc9546a90/bhagavad-gita'
const english = JSON.parse(readFileSync('.cache/gita-besant.json', 'utf8'))
const discourse = readFileSync('.cache/gita-besant-ch13.html', 'utf8')
assert.equal(Object.keys(english).length, 700)

// The 700-verse index omits Arjuna's question. Restore it from Besant's
// fourth edition and use the printed numbering throughout chapter 13.
const opening = discourse.replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '')
  .replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').match(/Matter and Spirit, even the Field[^.]*O Keshava\./)?.[0]
assert.ok(opening, 'Check the transcription of 13.1')
for (let n = 34; n > 0; n--) english['13.' + (n+1)] = english['13.' + n]
english['13.1'] = {en: opening}

// The Sanskrit edition places the address to Hrishikesha at the end of
// 1.20. Besant prints it at the beginning of 1.21. Keep the words together.
const [address, request] = english['1.21'].en.split(': ')
assert.match(address, /Hrishîkesha/)
assert.match(request, /^In the midst/)
english['1.20'].en += ' ' + address + ':'
english['1.21'].en = request

const lines = [
  '// Generated with node scripts/import-gita.mjs. Each row is one verse.',
  '// Public-domain Sanskrit from Anvaya Gītā and English from Annie Besant (1922).',
  '// Provenance, edition details and per-chapter links are in gita.js.',
  'export const verses = [',
]
const devanagari = n => String(n).replace(/\d/g, digit => '०१२३४५६७८९'[Number(digit)])
for (let ch = 1; ch <= 18; ch++) {
  const file = chapterDir + '/ch-' + String(ch).padStart(2, '0') + '.json'
  const {chapter, verses} = JSON.parse(readFileSync(file, 'utf8'))
  assert.equal(chapter, ch)
  lines.push('  [ // Chapter ' + chapter)
  for (const [index, {ref, devanagari: text}] of verses.entries()) {
    const number = index + 1
    const key = chapter + '.' + number
    assert.equal(ref, 'BG ' + key)
    const end = '||' + devanagari(chapter) + '-' + devanagari(number) + '||'
    assert.ok(text.endsWith(end), ref)
    // Retain speaker cues and metrical line breaks, omit editorial variant
    // readings and keep the verse number in the structured cue metadata.
    const sa = text.slice(0, -end.length).trimEnd().replace(/ *\((or|var)[^)]*\)/g, '')
      .replace(/\|/g, '।') + ' ॥'
    const en = english[key].en
    assert.match(sa, /^[\u0900-\u0965 \n-]+$/u, ref)
    assert.ok(en && !/[<>\[\]]/.test(en), ref)
    lines.push('    ' + JSON.stringify([sa, en]) + ',')
  }
  lines.push('  ],')
}
lines.push(']', '')
writeFileSync('src/live/gita-data.js', lines.join('\n'))
