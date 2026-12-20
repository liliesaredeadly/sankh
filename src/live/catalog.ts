import {prayers as originals} from './prayers.js'
import {prayers as readings} from '../shlokas/library.ts'
import {exploreSources} from '../shlokas/exploreSources.ts'
import {hymns} from './hymns.js'
import {gita} from './gita.js'
import {regional} from './regional.js'

export type Cue = {
  sa:string
  roman:string
  verse?:string|number
  aliases?:string[]
  hi?:string
  bn?:string
  en?:string
  gloss?:string
}
export type Chant = {
  id:string
  title:string
  deity:string
  tradition:string
  source:string
  sourceName:string
  aliases:string[]
  lines:Cue[]
  note:string
  family?:string
  edition?:string
  readingId?:string
  personal?:boolean
  locale?:string
  lang?:string
}

export const traditions:Record<string,[string,string,string]> = {
  vedic:['Vedic','वैदिक','বৈদিক'],
  shaiva:['Shaiva','शैव','শৈব'],
  shakta:['Shakta','शाक्त','শাক্ত'],
  vaishnava:['Vaishnava','वैष्णव','বৈষ্ণব'],
  ganapatya:['Ganapatya','गाणपत्य','গাণপত্য'],
  smarta:['Smarta','स्मार्त','স্মার্ত'],
  other:['Shared prayers','साझी प्रार्थनाएँ','সাধারণ প্রার্থনা'],
  personal:['My versions','मेरे पाठ','আমার পাঠ'],
}
// Search groupings describe the text or its subject, never the reader's identity.
const groups:Record<string,string> = {
  vakratunda:'ganapatya', gayatri:'vedic', saraswati:'shakta', shantakaram:'vaishnava',
  mahamrityunjaya:'vedic', 'sarva-mangala':'shakta', mahalakshmi:'shakta',
  'asato-ma':'vedic', sarve:'other', 'gita-2-47':'vaishnava', 'om-namah-shivaya':'shaiva', rama:'vaishnava',
}
const base:Chant[] = readings.map(reading=>{
  const {id,title,theme}=reading
  const original=originals.find(item=>item.id===id)
  const {reference,note,url}=exploreSources[id]
  return {
    id,readingId:id,title:title.en, deity:theme.en, tradition:groups[id],
    source:url, sourceName:reference.en, note:note.en,
    aliases:[...reading.aliases,...(original?.aliases??[])],
    lines:reading.lines.map((line,i)=>{
      const prepared=original?.lines[i]
      return {
        sa:line.sa,roman:prepared?.roman??line.roman,
        hi:prepared?.hi??line.meaning.hi,bn:prepared?.bn??line.meaning.bn,en:line.meaning.en,
        aliases:[line.bengali,line.hindi,line.roman,...(prepared?.aliases??[])],
      }
    }),
  }
})

const gayatri=base.find(p=>p.id==='gayatri')!
gayatri.family='gayatri'
gayatri.edition='With Om and the three worlds'
const shiva=base.find(p=>p.id==='om-namah-shivaya')!
shiva.family='namah-shivaya'
shiva.edition='With Om · six syllables'

const krishna:Cue={
  sa:'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ।',
  roman:'Hare Kṛṣṇa Hare Kṛṣṇa Kṛṣṇa Kṛṣṇa Hare Hare',
  en:'A repeated call to Hare and Krishna.',hi:'हरे और कृष्ण के नामों का बार-बार आवाहन।',
  bn:'বারবার হরে ও কৃষ্ণ নামে ডাকা।',aliases:['হরে কৃষ্ণ হরে কৃষ্ণ কৃষ্ণ কৃষ্ণ হরে হরে','Hare Krishno Hare Krishno Krishno Krishno Hare Hare'],
}
const rama:Cue={
  sa:'हरे राम हरे राम राम राम हरे हरे ।',
  roman:'Hare Rāma Hare Rāma Rāma Rāma Hare Hare',
  en:'A repeated call to Hare and Rama.',hi:'हरे और राम के नामों का बार-बार आवाहन।',
  bn:'বারবার হরে ও রাম নামে ডাকা।',aliases:['হরে রাম হরে রাম রাম রাম হরে হরে'],
}
const kirtan={
  family:'maha-mantra',tradition:'vaishnava',deity:'Krishna · Rama',
  aliases:['Hari nam','Maha mantra','Hare Krishna','Hare Rama','हरिनाम','হরিনাম','মহামন্ত্র','महामंत्र','Kirtan','कीर्तन','কীর্তন'],
}
const variants:Chant[]=[
  {...gayatri,id:'savitr-3-62-10',title:'Gayatri · Rigveda 3.62.10',edition:'Verse only · Rigveda 3.62.10',
    aliases:['Savitri','Rigveda 3.62.10','सावित्री','সাবিত্রী'],lines:gayatri.lines.slice(1),note:'The verse begins with tat. This reading omits the prefatory invocation and does not represent Vedic pitch.'},
  {...shiva,id:'namah-shivaya',title:'Namah Shivaya · Panchakshara',readingId:undefined,edition:'Five syllables',
    source:'https://shaivam.org/scripture/English-Script/shiva-panchakshara-stotra/',sourceName:'Shaivam · Panchakshara',
    note:'This five-syllable salutation begins directly with namaḥ. Choose the form used in your practice.',
    aliases:['panchakshari','पञ्चाक्षर','পঞ্চাক্ষর','Shiva'],
    lines:[{sa:'नमः शिवाय',roman:'Namaḥ śivāya',hi:'शिव को मेरा प्रणाम।',bn:'শিবকে আমার প্রণাম।',en:'I bow to Shiva.'}]},
  {...kirtan,id:'hare-krishna',title:'Maha Mantra · Hare Krishna',edition:'Krishna first · Gaudiya Vaishnava',
    source:'https://iskcon.org/what-is-iskcon/',sourceName:'ISKCON · Maha Mantra',
    note:'This Gaudiya Vaishnava recitation begins with Krishna and continues with Rama.',
    lines:[krishna,rama]},
  {...kirtan,id:'hare-rama',title:'Maha Mantra · Hare Rama',edition:'Rama first · Kali Santarana',
    source:'https://vedicscriptures.github.io/docs/upanishads/kali-santarana/',sourceName:'Kali Santarana Upanishad',
    note:'The linked text gives the Rama line first. Both lines also occur in reverse order in other recitations.',
    lines:[rama,krishna]},
]

export const catalog:Chant[]=[...base,...variants,...hymns,...regional,...gita]
export const byId=new Map(catalog.map(p=>[p.id,p]))
