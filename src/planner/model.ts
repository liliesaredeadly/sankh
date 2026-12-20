import type { Lang } from '../shared'
import { allLanguages, localized } from '../i18n.ts'

export type Local = Record<Lang, string>
export const l = localized
export const traditions = {
  bengali: l('Bengali', 'बंगाली', 'বাঙালি'),
  north: l('North Indian', 'उत्तर भारतीय', 'উত্তর ভারতীয়'),
  assamese: l('Assamese','असमिया','অসমীয়া'),
  odia: l('Odia','ओड़िया','ওড়িয়া'),
  marathi: l('Maharashtrian','महाराष्ट्रीय','মহারাষ্ট্রীয়'),
  gujarati: l('Gujarati','गुजराती','গুজরাতি'),
  tamil: l('Tamil','तमिल','তামিল'),
  telugu: l('Telugu','तेलुगु','তেলুগু'),
  kannada: l('Kannada','कन्नड़','কন্নড়'),
  malayali: l('Malayali','मलयाली','মালয়ালি'),
  punjabi: l('Punjabi','पंजाबी','পাঞ্জাবি'),
  family: l('Family tradition','पारिवारिक परंपरा','পারিবারিক রীতি'),
}
export type Region = keyof typeof traditions
export const regionKeys = Object.keys(traditions) as Region[]

