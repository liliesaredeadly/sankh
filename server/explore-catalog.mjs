import {catalog as chants, byId} from '../src/live/catalog.ts'
import {foldTamil, sounds} from '../src/live/match.js'
import {languageNames} from '../src/languages.ts'

// Only fixed, sourced entries are eligible. Neither personal recitations nor
// search strings are stored in this index or copied into the prompt passages.
const catalog = chants.map(p => ({
  id:p.id, title:p.title, tradition:p.tradition, edition:p.edition || p.sourceName,
  lang:p.lang || 'sa', note:p.note,
  opening:p.lines.slice(0, p.lines[0].verse ? 2 : 1).map(row => row.sa).join(' '),
}))

const limit = 8

function normalize(text) {
  return text.normalize('NFC').toLowerCase().replace(/[\u200c\u200d]/g, '')
    .replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, d => String(d.charCodeAt(0) % 128 - 102))
    .replace(/[٠-٩۰-۹꯰-꯹᱐-᱙]/g, d => String(d.charCodeAt(0) % 16))
}

// A number inside a question needs a Gita label. Otherwise e.g. Devi
// Mahatmyam 11.10 and Rigveda 3.62.10 could be mistaken for chapter references.
const gita = /(?:[sś]h?r[iī]mad\s*|श्रीमद्?\s*|শ্রীমদ্?\s*)?(?:bhaga[wv]a[dt]\s*|bhag[wv]at\s*|भगव[दत]्?\s*|ভগব[দত]্?\s*|ભગવદ્?\s*|பகவத்?\s*|భగవద్?\s*|ಭಗವದ್?\s*|ഭഗവദ്?\s*|ଭଗବଦ୍?\s*)?(?:g(?:i|ī|ee)t[aā]|b\.?\s*g\.?|गीता|গীতা|ગીતા(?:ના)?|ਗੀતા|ଗୀତା|கீதை|గీత|ಗೀತ[ೆಾ]|ഗീത|گیتا)/u
const chapter = /(?:ch(?:apter)?\.?|adhy[aā]y[aā]?|अध्याय|অধ্যায়|અધ્યાય|அத்தியாயம்|అధ్యాయం|ಅಧ್ಯಾಯ|അധ്യായം)/u
const otherGita = /(?:ashtavakra|aṣṭāvakra|avadhuta|uddhava|guru|devi|shiva|ribhu|अष्टावक्र|देवी|गुरु|उद्धव|शिव)\s*(?:g(?:i|ī|ee)t[aā]|गीता)/gu
const beforeNumber = new RegExp('(?:^|[^\\p{L}\\p{M}])' + gita.source + '(?: के| का| के अनुसार)?[, :#-]*(?:' + chapter.source + '[ :#-]*)?$', 'u')
const afterNumber = new RegExp('^\\s+(?:of|in|from)\\s+(?:the\\s+)?' + gita.source + '(?![\\p{L}\\p{M}])', 'u')

