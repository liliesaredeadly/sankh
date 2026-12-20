import type {Region} from '../planner/model.ts'

// A tradition suggests a city only until the user picks a location. Keep the
// legacy bengali/north keys so existing calendar preferences still work.
export type City = Exclude<Region,'family'>
export const cities = {
  bengali: ['Kolkata','कोलकाता','কলকাতা',22.5726,88.3639],
  north: ['New Delhi','नई दिल्ली','নয়াদিল্লি',28.6139,77.209],
  assamese: ['Guwahati','गुवाहाटी','গুয়াহাটি',26.1445,91.7362],
  odia: ['Bhubaneswar','भुवनेश्वर','ভুবনেশ্বর',20.2961,85.8245],
  marathi: ['Mumbai','मुंबई','মুম্বই',19.076,72.8777],
  gujarati: ['Ahmedabad','अहमदाबाद','আমেদাবাদ',23.0225,72.5714],
  tamil: ['Chennai','चेन्नई','চেন্নাই',13.0827,80.2707],
  telugu: ['Hyderabad','हैदराबाद','হায়দরাবাদ',17.385,78.4867],
  kannada: ['Bengaluru','बेंगलुरु','বেঙ্গালুরু',12.9716,77.5946],
  malayali: ['Kochi','कोच्चि','কোচি',9.9312,76.2673],
  punjabi: ['Amritsar','अमृतसर','অমৃতসর',31.634,74.8723],
} as const satisfies Record<City, readonly [string,string,string,number,number]>
export const cityKeys = Object.keys(cities) as City[]
export const defaultCity = (region:Region):City => region==='family'?'bengali':region
