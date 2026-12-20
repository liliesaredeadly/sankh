// Only manually requested title searches and selected public page IDs go to Wikisource.
export const editions=['sa','bn','hi','ta','mr','te','gu','kn','ml','or','as','pa','ur','en']
export type Reference={language:string,revision:number}
export type Result={pageid:number,title:string}

export function referenceUrl(ref?:Reference){
  if(!ref||!editions.includes(ref.language)||!Number.isSafeInteger(ref.revision)||ref.revision<1)return ''
  return 'https://'+ref.language+'.wikisource.org/w/index.php?oldid='+ref.revision
}

const everydayNames:Record<string,string>={
  shivatandava:'शिवताण्डवस्तोत्रम्',shivtandav:'शिवताण्डवस्तोत्रम्',shivatandav:'शिवताण्डवस्तोत्रम्',
  shivamahimna:'शिवमहिम्नःस्तोत्रम्',shivmahimna:'शिवमहिम्नःस्तोत्रम्',
  vishnusahasranama:'विष्णुसहस्रनाम',vishnusahasranam:'विष्णुसहस्रनाम',
  lalitasahasranama:'ललितासहस्रनाम',lalitasahasranam:'ललितासहस्रनाम',
  hanumanchalisa:'हनुमान चालीसा',durgasaptashati:'दुर्गासप्तशती',
  bhajagovindam:'भजगोविन्दम्',rudrashtakam:'रुद्राष्टकम्',ramraksha:'रामरक्षा',ramaraksha:'रामरक्षा',
}
export function nativeTitle(value:string,language:string){
  const key=value.toLowerCase().replace(/[^a-z]/g,'').replace(/stotra?m?$/,'')
  return (language==='sa'||language==='hi')&&Object.hasOwn(everydayNames,key)?everydayNames[key]:value
}
async function request(language:string,params:Record<string,string>,signal:AbortSignal){
  if(!editions.includes(language))throw Error('edition')
  const url=new URL('https://'+language+'.wikisource.org/w/api.php')
  url.search=new URLSearchParams({format:'json',formatversion:'2',origin:'*',...params}).toString()
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal})
  if(!response.ok||Number(response.headers.get('content-length'))>2000000)throw Error('unavailable')
  const payload=await response.json()
  if(payload.error)throw Error('unavailable')
  return payload
}

export async function searchSource(language:string,title:string,signal:AbortSignal):Promise<Result[]>{
  const result=await request(language,{action:'query',list:'search',srsearch:nativeTitle(title.trim(),language),srlimit:'5',srnamespace:'0',srprop:''},signal)
  if(!Array.isArray(result.query?.search))throw Error('unavailable')
  return result.query.search.filter((row:Result)=>Number.isSafeInteger(row?.pageid)&&row.pageid>0&&typeof row.title==='string').slice(0,5)
}

// Parse into an inert template. Only plain text reaches the editor, never remote HTML.
// Source layouts vary, so the user always reviews the lines before saving.
function plainText(markup:string){
  const temp=document.createElement('template')
  temp.innerHTML=markup
  const root=temp.content
  root.querySelectorAll('script,style,iframe,object,link,noscript,svg,img,form,nav,header,footer,sup,.ws-noexport,.noprint,.mw-editsection,.mw-references-wrap,.navbox,.licenseContainer,.catlinks,[hidden]').forEach(node=>node.remove())
  root.querySelectorAll('br').forEach(node=>node.replaceWith('\n'))
  const poem=root.querySelectorAll('.poem, .verse')
  const blocks=poem.length?poem:root.querySelectorAll('p, pre')
  return Array.from(blocks,node=>node.textContent??'').join('\n')
    .replace(/\u00a0/g,' ').split(/\r?\n/).map(text=>text.trim())
    .filter(text=>/\p{L}/u.test(text)).join('\n')
}

export async function loadSource(language:string,choice:Result,signal:AbortSignal){
  const data=await request(language,{action:'parse',pageid:String(choice.pageid),prop:'text|revid',disableeditsection:'1'},signal)
  const page=data.parse
  const ref={language,revision:page?.revid}
  if(!referenceUrl(ref)||page?.pageid!==choice.pageid||typeof page.text!=='string'||page.text.length>1500000)throw Error('unavailable')
  const body=plainText(page.text)
  if(!body||body.length>50000)throw Error('layout')
  return {body,ref,title:choice.title.slice(0,90)}
}
