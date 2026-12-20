import { prayers } from './library.ts'
import { localNamesFor } from './meanings.ts'

// Search folds script variants and punctuation, never the displayed source text.
function normalize(value: string) {
  return value.toLowerCase()
    .replace(/[śṣ]/g, 'sh').replace(/ṛ/g, 'ri')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/ओम्?|ॐ|ওঁ/g, 'om')
    .replace(/ण्(?=[टठडढ])|ङ्(?=[कखगघ])/g, 'ं')
    .replace(/[ःঽঃऽ\u200c\u200d]/g, '')
    .replace(/[^\p{Letter}\p{Mark}\p{Number}]/gu, '')
    .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v')
}

const index = prayers.map(prayer => {
  const labels = [
    ...localNamesFor(prayer.title), ...localNamesFor(prayer.theme),
    ...Object.values(prayer.edition), ...prayer.aliases,
  ]
  const text = [
    ...labels,
    ...(['sa', 'roman', 'bengali', 'hindi'] as const).map(key => prayer.lines.map(line => line[key]).join(' ')),
  ]
  return {
    prayer,
    names: labels.map(normalize),
    starts: text.flatMap(field => {
      const tokens = field.split(/\s+/)
      return tokens.map((_, i) => normalize(tokens.slice(i).join(' ')))
    }),
  }
})

export function searchPrayers(query: string) {
  if (!query.trim()) return prayers
  const whole = normalize(query)
  if (!whole) return []
  // Turn a short or ambiguous request into candidates, never an inferred citation.
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const subjects = words.filter(part => !['shloka', 'shlok', 'sloka', 'prayer', 'mantra', 'mantr', 'मंत्र', 'मन्त्र', 'मंतर', 'श्लोक', 'মন্ত্র', 'শ্লোক'].includes(part))
  return index.filter(({ starts }) =>
    starts.some(key => key.startsWith(whole)) ||
    (subjects.length > 0 && subjects.every(part => starts.some(key => key.startsWith(part)))),
  ).sort((a, b) => Number(b.names.includes(whole)) - Number(a.names.includes(whole)))
    .map(entry => entry.prayer)
}