export const pujas = {
  satyanarayana: {
    name: l('Satyanarayana Puja','सत्यनारायण पूजा','সত্যনারায়ণ পুজো'),
    alias: ['satyanarayan', 'satyanarain', 'satyanarayon', 'সত্যনারায়ণ', 'সত্যনারায়ন', 'सत्यनारायण'],
    art: 'kalash', shloka: 'shantakaram',
    offering:l('Set out fresh flowers and tulsi leaves for Vishnu. Offer them with the prayer used in your home.','विष्णु के लिए फूल और तुलसी रखें। अपने घर की प्रार्थना के साथ अर्पित करें।','বিষ্ণুর জন্য তাজা ফুল ও তুলসীপাতা রাখুন। বাড়ির প্রার্থনার সঙ্গে নিবেদন করুন।'),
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
    offering:l('Offer fresh flowers to Lakshmi. Include a lotus if available and customary.','लक्ष्मी जी को ताज़े फूल चढ़ाएँ। परंपरा हो और उपलब्ध हो तो कमल भी चढ़ाएँ।','লক্ষ্মীকে তাজা ফুল দিন। প্রচলন থাকলে আর পাওয়া গেলে পদ্মও দিন।'),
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
    offering:l('Place fresh flowers and durva grass before Ganesha as your family does.','घर की रीति के अनुसार गणेश जी को ताज़े फूल और दूर्वा अर्पित करें।','ঘরের রীতি মেনে গণেশকে ফুল আর দূর্বা দিন।'),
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
    offering:l('Set books and a pen near Saraswati. Offer flowers with a prayer for learning.','सरस्वती जी के पास पुस्तकें और कलम रखें। विद्या की प्रार्थना करते हुए फूल चढ़ाएँ।','সরস্বতীর কাছে বই ও কলম রাখুন। বিদ্যার প্রার্থনা করে ফুল নিবেদন করুন।'),
    sources: {
      'Drik Panchang': 'https://www.drikpanchang.com/hindu-goddesses/saraswati/puja-vidhi/shodashopachara/saraswati-puja-vidhi.html',
      'Indian Express': 'https://indianexpress.com/article/lifestyle/life-style/basant-panchami-2023-saraswati-puja-vidhi-shubh-muhurat-timings-samagri-and-mantra-8401069/',
      'Samhita': 'https://azsamhita.org/events/2018/vidyadayini.pdf',
    },
    bengali: l('At Saraswati Puja, some families arrange books and pens near the altar and offer kul, the Indian jujube.','सरस्वती पूजा पर कुछ परिवार वेदी के पास किताबें और कलम रखते हैं और बेर चढ़ाते हैं।','অনেক বাড়িতে সরস্বতী পুজোয় ঠাকুরের পাশে বই আর কলম রাখা হয় এবং কুল নিবেদন করা হয়।'),
    north: l('For Basant Panchami, some households choose yellow flowers and saffron-coloured sweets.','बसंत पंचमी पर कुछ परिवार पीले फूल और केसरिया मिठाई चढ़ाते हैं।','বসন্ত পঞ্চমীতে কিছু পরিবারে হলুদ ফুল আর কেশর রঙের মিষ্টি দেওয়া হয়।'),
  },
  shiva: {
    name: l('Shiva Puja','शिव पूजा','শিব পুজো'),
    alias: ['shiva','shivpuja','shivratri','mahadev','शिव','महादेव','শিব','মহাদেব','சிவன்','ശിവൻ','ಶಿವ','శివ','ଶିବ'],
    art:'kalash', shloka:'om-namah-shivaya',
    offering:l('Offer water and bilva leaves to Shiva if customary. Ask your family which form of Shiva they worship.',
      'रीति हो तो शिव को जल और बेलपत्र चढ़ाएँ। परिवार से पूछें कि वे शिव के किस स्वरूप की पूजा करते हैं।',
      'রীতি থাকলে শিবকে জল ও বেলপাতা দিন। বাড়িতে শিবের কোন রূপের পুজো হয় জেনে নিন।'),
  },
  rama: {
    name: l('Rama Puja','राम पूजा','রাম পুজো'),
    alias: ['rama','rampuja','ramnavami','राम','রাম','ராமர்','രാമൻ','ರಾಮ','రామ','ରାମ'],
    art:'book', shloka:'rama',
    offering:l('Place flowers before Rama. Read a favourite passage from the Ramayana or sing a bhajan together.',
      'राम को फूल अर्पित करें। रामायण का कोई प्रिय अंश पढ़ें या साथ मिलकर भजन गाएँ।',
      'রামকে ফুল দিন। রামায়ণের প্রিয় অংশ পড়ুন অথবা সবাই মিলে ভজন গান।'),
  },
  krishna: {
    name: l('Krishna Puja','कृष्ण पूजा','কৃষ্ণ পুজো'),
    alias: ['krishna','kanha','gopal','janmashtami','कृष्ण','जन्माष्टमी','কৃষ্ণ','জন্মাষ্টমী','கிருஷ்ண','கண்ணன்','കൃഷ്ണ','ಕೃಷ್ಣ','కృష్ణ','କୃଷ୍ଣ'],
    art:'lotus', shloka:'gita-2-47',
    offering:l('Share a story of Krishna’s childhood. Some families offer butter and rock sugar to Bala Krishna.',
      'कृष्ण के बचपन की एक कथा सुनाएँ। कुछ परिवार बाल कृष्ण को माखन और मिश्री चढ़ाते हैं।',
      'কৃষ্ণের বাল্যলীলার গল্প বলুন। কিছু পরিবারে বালক কৃষ্ণকে মাখন ও মিছরি দেওয়া হয়।'),
  },
  durga: {
    name: l('Durga Puja','दुर्गा पूजा','দুর্গা পুজো'),
    alias: ['durga','durgapujo','navratri','navaratri','दुर्गा','নবরাত্রি','দুর্গা','துர்க்கை','ദുർഗ','ದುರ್ಗಾ','దుర్గ','ଦୁର୍ଗା'],
    art:'bell', shloka:'sarva-mangala',
    offering:l('Offer flowers to Durga with a prayer. If joining a group pushpanjali, confirm the time and follow the leader.',
      'दुर्गा को प्रार्थना के साथ फूल चढ़ाएँ। सामूहिक पुष्पांजलि का समय पता करें और वहाँ के निर्देश मानें।',
      'দুর্গাকে প্রার্থনার সঙ্গে ফুল দিন। সমবেত পুষ্পাঞ্জলিতে যোগ দিলে সময় জেনে যিনি পরিচালনা করেন তাঁর নির্দেশ মানুন।'),
  },
  hanuman: {
    name: l('Hanuman Puja','हनुमान पूजा','হনুমান পুজো'),
    alias: ['hanuman','bajrangbali','anjaneya','हनुमान','बजरंगबली','হনুমান','அனுமன்','ഹനുമാൻ','ಹನುಮಂತ','హనుమంత','ହନୁମାନ'],
    art:'diya', shloka:null,
    offering:l('Offer flowers in gratitude to Hanuman. Read the Hanuman Chalisa if your family does so, or sing a bhajan.',
      'कृतज्ञता के साथ हनुमान जी को फूल चढ़ाएँ। घर की रीति हो तो हनुमान चालीसा पढ़ें या भजन गाएँ।',
      'কৃতজ্ঞতা জানিয়ে হনুমানকে ফুল দিন। বাড়ির রীতি হলে হনুমান চালিসা পাঠ করুন বা ভজন গান।'),
  },
  jagannath: {
    name: l('Jagannath Puja','जगन्नाथ पूजा','জগন্নাথ পুজো'),
    alias: ['jagannath','jagannat','jagannatha','rathyatra','rathayatra','जगन्नाथ','জগন্নাথ','ଜଗନ୍ନାଥ'],
    art:'temple', shloka:null,
    offering:l('Remember Jagannath, Balabhadra and Subhadra. Offer flowers and sing a song your family knows.',
      'जगन्नाथ, बलभद्र और सुभद्रा का स्मरण करें। फूल अर्पित करें और परिवार का परिचित भजन गाएँ।',
      'জগন্নাথ, বলভদ্র ও সুভদ্রাকে স্মরণ করুন। ফুল দিন ও পরিবারের চেনা কোনও ভজন গান।'),
  },
  vishnu: {
    name: l('Vishnu Puja','विष्णु पूजा','বিষ্ণু পুজো'),
    alias: ['vishnu','visnu','bishnu','विष्णु','বিষ্ণু','விஷ்ணு','വിഷ്ണു','ವಿಷ್ಣು','విష్ణు','ବିଷ୍ଣୁ'],
    art:'lotus', shloka:'shantakaram',
    offering:l('Offer flowers and tulsi to Vishnu if customary. For an Ekadashi observance, check the food and timing with your family before preparing prasad.',
      'परंपरा हो तो विष्णु को फूल और तुलसी चढ़ाएँ। एकादशी व्रत में प्रसाद बनाने से पहले परिवार से भोजन और समय के नियम पूछें।',
      'রীতি থাকলে বিষ্ণুকে ফুল ও তুলসী দিন। একাদশীর ব্রতে প্রসাদ তৈরির আগে খাবার ও সময়ের নিয়ম পরিবারের সঙ্গে মিলিয়ে নিন।'),
  },
  surya: {
    name: l('Surya Puja','सूर्य पूजा','সূর্য পুজো'),
    alias: ['surya','surjapuja','suryapuja','सूर्य','সূর্য','சூரிய','സൂര്യ','ಸೂರ್ಯ','సూర్య','ସୂର୍ଯ୍ୟ'],
    art:'kalash', shloka:'gayatri',
    offering:l('If customary, offer water to Surya from a small vessel and give thanks for daylight. For Chhath, follow your family’s full observance separately.',
      'रीति हो तो छोटे पात्र से सूर्य को जल अर्पित कर दिन के प्रकाश के लिए आभार जताएँ। छठ का पूरा विधान परिवार से अलग से जानें।',
      'রীতি থাকলে ছোট পাত্র থেকে সূর্যকে জল দিন ও দিনের আলোর জন্য কৃতজ্ঞতা জানান। ছটের সম্পূর্ণ পদ্ধতি আলাদাভাবে পরিবারের কাছ থেকে জেনে নিন।'),
  },
}

