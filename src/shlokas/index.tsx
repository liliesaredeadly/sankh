import { useEffect, useState } from 'react'
import { Link, useNavigationType, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BookOpen, Bookmark, ExternalLink,
  History, Languages, Mic, Play, Search, Sparkles, Square, TextQuote, Volume2, X,
} from 'lucide-react'
import { Assistant } from '../Assistant'
import { useMeaningVoice } from '../live/useMeaningVoice'
import { langCodes, languages, languageNames, useApp, useStored, type Lang } from '../shared'
import { prayers, type Prayer } from './library'
import { direction } from '../i18n.ts'
import { meaningOf, readText } from './meanings'
import { Meanings, TranslationPicker } from './Translation'
import { searchPrayers } from './search'
import { Exploration, useExploration, type ReplyLanguage } from './Exploration'
import { useReadingVoice } from './speech'
import './shlokas.css'

export type Reading = { id: string, title: string, original: string, meaning: string, meaningLang: Lang }


function orderedPrayers(ids: string[]) {
  if (!Array.isArray(ids)) return []
  return ids.flatMap(id => prayers.filter(prayer => prayer.id === id))
}

function preview(prayer: Prayer, lang: Lang, translation: Lang): Reading {
  const lines = prayer.lines.slice(0, prayer.id === 'vakratunda' ? 2 : 1)
  const meaningLang = lines.every(line=>meaningOf(line,translation).code===translation) ? translation : 'en'
  return {
    id: prayer.id,
    title: readText(prayer.title,lang).text,
    original: lines.map(line => line.sa).join(' '),
    meaning: lines.map(line => meaningOf(line,meaningLang).text).join(' '),
    meaningLang,
  }
}

export function useReadings() {
  const { lang, translation } = useApp()
  const [history] = useStored<string[]>('history', [])
  const recent = orderedPrayers(history).map(prayer => preview(prayer, lang, translation))
  return { recent, featured: recent[0] ?? preview(prayers[0], lang, translation) }
}

function Save({ prayer, full = false }: { prayer: Prayer, full?: boolean }) {
  const { t, lang, toast } = useApp()
  const [saved, setSaved] = useStored<string[]>('savedShlokas', [])
  const marked = Array.isArray(saved) && saved.includes(prayer.id)
  const label = marked ? t('Remove bookmark', 'बुकमार्क हटाएँ', 'বুকমার্ক সরান') : t('Save', 'सहेजें', 'সংরক্ষণ করুন')
  function toggle() {
    const next = Array.isArray(saved) ? saved.filter(id => id !== prayer.id) : []
    setSaved(marked ? next : [prayer.id, ...next])
    toast(marked ? t('Bookmark removed', 'बुकमार्क हटा दिया', 'বুকমার্ক সরানো হয়েছে') : t('Saved to your shlokas', 'श्लोक सहेज लिया', 'শ্লোক সংরক্ষিত হয়েছে'))
  }
  return <button type="button" title={label} aria-label={label + ' · ' + readText(prayer.title,lang).text}
    className={full ? 'btn secondary' : 'sl-icon sl-save'} aria-pressed={marked} onClick={toggle}>
    <Bookmark size={18} fill={marked ? 'currentColor' : 'none'} />
    {full && (marked ? t('Saved', 'सहेजा गया', 'সংরক্ষিত') : label)}
  </button>
}