function references(text) {
  const refs = []
  let end = 0
  // Keep the original question untouched. Normalize reverse-order English
  // references only here, and still require a nearby title.
  const ordered = text.replace(/\b(?:verse|shloka)\s+(\d{1,4})\s+(?:of|in)\s+chapter\s+(\d{1,4})\b/g,'chapter $2:$1')
  const pairs = /(?<![\d.:/])(\d{1,4})\s*(?:[.:/]|,?\s*(?:(?:का|के|की)\s*)?(?:v(?:erse)?\.?|shlok[a]?|śloka|श्लोक|শ্লোক|શ્લોક|சுலோகம்|శ్లోకం|ಶ್ಲೋಕ|ശ്ലോകം)[ :#-]*)(\d{1,4})(?!\d|[.:/]\d)/gu
  for (const match of ordered.matchAll(pairs)) {
    const next = match.index + match[0].length
    const prefix = ordered.slice(Math.max(0,match.index-96),match.index)
    const suffix = ordered.slice(next,next+96)
    const bare = match.index === 0 && /^[?!.]*$/.test(suffix)
    const continued = refs.length && match.index-end <= 12 && /^\s*(?:,|;|&|and|with|vs\.?|और|ও)\s*$/.test(ordered.slice(end,match.index))
    if (!bare && !continued && !beforeNumber.test(prefix) && !afterNumber.test(suffix)) continue
    const chapter = Number(match[1]), verse = Number(match[2])
    if (!refs.some(r => r.chapter === chapter && r.verse === verse)) refs.push({chapter,verse})
    if (refs.length === limit) break
    end = next
  }
  return refs
}

function passage(prayer, index) {
  const {lines, id} = prayer
  const {verse} = lines[index]
  // The matching phrase may be halfway through a verse. Keep its full text
  // together and point the reader to the first cue of that verse.
  while (verse && lines[index-1]?.verse === verse) index--
  let end = index + 1
  if (verse) {
    while (lines[end]?.verse === verse) end++
  } else {
    end = index + 4
  }
  return {id,line:index+1,lines:lines.slice(index,end).map(({sa,roman,en}) =>
    verse ? [sa,roman,en,verse] : [sa,roman,en])}
}

const words = text => text.match(/[\p{L}\p{M}\p{N}]+/gu)?.join(' ') || ''
// A requested output language alone gives no evidence of the source text.
const exclude = new Set([...Object.values(languageNames).map(normalize), 'गीता','গীতা','bhagavad geeta'])
const index = chants.map(prayer => {
  const labels = [prayer.title, prayer.title.split(' · ')[0], prayer.sourceName, ...prayer.aliases]
  if (prayer.id.startsWith('gita-chapter-')) {
    const n = prayer.id.split('-').at(-1)
    labels.push('Gita chapter ' + n, 'Geeta chapter ' + n, 'Gita ' + n, 'Geeta ' + n)
  }
  if (prayer.edition) labels.push(prayer.edition)
  const names = [...new Set(labels.map(s => words(normalize(s))))].filter(label => label && !exclude.has(label))
  // Repeated speaker introductions offer no evidence of a particular verse.
  const rows = prayer.lines.map(({sa,roman,aliases=[]}) =>
    [...new Set([sa,roman,...aliases].map(sounds))].filter(key => key.length >= 7 && !key.endsWith('ubaca')))
  return {prayer,names,rows,title:words(normalize(prayer.title))}
})

// Look for a contiguous phrase anywhere in a longer question. Index the
// question's ten-letter windows once, avoiding edit distance against each cue.
function fragments(text) {
  const fold = /[\u0b80-\u0bff]/.test(text) ? foldTamil : key => key
  const query = fold(sounds(text))
  const windows = new Set()
  for (let i=0; i+10<=query.length; i++) windows.add(query.slice(i,i+10))
  return raw => {
    const key = fold(raw)
    if (key.length < 10) return query.includes(key) ? key.length : 0
    let best = 0
    for (let i=0; i+Math.max(best+1,10)<=key.length; i++) {
      if (!windows.has(key.slice(i,i+10))) continue
      let end = i+10
      while (end<key.length && query.includes(key.slice(i,end+1))) end++
      best = Math.max(best,end-i)
    }
    return best
  }
}

export function contextFor(query) {
  const text = normalize(query.slice(0,12000)).replace(/\s+/gu,' ').trim().replace(otherGita,'…')
  const refs = references(text)
  const hits = []
  if (refs.length) {
    for (const {chapter,verse} of refs) {
      const prayer = byId.get('gita-chapter-' + chapter)
      const start = prayer?.lines.findIndex(row => row.verse === verse) ?? -1
      if (start >= 0) hits.push(passage(prayer,start))
    }
    return {catalog,hits,refs}
  }
  const labels = ' ' + words(text) + ' '
  const score = fragments(text)
  const matches = []
  for (const {prayer,names,rows,title} of index) {
    let name = 0, best = 0, start = 0
    for (const label of names) {
      if (labels.includes(' ' + label + ' ')) name = Math.max(name,label.length)
    }
    rows.forEach((keys,i) => {
      for (const key of keys) {
        const length = score(key)
        if (length > best) { best = length; start = i }
      }
    })
    const named = labels.includes(' ' + title + ' ')
    if (name || best) {
      // A title can also occur verbatim in the middle of a hymn.
      if (named && best <= sounds(title).length) start = 0
      matches.push({prayer,start,best,name,weight:named ? 60+title.length : Math.max(best,Math.min(name,12))})
    }
  }
  // One representative per entry stops repeated refrains crowding out other
  // editions of the same chant. Tied editions remain separate candidates.
  matches.sort((a,b) => b.weight-a.weight)
  // Once a long phrase is identified, omit incidental short overlaps in
  // unrelated works, while keeping explicitly named texts for comparisons.
  const shortest = Math.min(16, Math.max(0,...matches.map(m => m.best)) * .6)
  for (const {prayer,start,name,best} of matches) {
    if (name || best >= shortest) hits.push(passage(prayer,start))
    if (hits.length === limit) break
  }
  return {catalog,hits,refs}
}
