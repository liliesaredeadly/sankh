import { useEffect, useState } from 'react'
import { useApp, useStored, type Lang, type Region } from '../shared'
import { catalog } from './catalog'
import type { Occurrence, Range } from './panchang'

const cache = new Map<string, Promise<Occurrence[]>>()

function load(range: Range) {
  const key = JSON.stringify(range)
  const existing = cache.get(key)
  if (existing) return existing

  // Use one worker per requested range, shared across route changes. Keep
  // panchang-ts out of the main bundle and computations off the UI thread.
  const computation = new Promise<Occurrence[]>((resolve, reject) => {
    const worker = new Worker(new URL('./panchang.worker.ts', import.meta.url), { type: 'module' })
    const timeout = window.setTimeout(fail, 25000)
    function close() {
      window.clearTimeout(timeout)
      worker.terminate()
    }
    function fail() {
      close()
      reject(new Error('Calendar unavailable'))
    }
    worker.onmessage = ({data}: MessageEvent<Occurrence[]>) => {
      close()
      resolve(data.filter(({key}) => Object.hasOwn(catalog, key)))
    }
    worker.onerror = fail
    worker.onmessageerror = fail
    worker.postMessage(range)
  })
  if (cache.size >= 12) cache.clear()
  cache.set(key, computation)
  computation.catch(() => cache.delete(key))
  return computation
}

const india = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Kolkata'})
const todayInIndia = () => india.format(new Date())
export const iso = (date: Date) => date.toISOString().slice(0, 10)
export const offsetDay = (date: string, days: number) => iso(new Date(Date.parse(date) + days * 86_400_000))
export const labelDate = (date: string, lang: Lang, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString(lang + '-IN', { timeZone:'UTC', ...options })

export function reference(city: Region, date: string) {
  const id = city === 'bengali' ? '1275004' : '1261481'
  return 'https://www.drikpanchang.com/panchang/month-panchang.html?' + new URLSearchParams({
    'geoname-id': id, date:date.split('-').reverse().join('/'),
  })
}

export function useCalendar(preview = false) {
  const {region, lang, t} = useApp()
  const [selection, setCity] = useStored<Region | 'profile'>('calendarCity', 'profile')
  const location = selection === 'profile' ? region : selection
  const city = location === 'bengali' ? t('Kolkata','कोलकाता','কলকাতা') : t('New Delhi','नई दिल्ली','নয়াদিল্লি')
  const [today, setToday] = useState(todayInIndia)
  useEffect(() => {
    const timer = window.setInterval(() => setToday(todayInIndia()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const year = Number(today.slice(0, 4))
  const first = preview ? today : year + '-01-01'
  const last = preview ? offsetDay(today, 90) : year + 1 + '-12-31'
  const key = location + first + last
  const [tries, retry] = useState(0)
  const [result, setResult] = useState<{key:string; dates:Occurrence[] | null}>()
  useEffect(() => {
    let active = true
    load({city:location, first, last}).then(
      dates => { if (active) setResult({key, dates}) },
      () => { if (active) setResult({key, dates:null}) },
    )
    return () => { active = false }
  }, [key, first, last, location, tries])

  const loading = result?.key !== key
  const error = !loading && !result?.dates
    ? t('Could not calculate festival dates.', 'पर्व की तिथियाँ नहीं मिल सकीं।', 'উৎসবের তারিখ গণনা করা যায়নি।')
    : null
  const events = (loading ? [] : result?.dates ?? []).map(({key, date}) => {
    const info = catalog[key]
    const id = key + '-' + date
    return {
      id, date, info, title:info.title[lang], subtitle:info.subtitle[lang],
      href:'/calendar?event=' + id,
    }
  })
  return {
    events, error, loading, city, location, setCity, selection, today, year,
    retry: () => {setResult(undefined); retry(prev => prev + 1)},
  }
}

export type CalendarEvent = ReturnType<typeof useCalendar>['events'][number]

export function useUpcoming() {
  const result = useCalendar(true)
  return {...result, events:result.events.slice(0, 8)}
}
