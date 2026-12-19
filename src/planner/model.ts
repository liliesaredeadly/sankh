import type { Lang, Region } from '../shared'

export type Local = Record<Lang, string>
export const l = (en: string, hi: string, bn: string): Local => ({en, hi, bn})
export const traditions = {
  bengali: l('Bengali', 'बंगाली', 'বাঙালি'),
  north: l('North Indian', 'उत्तर भारतीय', 'উত্তর ভারতীয়'),
}
export const pujas = {
  satyanarayana: {
    name: l('Satyanarayana Puja','सत्यनारायण पूजा','সত্যনারায়ণ পুজো'),
    alias: ['satyanarayan', 'satyanarain', 'satyanarayon', 'সত্যনারায়ণ', 'সত্যনারায়ন', 'सत्यनारायण'],
    art: 'kalash', shloka: 'shantakaram',
    sources: {
      'India Temple Association': 'https://itaindiatemple.org/pdf/puja_samagri/1287048808SriSatyaNarayanPuja.pdf',
      'NR Sai Centre': 'https://www.nrsaicentre.org.uk/wp-content/uploads/2021/02/Satyanarayan-puja-items-preparation-and-prasadam-method.pdf',
      'Speaking Aloud': 'https://speakingaloud.in/bengali-shinni-prasad-recipe/',
      'Panchangya': 'https://panchangya.com/en/puja/satyanarayan-puja',
    },
    bengali: l('Many Bengali households prepare shinni with banana, milk and wheat for the katha.', 'कई बंगाली परिवार कथा के लिए केले, दूध और आटे से सिन्नी बनाते हैं।','অনেক বাঙালি পরিবারে ব্রতকথার জন্য কলা, দুধ আর আটা দিয়ে সিন্নি মাখা হয়।'),
    north: l('Sooji halwa is one choice for the katha. Some households prefer wheat panjiri.','कथा के लिए सूजी का हलवा एक विकल्प है। कुछ घरों में आटे की पंजीरी बनाई जाती है।','কথার ভোগে সুজির হালুয়া দিতে পারেন। কিছু বাড়িতে আটার পঞ্জিরি তৈরি হয়।'),
  },
  lakshmi: {
    name: l('Lakshmi Puja','लक्ष्मी पूजा','লক্ষ্মী পুজো'),
    alias: ['lakshmi', 'laxmi', 'lokkhi', 'lokhhi', 'लक्ष्मी', 'লক্ষ্মী','লক্ষী','লক্ষ্মি'],
    art: 'lotus', shloka: 'mahalakshmi',
    sources: {
      'Drik Panchang': 'https://www.drikpanchang.com/festivals/lakshmipuja/info/lakshmi-puja-vidhi.html?lang=en',
      'Drik Panchang · Diwali': 'https://www.drikpanchang.com/festivals/lakshmipuja/info/lakshmi-puja-samagri.html?lang=en',
      'The Statesman': 'https://www.thestatesman.com/features/kojagari-lakshmi-puja-and-bengali%C2%92s-religious-affair-with-bhog-1503236363.html',
      'Matrimandir': 'https://matrimandir.de/wp-content/uploads/2017/09/Book-2-Lakshmi-Puja.pdf',
    },
    bengali: l('For Kojagari, some families draw inward-facing footprints in rice paste to welcome Lakshmi and prepare coconut naru.', 'कोजागरी पर कुछ परिवार लक्ष्मी के स्वागत में चावल के घोल से अंदर आते चरण बनाते हैं और नारियल के लड्डू बनाते हैं।','কোজাগরী পুজোয় অনেক বাড়িতে চালের পিটুলি দিয়ে ঘরের দিকে লক্ষ্মীর পা আঁকা হয় আর নারকেল নাড়ু তৈরি হয়।'),
    north: l('At Diwali some families place Ganesha beside Lakshmi and include kheel with sweets.','दीवाली पर कुछ घरों में लक्ष्मी के साथ गणेश की स्थापना होती है और मिठाई के साथ खील चढ़ाई जाती है।','দীপাবলিতে কিছু পরিবারে লক্ষ্মীর পাশে গণেশকে বসিয়ে মিষ্টির সঙ্গে খই দেওয়া হয়।'),
  },
  ganesh: {
    name: l('Ganesh Puja','गणेश पूजा','গণেশ পুজো'),
    alias: ['ganesh','ganpati','ganapati','गणेश','गणपति','গণেশ','গণপতি'],
    art: 'ganesha', shloka: 'vakratunda',
    sources: {
      'Drik Panchang': 'https://www.drikpanchang.com/festivals/ganesh-chaturthi/ganesha-chaturthi-puja-vidhi.html?lang=en',
      'DT Next': 'https://www.dtnext.in/amp/story/news/chennai/different-traditions-one-ganesha',
      'The Telegraph': 'https://www.telegraphindia.com/west-bengal/kolkata/festive-season-starts-with-ganesh-puja-pandals-across-city-distribute-laddoos-bhog/cid/2046559',
    },
    bengali: l('Some Bengali families set out sandesh alongside fresh fruit and durba grass.','कुछ बंगाली परिवार ताज़े फल और दूर्वा के साथ संदेश चढ़ाते हैं।','কিছু বাঙালি বাড়িতে তাজা ফল ও দূর্বার সঙ্গে সন্দেশ দেওয়া হয়।'),
    north: l('Laddoos are a familiar choice. Ask whether your family prefers modak for the offering.','लड्डू का भोग आम है। परिवार से पूछ लें कि वे मोदक चढ़ाना पसंद करते हैं या नहीं।','লাড্ডু দেওয়ার চল আছে। আপনার পরিবারে মোদক দেওয়ার রীতি আছে কি না জেনে নিন।'),
  },
  saraswati: {
    name: l('Saraswati Puja','सरस्वती पूजा','সরস্বতী পুজো'),
    alias: ['saraswati','sarasvati','swaraswati','saraswathi','saraswoti','soroshoti','सरस्वती','সরস্বতী','basantpanchami','vasantpanchami'],
    art: 'book', shloka: 'saraswati',
    sources: {
      'Drik Panchang': 'https://www.drikpanchang.com/hindu-goddesses/saraswati/puja-vidhi/shodashopachara/saraswati-puja-vidhi.html',
      'Indian Express': 'https://indianexpress.com/article/lifestyle/life-style/basant-panchami-2023-saraswati-puja-vidhi-shubh-muhurat-timings-samagri-and-mantra-8401069/',
      'Samhita': 'https://azsamhita.org/events/2018/vidyadayini.pdf',
    },
    bengali: l('At Saraswati Puja, some families arrange books and pens near the altar and offer kul, the Indian jujube.','सरस्वती पूजा पर कुछ परिवार वेदी के पास किताबें और कलम रखते हैं और बेर चढ़ाते हैं।','অনেক বাড়িতে সরস্বতী পুজোয় ঠাকুরের পাশে বই আর কলম রাখা হয় এবং কুল নিবেদন করা হয়।'),
    north: l('For Basant Panchami, some households choose yellow flowers and saffron-coloured sweets.','बसंत पंचमी पर कुछ परिवार पीले फूल और केसरिया मिठाई चढ़ाते हैं।','বসন্ত পঞ্চমীতে কিছু পরিবারে হলুদ ফুল আর কেশর রঙের মিষ্টি দেওয়া হয়।'),
  }
}