export type Puja = keyof typeof pujas
export const keys = Object.keys(pujas) as Puja[]
export const normalize = (text: string) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\d]/gu,'')
const searchNames = keys.map(key => {
  const names = Object.values(pujas[key].name)
  const full = new Set(names.map(normalize))
  // Most languages put a separate word for Puja after the deity's name.
  // Retain multi-word names and allow short names as an exact query.
  const bare = names.filter(name=>name.includes(' ')).map(name=>name.slice(0,name.lastIndexOf(' ')))
  const terms = new Set([...pujas[key].alias,...bare].map(normalize))
  return {key, full, terms:[...terms, ...full]}
})

export function matching(text: string) {
  const query = normalize(text)
  if (!query) return []
  // A localized button must round-trip even when a short name occurs inside another word.
  const exact = searchNames.filter(row=>row.full.has(query))
  if (exact.length) return exact.map(row=>row.key)
  return searchNames.filter(row=>row.terms.some(term=>query===term || term.length>=3 && query.includes(term))).map(row=>row.key)
}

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
const quantityFormats = new Map<Lang,Intl.NumberFormat>()
const item = (category: Category, id: string, name: Local, amount: number, unit: keyof typeof units, price: number): Item => {
  const format = (lang: Lang) => {
    const formatter=quantityFormats.get(lang) ?? new Intl.NumberFormat(lang)
    quantityFormats.set(lang,formatter)
    return [formatter.format(amount), units[unit][lang]].join(' ').trim()
  }
  return {id, category, name, quantity:allLanguages(format), price: Math.ceil(price)}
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
  shiva: [item('optional','bilva',l('Bilva leaves','बेलपत्र','বেলপাতা'),1,'bundle',20)],
  rama: [item('optional','ramayana',l('Ramayana','रामायण','রামায়ণ'),1,'each',0)],
  krishna: [
    item('optional','butter',l('Butter','माखन','মাখন'),50,'g',35),
    item('optional','mishri',l('Rock sugar','मिश्री','মিছরি'),50,'g',10),
  ],
  durga: [item('optional','hibiscus',l('Red hibiscus','लाल गुड़हल','লাল জবা'),1,'bundle',35)],
  hanuman: [item('optional','chalisa',l('Hanuman Chalisa','हनुमान चालीसा','হনুমান চালিসা'),1,'each',0)],
  jagannath: [item('optional','bhajan',l('Bhajan book','भजन की पुस्तक','ভজনের বই'),1,'each',0)],
  vishnu: [item('optional','tulsi',l('Tulsi leaves','तुलसी के पत्ते','তুলসীপাতা'),10,'each',10)],
  surya: [item('optional','vessel',l('Small water vessel','छोटा जलपात्र','ছোট জলপাত্র'),1,'each',75)],
} satisfies Record<Puja,Item[]>