export function Shlokas() {
  const { t, lang } = useApp()
  const [search, setSearch] = useSearchParams()
  const [history] = useStored<string[]>('history', [])
  const [saved] = useStored<string[]>('savedShlokas', [])
  // Router updates run in a transition. Keep the input synchronous so a
  // subsequent keystroke or IME composition can't overwrite a pending one.
  const navigation = useNavigationType()
  const [query,setQuery] = useState(() => search.get('q') ?? '')
  const [expanded,setExpanded] = useState(false)
  const [replyLanguage,setReplyLanguage] = useState<ReplyLanguage>('')
  useEffect(() => {
    if (navigation === 'POP') setQuery(search.get('q') ?? '')
  }, [navigation,search])
  const tab = search.get('list') ?? 'all'
  const { result, ask } = useExploration(query, tab, replyLanguage)
  const askLabel = t('Ask Gemini', 'Gemini से पूछें', 'Gemini-কে জিজ্ঞাসা করুন')
  const replyLabel = t('Reply language', 'उत्तर की भाषा', 'উত্তরের ভাষা')
  const matches = query.length>600 ? [] : searchPrayers(query)
  const filtered = tab === 'saved' || tab === 'recent'
    ? orderedPrayers(tab === 'saved' ? saved : history).filter(prayer => matches.includes(prayer))
    : matches
  function update(name: string, value: string) {
    if (name === 'q') setQuery(value)
    const params = new URLSearchParams(search)
    // Keep pasted texts and long questions out of shared links and browser history.
    if (name==='q' && (expanded || value.length>120 || /[\r\n]/.test(value))) params.delete(name)
    else if (value && !(name === 'list' && value === 'all')) params.set(name, value)
    else params.delete(name)
    if(params.toString()!==search.toString())setSearch(params, { replace: true, preventScrollReset: true })
  }
  const searchLabel=t('Search shlokas', 'श्लोक खोजें', 'শ্লোক খুঁজুন')
  const passageMode=expanded||query.length>600||query.includes('\n')
  const tabs = [
    { id: 'all', label: t('All shlokas', 'सभी श्लोक', 'সব শ্লোক'), icon: BookOpen },
    { id: 'saved', label: t('Saved', 'सहेजे गए', 'সংরক্ষিত'), icon: Bookmark },
    { id: 'recent', label: t('Recent', 'हाल में पढ़े', 'সম্প্রতি পড়া'), icon: History },
  ]
  return <div className="sl-library">
    <header className="sl-hero panel">
      <img src="/art/book.webp" alt="" />
      <div>
        <h1>{t('Shloka Explorer', 'श्लोक खोजें', 'শ্লোক খুঁজুন')}</h1>
        <p>{t('Ask about a verse in any script. You can name a tradition or request an answer in another language.',
          'किसी भी लिपि में श्लोक पूछें। आप परंपरा और उत्तर की भाषा भी बता सकते हैं।',
          'যেকোনো লিপিতে শ্লোক নিয়ে প্রশ্ন করুন। চাইলে পরম্পরা ও উত্তরের ভাষা উল্লেখ করুন।')}</p>
        <form role="search" onSubmit={ask}>
          <div className="sl-search">
            {!passageMode && <label htmlFor="sl-question"><Search size={20} aria-hidden="true" /></label>}
            {passageMode
              ? <textarea id="sl-question" role="searchbox" aria-label={searchLabel} dir="auto" rows={5} autoFocus
                  placeholder={t('Paste a passage and add your question', 'पाठ चिपकाएँ और अपना प्रश्न लिखें', 'পাঠ পেস্ট করে আপনার প্রশ্ন লিখুন')}
                  value={query} onChange={e=>update('q',e.target.value)}
                  onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.currentTarget.form?.requestSubmit()}}}/>
              : <input id="sl-question" aria-label={searchLabel} type="search" enterKeyHint="search" dir="auto"
                  placeholder={t('Enter a name, opening words or verse', 'नाम, पहले शब्द या पूरा श्लोक लिखें', 'নাম, প্রথম কয়েকটি শব্দ বা শ্লোক লিখুন')}
                  value={query} onChange={e => update('q', e.target.value)}
                  onPaste={e=>{
                    const paste=e.clipboardData.getData('text/plain')
                    if(!/[\r\n]/.test(paste)&&paste.length<=120)return
                    e.preventDefault()
                    const field=e.currentTarget
                    const next=query.slice(0,field.selectionStart??0)+paste+query.slice(field.selectionEnd??query.length)
                    setExpanded(true)
                    update('q',next)
                  }}/>}
            {query && <button type="button" className="sl-icon" aria-label={t('Clear search', 'खोज हटाएँ', 'খোঁজ মুছুন')} onClick={() => update('q', '')}><X size={18} /></button>}
          </div>
          <div className="sl-ask-actions">
            <label className="sl-reply-language">
              <Languages size={17} aria-hidden="true"/>
              <span>{replyLabel}</span>
              <select aria-label={replyLabel} value={replyLanguage}
                onChange={e=>setReplyLanguage(e.target.value as ReplyLanguage)}>
                <option value="">{t('Automatic','स्वचालित','স্বয়ংক্রিয়')}</option>
                {langCodes.map(code=><option key={code} value={code} lang={code} dir={direction(code)}>
                  {languages[code]}{code!=='en'&&' · '+languageNames[code]}
                </option>)}
                <option value="hinglish" lang="hi-Latn">Hinglish</option>
              </select>
            </label>
            {passageMode && (query.length>600||query.includes('\n'))
              ? <span aria-live="polite">{query.length.toLocaleString()} / 12,000</span>
              : <button type="button" onClick={()=>setExpanded(!expanded)} aria-expanded={passageMode}>
                <TextQuote size={17} aria-hidden="true"/>
                {passageMode?t('Short search','छोटी खोज','ছোট অনুসন্ধান'):t('Long passage','लंबा पाठ','দীর্ঘ পাঠ')}
              </button>}
            <button type="submit" disabled={!query.trim() || result?.status==='loading'}>
              <Sparkles size={16} aria-hidden="true"/>{askLabel}
            </button>
          </div>
        </form>
        <Link className="sl-live" to="/live">
          <span className="sl-live-mic"><Mic aria-hidden="true" size={21} /></span>
          <span>
            <strong>{t('Live Shloka', 'लाइव श्लोक', 'লাইভ শ্লোক')}</strong>
            <span>{t('Follow a chant, find a verse or add your family’s version.', 'पाठ के साथ पढ़ें, श्लोक खोजें या अपना पारिवारिक पाठ जोड़ें।', 'পাঠের সঙ্গে পড়ুন, শ্লোক খুঁজুন বা পারিবারিক পাঠ যোগ করুন।')}</span>
          </span>
          <ArrowRight size={19} aria-hidden="true" />
        </Link>
      </div>
    </header>

    <div className="sl-tabs">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={id === tab}
        type="button" onClick={() => update('list', id)}><Icon size={17} />{label}</button>)}
    </div>
    <section className="sl-exploration" aria-live="polite" hidden={!result}>
      {result && <Exploration result={result}/>}
    </section>
    {query.trim() && filtered.length > 0 && <p className="sl-match" role="status">
      {t('Possible matches', 'संभावित परिणाम', 'সম্ভাব্য মিল')} ({filtered.length}) · {t('Choose a text or enter more words.', 'कोई पाठ चुनें या और शब्द लिखें।', 'একটি পাঠ বেছে নিন বা আরও শব্দ লিখুন।')}
    </p>}
    <div className="sl-cards">
      {filtered.map(prayer => <article key={prayer.id} className="sl-card panel">
        <Link to={{ pathname: '/shlokas/' + prayer.id, search: search.toString() }}>
          <span className="eyebrow">{readText(prayer.theme,lang).text}</span>
          <h2>{readText(prayer.title,lang).text}</h2>
          <p lang="sa" dir="ltr">{preview(prayer, lang, lang).original}</p>
          <ArrowRight className="sl-arrow" size={18} />
        </Link>
        <Save prayer={prayer} />
      </article>)}
    </div>
    {!filtered.length && !result && !passageMode && <div className="sl-empty panel" role="status">
      <BookOpen size={30} />
      <p>{query.trim()
        ? t('No matching text in the short readings. Ask Gemini to explore other texts and traditions.', 'छोटे पाठों में मेल नहीं मिला। अन्य पाठों और परंपराओं के लिए Gemini से पूछें।', 'ছোট পাঠগুলিতে মিল নেই। অন্য পাঠ ও পরম্পরা সম্পর্কে Gemini-কে জিজ্ঞাসা করুন।')
        : tab === 'saved' ? t('Bookmark a shloka to keep it here.', 'यहाँ रखने के लिए श्लोक को बुकमार्क करें।', 'কোনও শ্লোক এখানে রাখতে বুকমার্ক করুন।')
        : t('Your recently opened shlokas will appear here.', 'हाल में पढ़े श्लोक यहाँ दिखेंगे।', 'সম্প্রতি পড়া শ্লোক এখানে দেখা যাবে।')}</p>
      <button type="button" className="btn secondary" onClick={() => {setQuery(''); setSearch({}, { replace: true })}}>{t('Browse all shlokas', 'सभी श्लोक देखें', 'সব শ্লোক দেখুন')}</button>
    </div>}
  </div>
}

