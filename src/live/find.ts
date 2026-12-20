import {prayers as library} from '../shlokas/library.ts'
import {localNamesFor} from '../shlokas/meanings.ts'
import {traditions,type Chant} from './catalog.ts'
import {foldTamil,matchLine,sounds} from './match.js'

export type Hit = {prayer:Chant,index:number}
const compact=(s:string)=>s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'')
const unique=(values:string[])=>[...new Set(values.filter(Boolean))]
const cache=new WeakMap<Chant,ReturnType<typeof compile>>()

function compile(p:Chant){
  const reading=library.find(r=>r.id===p.readingId)
  const labels=[p.title,p.deity,p.edition??'',...p.aliases,...(traditions[p.tradition]??[])]
  if(reading)labels.push(...localNamesFor(reading.title),...localNamesFor(reading.theme))
  const rows=p.lines.map(line=>{
    const texts=[line.sa,line.roman,...(line.aliases??[])]
    return {texts:unique(texts.map(compact)),keys:unique(texts.map(s=>sounds(s)))}
  })
  return {p,labels:unique(labels.map(compact)),names:unique(labels.map(s=>sounds(s))),rows}
}
function entry(p:Chant){
  let record=cache.get(p)
  if(!record){record=compile(p);cache.set(p,record)}
  return record
}

export function findChants(prayers:Chant[],query:string):Hit[]{
  const raw=query.trim().toLowerCase().replace(/[०-९০-৯]/g,n=>String(n.charCodeAt(0)%128-102))
  const ref=raw.match(/^(?:(?:bhagavad\s*)?g[ie]+ta|bg|गीता|গীতা)?\s*(\d{1,2})\s*[.:/]\s*(\d{1,2})$/)
  if(ref){
    const prayer=prayers.find(p=>p.id==='gita-chapter-'+Number(ref[1]))
    const index=prayer?.lines.findIndex(l=>Number(l.verse)===Number(ref[2]))??-1
    return prayer&&index>=0?[{prayer,index}]:[]
  }
  const q=compact(raw)
  if(!q)return prayers.map(prayer=>({prayer,index:0}))
  const normalize=/[\u0b80-\u0bff]/.test(raw)?foldTamil:(value:string)=>value
  const key=normalize(sounds(raw))
  const found:{prayer:Chant,index:number,rank:number}[]=[]
  for(const prayer of prayers){
    const {labels,names,rows}=entry(prayer)
    const index=rows.findIndex(row=>row.texts.some(t=>t.includes(q)))
    const phonetic=key.length>=4&&!/\p{N}/u.test(q)
    const near=index<0&&phonetic?rows.findIndex(row=>row.keys.some(t=>normalize(t).includes(key))):-1
    const rank=labels[0]===q?0:labels.includes(q)||labels[0].startsWith(q)?1:labels.some(s=>s.includes(q))?2:
      index>=0?3:phonetic&&names.some(s=>normalize(s).includes(key))?4:near>=0?5:6
    if(rank<6)found.push({prayer,index:rank<=1&&labels[0].startsWith(q)?0:Math.max(index,near,0),rank})
  }
  return found.sort((a,b)=>a.rank-b.rank)
}

// Shortlist by shared sound groups before running the more expensive line matcher.
// A shared refrain may identify several works or editions. Keep them separate.
export function identify(prayers:Chant[],transcript:string):Hit[]{
  const tail=transcript.slice(-220)
  const normalize=/[\u0b80-\u0bff]/.test(tail)?foldTamil:(value:string)=>value
  const heard=normalize(sounds(tail)).slice(-60)
  if(heard.length<8)return []
  const groups=new Set<string>()
  for(let i=0;i<=heard.length-4;i++)groups.add(heard.slice(i,i+4))
  const shortlist:{prayer:Chant,index:number,weight:number}[]=[]
  for(const prayer of prayers){
    const {rows}=entry(prayer)
    for(const [index,row] of rows.entries()){
      let weight=0
      for(const rawKey of row.keys){
        const key=normalize(rawKey)
        if(key.length<7)continue
        if(key.includes(heard)||heard.endsWith(key)){
          weight=Math.max(weight,2+Math.min(key.length,heard.length)/heard.length)
          continue
        }
        let shared=0
        for(const part of groups)if(key.includes(part))shared++
        if(shared>=4)weight=Math.max(weight,shared/Math.max(1,Math.min(groups.size,key.length-3)))
      }
      if(weight>=0.55)shortlist.push({prayer,index,weight})
    }
  }
  const candidates=shortlist.sort((a,b)=>b.weight-a.weight).slice(0,32)
  if(candidates[0]?.weight>=2)return candidates.filter(hit=>hit.weight>=candidates[0].weight-0.025)
  const scored=candidates.map(hit=>{
    const {prayer,index}=hit
    const result=matchLine(transcript,[prayer.lines[index]])
    return {...hit,score:result.index===0?result.score:0}
  }).filter(hit=>hit.score>=0.85).sort((a,b)=>b.score-a.score||b.weight-a.weight)
  return scored.filter(hit=>hit.score>=scored[0].score-0.055)
}
