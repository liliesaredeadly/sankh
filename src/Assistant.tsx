import {useState} from 'react'
import {SiteSessionLink,useServiceStatus} from './SiteSession'
import {Sparkles} from 'lucide-react'
import {useApp} from './shared'

type Note={heading:string,body:string}
export function Assistant({mode,context}:{mode:'plan'|'verse',context:string}) {
  const {t,lang,translation}=useApp()
  const service=useServiceStatus()
  const language=mode==='verse'?translation:lang
  if(!service?.assistant) return null
  return <aside className="panel assistant-box">
    <h3><Sparkles size={20}/>{mode==='plan'?t('Preparation schedule','तैयारी की समय-सारणी','প্রস্তুতির সময়সূচি'):t('A simpler explanation','सरल व्याख्या','সহজ ব্যাখ্যা')}</h3>
    <p>{t('Gemini uses this entry to suggest notes. Check any ritual details with a trusted source.','जेमिनी इस जानकारी से सुझाव देता है। विधि की पुष्टि किसी विश्वसनीय स्रोत से करें।','জেমিনি এই তথ্য থেকে পরামর্শ দেয়। রীতিনীতি বিশ্বস্ত সূত্র থেকে যাচাই করুন।')}</p>
    {service.signIn?<SiteSessionLink/>:<Generate key={context+language} payload={{mode,lang:language,context}} />}
  </aside>
}

function Generate({payload}:{payload:{mode:string,lang:string,context:string}}){
  const {t}=useApp()
  const [notes,setNotes]=useState<Note[]>([])
  const [status,setStatus]=useState<'initial'|'loading'|'error'|'done'>('initial')
  async function run(){
    setStatus('loading')
    try {
      const response=await fetch('/api/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(30000)})
      if(!response.ok) throw new Error()
      const body=await response.json()
      if(!Array.isArray(body.notes)||!body.notes.length) throw new Error()
      setNotes(body.notes)
      setStatus('done')
    }catch{setStatus('error')}
  }
  return <div aria-live="polite">
    {status==='error'&&<p role="alert">{t('AI is unavailable right now. You can still use the guide above.','अभी एआई उपलब्ध नहीं है। आप ऊपर दिए गए निर्देश देख सकते हैं।','এখন এআই উপলব্ধ নেই। উপরের নির্দেশিকা ব্যবহার করতে পারেন।')}</p>}
    {status!=='done'?<button className="btn secondary" onClick={run} disabled={status==='loading'}>
      {status==='loading'?t('Preparing…','बन रहा है…','তৈরি হচ্ছে…'):status==='error'?t('Try again','फिर कोशिश करें','আবার চেষ্টা করুন'):t('Generate with AI','एआई से बनाएँ','এআই দিয়ে তৈরি করুন')}
    </button>:<ol lang={payload.lang}>{notes.map(({heading,body},i)=><li key={i}><strong>{heading}</strong><p>{body}</p></li>)}</ol>}
  </div>
}
