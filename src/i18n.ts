import {langCodes, type Lang} from './languages.ts'
import {interfaceCopy} from './translations/interface.ts'
import {plannerCopy} from './translations/planner.ts'
import {catalogCopy} from './translations/catalog.ts'
import {calendarCopy} from './translations/calendar.ts'
import {readingCopy} from './translations/reading.ts'
import {regionCopy} from './translations/regions.ts'
import {offeringCopy} from './translations/offerings.ts'
import {materialCopy} from './translations/materials.ts'
export * from './languages.ts'

type Local = Record<Lang,string>
const messages = [interfaceCopy, catalogCopy, plannerCopy, calendarCopy, readingCopy, regionCopy, offeringCopy, materialCopy]

// Short and long navigation labels share wording in the additional languages.
const alternateKeys = new Map(Object.entries({
  'Puja Planner':'Puja planner', 'Puja Vidhi':'Puja vidhi', 'Shloka Explorer':'Search shlokas',
  'Shloka name':'Shlokas', 'Languages':'Language', 'Search festivals by name':'Search festivals',
  'View all':'Explore all', 'Try again':'Retry',
  'Personalise SANKH':'Make SANKH yours', 'Profile and preferences':'Your preferences',
  'Plan a puja in your family tradition and choose how you’d like to read each shloka.':'Choose your language, translations and family tradition.',
  'Samagri checklist & budget':'Samagri & budget', 'ready':'Ready',
}))

function lookup(lang:Lang,en:string) {
  const key=alternateKeys.get(en)??en
  for (const dictionary of messages) {
    if (Object.hasOwn(dictionary,key) && dictionary[key][lang]) return dictionary[key][lang]
  }
}

export function hasTranslation(lang:Lang,en:string) {
  return lang==='en' || lang==='hi' || lang==='bn' || Boolean(lookup(lang,en))
}

export function translate(lang:Lang, en:string, hi:string, bn:string):string {
  switch (lang) {
    case 'en': return en
    case 'bn': return bn
    case 'hi': return hi
    default: return lookup(lang,en) ?? en
  }
}

export function allLanguages(factory:(lang:Lang)=>string):Local {
  return Object.fromEntries(langCodes.map(lang => [lang,factory(lang)])) as Local
}

export const localized = (en:string,hi:string,bn:string) =>
  allLanguages(lang => translate(lang,en,hi,bn))