export type Puja = keyof typeof pujas
export const keys = Object.keys(pujas) as Puja[]
export const normalize = (text: string) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\d]/gu,'')
export const matching = (text: string) => keys.filter(key => pujas[key].alias.some(name => normalize(text).includes(normalize(name))))

export type Plan = {
  id: string
  puja: Puja
  region: Region
  people: number
  created: string
  status: Record<string, 'bought' | 'home' | 'skip' | undefined>
  prices: Record<string, string>
  custom: {id: string, name: string, quantity: string}[]
  step: number
}

export const newId = () => crypto.getRandomValues(new Uint32Array(4)).join('-')

export function money(value: number, lang: Lang) {
  return value.toLocaleString(lang + '-IN',{style:'currency', currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
}

const units = {
  g: l('g','ग्राम','গ্রাম'), ml: l('ml','मिली','মিলি'), bundle: l('bunch','गुच्छा','আঁটি'),
  pack: l('pack','पैकेट','প্যাকেট'), set: l('set','सेट','সেট'), each: l('','',''),
}
export const categories = {
  flowers: l('Flowers & leaves','फूल और पत्ते','ফুল ও পাতা'),
  altar: l('Puja essentials','पूजा सामग्री','পুজোর সামগ্রী'),
  tools: l('Utensils & setup','बर्तन और सज्जा','বাসন ও আয়োজন'),
  food: l('Offerings','भोग','নৈবেদ্য'),
  regional: l('Regional custom','क्षेत्रीय परंपरा','আঞ্চলিক রীতি'),
  recipe: l('Prasad ingredients','प्रसाद की सामग्री','প্রসাদের উপকরণ'),
  optional: l('Optional family customs','वैकल्पिक पारिवारिक रीतियाँ','ঐচ্ছিক পারিবারিক রীতি'),
}
export type Category = keyof typeof categories
export type Item = { id: string, category: Category, name: Local, quantity: Local, price: number }
const item = (category: Category, id: string, name: Local, amount: number, unit: keyof typeof units, price: number): Item => {
  const format = (lang: Lang) => [amount.toLocaleString(lang), units[unit][lang]].join(' ').trim()
  return {id, category, name, quantity:l(format('en'),format('hi'),format('bn')), price: Math.ceil(price)}
}
const common = [
  item('flowers','flowers',l('Fresh flowers','ताज़े फूल','তাজা ফুল'),1,'bundle',50),
  item('flowers','garland',l('Flower garland','फूलों की माला','ফুলের মালা'),1,'each',60),
  item('altar','image',l('Deity image or murti','चित्र या मूर्ति','ছবি বা প্রতিমা'),1,'each',60),
  item('altar','rice',l('Unbroken rice','अक्षत','আতপ চাল'),100,'g',10),
  item('altar','chandan',l('Sandalwood paste','चंदन','চন্দন'),1,'pack',30),
  item('altar','kumkum',l('Kumkum','कुमकुम','কুমকুম'),1,'pack',15),
  item('altar','wick',l('Cotton wicks','रुई की बत्ती','তুলোর সলতে'),5,'each',10),
  item('altar','ghee',l('Ghee for lamp','दीपक का घी','প্রদীপের ঘি'),30,'g',25),
  item('altar','matches',l('Matches','माचिस','দেশলাই'),1,'pack',5),
  item('tools','base',l('Low platform','चौकी','পিঁড়ি'),1,'each',250),
  item('tools','cloth',l('Clean cloth','साफ़ कपड़ा','পরিষ্কার কাপড়'),1,'each',50),
  item('tools','lamp',l('Diya','दीया','প্রদীপ'),1,'each',15),
  item('tools','tray',l('Thali, bowls & spoon','थाली, कटोरियाँ और चम्मच','থালা, বাটি ও চামচ'),1,'set',200),
  item('tools','water',l('Clean water','स्वच्छ जल','পরিষ্কার জল'),500,'ml',0),
  item('food','fruit',l('Seasonal fruit','मौसमी फल','মরসুমি ফল'),5,'each',100),
  item('food','coconut',l('Whole coconut','साबुत नारियल','গোটা নারকেল'),1,'each',40),
  item('optional','incense',l('Incense','अगरबत्ती','ধূপকাঠি'),1,'pack',25),
  item('optional','bell',l('Bell','घंटी','ঘণ্টা'),1,'each',150),
  item('optional','paan',l('Betel leaves','पान के पत्ते','পানপাতা'),5,'each',15),
]

const extra = {
  satyanarayana: [
    item('flowers','tulsi',l('Tulsi leaves','तुलसी के पत्ते','তুলসীপাতা'),10,'each',10),
    item('flowers','mango',l('Mango leaves','आम के पत्ते','আমপাতা'),1,'bundle',20),
    item('tools','kalash',l('Kalash','कलश','ঘট'),1,'each',150),
    item('altar','thread',l('Sacred thread','कलावा','লাল সুতো'),1,'pack',15),
    item('altar','katha',l('Satyanarayana katha','सत्यनारायण कथा','সত্যনারায়ণের পাঁচালি'),1,'each',40),
    item('altar','haldi',l('Turmeric','हल्दी','হলুদ'),25,'g',10),
    item('optional','panchamrit',l('Panchamrit','पंचामृत','পঞ্চামৃত'),200,'ml',50),
  ],
  lakshmi: [item('flowers','lotus',l('Lotus','कमल','পদ্ম'),1,'each',50)],
  ganesh: [item('flowers','durva',l('Durva grass','दूर्वा','দূর্বা'),1,'bundle',10)],
  saraswati: [item('tools','book',l('Book and pen','पुस्तक और कलम','বই ও কলম'),1,'set',65)],
}
const regional = {
  lakshmi: {
    bengali: item('regional','paste',l('Rice paste for alpana','अल्पना के लिए चावल का घोल','আলপনার পিটুলি'),100,'ml',15),
    north: item('regional','kheel',l('Parched rice','खील','খই'),100,'g',30),
  },
  saraswati: {
    bengali: item('regional','kul',l('Kul (jujube)','बेर','কুল'),250,'g',30),
    north: item('regional','yellow',l('Yellow flowers','पीले फूल','হলুদ ফুল'),1,'bundle',40),
  }
}

// Portions are small household estimates, independent of formal ritual measures.
export function recipe({puja,region,people:n}: Plan) {
  const milk = (ml: number) => item('recipe','milk',l('Pasteurised milk','पाश्चुरीकृत दूध','পাস্তুরিত দুধ'),ml*n,'ml',ml*n*.065)
  const sugar = item('recipe','sugar',l('Sugar','चीनी','চিনি'),15*n,'g',n)
  const gur = item('recipe','jaggery',l('Jaggery','गुड़','গুড়'),12*n,'g',1.2*n)
  const bn = region === 'bengali'
  if (puja==='satyanarayana' && bn) return {
    title:l('Banana shinni','केले की सिन्नी','কলার সিন্নি'),
    ingredients:[milk(50),gur,
      item('recipe','flour',l('Ready-to-eat wheat flour','खाने के लिए तैयार पका आटा','সরাসরি খাওয়ার উপযোগী রান্না করা আটা'),20*n,'g',n*3),
      item('recipe','banana',l('Ripe bananas','पके केले','পাকা কলা'),Math.ceil(n/2),'each',Math.ceil(n/2)*6)],
    steps:[
      l('Use only commercially cooked flour marked ready to eat. Never use raw flour.','केवल पैक पर सीधे खाने योग्य लिखा हुआ पका आटा लें। कच्चा आटा न डालें।','শুধু প্যাকেটে সরাসরি খাওয়ার উপযোগী লেখা রান্না করা আটা নিন। কাঁচা আটা দেবেন না।'),
      l('Mash the bananas with crumbled jaggery until smooth.','केलों को गुड़ के साथ अच्छी तरह मसलें।','কলা ও গুড় একসঙ্গে ভালোভাবে চটকে নিন।'),
      l('Blend in the flour. Stir in milk gradually and serve fresh.','आटा मिलाएँ। धीरे-धीरे दूध डालकर फेंटें और ताज़ा परोसें।','আটা মিশিয়ে অল্প অল্প দুধ দিয়ে মেখে নিন। টাটকা পরিবেশন করুন।')
    ]
  }
  if (puja==='satyanarayana') return {
    title:l('Sooji halwa','सूजी का हलवा','সুজির হালুয়া'),
    ingredients:[item('recipe','sooji',l('Semolina','सूजी','সুজি'),25*n,'g',2*n),sugar,
      item('recipe','food-ghee',l('Cooking ghee','खाने का घी','রান্নার ঘি'),10*n,'g',7*n),
      item('recipe','drinking',l('Drinking water','पीने का पानी','পানীয় জল'),80*n,'ml',0)],
    steps:[
      l('Toast semolina in ghee over low heat until golden, stirring continuously.','घी में सूजी को धीमी आँच पर लगातार चलाते हुए सुनहरा भूनें।','ঘি দিয়ে কম আঁচে সুজি নেড়ে সোনালি করে ভেজে নিন।'),
      l('Dissolve sugar in warm water. Lower the heat and slowly stir in the syrup, taking care with splashes.','गुनगुने पानी में चीनी घोलें। आँच धीमी करके छींटों से बचते हुए चाशनी धीरे-धीरे मिलाएँ।','গরম জলে চিনি গুলে নিন। আঁচ কমিয়ে সাবধানে অল্প অল্প করে চিনির জল দিন।'),
      l('Cook, stirring until soft and thick. Portion into bowls.','चलाते रहें और नरम व गाढ़ा होने पर कटोरियों में बाँटें।','নরম ও ঘন হওয়া পর্যন্ত নাড়ুন। বাটিতে ভাগ করে নিন।')
    ]
  }
  if (puja==='lakshmi' && bn) return {
    title:l('Coconut naru','नारियल के लड्डू','নারকেল নাড়ু'),
    ingredients:[item('recipe','grated',l('Grated coconut','कद्दूकस किया नारियल','নারকেল কোরা'),25*n,'g',6*n),gur],
    steps:[
      l('Combine coconut and crushed jaggery in a heavy pan.','मोटे तले की कड़ाही में नारियल और गुड़ मिलाएँ।','ভারী কড়াইয়ে নারকেল কোরা আর গুড় মেশান।'),
      l('Stir over low heat until the mixture holds together.','धीमी आँच पर तब तक चलाएँ जब तक मिश्रण बँधने लगे।','কম আঁচে নাড়তে থাকুন যতক্ষণ না পাক ধরে।'),
      l('Let it cool until comfortable to handle, then roll into small balls.','थोड़ा ठंडा होने पर छोटे लड्डू बाँधें।','হাতে ধরার মতো ঠান্ডা হলে ছোট ছোট নাড়ু পাকান।')
    ]
  }
  if (puja==='ganesh') {
    const title = bn ? l('Sandesh','संदेश','সন্দেশ') : l('Laddoo','लड्डू','লাড্ডু')
    return {
      title:l(title.en+' & fruit',title.hi+' और फल',title.bn+' ও ফল'),
      ingredients:[item('recipe','sweet',title,n,'each',20*n),item('recipe','banana',l('Bananas','केले','কলা'),n,'each',6*n)],
      steps:[
        l('Arrange one fresh sweet per person on a clean plate.','साफ़ थाली में हर व्यक्ति के लिए एक ताज़ी मिठाई रखें।','পরিষ্কার থালায় প্রত্যেকের জন্য একটি করে টাটকা মিষ্টি রাখুন।'),
        l('Rinse and dry the bananas. Serve alongside the sweets.','केले धोकर सुखाएँ और मिठाई के साथ परोसें।','কলা ধুয়ে শুকিয়ে মিষ্টির সঙ্গে দিন।')
      ]
    }
  }
  const kesar = puja==='saraswati' && !bn
  return {
    title: kesar ? l('Saffron kheer','केसर की खीर','কেশর পায়েস') : l('Rice kheer','चावल की खीर','চালের পায়েস'),
    ingredients:[milk(125),item('recipe','food-rice',l('Rice for kheer','खीर के चावल','পায়েসের চাল'),10*n,'g',n),sugar,
      ...(kesar ? [item('recipe','saffron',l('Saffron threads','केसर के रेशे','কেশর রেণু'),n*2,'each',n*8)] : [])],
    steps:[
      l('Rinse rice. Bring the milk to a gentle simmer in a heavy pot.','चावल धो लें। मोटे तले के बर्तन में दूध को धीमा उबाल दें।','চাল ধুয়ে নিন। ভারী পাত্রে কম আঁচে দুধ ফুটিয়ে নিন।'),
      l('Add rice and stir often until the grains are soft.','चावल डालें और नरम होने तक बीच-बीच में चलाते रहें।','চাল দিয়ে নরম হওয়া পর্যন্ত মাঝে মাঝে নাড়ুন।'),
      kesar ? l('Stir in sugar and saffron. Simmer until creamy.','चीनी व केसर मिलाकर गाढ़ा होने तक पकाएँ।','চিনি ও কেশর মিশিয়ে ঘন হওয়া পর্যন্ত ফোটান।') :
        l('Stir in sugar and simmer until creamy.','चीनी डालकर गाढ़ा होने तक पकाएँ।','চিনি দিয়ে ঘন হওয়া পর্যন্ত ফোটান।')
    ]
  }
}

export function materials(plan: Plan): Item[] {
  const {puja, region} = plan
  const local = (puja === 'lakshmi' || puja === 'saraswati') ? [regional[puja][region]] : []
  return [...common, ...extra[puja], ...local, ...recipe(plan).ingredients, ...plan.custom.map(({id, name, quantity}): Item =>
    ({id, name: l(name,name,name), quantity:l(quantity,quantity,quantity), price:0, category:'optional'}))]
}

export function summary(plan: Plan) {
  const items = materials(plan)
  let done=0, paid=0, pending=0, total=0
  for (const item of items) {
    if (plan.status[item.id]==='skip') continue
    total++
    const value = plan.prices[item.id]
    const price = value ? Number(value) : item.price
    if (plan.status[item.id]) done++
    if (plan.status[item.id]==='bought') paid += price
    if (!plan.status[item.id]) pending += price
  }
  return {done,total,paid,pending,estimate:paid+pending}
}
