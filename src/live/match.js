// Comparison keys only. Keep the displayed source and the speech transcript intact.
const consonants = {
  क:'k', ख:'k', ग:'g', घ:'g', ङ:'n', च:'c', छ:'c', ज:'j', झ:'j', ञ:'n',
  ट:'t', ठ:'t', ड:'d', ढ:'d', ण:'n', त:'t', थ:'t', द:'d', ध:'d', न:'n', ऩ:'n',
  प:'p', फ:'p', ब:'b', भ:'b', म:'m', य:'y', र:'r', ऱ:'r', ल:'l', ळ:'l', ऴ:'l',
  व:'v', श:'s', ष:'s', स:'s', ह:'h',
}
const signs = {
  '्':'', 'ा':'a', 'ि':'i', 'ी':'i', 'ु':'u', 'ू':'u', 'ृ':'ri', 'ॄ':'ri',
  'ॅ':'e', 'ॆ':'e', 'े':'e', 'ै':'ai', 'ॉ':'o', 'ॊ':'o', 'ो':'o', 'ौ':'au',
}
const vowels = {
  अ:'a', आ:'a', इ:'i', ई:'i', उ:'u', ऊ:'u', ए:'e', ऐ:'ai', ऍ:'e', ऎ:'e',
  ओ:'o', औ:'au', ऑ:'o', ऒ:'o', ऋ:'ri', ॠ:'ri', 'ं':'m', 'ँ':'m', 'ः':'h', 'ॐ':'om',
}

// Indic blocks from Devanagari through Malayalam mostly share letter offsets.
// Handle exceptions (including Assamese ra/wa and Malayalam chillus) first.
const special = {
  ৎ:'त्', ৰ:'र', ৱ:'व', ୟ:'य', ୱ:'व', 'ੰ':'ं', 'ੱ':'', ੴ:'ॐ', ૐ:'ॐ', ௐ:'ॐ',
  ൺ:'ण्', ൻ:'न्', ർ:'र्', ൽ:'ल्', ൾ:'ळ्', ൿ:'क्',
}
function indic(c) {
  if (c in special) return special[c]
  const offset = c.charCodeAt(0) % 128
  return offset <= 0x4d ? String.fromCharCode(0x900 + offset) : c
}

export function sounds(text) {
  const input = (text || '').toLowerCase().normalize('NFC')
    .replace(/[\u200c\u200d\u0951-\u0954]/g, '')
    .replace(/[\u0980-\u0d7f]/g, indic)
    .replace(/[\u093c\u093d]/g, '')
    .replace(/ओम(?![\u0900-\u094d])/g, 'ॐ')
    .replace(/[ṛṝ]/g, 'ri').replace(/[ḷḹ]/g, 'li')
    .replace(/au[mṃṁ]/g, 'om').replace(/ee+/g, 'i').replace(/oo+/g, 'u')
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
  let result = ''
  for (let i = 0; i < input.length; i++) {
    const c = input[i]
    if (consonants[c]) {
      result += consonants[c]
      result += input[i + 1] in signs ? signs[input[++i]] : 'a'
    } else {
      result += vowels[c] ?? c
    }
  }
  // Keep letters from other scripts for literal comparison, e.g. Urdu.
  return result.normalize('NFD').replace(/[^\p{L}]/gu, '')
    .replace(/([bcdgjkpst])h+/g, '$1').replace(/[wv]/g, 'b')
    .replace(/([aiu])m(?=[kgcjtd])/g, '$1n').replace(/([a-z])\1+/g, '$1')
}

// Tamil often writes voiced and unvoiced stops with the same letter. Fold
// both comparison keys only for Tamil input to preserve distinctions elsewhere.
export function foldTamil(key) {
  return key.replace(/g/g, 'k').replace(/d/g, 't').replace(/p/g, 'b')
    .replace(/c/g, 's').replace(/([a-z])\1+/g, '$1')
}

