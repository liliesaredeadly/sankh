// The Eighth Schedule languages, plus the original English interface.
// Keep existing codes stable: they also identify a reader's saved preferences.
export const languages = {
  en:'English', bn:'বাংলা', hi:'हिन्दी', as:'অসমীয়া', brx:'बड़ो', doi:'डोगरी',
  gu:'ગુજરાતી', kn:'ಕನ್ನಡ', ks:'کٲشُر', kok:'कोंकणी', mai:'मैथिली',
  ml:'മലയാളം', mni:'ꯃꯤꯇꯩꯂꯣꯟ', mr:'मराठी', ne:'नेपाली', or:'ଓଡ଼ିଆ',
  pa:'ਪੰਜਾਬੀ', sa:'संस्कृतम्', sat:'ᱥᱟᱱᱛᱟᱲᱤ', sd:'سنڌي', ta:'தமிழ்', te:'తెలుగు', ur:'اردو',
} as const
export type Lang = keyof typeof languages
export const langCodes = Object.keys(languages) as Lang[]
export const languageNames: Record<Lang,string> = {
  en:'English', bn:'Bengali', hi:'Hindi', as:'Assamese', brx:'Bodo', doi:'Dogri',
  gu:'Gujarati', kn:'Kannada', ks:'Kashmiri', kok:'Konkani', mai:'Maithili',
  ml:'Malayalam', mni:'Manipuri', mr:'Marathi', ne:'Nepali', or:'Odia',
  pa:'Punjabi', sa:'Sanskrit', sat:'Santali', sd:'Sindhi', ta:'Tamil', te:'Telugu', ur:'Urdu',
}
export const direction = (lang:string) => ['ks','sd','ur'].includes(lang) ? 'rtl' : 'ltr'
export const isLanguage = (value: unknown): value is Lang =>
  typeof value === 'string' && Object.hasOwn(languages,value)
