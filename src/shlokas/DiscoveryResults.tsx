import type {ReactNode} from 'react'
import {ArrowRight, ExternalLink, Sparkle} from 'lucide-react'
import {Link} from 'react-router-dom'
import {useApp} from '../shared'
import type {Chant} from '../live/catalog'
import {editions} from '../live/wikisource'
import './discovery.css'

export type Interpretation = {language:string,explanation:string,tradition:string}
export type LiveText = {chant:Chant,group:[string,string,string]}
export type Study = Interpretation & {
  title:string,passage:string,roman:string,sourceLanguage:string,searchTitle:string
}

export function GeminiNote({answer,outside=false,children}:{
  answer:Interpretation,outside?:boolean,children?:ReactNode
}){
  const {t}=useApp()
  return <section className="panel sl-note sl-significance sl-gemini mb-4">
    <h3 className="flex items-center gap-2 mb-2 text-[var(--wine)]">
      <Sparkle aria-hidden size={18}/>
      {outside?t('Gemini interpretation','Gemini की व्याख्या','Gemini-এর ব্যাখ্যা'):
        t('Gemini explanation','Gemini की व्याख्या','Gemini-এর ব্যাখ্যা')}
    </h3>
    <p lang={answer.language} dir="auto">{answer.explanation}</p>
    {answer.tradition&&<>
      <h3>{t('Tradition and version','परंपरा और पाठ का रूप','পরম্পরা ও পাঠভেদ')}</h3>
      <p lang={answer.language} dir="auto">{answer.tradition}</p>
    </>}
    {children}
  </section>
}

function Passage({original,roman,language}:{original:string,roman:string,language:string}){
  return <>
    {original&&<p className="sl-original" lang={language||'und'} dir="auto">{original}</p>}
    {roman&&<p className="sl-roman" lang={(language.split('-')[0]||'und')+'-Latn'} dir="ltr">{roman}</p>}
  </>
}

export function LiveResult({source,line,answer}:{source:LiveText,line:number,answer:Interpretation}){
  const {t,lang}=useApp()
  const {chant,group}=source
  const focus=chant.lines[line-1]
  const chapter=chant.id.match(/^gita-chapter-(\d+)$/)?.[1]
  const start=Math.max(0,Math.min(line-2,chant.lines.length-3))
  const excerpt=chapter?chant.lines.filter(cue=>cue.verse===focus.verse):chant.lines.slice(start,start+3)
  const location=chapter
    ?t('Verse','श्लोक','শ্লোক')+' '+chapter+'.'+focus.verse
    :t('Line','पंक्ति','পঙ্‌ক্তি')+' '+line.toLocaleString(lang)
  return <article className="sl-live-result">
    <header className="sl-title">
      <div>
        <p className="eyebrow">{t(...group)} · <bdi>{location}</bdi></p>
        <h2 lang="en" dir="auto">{chant.title}</h2>
        {chant.edition&&<p className="sl-edition" lang="en" dir="auto">{chant.edition}</p>}
      </div>
      <a className="read-link" href={chant.source} target="_blank" rel="noopener noreferrer" lang="en" dir="auto">
        {chant.sourceName} <ExternalLink aria-hidden size={15}/>
      </a>
    </header>
    <div className="sl-result-body">
      <section className="sl-excerpt panel" aria-label={location}>
        {excerpt.map((cue,i)=><div key={i} className="sl-cue" aria-current={cue===focus?'true':undefined}>
          <Passage original={cue.sa} roman={cue.roman} language={chant.lang??'sa'}/>
        </div>)}
        <Link className="btn secondary" to={'/live?prayer='+chant.id+'&line='+line}>
          {t('Open in Live Shloka','लाइव श्लोक में खोलें','লাইভ শ্লোকে খুলুন')} <ArrowRight aria-hidden size={17}/>
        </Link>
      </section>
      <GeminiNote answer={answer}>
        <p className="sl-voice">{t('The passage and source are from SANKH’s collection.',
          'पाठ और स्रोत SANKH के संग्रह से हैं।','পাঠ ও সূত্র SANKH-এর সংগ্রহ থেকে নেওয়া।')}</p>
      </GeminiNote>
    </div>
  </article>
}

export function StudyResult({study,uncertain}:{study:Study,uncertain:boolean}){
  const {t}=useApp()
  const edition=study.sourceLanguage.split('-')[0]
  const lookup=study.searchTitle&&editions.includes(edition)
    ?'/live?lookup='+encodeURIComponent(study.searchTitle)+'&edition='+edition:''
  return <article className="sl-study">
    <header className="sl-title">
      <div>
        <p className="eyebrow">{t('Outside the SANKH collection','SANKH के संग्रह से बाहर','SANKH-এর সংগ্রহের বাইরে')}</p>
        <h2 lang={study.language} dir="auto">{study.title}</h2>
      </div>
    </header>
    <div className="sl-result-body">
      <GeminiNote answer={study} outside>
        {uncertain&&<p className="sl-voice">{t('The identification is uncertain. A longer passage or the name of the edition may help.',
          'पाठ की पहचान निश्चित नहीं है। लंबा अंश या संस्करण का नाम देने से मदद मिल सकती है।',
          'পাঠটি নিশ্চিতভাবে শনাক্ত করা যায়নি। আরও কয়েকটি লাইন বা সংস্করণের নাম দিলে সুবিধা হবে।')}</p>}
      </GeminiNote>
      {(study.passage||study.roman)&&<section className="panel sl-excerpt">
        <h3>{t('Suggested excerpt','संभावित अंश','সম্ভাব্য অংশ')}</h3>
        <Passage original={study.passage} roman={study.roman} language={study.sourceLanguage}/>
        <p className="sl-check-edition">{t('Gemini supplied this excerpt. Check the wording and pronunciation against your edition before reciting.',
          'यह अंश Gemini ने दिया है। पाठ करने से पहले अपने संस्करण से शब्द और उच्चारण मिला लें।',
          'এই অংশটি Gemini দিয়েছে। পাঠ করার আগে নিজের সংস্করণের সঙ্গে শব্দ ও উচ্চারণ মিলিয়ে নিন।')}</p>
      </section>}
    </div>
    {lookup&&<Link className="btn secondary" to={lookup}>
      {t('Find in Live Shloka','लाइव श्लोक में खोजें','লাইভ শ্লোকে খুঁজুন')} <ArrowRight aria-hidden size={17}/>
    </Link>}
  </article>
}