const compiled = new WeakMap()
const tamilKeys = new WeakMap()
function references(lines, tamil) {
  const cache = tamil ? tamilKeys : compiled
  if (!cache.has(lines)) {
    cache.set(lines, lines.map(({sa, roman, bengali, hindi, aliases = []}) => {
      const keys = [sa, roman, bengali, hindi, ...aliases]
        .filter(Boolean).map(text => sounds(text).replace(/^om/, ''))
      const variants = tamil ? keys.map(foldTamil) : keys
      return [...new Set(variants.filter(key => key.length >= 5))]
    }))
  }
  return cache.get(lines)
}

// Give a longer match more weight than a shared ending. A short but distinct
// new phrase must still overtake a previous line with several trailing errors.
function evidence(length, edits) {
  return 1 - edits / length - 2.8 / (8 + length)
}

// Compare every suffix of what was heard with any contiguous part of a cue.
// Read backwards, so all suffixes share one edit-distance calculation. A free
// start in the cue handles resumed speech even inside an unspaced compound.
function align(heard, target) {
  const literal = /[^a-z]/.test(target)
  const row = new Uint16Array(target.length + 1)
  let rank = 0, score = 0
  for (let i = 1; i <= heard.length; i++) {
    const a = heard[heard.length - i]
    let diagonal = row[0]
    row[0] = i
    let errors = i
    for (let j = 1; j <= target.length; j++) {
      const above = row[j]
      const b = target[target.length - j]
      row[j] = Math.min(above + 1, row[j - 1] + 1, diagonal + Number(a !== b))
      diagonal = above
      errors = Math.min(errors, row[j])
    }
    // A stale line cannot explain a new, unrelated ending. Be conservative
    // for very short partials, and require exact words in untransliterated text.
    if ((i === 6 && errors > 2) || (i === 9 && errors > 3)) break
    if (i < 6 || (errors && (literal || i < 9 || errors > i * .24))) continue
    const strength = evidence(i, errors)
    if (strength > rank) {
      rank = strength
      score = 1 - errors / i
    }
  }
  return {rank, score}
}

// Only identical refrains can be resolved from position. Distinct lines with
// shared beginnings or endings must wait for more speech.
function resolve(rows, tied, current) {
  if (tied.length === 1) return tied[0]
  if (!tied.every(i => rows[i][0] === rows[tied[0]][0])) return -1
  if (tied.includes(current)) return current
  return tied.includes(current + 1) ? current + 1 : -1
}

export function matchLine(transcript, lines, current = -1) {
  const text = (transcript || '').slice(-512)
  const tamil = /[\u0b80-\u0bff]/.test(text.slice(-96))
  const key = sounds(text).replace(/^om/, '').slice(-96)
  const heard = tamil ? foldTamil(key) : key
  if (heard.length < 5 || !lines?.length) return {index:-1, score:0}
  const rows = references(lines, tamil)
  // Prefer a complete, exact cue to even a very close neighbouring verse.
  // This also avoids computing edit distance over a chapter on every word.
  let longest = 0
  const exact = []
  rows.forEach((variants, i) => {
    for (const target of variants) {
      const size = heard.endsWith(target) ? target.length : target.includes(heard) ? heard.length : 0
      if (!size || size < longest) continue
      if (size > longest) { exact.length = 0; longest = size }
      if (exact.at(-1) !== i) exact.push(i)
    }
  })
  if (exact.length) return {index:resolve(rows, exact, current), score:1}

  const matches = rows.map(variants => {
    let best = {rank:0, score:0}
    for (const target of variants) {
      const candidate = align(heard, target)
      if (candidate.rank > best.rank) best = candidate
    }
    return best
  })
  let index = 0
  for (let i = 1; i < matches.length; i++) {
    if (matches[i].rank > matches[index].rank) index = i
  }
  const best = matches[index]
  const tied = matches.map((m, i) => best.rank - m.rank < .025 ? i : -1).filter(i => i >= 0)
  index = resolve(rows, tied, current)
  const expected = index === current || index === current + 1
  if (best.score < (expected ? .76 : .80)) index = -1
  return {index, score:Math.round(best.score * 100) / 100}
}
