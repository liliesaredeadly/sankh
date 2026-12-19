import { computeFestivalsInRange, formatInZone } from 'panchang-ts'

const locations = {
  bengali: { latitude: 22.5726, longitude: 88.3639 },
  north: { latitude: 28.6139, longitude: 77.209 },
}

export type Range = {
  city: keyof typeof locations
  first: string
  last: string
}
export type Occurrence = { date: string; key: string }

export function calculate({city, first, last}: Range): Occurrence[] {
  // The listing is inclusive and reads civil days in the supplied zone. Always
  // format the result in the same zone, even on devices outside India.
  const timezone = 330
  return computeFestivalsInRange(new Date(first), new Date(last), locations[city], {timezone})
    .map(day => ({ date: formatInZone(day.date, timezone).slice(0, 10), key: day.festival.key }))
}
