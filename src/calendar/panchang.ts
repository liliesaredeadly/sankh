import { computeFestivalsInRange, formatInZone } from 'panchang-ts'

import {cities, type City} from './locations.ts'

export type Range = {
  city: City
  first: string
  last: string
}
export type Occurrence = { date: string; key: string }

export function calculate({city, first, last}: Range): Occurrence[] {
  // The listing is inclusive and reads civil days in the supplied zone. Always
  // format the result in the same zone, even on devices outside India.
  const timezone = 330
  const [,,,latitude,longitude] = cities[city]
  return computeFestivalsInRange(new Date(first), new Date(last), {latitude,longitude}, {timezone})
    .map(day => ({ date: formatInZone(day.date, timezone).slice(0, 10), key: day.festival.key }))
}