type MeaningAudioProps = {
  index: number
  playback: ReturnType<typeof useMeaningVoice>
  requested: string
  onPlay: (index: number, code: 'bn' | 'hi') => void
}

function MeaningAudio({ index, code, playback, requested, onPlay }: MeaningAudioProps & { code: 'bn' | 'hi' }) {
  const { t, lang } = useApp()
  const key = index + '-' + code
  const pending = requested === key && playback.loading
  const current = playback.active === key || pending
  const error = requested === key && playback.error
  const playLabel = code === 'bn'
    ? t('Play Bengali meaning', 'बांग्ला अर्थ सुनें', 'বাংলা অর্থ শুনুন')
    : t('Play Hindi meaning', 'हिन्दी अर्थ सुनें', 'হিন্দি অর্থ শুনুন')
  const stopLabel = code === 'bn'
    ? t('Stop Bengali audio', 'बांग्ला ऑडियो रोकें', 'বাংলা অডিও থামান')
    : t('Stop Hindi audio', 'हिन्दी ऑडियो रोकें', 'হিন্দি অডিও থামান')
  const label = (current ? stopLabel : playLabel) + ' · ' + t('Line ', 'पंक्ति ', 'পঙ্‌ক্তি ') + (index + 1)
  const status = pending ? t('Preparing audio…', 'ऑडियो तैयार हो रहा है…', 'অডিও তৈরি হচ্ছে…')
    : current ? [t('Playing', 'चल रहा है', 'চলছে'), playback.provider].filter(Boolean).join(' · ') : ''
  return <>
    <button type="button" lang={lang} className="sl-meaning-play" aria-label={label} title={label}
      aria-describedby={'sl-audio-' + key}
      data-active={current} data-loading={pending} onClick={() => onPlay(index, code)}>
      {current ? <Square size={13} fill="currentColor" aria-hidden="true" />
        : <Play size={14} fill="currentColor" aria-hidden="true" />}
    </button>
    <small id={'sl-audio-' + key} lang={lang} className="sl-meaning-status" role="status" aria-atomic="true"
      data-error={!!error}>{[error, status].filter(Boolean).join(' · ')}</small>
  </>
}

