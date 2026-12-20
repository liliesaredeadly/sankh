import type { Lang } from '../shared'
import type { Puja } from '../planner/model.ts'
import type { City } from './locations.ts'
import { localized as copy } from '../i18n.ts'

// Only curated observances are shown. The Panchang supplies the dates separately.
type Copy = Record<Lang, string>
export type Category = City | 'vrat' | 'shared'
export type Observance = {
  title: Copy
  subtitle: Copy
  category: Category
  detail: Copy
  task: Copy
  art: 'lotus' | 'kalash' | 'book' | 'diya'
  puja?: Puja
  also?: City[]
  aliases?: string
}

const harvest = copy('Harvest festival', 'फसल का पर्व', 'ফসলের উৎসব')
const spring = copy('Spring festival', 'वसंत उत्सव', 'বসন্ত উৎসব')
const family = copy('Family celebration', 'पारिवारिक पर्व', 'পারিবারিক উৎসব')
const devotion = copy('Prayer & devotion', 'पूजा और भक्ति', 'পূজা ও ভক্তি')

export const catalog: Record<string, Observance> = {
  pongal: {
    category:'tamil', art:'kalash', subtitle:harvest, puja:'surya',
    title:copy('Pongal','पोंगल','পোঙ্গল'),
    detail:copy('Many Tamil families cook new rice and thank the Sun for the harvest.','कई तमिल परिवार नई फसल का चावल पकाकर सूर्य के प्रति आभार प्रकट करते हैं।','অনেক তামিল পরিবার নতুন চাল রান্না করে সূর্যকে ধন্যবাদ জানান।'),
    task:copy('Set aside rice and a pot for pongal','पोंगल के लिए चावल और बर्तन रखें','পোঙ্গলের জন্য চাল আর হাঁড়ি রাখুন'),
  },
  magh_bihu: {
    category:'assamese', art:'diya', subtitle:harvest, aliases:'bhogali bihu',
    title:copy('Magh Bihu','माघ बिहू','মাঘ বিহু'),
    detail:copy('In Assam, neighbours share a harvest meal, often with pitha and other rice treats.','असम में परिवार और पड़ोसी मिलकर फसल का पर्व मनाते हैं और पीठा बाँटते हैं।','অসমে পরিবার ও প্রতিবেশীরা পিঠা ও নানা পদ ভাগ করে ফসলের উৎসব পালন করেন।'),
    task:copy('Plan the shared meal','सामूहिक भोज की योजना बनाएँ','সবার খাবারের পরিকল্পনা করুন'),
  },
  uttarayan: {
    category:'gujarati', art:'diya', subtitle:harvest, puja:'surya',
    title:copy('Uttarayan','उत्तरायण','উত্তরায়ণ'),
    detail:copy('In Gujarat, many families mark Uttarayan with kites and sesame sweets.','गुजरात में कई परिवार पतंग और तिल की मिठाइयों के साथ उत्तरायण मनाते हैं।','গুজরাটে অনেকে ঘুড়ি আর তিলের মিষ্টি দিয়ে উত্তরায়ণ পালন করেন।'),
    task:copy('Arrange sesame sweets to share','तिल की मिठाई बाँटने का प्रबंध करें','তিলের মিষ্টি ভাগ করে দেওয়ার ব্যবস্থা করুন'),
  },
  ugadi: {
    category:'telugu', also:['kannada'], art:'kalash', subtitle:spring, aliases:'yugadi',
    title:copy('Ugadi','उगादि','উগাদি'),
    detail:copy('Telugu and Kannada families welcome the new year. Some prepare dishes combining bitter and sweet flavours.','तेलुगु और कन्नड़ परिवार नववर्ष का स्वागत करते हैं। कुछ घरों में कड़वे और मीठे स्वादों का व्यंजन बनता है।','তেলুগু ও কন্নড় পরিবারে নববর্ষে অনেকে তেতো ও মিষ্টি স্বাদের পদ বানান।'),
    task:copy('Choose the new year dish with your family','परिवार के साथ नववर्ष का व्यंजन चुनें','সপরিবারে নববর্ষের পদ ঠিক করুন'),
  },
  gudi_padwa: {
    category:'marathi', art:'kalash', subtitle:spring,
    title:copy('Gudi Padwa','गुड़ी पड़वा','গুড়ি পাড়ওয়া'),
    detail:copy('Many Maharashtrian families raise a decorated gudi to welcome the new year.','महाराष्ट्र में कई परिवार सजी हुई गुड़ी लगाकर नए साल का स्वागत करते हैं।','মহারাষ্ট্রে অনেকে সাজানো গুড়ি তুলে নতুন বছরকে স্বাগত জানান।'),
    task:copy('Gather cloth and flowers for the gudi','गुड़ी के लिए कपड़ा और फूल रखें','গুড়ির জন্য কাপড় ও ফুল রাখুন'),
  },
  vishu: {
    category:'malayali', art:'diya', subtitle:spring, puja:'krishna',
    title:copy('Vishu','विषु','বিষু'),
    detail:copy('Many Kerala homes arrange a Vishukkani with fruit, flowers and a lamp to see on waking.','केरल में कई परिवार सुबह दर्शन के लिए फल, फूल और दीपक से विषुक्कणि सजाते हैं।','কেরলে অনেকে সকালে দেখার জন্য ফল, ফুল ও প্রদীপ দিয়ে বিষুক্কানি সাজান।'),
    task:copy('Plan the Vishukkani arrangement','विषुक्कणि की सजावट तय करें','বিষুক্কানির সাজ ঠিক করুন'),
  },
  baisakhi: {
    category:'punjabi', art:'lotus', subtitle:harvest, aliases:'baisakhi',
    title:copy('Vaisakhi','बैसाखी','বৈশাখী'),
    detail:copy('Punjab celebrates the harvest. Sikh communities also commemorate the founding of the Khalsa.','पंजाब में यह फसल का पर्व है। सिख समुदाय खालसा की स्थापना भी याद करता है।','পাঞ্জাবে এটি ফসলের উৎসব। শিখ সম্প্রদায় খালসা প্রতিষ্ঠাও স্মরণ করেন।'),
    task:copy('Check the community gathering time','सामुदायिक कार्यक्रम का समय देखें','স্থানীয় অনুষ্ঠানের সময় দেখুন'),
  },
  hanuman_jayanti: {
    category:'shared', art:'book', subtitle:devotion, puja:'hanuman',
    title:copy('Hanuman Jayanti','हनुमान जयंती','হনুমান জয়ন্তী'),
    detail:copy('Devotees honour Hanuman with prayer and readings. Regional dates vary.','भक्त प्रार्थना और पाठ से हनुमान की पूजा करते हैं। क्षेत्र के अनुसार तिथि बदलती है।','ভক্তরা পাঠ ও প্রার্থনা করে হনুমানকে স্মরণ করেন। অঞ্চলভেদে তারিখ আলাদা হয়।'),
    task:copy('Choose a reading for Hanuman','हनुमान के लिए पाठ चुनें','হনুমানের জন্য পাঠ বেছে নিন'),
  },
  onam: {
    category:'malayali', art:'lotus', subtitle:harvest, aliases:'thiruvonam',
    title:copy('Onam','ओणम','ওনাম'),
    detail:copy('Flower patterns called pookalam and a shared sadya meal are common parts of Onam in Kerala.','केरल में ओणम पर फूलों की पूकलम और सद्या भोज की परंपरा है।','কেরলে ওনামে ফুলের পুক্কালম আর সবার সঙ্গে সাদ্য ভোজের চল আছে।'),
    task:copy('Arrange flowers for the pookalam','पूकलम के लिए फूल जुटाएँ','পুক্কালমের ফুল জোগাড় করুন'),
  },
  raja_sankranti: {
    category:'odia', art:'lotus', subtitle:family,
    title:copy('Raja Sankranti','रज संक्रांति','রজ সংক্রান্তি'),
    detail:copy('In Odisha, Raja marks a seasonal pause in farm work. Swings and poda pitha are familiar parts of the festival.','ओडिशा में रज पर खेती के काम में विराम होता है। झूले और पोड़ पीठा इस पर्व से जुड़े हैं।','ওড়িশায় রজ উৎসবে চাষের কাজে বিরতি থাকে। দোলনা আর পোড় পিঠা এই উৎসবের অঙ্গ।'),
    task:copy('Plan a family gathering','परिवार के मिलन का समय तय करें','পারিবারিক মিলনের সময় ঠিক করুন'),
  },
  smarta_ekadashi: {
    puja:'vishnu',
    category: 'vrat', art: 'lotus',
    title: copy('Ekadashi', 'एकादशी', 'একাদশী'),
    subtitle: copy('Vishnu · Smarta vrat', 'विष्णु · स्मार्त व्रत', 'বিষ্ণু · স্মার্ত ব্রত'),
    detail: copy(
      'Many families dedicate the eleventh lunar day to Vishnu. The date shown follows the Smarta tradition. Vaishnava observance can fall on another day.',
      'कई परिवार चंद्र पक्ष की ग्यारहवीं तिथि को विष्णु की पूजा करते हैं। यहाँ स्मार्त तिथि दी गई है। वैष्णव एकादशी अलग दिन हो सकती है।',
      'অনেক পরিবার প্রতি পক্ষের একাদশ তিথিতে বিষ্ণুর পূজা করেন। এখানে স্মার্ত মতে তারিখ দেওয়া হয়েছে। বৈষ্ণব একাদশী অন্য দিন হতে পারে।'
    ),
    task: copy('Check the observance and parana times in your tradition', 'अपने मत के अनुसार व्रत और पारण का समय जाँचें', 'আপনার রীতি অনুযায়ী ব্রত ও পারণের সময় দেখে নিন'),
  },
  pradosha: {
    puja:'shiva',
    category: 'vrat', art: 'diya',
    title: copy('Pradosh Vrat', 'प्रदोष व्रत', 'প্রদোষ ব্রত'),
    subtitle: copy('Shiva · Evening worship', 'शिव · संध्या पूजा', 'শিব · সন্ধ্যাপূজা'),
    detail: copy(
      'Devotees remember Shiva at twilight around Trayodashi, the thirteenth lunar day. Some join evening worship at a temple.',
      'त्रयोदशी के आसपास संध्या के समय भक्त शिव का स्मरण करते हैं। कुछ लोग मंदिर में संध्या पूजा में भाग लेते हैं।',
      'ত্রয়োদশী তিথিতে গোধূলিবেলায় ভক্তরা শিবকে স্মরণ করেন। কেউ কেউ মন্দিরের সন্ধ্যাপূজায় যোগ দেন।'
    ),
    task: copy('Look up the local evening puja time', 'स्थानीय संध्या पूजा का समय पता करें', 'স্থানীয় সন্ধ্যাপূজার সময় জেনে নিন'),
  },
  sankashti_chaturthi: {
    category: 'vrat', art: 'kalash', puja: 'ganesh',
    title: copy('Sankashti Chaturthi', 'संकष्टी चतुर्थी', 'সঙ্কষ্টী চতুর্থী'),
    subtitle: copy('Ganesha · Monthly vrat', 'गणेश · मासिक व्रत', 'গণেশ · মাসিক ব্রত'),
    detail: copy(
      'This monthly observance honours Ganesha during the waning moon. Many households time their prayers around moonrise.',
      'कृष्ण पक्ष की इस मासिक तिथि पर गणेश की पूजा होती है। कई घरों में चंद्रोदय के समय प्रार्थना की जाती है।',
      'প্রতি মাসের কৃষ্ণপক্ষের এই তিথিতে গণেশের পূজা হয়। অনেক বাড়িতে চন্দ্রোদয়ের সময় প্রার্থনা করা হয়।'
    ),
    task: copy('Check moonrise for your town', 'अपने शहर में चंद्रोदय का समय देखें', 'আপনার শহরে চন্দ্রোদয়ের সময় দেখে নিন'),
  },
  lohri: {
    also:['punjabi'],
    category: 'north', art: 'diya', subtitle: harvest,
    title: copy('Lohri', 'लोहड़ी', 'লোহরি'),
    detail: copy(
      'In Punjab and neighbouring areas, families welcome the harvest season with folk songs and a community bonfire.',
      'पंजाब और आसपास के क्षेत्रों में परिवार लोकगीत और सामूहिक अलाव के साथ फसल के मौसम का स्वागत करते हैं।',
      'পঞ্জাব ও আশপাশের অঞ্চলে লোকগান আর আগুন ঘিরে মিলনোৎসবের মাধ্যমে ফসলের মরসুমকে স্বাগত জানানো হয়।'
    ),
    task: copy('Set aside sesame sweets or popcorn to share', 'बाँटने के लिए तिल की मिठाई या मक्के के फुले रखें', 'ভাগ করে খাওয়ার জন্য তিলের মিষ্টি বা ভুট্টার খই রাখুন'),
  },
  makar_sankranti: {
    category: 'shared', art: 'kalash', subtitle: harvest, aliases: 'poush sankranti makara',
    title: copy('Makar Sankranti', 'मकर संक्रांति', 'মকর সংক্রান্তি'),
    detail: copy(
      'The Sun enters Makara. Sesame and jaggery sweets are popular in northern India, while many Bengali homes make pithe for Poush Sankranti.',
      'सूर्य मकर राशि में प्रवेश करते हैं। उत्तर भारत में तिल और गुड़ की मिठाइयाँ लोकप्रिय हैं। कई बंगाली घरों में पौष संक्रांति के लिए पीठा बनता है।',
      'সূর্য মকর রাশিতে প্রবেশ করে। উত্তর ভারতে তিল ও গুড়ের মিষ্টি জনপ্রিয়। বাংলায় অনেক বাড়িতে পৌষ সংক্রান্তিতে পিঠে তৈরি হয়।'
    ),
    task: copy('Choose a seasonal recipe and gather ingredients', 'मौसमी पकवान चुनें और सामग्री जुटाएँ', 'মরসুমি পদ বেছে উপকরণ জোগাড় করুন'),
  },
  vasant_panchami: {
    category: 'bengali', art: 'book', subtitle: spring, puja: 'saraswati', aliases: 'vasant basant panchami',
    title: copy('Saraswati Puja', 'सरस्वती पूजा', 'সরস্বতী পূজা'),
    detail: copy(
      'Vasant Panchami celebrates spring. In Bengal, students and artists often place books or instruments before Saraswati, the goddess of learning.',
      'वसंत पंचमी ऋतु का उत्सव है। बंगाल में विद्यार्थी और कलाकार अक्सर विद्या की देवी सरस्वती के सामने पुस्तकें या वाद्य रखते हैं।',
      'বসন্ত পঞ্চমীতে বসন্তকে স্বাগত জানানো হয়। বাংলায় পড়ুয়া ও শিল্পীরা প্রায়ই বিদ্যার দেবী সরস্বতীর সামনে বই বা বাদ্যযন্ত্র রাখেন।'
    ),
    task: copy('Choose a book or instrument for the puja', 'पूजा के लिए कोई पुस्तक या वाद्य चुनें', 'পূজার জন্য একটি বই বা বাদ্যযন্ত্র বেছে নিন'),
  },
  maha_shivaratri: {
    puja:'shiva',
    category: 'shared', art: 'diya', subtitle: devotion, aliases: 'mahashivratri shivratri',
    title: copy('Maha Shivaratri', 'महाशिवरात्रि', 'মহাশিবরাত্রি'),
    detail: copy(
      'This night is dedicated to Shiva. Some devotees gather for night-long prayers, while others visit a temple or pray at home.',
      'यह रात्रि शिव को समर्पित है। कुछ भक्त रात भर जागरण करते हैं और कुछ मंदिर जाकर या घर पर प्रार्थना करते हैं।',
      'এই রাত্রি শিবকে উৎসর্গ করা হয়। কেউ সারা রাত জেগে প্রার্থনা করেন, কেউ মন্দিরে যান বা বাড়িতে পূজা করেন।'
    ),
    task: copy('Check the temple schedule if visiting at night', 'रात में दर्शन से पहले मंदिर का समय देखें', 'রাতে গেলে মন্দির খোলা থাকার সময় দেখে নিন'),
  },
  holi: {
    category: 'north', art: 'lotus', subtitle: spring,
    title: copy('Holi', 'होली', 'হোলি'),
    detail: copy(
      'People welcome spring with colours, songs and sweets. The local day of colour play can differ between calendars. Check with your community before making plans.',
      'रंगों, गीतों और मिठाइयों के साथ वसंत का स्वागत होता है। अलग पंचांगों में रंग खेलने का दिन अलग हो सकता है। योजना बनाने से पहले स्थानीय तिथि पूछें।',
      'রং, গান আর মিষ্টি দিয়ে বসন্তকে স্বাগত জানানো হয়। পঞ্জিকাভেদে রং খেলার দিন আলাদা হতে পারে। পরিকল্পনার আগে স্থানীয় তারিখ জেনে নিন।'
    ),
    task: copy('Ask guests who would like to play with colours', 'मेहमानों से पूछें कि कौन रंग खेलना चाहता है', 'কারা রং খেলতে চান অতিথিদের জিজ্ঞাসা করুন'),
  },
  pohela_boishakh: {
    category: 'bengali', art: 'kalash', aliases: 'pohela boishakh poila baisakh bengali new year',
    title: copy('Poila Boishakh', 'पोइला बोइशाख', 'পয়লা বৈশাখ'),
    subtitle: copy('Bengali New Year', 'बंगाली नववर्ष', 'বাংলা নববর্ষ'),
    detail: copy(
      'The first day of Baishakh begins the Bengali year. Families exchange greetings, share festive meals and attend cultural programmes.',
      'बैशाख के पहले दिन बंगाली नववर्ष आरंभ होता है। परिवार शुभकामनाएँ देते हैं, साथ में भोजन करते हैं और सांस्कृतिक कार्यक्रमों में जाते हैं।',
      'বৈশাখের প্রথম দিনে বাংলা বছরের শুরু। পরিবার ও বন্ধুরা শুভেচ্ছা বিনিময় করেন, একসঙ্গে খাওয়াদাওয়া করেন আর সাংস্কৃতিক অনুষ্ঠানে যোগ দেন।'
    ),
    task: copy('Plan a New Year meal with family', 'परिवार के साथ नववर्ष के भोजन की योजना बनाएँ', 'পরিবারের সঙ্গে নববর্ষের খাওয়াদাওয়ার আয়োজন করুন'),
  },
  rama_navami: {
    puja:'rama',
    category: 'shared', art: 'book', subtitle: devotion, aliases: 'ram navami',
    title: copy('Rama Navami', 'राम नवमी', 'রামনবমী'),
    detail: copy(
      'This celebration marks the birth of Rama. Reading the Ramayana and singing bhajans are familiar ways to observe the day.',
      'राम जन्मोत्सव पर कई परिवार रामायण का पाठ करते हैं और भजन गाते हैं।',
      'রামের জন্মোৎসবে অনেক পরিবার রামায়ণ পাঠ করেন ও ভজন গান।'
    ),
    task: copy('Select a reading or bhajan', 'पाठ या भजन चुनें', 'পাঠ বা ভজন বেছে নিন'),
  },
  akshaya_tritiya: {
    category: 'shared', art: 'lotus', subtitle: devotion,
    title: copy('Akshaya Tritiya', 'अक्षय तृतीया', 'অক্ষয় তৃতীয়া'),
    detail: copy(
      'Many households mark the day by starting something new or sharing food and gifts with others.',
      'कई परिवार इस दिन नए काम की शुरुआत करते हैं या दूसरों को भोजन और उपहार देते हैं।',
      'অনেক পরিবার এদিন নতুন কাজ শুরু করেন বা অন্যদের খাবার ও উপহার দেন।'
    ),
    task: copy('Choose a way to give within your means', 'अपनी सामर्थ्य के अनुसार दान तय करें', 'সাধ্য অনুযায়ী কী দান করবেন ঠিক করুন'),
  },
  jagannath_rath_yatra: {
    puja:'jagannath', also:['odia'],
    category: 'shared', art: 'kalash', subtitle: devotion, aliases: 'rathyatra ratha jatra',
    title: copy('Jagannath Rath Yatra', 'जगन्नाथ रथ यात्रा', 'জগন্নাথের রথযাত্রা'),
    detail: copy(
      'Celebrated at Puri and in many other towns, this procession honours Jagannath, Balabhadra and Subhadra with decorated chariots.',
      'पुरी और कई अन्य नगरों में जगन्नाथ, बलभद्र और सुभद्रा की सजे हुए रथों पर यात्रा निकलती है।',
      'পুরী ও আরও অনেক শহরে সাজানো রথে জগন্নাথ, বলভদ্র ও সুভদ্রার শোভাযাত্রা হয়।'
    ),
    task: copy('Find a local procession route and meeting point', 'स्थानीय यात्रा का मार्ग और मिलने की जगह तय करें', 'স্থানীয় রথের পথ ও দেখা করার জায়গা দেখে নিন'),
  },
  guru_purnima: {
    category: 'shared', art: 'book', subtitle: devotion,
    title: copy('Guru Purnima', 'गुरु पूर्णिमा', 'গুরু পূর্ণিমা'),
    detail: copy(
      'This full moon is an occasion to express gratitude to teachers and spiritual guides.',
      'इस पूर्णिमा पर शिक्षक और गुरु के प्रति आभार व्यक्त किया जाता है।',
      'এই পূর্ণিমায় শিক্ষক ও আধ্যাত্মিক গুরুর প্রতি কৃতজ্ঞতা জানানো হয়।'
    ),
    task: copy('Write a note to a teacher', 'किसी शिक्षक के लिए आभार संदेश लिखें', 'কোনও শিক্ষককে ধন্যবাদ জানিয়ে লিখুন'),
  },
  raksha_bandhan: {
    category: 'shared', art: 'lotus', subtitle: family, aliases: 'rakhi',
    title: copy('Raksha Bandhan', 'रक्षाबंधन', 'রাখিবন্ধন'),
    detail: copy(
      'Tying a rakhi celebrates bonds of care. Many siblings exchange sweets and small gifts.',
      'राखी बाँधकर स्नेह का बंधन मनाते हैं। कई भाई-बहन मिठाई और उपहार बाँटते हैं।',
      'রাখি বেঁধে স্নেহের বন্ধন উদ্‌যাপন করা হয়। ভাইবোনেরা মিষ্টি ও উপহার বিনিময় করেন।'
    ),
    task: copy('Make or choose a rakhi', 'राखी बनाएँ या चुनें', 'রাখি তৈরি করুন বা বেছে নিন'),
  },
  krishna_janmashtami: {
    puja:'krishna',
    category: 'shared', art: 'book', subtitle: devotion,
    title: copy('Krishna Janmashtami', 'कृष्ण जन्माष्टमी', 'কৃষ্ণ জন্মাষ্টমী'),
    detail: copy(
      'Many families celebrate Krishna’s birth with songs and stories into the night. Temple dates may vary by tradition.',
      'कई परिवार रात तक भजन और कथाओं के साथ कृष्ण जन्मोत्सव मनाते हैं। परंपरा के अनुसार मंदिर की तिथि बदल सकती है।',
      'অনেক পরিবার রাত পর্যন্ত গান ও গল্পে কৃষ্ণের জন্মোৎসব পালন করেন। রীতিভেদে মন্দিরের তারিখ আলাদা হতে পারে।'
    ),
    task: copy('Choose a Krishna story to share', 'सुनाने के लिए कृष्ण की एक कथा चुनें', 'শোনানোর জন্য কৃষ্ণের একটি গল্প বেছে নিন'),
  },
  ganesh_chaturthi: {
    also:['marathi','kannada'],
    category: 'shared', art: 'kalash', subtitle: devotion, puja: 'ganesh', aliases: 'ganesha chaturthi',
    title: copy('Ganesh Chaturthi', 'गणेश चतुर्थी', 'গণেশ চতুর্থী'),
    detail: copy(
      'Devotees welcome Ganesha into homes and community spaces. The length of the celebration varies by household.',
      'भक्त घरों और सार्वजनिक पंडालों में गणेश का स्वागत करते हैं। हर परिवार में उत्सव की अवधि अलग हो सकती है।',
      'ভক্তরা বাড়িতে ও মণ্ডপে গণেশকে বরণ করেন। পরিবারভেদে উৎসবের সময়কাল আলাদা হতে পারে।'
    ),
    task: copy('Decide on the duration and arrangements for the puja', 'पूजा की अवधि और व्यवस्था तय करें', 'কত দিন পূজা হবে ও কী আয়োজন করবেন ঠিক করুন'),
  },
  durga_ashtami: {
    puja:'durga',
    category: 'bengali', art: 'lotus', subtitle: devotion, aliases: 'durgashtami mahastami',
    title: copy('Durga Puja · Ashtami', 'दुर्गा पूजा · अष्टमी', 'দুর্গাপূজা · অষ্টমী'),
    detail: copy(
      'On Mahashtami many Bengali families gather at a puja pandal for pushpanjali, a flower offering to Durga.',
      'महाष्टमी पर कई बंगाली परिवार दुर्गा को पुष्पांजलि अर्पित करने के लिए पूजा पंडाल में मिलते हैं।',
      'মহাষ্টমীতে অনেক বাঙালি পরিবার দেবী দুর্গাকে পুষ্পাঞ্জলি দিতে পূজামণ্ডপে একত্র হন।'
    ),
    task: copy('Ask the pandal organisers for anjali times', 'आयोजकों से पुष्पांजलि का समय पूछें', 'আয়োজকদের থেকে অঞ্জলির সময় জেনে নিন'),
  },
  dussehra: {
    category: 'north', art: 'book', subtitle: family, aliases: 'vijayadashami vijaya dashami',
    title: copy('Dussehra', 'दशहरा', 'দশেরা'),
    detail: copy(
      'In much of North India, Ramlila performances conclude with Rama’s victory over Ravana. Bengal’s Bijoya Dashami may be observed on a different date.',
      'उत्तर भारत में कई जगह रामलीला का समापन रावण पर राम की विजय से होता है। बंगाल में बिजया दशमी की तिथि अलग हो सकती है।',
      'উত্তর ভারতের অনেক জায়গায় রাবণের বিরুদ্ধে রামের জয় দিয়ে রামলীলা শেষ হয়। বাংলার বিজয়া দশমীর তারিখ আলাদা হতে পারে।'
    ),
    task: copy('Check local Ramlila timings', 'स्थानीय रामलीला का समय देखें', 'স্থানীয় রামলীলার সময় জেনে নিন'),
  },
  karva_chauth: {
    category: 'north', art: 'kalash', subtitle: family, aliases: 'karwa chauth',
    title: copy('Karva Chauth', 'करवा चौथ', 'করবা চৌথ'),
    detail: copy(
      'In some North Indian families the vrat includes a gathering to hear the katha and prayers at moonrise.',
      'कुछ उत्तर भारतीय परिवारों में इस व्रत पर मिलकर कथा सुनते हैं और चंद्रोदय के समय प्रार्थना करते हैं।',
      'উত্তর ভারতের কিছু পরিবারে এই ব্রতে একসঙ্গে ব্রতকথা শোনা হয় ও চন্দ্রোদয়ে প্রার্থনা করা হয়।'
    ),
    task: copy('Confirm the katha and moonrise times', 'कथा और चंद्रोदय का समय जाँचें', 'ব্রতকথা ও চন্দ্রোদয়ের সময় দেখে নিন'),
  },
  dhanteras: {
    category: 'north', art: 'diya', subtitle: devotion,
    title: copy('Dhanteras', 'धनतेरस', 'ধনতেরস'),
    detail: copy(
      'This day opens the Diwali celebrations in many northern homes. Families may light lamps and pray for well-being.',
      'कई उत्तर भारतीय घरों में इस दिन दीपावली के उत्सव की शुरुआत होती है। परिवार दीप जलाकर कुशलता की प्रार्थना करते हैं।',
      'উত্তর ভারতের অনেক বাড়িতে এদিন দীপাবলির উৎসব শুরু হয়। পরিবারগুলি প্রদীপ জ্বালিয়ে মঙ্গল কামনা করে।'
    ),
    task: copy('Clean and prepare lamps for the evening', 'शाम के लिए दीये साफ करके रखें', 'সন্ধ্যার জন্য প্রদীপ পরিষ্কার করে রাখুন'),
  },
  diwali: {
    category: 'shared', art: 'diya', puja: 'lakshmi', aliases: 'deepavali dipabali lakshmi puja',
    title: copy('Diwali', 'दीपावली', 'দীপাবলি'),
    subtitle: copy('Festival of lights', 'रोशनी का पर्व', 'আলোর উৎসব'),
    detail: copy(
      'Lamps brighten homes during this festival of lights. Many North Indian families worship Lakshmi. In Bengal, Kali Puja may be observed on a different night.',
      'दीपों से घर सजते हैं। उत्तर भारत में कई परिवार लक्ष्मी पूजा करते हैं। बंगाल में काली पूजा अलग रात को हो सकती है।',
      'আলোর উৎসবে প্রদীপ জ্বালিয়ে ঘর সাজানো হয়। উত্তর ভারতের অনেক পরিবার লক্ষ্মীপূজা করেন। বাংলায় কালীপূজা অন্য রাতেও হতে পারে।'
    ),
    task: copy('Gather diyas, wicks and oil for your home', 'घर के लिए दीये, बत्तियाँ और तेल जुटाएँ', 'বাড়ির জন্য প্রদীপ, সলতে ও তেল জোগাড় করুন'),
  },
  bhai_dooj: {
    category: 'bengali', art: 'kalash', subtitle: family, aliases: 'bhai dooj bhai phota bhai phonta',
    title: copy('Bhai Phonta', 'भाई दूज', 'ভাইফোঁটা'),
    detail: copy(
      'In Bengal sisters often place a mark on their brothers’ foreheads and wish them well. Related celebrations in northern India are known as Bhai Dooj.',
      'बंगाल में बहनें भाइयों के माथे पर फोंटा लगाकर उनके मंगल की कामना करती हैं। उत्तर भारत में ऐसा पर्व भाई दूज कहलाता है।',
      'বাংলায় বোনেরা ভাইয়ের কপালে ফোঁটা দিয়ে মঙ্গল কামনা করেন। উত্তর ভারতে এই ধরনের উৎসব ভাই দুজ নামে পরিচিত।'
    ),
    task: copy('Agree on a time for siblings to meet', 'भाई-बहनों के मिलने का समय तय करें', 'ভাইবোনেরা কখন মিলিত হবেন ঠিক করুন'),
  },
  chhath_sandhya_arghya: {
    puja:'surya',
    category: 'north', art: 'lotus',
    title: copy('Chhath Puja', 'छठ पूजा', 'ছটপূজা'),
    subtitle: copy('Evening arghya', 'संध्या अर्घ्य', 'সন্ধ্যার অর্ঘ্য'),
    detail: copy(
      'During the multi-day Chhath festival, families gather by water to honour the Sun. This date marks the evening offering to the setting Sun.',
      'कई दिनों के छठ पर्व में परिवार जलाशय के किनारे सूर्य की उपासना करते हैं। यहाँ डूबते सूर्य को संध्या अर्घ्य देने की तिथि दी गई है।',
      'কয়েক দিন ধরে চলা ছট উৎসবে পরিবারগুলি জলাশয়ের ধারে সূর্যের উপাসনা করেন। এখানে অস্তগামী সূর্যকে সন্ধ্যার অর্ঘ্য দেওয়ার দিনটি দেখানো হয়েছে।'
    ),
    task: copy('Confirm the gathering place and local arrangements', 'मिलने की जगह और स्थानीय व्यवस्था की पुष्टि करें', 'জমায়েতের স্থান ও স্থানীয় ব্যবস্থা জেনে নিন'),
  },
}

export const checklist = (event: Observance) => [
  copy('Confirm the date and time with a local priest or trusted Panchang', 'स्थानीय पुरोहित या विश्वसनीय पंचांग से तिथि और समय की पुष्टि करें', 'স্থানীয় পুরোহিত বা নির্ভরযোগ্য পঞ্জিকা দেখে তিথি ও সময় নিশ্চিত করুন'),
  event.task,
  event.category === 'vrat'
    ? copy('Set aside time for prayer or a reading', 'प्रार्थना या पाठ के लिए समय रखें', 'প্রার্থনা বা পাঠের জন্য সময় রাখুন')
    : copy('Discuss your family’s customs and divide the preparations', 'परिवार की रीति पर बात करें और तैयारियाँ बाँट लें', 'পরিবারের রীতি নিয়ে কথা বলে প্রস্তুতির কাজ ভাগ করে নিন'),
]
