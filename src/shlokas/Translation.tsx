import { ChevronDown } from 'lucide-react'
import { type ReactNode } from 'react'
import { direction } from '../i18n.ts'
import { langCodes, languages, useApp, type Lang } from '../shared'
import type { Line } from './library'
import { meaningOf, readText, type MeaningCode } from './meanings'

export function TranslationPicker({onChange}: { onChange?: () => void }) {
  const {translation, setTranslation, t} = useApp()
  return <select aria-label={t('Meaning','अर्थ','অর্থ')} value={translation}
    onChange={e => {onChange?.(); setTranslation(e.target.value as Lang)}}>
    {langCodes.map(code => <option key={code} lang={code} dir={direction(code)} value={code}>{languages[code]}</option>)}
  </select>
}

export function Meanings({line, showAll, controls}: {
  line: Line
  showAll: boolean
  controls?: (code:'hi'|'bn') => ReactNode
}) {
  const {translation, t} = useApp()
  const primary = meaningOf(line, translation).code
  const order: MeaningCode[] = [primary]
  if (showAll) order.push(...(['en', 'bn', 'hi'] as const).filter(code=>code!==primary), 'hinglish')
  const more = showAll && controls ? langCodes.filter(code => !order.includes(code) && meaningOf(line,code).code===code) : []
  function row(code: MeaningCode) {
    const hinglish = code === 'hinglish'
    return <div key={code} lang={hinglish?'hi-Latn':code}>
      <span>{hinglish?'Hinglish':languages[code]}</span>
      <p dir={hinglish?'ltr':direction(code)}>{hinglish?line.meaning.hinglish:meaningOf(line,code).text}</p>
      {(code==='hi'||code==='bn') && controls?.(code)}
    </div>
  }
  const glosses = line.words.map(word => ({source:word.sa, ...readText(word, translation)}))
  return <>
    <div className="sl-meaning">{order.map(row)}</div>
    {more.length>0 && <details className="sl-words">
      <summary>+{more.length} {t('Languages','भाषाएँ','ভাষা')} <ChevronDown size={16}/></summary>
      <div className="sl-meaning">{more.map(row)}</div>
    </details>}
    <details className="sl-words">
      <summary>{t('Word by word','शब्दार्थ','শব্দার্থ')}
        {translation!=='en' && glosses.some(item => item.code==='en') && <small lang="en">English</small>}
        <ChevronDown size={16}/>
      </summary>
      <dl>{glosses.map(({source,code,text},i)=><div key={i}>
        <dt lang="sa" dir="ltr">{source}</dt><dd lang={code} dir={direction(code)}>{text}</dd>
      </div>)}</dl>
    </details>
  </>
}