function Reader({ prayer }: { prayer: Prayer }) {
  const { lang, t, translation } = useApp()
  const [showAll, setShowAll] = useState(true)
  const { active, voice, speak: speakSanskrit, stop: stopSanskrit } = useReadingVoice(prayer)
  const playback = useMeaningVoice('library', prayer.id)
  const [requested, setRequested] = useState('')
  const stopMeaning = playback.stop
  useEffect(() => () => stopMeaning(), [stopMeaning])
  function clearMeaning() {
    stopMeaning()
    setRequested('')
  }
  function speak(index: number) {
    clearMeaning()
    speakSanskrit(index)
  }
  function playMeaning(index: number, code: 'bn' | 'hi') {
    stopSanskrit()
    setRequested(index + '-' + code)
    playback.play(index, code)
  }
  const significance = readText(prayer.significance,translation)
  const sound = readText(prayer.sound,lang)
  const edition = readText(prayer.edition,lang)
  const stopLabel = t('Stop', 'रोकें', 'থামান')
  const context = [
    prayer.title.en, prayer.edition.en, prayer.source,
    ...prayer.lines.map(line => line.sa + ' — ' + meaningOf(line,translation).text),
    significance.text,
  ].join('\n')
  return <>
    <header className="sl-title">
      <div>
        <p className="eyebrow">{readText(prayer.theme,lang).text}</p>
        <h1>{readText(prayer.title,lang).text}</h1>
      </div>
      <div className="sl-actions">
        <Link className="btn sl-live-action" to={'/live?prayer=' + prayer.id}>
          <Mic size={18} aria-hidden="true" />
          {t('Listen live', 'लाइव सुनें', 'লাইভ শুনুন')}
        </Link>
        {voice && <button type="button" className="btn secondary" onClick={() => speak(-1)}>
          {active === -1 ? <Square size={16} /> : <Volume2 size={18} />}
          {active === -1 ? stopLabel : t('Listen', 'सुनें', 'শুনুন')}
        </button>}
        <Save prayer={prayer} full />
      </div>
    </header>
    <div className="sl-layout">
      <section>
        <div className="sl-options">
          <label><Languages size={18} />{t('Meaning', 'अर्थ', 'অর্থ')}
            <TranslationPicker onChange={clearMeaning}/>
          </label>
          <label><input type="checkbox" checked={showAll} onChange={e => { clearMeaning(); setShowAll(e.target.checked) }} />
            {t('Show all languages', 'सभी भाषाएँ दिखाएँ', 'সব ভাষা দেখান')}</label>
        </div>
        {prayer.lines.map((line, i) => <article className="panel sl-line" key={i}>
          <header>
            <span className="eyebrow">{t('Line', 'पंक्ति', 'পঙ্‌ক্তি')} {i + 1} / {prayer.lines.length}</span>
            {voice && <button type="button" className="sl-icon" onClick={() => speak(i)}
              aria-label={active === i ? stopLabel : t('Listen to line ', 'पंक्ति सुनें ', 'পঙ্‌ক্তি শুনুন ') + (i + 1)}>
              {active === i ? <Square size={16} /> : <Volume2 size={18} />}
            </button>}
          </header>
          <h2 lang="sa" dir="ltr">{line.sa}</h2>
          <p className="sl-roman" lang="sa-Latn" dir="ltr">{line.roman}</p>
          <div className="sl-readings" dir="ltr">
            <span lang="bn">বাংলা লিপি</span><span lang="sa-Beng">{line.bengali}</span>
            <span lang="hi">हिन्दी उच्चारण</span><span lang="hi">{line.hindi}</span>
          </div>
          <Meanings line={line} showAll={showAll} controls={code=>
            <MeaningAudio code={code} index={i} playback={playback} requested={requested} onPlay={playMeaning}/>}/>
        </article>)}
      </section>
      <aside>
        <section className="panel sl-note sl-significance">
          <h2>{t('Significance', 'महत्त्व', 'তাৎপর্য')}{significance.code!==translation && <small lang="en"> · English</small>}</h2>
          <p lang={significance.code} dir={direction(significance.code)}>{significance.text}</p>
        </section>
        <section className="panel sl-note">
          <h2>{t('Pronunciation', 'उच्चारण', 'উচ্চারণ')}</h2>
          <p lang={sound.code} dir={direction(sound.code)}>{sound.text}</p>
          <p className="sl-voice" role="status">{voice
            ? t('Playback uses a synthetic voice. For traditional chanting, learn from a teacher.', 'यह एक कृत्रिम आवाज़ है। पारंपरिक स्वर गुरु से सीखें।', 'এটি যান্ত্রিক কণ্ঠ। প্রথাগত সুর গুরুর কাছে শিখুন।')
            : t('To hear the Sanskrit, enable a Sanskrit or Hindi voice on this device.', 'संस्कृत पाठ सुनने के लिए इस डिवाइस पर संस्कृत या हिन्दी की आवाज़ सक्षम करें।', 'সংস্কৃত পাঠ শুনতে এই যন্ত্রে সংস্কৃত বা হিন্দি কণ্ঠস্বর চালু করুন।')}</p>
        </section>
        <section className="panel sl-note">
          <h2>{t('Sanskrit source', 'संस्कृत का स्रोत', 'সংস্কৃত পাঠের উৎস')}</h2>
          <a href={prayer.source} target="_blank" rel="noopener noreferrer" lang={edition.code} dir={direction(edition.code)}>{edition.text} <ExternalLink size={15} /></a>
          <p className="sl-voice">{t('SANKH provides its own reading aids and simple meanings for this edition. Other recitations may vary.', 'इस पाठ के सरल अर्थ और उच्चारण के संकेत SANKH ने तैयार किए हैं। अन्य परंपराओं में पाठ अलग हो सकता है।', 'এই পাঠের সহজ অর্থ আর উচ্চারণের সহায়িকা SANKH-এর তৈরি। অন্য প্রথায় পাঠভেদ থাকতে পারে।')}</p>
        </section>
        <Assistant mode="verse" context={context} />
      </aside>
    </div>
  </>
}

