import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BookOpen, Bookmark, ChevronDown, ExternalLink,
  History, Languages, Mic, Play, Search, Square, Volume2, X,
} from 'lucide-react'
import { Assistant } from '../Assistant'
import { useMeaningVoice } from '../live/useMeaningVoice'
import { langCodes, languages, useApp, useStored, type Lang } from '../shared'
import { prayers, type Line, type Prayer } from './library'
import { searchPrayers } from './search'
import { useReadingVoice } from './speech'
import './shlokas.css'

export type Reading = { id: string, title: string, original: string, meaning: string }

const livePrayers = new Set(['vakratunda', 'gayatri', 'mahamrityunjaya'])

function orderedPrayers(ids: string[]) {
  if (!Array.isArray(ids)) return []
  return ids.flatMap(id => prayers.filter(prayer => prayer.id === id))
}

function preview(prayer: Prayer, lang: Lang, translation: Lang): Reading {
  const lines = prayer.lines.slice(0, prayer.id === 'vakratunda' ? 2 : 1)
  return {
    id: prayer.id,
    title: prayer.title[lang],
    original: lines.map(line => line.sa).join(' '),
    meaning: lines.map(line => line.meaning[translation]).join(' '),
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
  return <button type="button" title={label} aria-label={label + ' · ' + prayer.title[lang]}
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
  const query = search.get('q') ?? ''
  const tab = search.get('list') ?? 'all'
  const matches = searchPrayers(query)
  const filtered = tab === 'saved' || tab === 'recent'
    ? orderedPrayers(tab === 'saved' ? saved : history).filter(prayer => matches.includes(prayer))
    : matches
  function update(name: string, value: string) {
    const params = new URLSearchParams(search)
    if (value && !(name === 'list' && value === 'all')) params.set(name, value)
    else params.delete(name)
    setSearch(params, { replace: true, preventScrollReset: true })
  }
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
        <p>{t('Read Sanskrit line by line, with pronunciation and meaning.', 'उच्चारण और अर्थ के साथ संस्कृत की हर पंक्ति पढ़ें।', 'উচ্চারণ ও অর্থসহ সংস্কৃত শ্লোকের প্রতিটি পঙ্‌ক্তি পড়ুন।')}</p>
        <div className="sl-search" role="search">
          <Search size={20} aria-hidden="true" />
          <input aria-label={t('Search shlokas', 'श्लोक खोजें', 'শ্লোক খুঁজুন')} type="search" maxLength={600}
            placeholder={t('Enter a name, opening words or verse', 'नाम, पहले शब्द या पूरा श्लोक लिखें', 'নাম, প্রথম কয়েকটি শব্দ বা শ্লোক লিখুন')}
            value={query} onChange={e => update('q', e.target.value)} />
          {query && <button type="button" className="sl-icon" aria-label={t('Clear search', 'खोज हटाएँ', 'খোঁজ মুছুন')} onClick={() => update('q', '')}><X size={18} /></button>}
        </div>
        <Link className="sl-live" to="/live">
          <span className="sl-live-mic"><Mic aria-hidden="true" size={21} /></span>
          <span>
            <strong>{t('Live Shloka', 'लाइव श्लोक', 'লাইভ শ্লোক')}</strong>
            <span>{t('Follow three prayers with Bengali or Hindi subtitles.', 'तीन प्रार्थनाओं का पाठ सुनते हुए हिन्दी या बांग्ला में अर्थ पढ़ें।', 'তিনটি প্রার্থনার পাঠ শুনতে শুনতে বাংলা বা হিন্দিতে অর্থ পড়ুন।')}</span>
          </span>
          <ArrowRight size={19} aria-hidden="true" />
        </Link>
      </div>
    </header>

    <div className="sl-tabs">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={id === tab}
        type="button" onClick={() => update('list', id)}><Icon size={17} />{label}</button>)}
    </div>
    {query.trim() && filtered.length > 0 && <p className="sl-match" role="status">
      {t('Possible matches', 'संभावित परिणाम', 'সম্ভাব্য মিল')} ({filtered.length}) · {t('Choose a text or enter more words.', 'कोई पाठ चुनें या और शब्द लिखें।', 'একটি পাঠ বেছে নিন বা আরও শব্দ লিখুন।')}
    </p>}
    <div className="sl-cards">
      {filtered.map(prayer => <article key={prayer.id} className="sl-card panel">
        <Link to={{ pathname: '/shlokas/' + prayer.id, search: search.toString() }}>
          <span className="eyebrow">{prayer.theme[lang]}</span>
          <h2>{prayer.title[lang]}</h2>
          <p lang="sa">{preview(prayer, lang, lang).original}</p>
          <ArrowRight className="sl-arrow" size={18} />
        </Link>
        <Save prayer={prayer} />
      </article>)}
    </div>
    {!filtered.length && <div className="sl-empty panel" role="status">
      <BookOpen size={30} />
      <p>{query.trim()
        ? t('No matching text here. Try another spelling or the first few words of a verse.', 'मेल खाता पाठ नहीं मिला। दूसरी वर्तनी या श्लोक के पहले कुछ शब्द आज़माएँ।', 'এখানে মিল পাওয়া যায়নি। অন্য বানান বা শুরুর কয়েকটি শব্দ লিখুন।')
        : tab === 'saved' ? t('Bookmark a shloka to keep it here.', 'यहाँ रखने के लिए श्लोक को बुकमार्क करें।', 'কোনও শ্লোক এখানে রাখতে বুকমার্ক করুন।')
        : t('Your recently opened shlokas will appear here.', 'हाल में पढ़े श्लोक यहाँ दिखेंगे।', 'সম্প্রতি পড়া শ্লোক এখানে দেখা যাবে।')}</p>
      <button type="button" className="btn secondary" onClick={() => setSearch({}, { replace: true })}>{t('Browse all shlokas', 'सभी श्लोक देखें', 'সব শ্লোক দেখুন')}</button>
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

function Meaning({ line, showAll, ...audio }: MeaningAudioProps & { line: Line, showAll: boolean }) {
  const { translation, t } = useApp()
  const order: (Lang | 'hinglish')[] = [translation]
  if (showAll) order.push(...langCodes.filter(code => code !== translation), 'hinglish')
  return <>
    <div className="sl-meaning">
      {order.map(code => <div key={code} lang={code === 'hinglish' ? 'hi-Latn' : code}>
        <span>{code === 'hinglish' ? 'Hinglish' : languages[code]}</span>
        <p>{line.meaning[code]}</p>
        {(code === 'bn' || code === 'hi') && <MeaningAudio code={code} {...audio} />}
      </div>)}
    </div>
    <details className="sl-words">
      <summary>{t('Word by word', 'शब्दार्थ', 'শব্দার্থ')} <ChevronDown size={16} /></summary>
      <dl>{line.words.map((word, i) => <div key={i}>
        <dt lang="sa">{word.sa}</dt><dd lang={translation}>{word[translation]}</dd>
      </div>)}</dl>
    </details>
  </>
}

function Reader({ prayer }: { prayer: Prayer }) {
  const { lang, t, translation, setTranslation } = useApp()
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
  const hasLive = livePrayers.has(prayer.id)
  const stopLabel = t('Stop', 'रोकें', 'থামান')
  const context = [
    prayer.title.en, prayer.edition.en, prayer.source,
    ...prayer.lines.map(line => line.sa + ' — ' + line.meaning[translation]),
    prayer.significance[translation],
  ].join('\n')
  return <>
    <header className="sl-title">
      <div>
        <p className="eyebrow">{prayer.theme[lang]}</p>
        <h1>{prayer.title[lang]}</h1>
      </div>
      <div className="sl-actions">
        {hasLive && <Link className="btn sl-live-action" to={'/live?prayer=' + prayer.id}>
          <Mic size={18} aria-hidden="true" />
          {t('Listen live', 'लाइव सुनें', 'লাইভ শুনুন')}
        </Link>}
        {voice && <button type="button" className={hasLive ? 'btn secondary' : 'btn'} onClick={() => speak(-1)}>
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
            <select value={translation} onChange={e => { clearMeaning(); setTranslation(e.target.value as Lang) }}>
              {langCodes.map(code => <option key={code} value={code} lang={code}>{languages[code]}</option>)}
            </select>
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
          <h2 lang="sa">{line.sa}</h2>
          <p className="sl-roman" lang="sa-Latn">{line.roman}</p>
          <div className="sl-readings">
            <span lang="bn">বাংলা লিপি</span><span lang="sa-Beng">{line.bengali}</span>
            <span lang="hi">हिन्दी उच्चारण</span><span lang="hi">{line.hindi}</span>
          </div>
          <Meaning line={line} index={i} showAll={showAll} playback={playback}
            requested={requested} onPlay={playMeaning} />
        </article>)}
      </section>
      <aside>
        <section className="panel sl-note sl-significance">
          <h2>{t('Significance', 'महत्त्व', 'তাৎপর্য')}</h2>
          <p lang={translation}>{prayer.significance[translation]}</p>
        </section>
        <section className="panel sl-note">
          <h2>{t('Pronunciation', 'उच्चारण', 'উচ্চারণ')}</h2>
          <p>{prayer.sound[lang]}</p>
          <p className="sl-voice" role="status">{voice
            ? t('Playback uses a synthetic voice. For traditional chanting, learn from a teacher.', 'यह एक कृत्रिम आवाज़ है। पारंपरिक स्वर गुरु से सीखें।', 'এটি যান্ত্রিক কণ্ঠ। প্রথাগত সুর গুরুর কাছে শিখুন।')
            : t('To hear the Sanskrit, enable a Sanskrit or Hindi voice on this device.', 'संस्कृत पाठ सुनने के लिए इस डिवाइस पर संस्कृत या हिन्दी की आवाज़ सक्षम करें।', 'সংস্কৃত পাঠ শুনতে এই যন্ত্রে সংস্কৃত বা হিন্দি কণ্ঠস্বর চালু করুন।')}</p>
        </section>
        <section className="panel sl-note">
          <h2>{t('Sanskrit source', 'संस्कृत का स्रोत', 'সংস্কৃত পাঠের উৎস')}</h2>
          <a href={prayer.source} target="_blank" rel="noopener noreferrer">{prayer.edition[lang]} <ExternalLink size={15} /></a>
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
