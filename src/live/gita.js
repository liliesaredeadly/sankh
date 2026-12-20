// Public-domain Sanskrit from Anvaya Gītā, cancelei-org, CC0 1.0.
// https://github.com/cancelei-org/anvaya-gita/tree/36d4186901a7eb95f1e377b15618defbc9546a90
// https://creativecommons.org/publicdomain/zero/1.0/
//
// Public-domain English translation by Annie Besant, The Bhagavad-Gita or
// The Lord's Song, 4th ed., G. A. Natesan & Co., Madras, 1922. Transcribed
// by English Wikisource contributors and indexed by tiwari91/hindi-library.
// https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)
// The printed edition numbers Arjuna's question at 13.1, giving 701 verses.
// See scripts/import-gita.mjs for the two numbering adjustments and sources.
import {verses} from './gita-data.js'

const sourceRoot = 'https://github.com/cancelei-org/anvaya-gita/blob/36d4186901a7eb95f1e377b15618defbc9546a90/bhagavad-gita/'
const chapters = [
  ['Arjuna Vishada Yoga', 'अर्जुनविषादयोग', 'অর্জুনবিষাদযোগ',
    'Arjuna sees his teachers and relatives on both sides of the battlefield and lays down his bow.'],
  ['Sankhya Yoga', 'सांख्ययोग', 'সাংখ্যযোগ',
    'Krishna speaks about the enduring self, the duty to act and the qualities of a steady mind.'],
  ['Karma Yoga', 'कर्मयोग', 'কর্মযোগ',
    'Arjuna asks why he should act. Krishna describes work done without attachment to its rewards.'],
  ['Jnana Karma Sannyasa Yoga', 'ज्ञानकर्मसंन्यासयोग', 'জ্ঞানকর্মসন্ন্যাসযোগ',
    'Krishna recounts how this teaching was passed down and explores how knowledge changes action.'],
  ['Karma Sannyasa Yoga', 'कर्मसंन्यासयोग', 'কর্মসন্ন্যাসযোগ',
    'Krishna compares renouncing work with acting without attachment and describes the peace of seeing all beings equally.'],
  ['Dhyana Yoga', 'ध्यानयोग', 'ধ্যানযোগ',
    'Krishna explains how to sit for meditation and how to bring a wandering mind back to rest.', 'Atma Samyama Yoga', 'आत्मसंयमयोग'],
  ['Jnana Vijnana Yoga', 'ज्ञानविज्ञानयोग', 'জ্ঞানবিজ্ঞানযোগ',
    'Krishna speaks of his presence in ordinary experiences, from the taste of water to the light of the sun.'],
  ['Akshara Brahma Yoga', 'अक्षरब्रह्मयोग', 'অক্ষরব্রহ্মযোগ',
    'Arjuna asks about Brahman, action and the remembrance of Krishna at the end of life.'],
  ['Raja Vidya Raja Guhya Yoga', 'राजविद्याराजगुह्ययोग', 'রাজবিদ্যারাজগুহ্যযোগ',
    'Krishna describes devotion through the simple offering of a leaf, a flower, a fruit or water.'],
  ['Vibhuti Yoga', 'विभूतियोग', 'বিভূতিযোগ',
    'At Arjuna’s request, Krishna names ways to recognize his presence in the world.'],
  ['Vishvarupa Darshana Yoga', 'विश्वरूपदर्शनयोग', 'বিশ্বরূপদর্শনযোগ',
    'Krishna gives Arjuna the sight to behold his universal form. Arjuna responds with wonder and fear.', 'Vishwaroop Darshan', 'Vishwarupa Darshana Yoga'],
  ['Bhakti Yoga', 'भक्तियोग', 'ভক্তিযোগ',
    'Krishna describes the practice of devotion and the qualities he cherishes in a devotee.'],
  ['Kshetra Kshetrajna Vibhaga Yoga', 'क्षेत्रक्षेत्रज्ञविभागयोग', 'ক্ষেত্রক্ষেত্রজ্ঞবিভাগযোগ',
    'Arjuna asks about the field and its knower. This edition counts his opening question as verse 1.'],
  ['Gunatraya Vibhaga Yoga', 'गुणत्रयविभागयोग', 'গুণত্রয়বিভাগযোগ',
    'Krishna explains how the three qualities of nature shape a person’s thoughts and actions.'],
  ['Purushottama Yoga', 'पुरुषोत्तमयोग', 'পুরুষোত্তমযোগ',
    'A tree with its roots above and branches below opens the teaching on the Supreme Person.'],
  ['Daivasura Sampad Vibhaga Yoga', 'दैवासुरसम्पद्विभागयोग', 'দৈবাসুরসম্পদ্বিভাগযোগ',
    'Krishna contrasts fearlessness and generosity with pride, anger and cruelty.'],
  ['Shraddhatraya Vibhaga Yoga', 'श्रद्धात्रयविभागयोग', 'শ্রদ্ধাত্রয়বিভাগযোগ',
    'Krishna describes how faith shapes what people eat, how they worship and how they give.'],
  ['Moksha Sannyasa Yoga', 'मोक्षसंन्यासयोग', 'মোক্ষসন্ন্যাসযোগ',
    'Krishna returns to duty, renunciation and devotion. Arjuna considers the teaching and decides how to act.'],
]