export function ShlokaDetails() {
  const { id } = useParams()
  const { t } = useApp()
  const [search] = useSearchParams()
  const [, setHistory] = useStored<string[]>('history', [])
  const prayer = prayers.find(item => item.id === id)
  useEffect(() => {
    if (prayer) setHistory(ids => {
      if (!Array.isArray(ids)) return [prayer.id]
      if (ids[0] === prayer.id) return ids
      return [prayer.id, ...ids.filter(value => value !== prayer.id)].slice(0, 12)
    })
  }, [prayer, setHistory])
  return <div className="sl-details">
    <Link className="sl-back" to={{ pathname: '/shlokas', search: search.toString() }}>
      <ArrowLeft size={17} />{t('Shloka Explorer', 'श्लोक खोजें', 'শ্লোক খুঁজুন')}
    </Link>
    {prayer ? <Reader prayer={prayer} key={prayer.id} /> : <div className="panel sl-empty" role="alert">
      <p>{t('This text is missing from our library. Try searching by its opening words.', 'यह पाठ संग्रह में नहीं मिला। पहले कुछ शब्दों से खोजें।', 'এই পাঠটি সংগ্রহে নেই। প্রথম কয়েকটি শব্দ দিয়ে খুঁজুন।')}</p>
    </div>}
  </div>
}