export function offeringSupplies(puja:Puja) {
  const specific = puja==='satyanarayana' ? ['tulsi'] : extra[puja].map(i=>i.id)
  return ['flowers','garland',...specific]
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

// These are optional starting points for a household. Neither the language
// preference nor a location determines which practices a family follows.
const regionNotes = {
  bengali:l('If you draw alpana at home, leave space for it near the altar.',
    'घर में अल्पना बनाते हों तो वेदी के पास जगह रखें।','বাড়িতে আলপনা দেওয়ার রীতি থাকলে বেদির কাছে জায়গা রাখুন।'),
  north:l('Choose a bhajan or aarti your household sings and have the words ready.',
    'घर में गाया जाने वाला भजन या आरती चुनें और उसके बोल तैयार रखें।','বাড়িতে যে ভজন বা আরতি গান তার কথা কাছে রাখুন।'),
  assamese:l('For a shared naam, choose a familiar verse and agree who will lead the singing.',
    'मिलकर नाम गाने के लिए परिचित पद चुनें और तय करें कि गायन कौन शुरू करेगा।','একসঙ্গে নামগানের জন্য চেনা পদ বেছে নিন ও কে শুরু করবেন ঠিক করুন।'),
  odia:l('If your household makes a jhoti, set out rice paste and choose a place for the design.',
    'घर में झोटी बनती हो तो चावल का घोल रखें और आकृति बनाने की जगह चुनें।','বাড়িতে ঝোটি আঁকা হলে চালের গোলা রাখুন এবং আঁকার স্থান ঠিক করুন।'),
  marathi:l('Choose a Marathi aarti your family sings. Keep the words handy for guests.',
    'परिवार की परिचित मराठी आरती चुनें। मेहमानों के लिए बोल पास रखें।','পরিবারের পরিচিত মরাঠি আরতি বেছে নিন। অতিথিদের জন্য কথা লিখে রাখুন।'),
  gujarati:l('If your family decorates the entrance with a toran, put it up before guests arrive.',
    'घर में तोरण लगाने की रीति हो तो अतिथियों के आने से पहले द्वार सजाएँ।','তোরণ লাগানোর রীতি থাকলে অতিথিরা আসার আগে দরজা সাজান।'),
  tamil:l('If customary, draw a kolam at the entrance before arranging the offerings.',
    'रीति हो तो नैवेद्य सजाने से पहले द्वार पर कोलम बनाएँ।','রীতি থাকলে নৈবেদ্য সাজানোর আগে দরজায় কোলম আঁকুন।'),
  telugu:l('If you make a muggu for the occasion, choose a design and prepare the entrance.',
    'इस अवसर पर मुग्गु बनाते हों तो आकृति चुनें और द्वार तैयार करें।','এই অনুষ্ঠানে মুগ্গু আঁকলে নকশা বেছে নিয়ে দরজার জায়গা তৈরি করুন।'),
  kannada:l('Set aside flowers for a rangoli if you make one. Keep the flowers to be offered separately.',
    'रंगोली बनाते हों तो उसके फूल अलग रखें। पूजा के लिए फूल अलग निकालें।','রঙ্গোলি বানালে তার জন্য ফুল তুলে রাখুন। নিবেদনের ফুল আলাদা রাখুন।'),
  malayali:l('If your family uses a nilavilakku, prepare the brass lamp and a stable place for it.',
    'घर में निलविलक्कु जलाते हों तो पीतल का दीपक और उसके लिए स्थिर स्थान तैयार रखें।','বাড়িতে নিলভিলাক্কু জ্বালালে পিতলের প্রদীপ ও বসানোর স্থির জায়গা তৈরি রাখুন।'),
  punjabi:l('For a family gathering, choose a Punjabi bhajan and decide who will lead the singing.',
    'परिवार के साथ गाने के लिए पंजाबी भजन चुनें और तय करें कि कौन शुरू करेगा।','পরিবারের সঙ্গে গাইতে একটি পাঞ্জাবি ভজন বেছে নিন ও কে শুরু করবেন ঠিক করুন।'),
  family:l('Choose a prayer and offering with your family. Add any special supplies to your shopping list.',
    'परिवार के साथ प्रार्थना और भोग चुनें। अपनी विशेष सामग्री खरीदारी सूची में जोड़ें।','পরিবারের সঙ্গে প্রার্থনা ও ভোগ বেছে নিন। বিশেষ সামগ্রী কেনাকাটার তালিকায় যোগ করুন।'),
} satisfies Record<Region,Local>

export function regionalNote(puja: Puja, region: Region): Local {
  const entry = pujas[puja]
  if ('bengali' in entry && (region==='bengali' || region==='north')) return entry[region]
  return regionNotes[region]
}

export function regionalItems(puja: Puja, region: Region): Item[] {
  if ((puja==='lakshmi'||puja==='saraswati') && (region==='bengali'||region==='north')) return [regional[puja][region]]
  if (region==='odia') return [item('regional','jhoti',l('Rice paste for jhoti','झोटी के लिए चावल का घोल','ঝোটির চালের গোলা'),100,'ml',15)]
  if (region==='gujarati') return [item('regional','toran',l('Toran','तोरण','তোরণ'),1,'each',70)]
  if (region==='tamil'||region==='telugu') return [item('regional','rice-powder',l('Rice flour for decoration','सजावट के लिए चावल का आटा','সাজানোর চালের গুঁড়ো'),100,'g',10)]
  if (region==='kannada') return [item('regional','rangoli',l('Rangoli flowers','रंगोली के फूल','রঙ্গোলির ফুল'),1,'bundle',50)]
  return []
}

// The regional sweet is a serving suggestion, never a mandatory ritual item.
const sweets = {
  bengali:l('Sandesh','संदेश','সন্দেশ'),
  north:l('Laddoo','लड्डू','লাড্ডু'),
  assamese:l('Pitha','पीठा','পিঠা'),
  odia:l('Khaja','खाजा','খাজা'),
  marathi:l('Modak','मोदक','মোদক'),
  gujarati:l('Peda','पेड़ा','পেড়া'),
  tamil:l('Kozhukattai','कोझुकट्टै','কোঝুকাট্টাই'),
  telugu:l('Kajjikayalu','कज्जिकायालु','কাজ্জিকায়ালু'),
  kannada:l('Obbattu','ओब्बट्टु','ওব্বট্টু'),
  malayali:l('Unniyappam','उन्नियप्पम','উন্নিয়াপ্পম'),
  punjabi:l('Sesame laddoo','तिल का लड्डू','তিলের নাড়ু'),
}
const fruit = l('fruit','फल','ফল')

// Portions are small household estimates, independent of formal ritual measures.
export function recipe({puja,region,people:n}: Plan) {
  const milk = (ml: number) => item('recipe','milk',l('Pasteurised milk','पाश्चुरीकृत दूध','পাস্তুরিত দুধ'),ml*n,'ml',ml*n*.065)
  const sugar = item('recipe','sugar',l('Sugar','चीनी','চিনি'),15*n,'g',n)
  const gur = item('recipe','jaggery',l('Jaggery','गुड़','গুড়'),12*n,'g',1.2*n)
  const bn = region === 'bengali'
  if (region==='family') return {
    title:l('Fruit plate','फलों की थाली','ফলের থালা'),
    ingredients:[item('recipe','banana',l('Bananas','केले','কলা'),n,'each',6*n)],
    steps:[
      l('Wash and dry the fruit.','फल धोकर सुखा लें।','ফল ধুয়ে শুকিয়ে নিন।'),
      l('Arrange one portion per person. Add the other offerings your family chooses.',
        'हर व्यक्ति के लिए एक हिस्सा रखें। परिवार के चुने हुए अन्य भोग भी सजाएँ।','প্রত্যেকের জন্য এক ভাগ সাজান। পরিবারের পছন্দের অন্য নৈবেদ্যও রাখুন।'),
    ]
  }
  if (puja==='rama' && (region==='tamil'||region==='telugu'||region==='kannada'||region==='malayali')) return {
    title:l('Panakam','पानकम','পানকম'),
    ingredients:[
      item('recipe','drinking',l('Drinking water','पीने का पानी','পানীয় জল'),120*n,'ml',0), gur,
      item('recipe','lemon',l('Lemon','नींबू','লেবু'),Math.ceil(n/4),'each',Math.ceil(n/4)*6),
      item('recipe','cardamom',l('Cardamom','इलायची','এলাচ'),Math.ceil(n/2),'each',Math.ceil(n/2)*2),
    ],
    steps:[
      l('Dissolve the jaggery in drinking water and strain.','पीने के पानी में गुड़ घोलकर छान लें।','পানীয় জলে গুড় গুলে ছেঁকে নিন।'),
      l('Stir in crushed cardamom and lemon juice to taste. Serve in small cups.',
        'कुटी इलायची और स्वादानुसार नींबू का रस मिलाएँ। छोटे प्यालों में परोसें।','থেঁতো এলাচ আর স্বাদমতো লেবুর রস মিশিয়ে ছোট কাপে দিন।'),
    ]
  }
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
  if (puja==='satyanarayana' && region==='north') return {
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
  if (!(puja==='lakshmi'||puja==='saraswati') || !(bn||region==='north')) {
    const sweet = sweets[region]
    return {
      title:allLanguages(lang => sweet[lang] + (lang==='hi'?' और ':lang==='bn'?' ও ':' & ') + fruit[lang]),
      ingredients:[item('recipe','sweet',sweet,n,'each',20*n),item('recipe','banana',l('Bananas','केले','কলা'),n,'each',6*n)],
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
  const local = regionalItems(puja,region)
  return [...common, ...extra[puja], ...local, ...recipe(plan).ingredients, ...plan.custom.map(({id, name, quantity}): Item =>
    ({id, name:allLanguages(()=>name), quantity:allLanguages(()=>quantity), price:0, category:'optional'}))]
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