// Derive IAST from each displayed cue so alternate readings and different
// line boundaries in the source's Roman edition cannot desynchronise them.
const consonants = {
  क:'k', ख:'kh', ग:'g', घ:'gh', ङ:'ṅ', च:'c', छ:'ch', ज:'j', झ:'jh', ञ:'ñ',
  ट:'ṭ', ठ:'ṭh', ड:'ḍ', ढ:'ḍh', ण:'ṇ', त:'t', थ:'th', द:'d', ध:'dh', न:'n',
  प:'p', फ:'ph', ब:'b', भ:'bh', म:'m', य:'y', र:'r', ल:'l', व:'v',
  श:'ś', ष:'ṣ', स:'s', ह:'h',
}
const signs = {
  '्':'', 'ा':'ā', 'ि':'i', 'ी':'ī', 'ु':'u', 'ू':'ū', 'ृ':'ṛ', 'ॄ':'ṝ',
  'े':'e', 'ै':'ai', 'ो':'o', 'ौ':'au',
}
const letters = {
  अ:'a', आ:'ā', इ:'i', ई:'ī', उ:'u', ऊ:'ū', ऋ:'ṛ', ए:'e', ऐ:'ai', ओ:'o', औ:'au',
  'ं':'ṃ', 'ँ':'m̐', 'ः':'ḥ', 'ॐ':'oṃ ', 'ऽ':'’', '।':'', '॥':'',
}

function romanize(sa) {
  let roman = ''
  for (let i = 0; i < sa.length; i++) {
    const c = sa[i]
    if (consonants[c]) {
      roman += consonants[c] + (sa[i + 1] in signs ? signs[sa[++i]] : 'a')
    } else {
      roman += letters[c] ?? c
    }
  }
  return roman.trim()
}

export const gita = chapters.map(([name, hindi, bengali, note, ...otherNames], index) => {
  const chapter = index + 1
  const localNumber = digits => String(chapter).replace(/\d/g, n => digits[Number(n)])
  return {
    id: 'gita-chapter-' + chapter,
    title: 'Bhagavad Gita ' + chapter + ' · ' + name,
    deity: 'Krishna',
    tradition: /** @type {const} */ ('vaishnava'),
    source: sourceRoot + 'ch-' + String(chapter).padStart(2, '0') + '.json',
    sourceName: 'Sanskrit · Anvaya Gītā ' + chapter,
    aliases: [
      'Shrimad Bhagavad Gita Chapter ' + chapter, 'Bhagavad Geeta ' + chapter,
      'Bhagwat Geeta Adhyay ' + chapter, 'BG ' + chapter, name, ...otherNames,
      'श्रीमद्भगवद्गीता अध्याय ' + localNumber('०१२३४५६७८९'), 'गीता अध्याय ' + chapter, 'गीता ' + chapter, hindi,
      'শ্রীমদ্ভগবদ্গীতা অধ্যায় ' + localNumber('০১২৩৪৫৬৭৮৯'), 'গীতা অধ্যায় ' + chapter, 'গীতা ' + chapter, bengali,
    ],
    note,
    // English is verse-level. Moving between the cues of a verse keeps the
    // same translation visible until the next numbered verse begins.
    lines: verses[index].flatMap(([text, en], i) =>
      text.split('\n').map(sa => ({sa, roman: romanize(sa), verse: i + 1, en}))),
  }
})
