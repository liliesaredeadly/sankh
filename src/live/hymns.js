// Traditional Sanskrit recitations. The links are reading references. Word breaks,
// short interpretive glosses and transliteration are prepared here for Live.
// Keep each occurrence of a refrain in sequence so the reader can follow a verse.
const consonants = {
  क:'k', ख:'kh', ग:'g', घ:'gh', ङ:'ṅ', च:'c', छ:'ch', ज:'j', झ:'jh', ञ:'ñ',
  ट:'ṭ', ठ:'ṭh', ड:'ḍ', ढ:'ḍh', ण:'ṇ', त:'t', थ:'th', द:'d', ध:'dh', न:'n',
  प:'p', फ:'ph', ब:'b', भ:'bh', म:'m', य:'y', र:'r', ल:'l', व:'v',
  श:'ś', ष:'ṣ', स:'s', ह:'h', ळ:'ḷ',
}
const signs = {
  '्':'', 'ा':'ā', 'ि':'i', 'ी':'ī', 'ु':'u', 'ू':'ū', 'ृ':'ṛ', 'ॄ':'ṝ',
  'े':'e', 'ै':'ai', 'ो':'o', 'ौ':'au',
}
const letters = {
  अ:'a', आ:'ā', इ:'i', ई:'ī', उ:'u', ऊ:'ū', ऋ:'ṛ', ए:'e', ऐ:'ai', ओ:'o', औ:'au',
  'ं':'ṃ', 'ः':'ḥ', 'ऽ':"'", '।':'', '॥':'',
}
// Sanskrit retains inherent 'a' even where a Hindi reading might drop it.
function transliterate(sa) {
  let result = ''
  for (let i = 0; i < sa.length; i++) {
    const ch = sa[i]
    if (consonants[ch]) {
      result += consonants[ch]
      result += sa[i + 1] in signs ? signs[sa[++i]] : 'a'
    } else result += letters[ch] ?? ch
  }
  return result.trim()
}

/** @param {string} sa @param {string} hi @param {string} bn @param {string} en @param {string[]} aliases */
function cue(sa, hi, bn, en, aliases = []) {
  return {sa, roman: transliterate(sa), hi, bn, en, aliases}
}

const shivoham = cue('चिदानन्द रूपः शिवोऽहं शिवोऽहम् ॥',
  'चेतना और आनंद मेरा स्वरूप है। मैं शिव हूँ, मैं शिव हूँ।',
  'চেতনা আর আনন্দই আমার স্বরূপ। আমি শিব, আমি শিব।',
  'My nature is awareness and joy. I am Shiva, I am Shiva.',
  ['chidananda roopah shivoham shivoham', 'चिदानंद रूप शिवोहम शिवोहम', 'চিদানন্দ রূপঃ শিবোহং শিবোহম্'])

const nirvana = {
  id: 'nirvana-shatkam',
  title: 'Nirvana Shatkam',
  deity: 'Shiva',
  tradition: 'smarta',
  source: 'https://www.chinmaya-riogrande.org/Nirvanashatkam.pdf',
  sourceName: 'Chinmaya Mission Rio Grande · Nirvanashatkam',
  note: 'Six verses of Advaita contemplation. Each returns to Shivoham. The final verse follows the samatvam reading.',
  aliases: ['Atma Shatkam', 'Nirvanashatkam', 'Nirvana Shatakam', 'Shivoham', 'Chidananda Rupah', 'Mano Buddhyahankara', 'निर्वाणषट्कम्', 'निर्वाण षट्कम', 'आत्मषट्कम्', 'शिवोहम', 'নির্বাণ ষট্কম্', 'আত্মষট্কম্', 'শিবোহম্'],
  lines: [
    cue('मनो बुद्ध्यहङ्कार चित्तानि नाहं', 'मैं मन, बुद्धि, अहंकार या चित्त नहीं हूँ।', 'আমি মন, বুদ্ধি, অহংকার বা চিত্ত নই।', 'Mind, discernment, ego and memory do not define me.', ['mano buddhi ahankara chittani naham']),
    cue('न च श्रोत्र जिह्वे न च घ्राण नेत्रे ।', 'मैं कान, जीभ, नाक या आँख नहीं हूँ।', 'আমি কান, জিহ্বা, নাক বা চোখ নই।', 'I am neither ear nor tongue, nose nor eye.'),
    cue('न च व्योम भूमिर्न तेजो न वायुः', 'मैं आकाश, धरती, अग्नि या वायु नहीं हूँ।', 'আমি আকাশ, মাটি, আগুন বা বাতাস নই।', 'Space, earth, fire and wind are not my self.'),
    shivoham,

    cue('न च प्राण संज्ञो न वै पञ्च वायुः', 'मैं प्राण या पाँच प्राणवायु नहीं हूँ।', 'আমি প্রাণ বা পঞ্চবায়ু নই।', 'I am neither the life force nor its five currents.'),
    cue('न वा सप्त धातुर्न वा पञ्च कोशः ।', 'मैं शरीर की सात धातुएँ या पाँच कोश नहीं हूँ।', 'আমি দেহের সপ্তধাতু বা পঞ্চকোষ নই।', 'I am neither the seven bodily tissues nor the five sheaths.'),
    cue('न वाक् पाणि पादं न चोपस्थ पायुः', 'मैं वाणी, हाथ, पैर, जनन या मलत्याग के अंग नहीं हूँ।', 'আমি বাক্‌, হাত, পা, জনন বা মলত্যাগের অঙ্গ নই।', 'I am beyond speech, hands, feet and the organs of procreation and elimination.'),
    shivoham,

    cue('न मे द्वेष रागौ न मे लोभ मोहौ', 'मुझमें न द्वेष है, न लगाव, न लोभ, न मोह।', 'আমার বিদ্বেষ, আসক্তি, লোভ বা মোহ নেই।', 'Aversion, attachment, greed and delusion have no hold on me.'),
    cue('मदो नैव मे नैव मात्सर्य भावः ।', 'मुझमें न अभिमान है, न ईर्ष्या।', 'আমার অহংকার বা ঈর্ষা নেই।', 'Pride and envy have no place in me.'),
    cue('न धर्मो न चार्थो न कामो न मोक्षः', 'मैं धर्म, अर्थ, काम और मोक्ष से परे हूँ।', 'আমি ধর্ম, অর্থ, কাম ও মোক্ষের ঊর্ধ্বে।', 'I transcend the four aims of duty, wealth, desire and liberation.'),
    shivoham,

    cue('न पुण्यं न पापं न सौख्यं न दुःखं', 'मैं पुण्य, पाप, सुख और दुख से परे हूँ।', 'আমি পাপপুণ্য আর সুখদুঃখের ঊর্ধ্বে।', 'I am beyond merit and wrongdoing, joy and sorrow.'),
    cue('न मन्त्रो न तीर्थं न वेदो न यज्ञः ।', 'मैं मंत्र, तीर्थ, वेद या यज्ञ नहीं हूँ।', 'আমি মন্ত্র, তীর্থ, বেদ বা যজ্ঞ নই।', 'I am neither chant nor sacred place, scripture nor offering.'),
    cue('अहं भोजनं नैव भोज्यं न भोक्ता', 'मैं न खाने की क्रिया हूँ, न भोजन, न खाने वाला।', 'আমি খাওয়ার কাজটিও নই, খাদ্যও নই, ভোক্তাও নই।', 'I am neither the act of eating, the food nor the eater.'),
    shivoham,

    cue('न मे मृत्यु शङ्का न मे जाति भेदः', 'मुझे मृत्यु का भय नहीं। मेरे लिए जाति का भेद नहीं।', 'আমার মৃত্যুভয় নেই, জাতিভেদও নেই।', 'I know no fear of death or distinction of caste.'),
    cue('पिता नैव मे नैव माता न जन्मः ।', 'मेरा न पिता है, न माता, न जन्म।', 'আমার বাবা নেই, মা নেই, জন্মও নেই।', 'I have no father, mother or birth.'),
    cue('न बन्धुर्न मित्रं गुरुर्नैव शिष्यः', 'मेरा न कोई संबंधी है, न मित्र, न गुरु, न शिष्य।', 'আমার আত্মীয়, বন্ধু, গুরু বা শিষ্য নেই।', 'I have no kin, friend, teacher or pupil.'),
    shivoham,

    cue('अहं निर्विकल्पो निराकार रूपः', 'मैं भेद और आकार से रहित हूँ।', 'আমি ভেদহীন, নিরাকার।', 'I am undivided and formless.'),
    cue('विभुर्व्याप्य सर्वत्र सर्वेन्द्रियाणाम् ।', 'मैं हर इंद्रिय में, हर जगह व्याप्त हूँ।', 'আমি সর্বত্র, সকল ইন্দ্রিয় জুড়ে আছি।', 'I pervade every sense and every place.'),
    cue('सदा मे समत्वं न मुक्तिर्न बन्धः', 'मैं सदा समभाव में हूँ, मुक्ति और बंधन से परे।', 'আমার চিরসমতা, মুক্তি বা বন্ধন কিছুই নেই।', 'Ever in balance, I am beyond both release and bondage.'),
    shivoham,
  ],
}

const namostute = cue('महालक्ष्मि नमोऽस्तु ते ॥', 'हे महालक्ष्मी, आपको प्रणाम।', 'হে মহালক্ষ্মী, তোমায় প্রণাম।', 'Mahalakshmi, I bow to you.', ['mahalakshmi namostute', 'महालक्ष्मी नमोस्तुते', 'মহালক্ষ্মী নমোস্তুতে'])

const lakshmi = {
  id: 'mahalakshmi-ashtakam',
  title: 'Mahalakshmi Ashtakam',
  deity: 'Mahalakshmi',
  tradition: 'shakta',
  source: 'https://www.drikpanchang.com/lyrics/stotram/maha-lakshmi/mahalakshmi-ashtakam-ext.html',
  sourceName: 'Drik Panchang · Mahalakshmi Ashtakam',
  note: 'Eight verses addressed to the Goddess, followed by three verses describing the blessings traditionally associated with recitation.',
  aliases: ['Mahalakshmyashtakam', 'Maha Lakshmi Ashtakam', 'Mahalaxmi Ashtak', 'Namastestu Mahamaye', 'महालक्ष्म्यष्टकम्', 'महालक्ष्मी अष्टकम्', 'महालक्ष्मी अष्टक', 'মহালক্ষ্ম্যষ্টকম্', 'মহালক্ষ্মী অষ্টক'],
  lines: [
    cue('नमस्तेऽस्तु महामाये श्रीपीठे सुर पूजिते ।', 'हे महामाया, श्रीपीठ पर विराजने वाली, देवों से पूजित माँ, आपको नमन।', 'হে মহামায়া, শ্রীপীঠে আসীন, দেবতাদের পূজিতা মা, তোমায় প্রণাম।', 'I bow to Mahamaya, seated on the throne of Sri and worshipped by the gods.'),
    cue('शङ्ख चक्र गदा हस्ते', 'आपके हाथों में शंख, चक्र और गदा हैं।', 'তোমার হাতে শঙ্খ, চক্র আর গদা।', 'You hold the conch, discus and mace.'),
    namostute,

    cue('नमस्ते गरुडारूढे कोलासुर भयङ्करि ।', 'गरुड़ पर सवार, कोलासुर को भयभीत करने वाली माँ को नमन।', 'গরুড়ের পিঠে আসীন, কোলাসুরের ত্রাস মা, তোমায় প্রণাম।', 'I bow to the rider of Garuda whom Kolasura fears.'),
    cue('सर्व पाप हरे देवि', 'हे देवी, आप सारे पाप हरती हैं।', 'হে দেবী, তুমি সব পাপ হরণ করো।', 'Goddess, you take away all sin.'),
    namostute,

    cue('सर्वज्ञे सर्व वरदे सर्व दुष्ट भयङ्करि ।', 'आप सब जानती हैं, सभी वर देती हैं और दुष्ट आपसे डरते हैं।', 'তুমি সব জানো, সব বর দাও, সকল দুষ্ট তোমায় ভয় করে।', 'You know all, grant every boon and strike fear in the wicked.'),
    cue('सर्व दुःख हरे देवि', 'हे देवी, आप सारे दुख हरती हैं।', 'হে দেবী, তুমি সব দুঃখ হরণ করো।', 'Goddess, you lift every sorrow.'),
    namostute,

    cue('सिद्धि बुद्धि प्रदे देवि भुक्ति मुक्ति प्रदायिनि ।', 'हे देवी, आप सिद्धि, बुद्धि, भोग और मोक्ष देती हैं।', 'হে দেবী, তুমি সিদ্ধি, বুদ্ধি, ভোগ ও মুক্তি দাও।', 'You grant attainment, wisdom, worldly enjoyment and liberation.'),
    cue('मन्त्र मूर्ते सदा देवि', 'हे देवी, आप सदा मंत्र की साकार मूर्ति हैं।', 'হে দেবী, তুমি চিরকাল মন্ত্রের মূর্ত রূপ।', 'Goddess, you are the living form of mantra.'),
    namostute,

    cue('आद्यन्त रहिते देवि आद्य शक्ति महेश्वरि ।', 'हे महेश्वरी, आप आदि और अंत से परे आदिशक्ति हैं।', 'হে মহেশ্বরী, তুমি আদি ও অন্তহীন আদ্যাশক্তি।', 'Great Goddess, you are primal power without beginning or end.'),
    cue('योगजे योग सम्भूते', 'आप योग से जन्मी और योग से प्रकट हुई हैं।', 'তুমি যোগে জন্ম নাও, যোগেই প্রকাশ পাও।', 'Born of yoga, you arise through yoga.'),
    namostute,

    cue('स्थूल सूक्ष्म महारौद्रे महाशक्ति महोदरे ।', 'आप स्थूल और सूक्ष्म हैं, प्रचंड महाशक्ति हैं, आपका उदर विशाल है।', 'তুমি স্থূল ও সূক্ষ্ম, অতি উগ্র মহাশক্তি, তোমার উদর বিশাল।', 'Both tangible and subtle, you are fierce, vast in power and vast of womb.'),
    cue('महा पाप हरे देवि', 'हे देवी, आप बड़े से बड़े पाप हरती हैं।', 'হে দেবী, তুমি মহাপাপও হরণ করো।', 'Goddess, you lift even the gravest sins.'),
    namostute,

    cue('पद्मासन स्थिते देवि परब्रह्म स्वरूपिणि ।', 'कमल पर विराजमान देवी, आप परब्रह्म का स्वरूप हैं।', 'পদ্মে আসীন দেবী, তুমি পরব্রহ্মের স্বরূপ।', 'Seated on the lotus, you embody the supreme reality.'),
    cue('परमेशि जगन्मातर्', 'हे परमेश्वरी, जगत की माँ।', 'হে পরমেশ্বরী, জগতের মা।', 'Supreme Goddess, mother of the world.'),
    namostute,

    cue('श्वेताम्बर धरे देवि नानालङ्कार भूषिते ।', 'हे देवी, आपने श्वेत वस्त्र और तरह-तरह के आभूषण पहने हैं।', 'হে দেবী, তোমার পরনে সাদা বসন, অঙ্গে নানা অলংকার।', 'Goddess, you wear white robes and many ornaments.'),
    cue('जगत्स्थिते जगन्मातर्', 'हे जगन्माता, आप संसार में विराजती हैं।', 'হে জগন্মাতা, তুমি জগৎ জুড়ে আছ।', 'Mother of the world, you dwell throughout it.'),
    namostute,

    cue('महालक्ष्म्यष्टकं स्तोत्रं यः पठेद् भक्तिमान् नरः ।', 'जो भक्त श्रद्धा से महालक्ष्मी का यह अष्टक पढ़ता है,', 'যে ভক্ত শ্রদ্ধাভরে মহালক্ষ্মীর এই অষ্টক পাঠ করেন,', 'For one who recites these eight verses to Mahalakshmi with devotion,'),
    cue('सर्व सिद्धिमवाप्नोति राज्यं प्राप्नोति सर्वदा ॥', 'उसके लिए स्तोत्र में सभी सिद्धियों और स्थायी राज्य का वर्णन है।', 'স্তোত্রে তাঁর জন্য সব সিদ্ধি ও চিরস্থায়ী রাজ্যলাভের কথা আছে।', 'the hymn speaks of every accomplishment and lasting sovereignty.'),
    cue('एककाले पठेन्नित्यं महा पाप विनाशनम् ।', 'रोज़ एक बार पाठ का फल बड़े पापों का नाश कहा गया है।', 'রোজ একবার পাঠের ফল বলা হয়েছে মহাপাপের নাশ।', 'The verse associates one daily recitation with freedom from grave sin.'),
    cue('द्विकालं यः पठेन्नित्यं धन धान्य समन्वितः ॥', 'दो बार पाठ का फल धन और अन्न की समृद्धि कहा गया है।', 'দুবার পাঠের ফল বলা হয়েছে ধনধান্যের প্রাচুর্য।', 'Twice a day, it says, brings wealth and grain.'),
    cue('त्रिकालं यः पठेन्नित्यं महा शत्रु विनाशनम् ।', 'तीन बार पाठ का फल बड़े शत्रुओं पर विजय कहा गया है।', 'তিনবার পাঠের ফল বলা হয়েছে প্রবল শত্রুর বিনাশ।', 'Three times a day, it says, overcomes powerful foes.'),
    cue('महालक्ष्मिर्भवेन्नित्यं प्रसन्ना वरदा शुभा ॥', 'मंगलमयी महालक्ष्मी सदा प्रसन्न रहें और वर दें।', 'মঙ্গলময়ী মহালক্ষ্মী সদা প্রসন্ন হয়ে বর দিন।', 'May auspicious Mahalakshmi always look kindly upon us and grant her blessings.'),
  ],
}

const madhuram = cue('मधुराधिपतेर् अखिलं मधुरम् ॥',
  'मधुरता के स्वामी कृष्ण का सब कुछ मधुर है।',
  'মাধুর্যের অধিপতি কৃষ্ণের সবই মধুর।',
  'Everything about Krishna, the lord of sweetness, is sweet.',
  ['madhuradhipater akhilam madhuram', 'मधुराधिपतेरखिलं मधुरम्'])

const krishna = {
  id: 'madhurashtakam',
  title: 'Madhurashtakam',
  deity: 'Krishna',
  tradition: 'vaishnava',
  source: 'https://sanskritdocuments.org/doc_vishhnu/madhunew.html',
  sourceName: 'Sanskrit Documents · Madhurashtakam',
  note: 'Eight verses on the sweetness of Krishna. Listen for the returning line after each group of three phrases.',
  aliases: ['Madhura Ashtakam', 'Madhurastakam', 'Adharam Madhuram', 'Vallabhacharya', 'मधुराष्टकम्', 'मधुराष्टक', 'अधरं मधुरं', 'মধুরাষ্টকম্', 'অধরং মধুরং'],
  lines: [
    cue('अधरं मधुरं वदनं मधुरं', 'कृष्ण के होंठ मधुर हैं, मुख मधुर है।', 'কৃষ্ণের ঠোঁট মধুর, মুখও মধুর।', 'Sweet are his lips, sweet his face.'),
    cue('नयनं मधुरं हसितं मधुरम् ।', 'उनके नयन और उनकी हँसी मधुर हैं।', 'তাঁর চোখ আর হাসি মধুর।', 'Sweet are his eyes and his smile.'),
    cue('हृदयं मधुरं गमनं मधुरं', 'उनका हृदय और उनकी चाल मधुर हैं।', 'তাঁর হৃদয় আর চলন মধুর।', 'Sweet are his heart and his way of walking.'),
    madhuram,

    cue('वचनं मधुरं चरितं मधुरं', 'उनके बोल और उनके कर्म मधुर हैं।', 'তাঁর কথা আর কাজ মধুর।', 'His words and deeds are sweet.'),
    cue('वसनं मधुरं वलितं मधुरम् ।', 'उनके वस्त्र और देह की भंगिमा मधुर हैं।', 'তাঁর বসন আর দেহের ভঙ্গি মধুর।', 'Sweet are his clothes and the curve of his form.'),
    cue('चलितं मधुरं भ्रमितं मधुरं', 'उनका चलना और घूमना मधुर है।', 'তাঁর চলা আর ঘুরে বেড়ানো মধুর।', 'His steps and wanderings are sweet.'),
    madhuram,

    cue('वेणुर् मधुरो रेणुर् मधुरः', 'उनकी बाँसुरी और चरणों की धूल मधुर हैं।', 'তাঁর বাঁশি আর পায়ের ধুলো মধুর।', 'Sweet are his flute and the dust at his feet.'),
    cue('पाणिर् मधुरः पादौ मधुरौ ।', 'उनका हाथ और दोनों चरण मधुर हैं।', 'তাঁর হাত আর দুই চরণ মধুর।', 'Sweet are his hand and both his feet.'),
    cue('नृत्यं मधुरं सख्यं मधुरं', 'उनका नृत्य और उनकी मित्रता मधुर हैं।', 'তাঁর নাচ আর বন্ধুত্ব মধুর।', 'Sweet are his dancing and friendship.'),
    madhuram,

    cue('गीतं मधुरं पीतं मधुरं', 'उनका गाना और पीना मधुर है।', 'তাঁর গান আর পান করা মধুর।', 'His singing and drinking are sweet.'),
    cue('भुक्तं मधुरं सुप्तं मधुरम् ।', 'उनका खाना और सोना मधुर है।', 'তাঁর খাওয়া আর ঘুম মধুর।', 'Sweet are his eating and sleeping.'),
    cue('रूपं मधुरं तिलकं मधुरं', 'उनका रूप और माथे का तिलक मधुर हैं।', 'তাঁর রূপ আর কপালের তিলক মধুর।', 'Sweet are his form and the mark on his brow.'),
    madhuram,

    cue('करणं मधुरं तरणं मधुरं', 'उनका कर्म और पार जाना मधुर है।', 'তাঁর কাজ আর পার হওয়া মধুর।', 'Sweet are his actions and his crossing over.'),
    cue('हरणं मधुरं रमणं मधुरम् ।', 'उनका चुराना और खेलना मधुर है।', 'তাঁর চুরি করা আর খেলা মধুর।', 'Sweet are his stealing and his play.'),
    cue('वमितं मधुरं शमितं मधुरं', 'उनका उँडेलना और शांत करना मधुर है।', 'তাঁর উজাড় করে দেওয়া আর শান্ত করা মধুর।', 'Sweet is what he pours forth and what he calms.'),
    madhuram,

    cue('गुञ्जा मधुरा माला मधुरा', 'गुंजा के दाने और उनकी माला मधुर हैं।', 'কুঁচবীজ আর তাঁর মালা মধুর।', 'Sweet are the gunja beads and his garland.'),
    cue('यमुना मधुरा वीची मधुरा ।', 'यमुना और उसकी लहरें मधुर हैं।', 'যমুনা আর তার ঢেউ মধুর।', 'Sweet are the Yamuna and its waves.'),
    cue('सलिलं मधुरं कमलं मधुरं', 'उसका जल और कमल मधुर हैं।', 'তার জল আর পদ্ম মধুর।', 'Sweet are its waters and lotus flowers.'),
    madhuram,

    cue('गोपी मधुरा लीला मधुरा', 'गोपी मधुर है, कृष्ण की लीला मधुर है।', 'গোপী মধুর, কৃষ্ণের লীলা মধুর।', 'Sweet is the cowherd girl, sweet his divine play.'),
    cue('युक्तं मधुरं मुक्तं मधुरम् ।', 'मिलना और मुक्त होना मधुर है।', 'মিলন আর মুক্তি মধুর।', 'Sweet are union and release.'),
    cue('दृष्टं मधुरं शिष्टं मधुरं', 'उनकी दृष्टि और शालीनता मधुर हैं।', 'তাঁর দৃষ্টি আর সৌজন্য মধুর।', 'Sweet are his gaze and his courtesy.'),
    madhuram,

    cue('गोपा मधुरा गावो मधुरा', 'ग्वाले मधुर हैं, गायें मधुर हैं।', 'রাখালেরা মধুর, গরুরাও মধুর।', 'Sweet are the cowherds and their cows.'),
    cue('यष्टिर् मधुरा सृष्टिर् मधुरा ।', 'उनकी छड़ी और उनकी सृष्टि मधुर हैं।', 'তাঁর লাঠি আর তাঁর সৃষ্টি মধুর।', 'Sweet are his staff and his creation.'),
    cue('दलितं मधुरं फलितं मधुरं', 'उनका तोड़ना और फल देना मधुर है।', 'তাঁর ভাঙা আর ফল দেওয়া মধুর।', 'Sweet is what he breaks and what he brings to fruit.'),
    madhuram,
  ],
}

const shiva = {
  id: 'shiva-panchakshara',
  title: 'Shiva Panchakshara Stotram',
  deity: 'Shiva',
  tradition: 'shaiva',
  source: 'https://sanskritdocuments.org/doc_shiva/panch.pdf#page=2',
  sourceName: 'Sanskrit Documents · Shiva Panchakshara Mantra Stotra',
  note: 'The five verses honor the syllables na, ma, shi, va and ya in order. A short closing verse describes the fruit of recitation.',
  aliases: ['Shiv Panchakshar Stotra', 'Siva Panchakshara', 'Nagendra Haraya', 'Namah Shivaya', 'शिवपञ्चाक्षरस्तोत्रम्', 'शिव पंचाक्षर स्तोत्र', 'नागेन्द्रहाराय', 'শিব পঞ্চাক্ষর স্তোত্র', 'নাগেন্দ্রহারায়'],
  lines: [
    cue('नागेन्द्र हाराय त्रिलोचनाय', 'सर्पराज को हार की तरह धारण करने वाले त्रिनेत्र शिव को नमन।', 'নাগরাজের মালা পরা ত্রিনয়ন শিবকে প্রণাম।', 'I bow to the three-eyed one who wears the serpent king as a necklace.'),
    cue('भस्माङ्ग रागाय महेश्वराय ।', 'महेश्वर अपने शरीर पर भस्म लगाते हैं।', 'মহেশ্বর সারা গায়ে ভস্ম মাখেন।', 'The great Lord anoints his body with ashes.'),
    cue('नित्याय शुद्धाय दिगम्बराय', 'वे शाश्वत और शुद्ध हैं, दिशाएँ ही उनके वस्त्र हैं।', 'তিনি নিত্য ও শুদ্ধ, দিকই তাঁর বসন।', 'Eternal and pure, he wears the directions as his garment.'),
    cue('तस्मै नकाराय नमः शिवाय ॥', '‘न’ अक्षर के स्वरूप शिव को नमन।', '‘ন’ অক্ষররূপী শিবকে প্রণাম।', 'I bow to Shiva in the syllable na.'),

    cue('मन्दाकिनी सलिल चन्दन चर्चिताय', 'गंगाजल और चंदन से शिव का अभिषेक होता है।', 'গঙ্গাজল আর চন্দনে শিবের অর্চনা হয়।', 'Ganga water and sandal paste anoint him.'),
    cue('नन्दीश्वर प्रमथ नाथ महेश्वराय ।', 'महेश्वर नंदी और प्रमथ गणों के स्वामी हैं।', 'মহেশ্বর নন্দী আর প্রমথগণের প্রভু।', 'The great Lord presides over Nandi and the Pramathas.'),
    cue('मन्दार पुष्प बहु पुष्प सुपूजिताय', 'मंदार और अनेक तरह के फूलों से उनकी पूजा होती है।', 'মন্দার ও নানা ফুলে তাঁর পূজা হয়।', 'Devotees offer him mandara blossoms and many other flowers.'),
    cue('तस्मै मकाराय नमः शिवाय ॥', '‘म’ अक्षर के स्वरूप शिव को नमन।', '‘ম’ অক্ষররূপী শিবকে প্রণাম।', 'I bow to Shiva in the syllable ma.'),

    cue('शिवाय गौरी वदनाब्ज वृन्द सूर्याय', 'शिव वह सूर्य हैं जिससे गौरी का कमल सा मुख खिल उठता है।', 'শিব সেই সূর্য, যাঁর আলোয় গৌরীর মুখপদ্ম ফোটে।', 'Shiva is the sun that opens the lotus of Gauri’s face.'),
    cue('दक्षाध्वर नाशकाय ।', 'उन्होंने दक्ष का यज्ञ नष्ट किया।', 'তিনি দক্ষের যজ্ঞ ভেঙেছিলেন।', 'He brought Daksha’s sacrifice to an end.'),
    cue('श्री नीलकण्ठाय वृष ध्वजाय', 'उनका कंठ नीला है और ध्वजा पर बैल का चिह्न है।', 'তাঁর কণ্ঠ নীল, পতাকায় ষাঁড়ের চিহ্ন।', 'His throat is blue and a bull marks his banner.'),
    cue('तस्मै शिकाराय नमः शिवाय ॥', '‘शि’ अक्षर के स्वरूप शिव को नमन।', '‘শি’ অক্ষররূপী শিবকে প্রণাম।', 'I bow to Shiva in the syllable shi.'),

    cue('वसिष्ठ कुम्भोद्भव गौतमार्य', 'वसिष्ठ, कुंभ से जन्मे अगस्त्य और पूज्य गौतम,', 'বশিষ্ঠ, কলস থেকে জন্মানো অগস্ত্য আর পূজনীয় গৌতম,', 'Vasishtha, the jar-born Agastya and venerable Gautama,'),
    cue('मुनीन्द्र देवार्चित शेखराय ।', 'ये महान मुनि और देवता उनके मस्तक की पूजा करते हैं।', 'এই মুনিশ্রেষ্ঠেরা ও দেবতারা তাঁর মস্তকের পূজা করেন।', 'great sages and gods worship his crown.'),
    cue('चन्द्रार्क वैश्वानर लोचनाय', 'चंद्रमा, सूर्य और अग्नि उनके नेत्र हैं।', 'চাঁদ, সূর্য আর আগুন তাঁর তিন চোখ।', 'Moon, sun and fire are his eyes.'),
    cue('तस्मै वकाराय नमः शिवाय ॥', '‘वा’ अक्षर के स्वरूप शिव को नमन।', '‘বা’ অক্ষররূপী শিবকে প্রণাম।', 'I bow to Shiva in the syllable va.'),

    cue('यक्ष स्वरूपाय जटाधराय', 'वे यक्ष रूप धारण करते हैं और जटा रखते हैं।', 'তিনি যক্ষের রূপ নেন, মাথায় তাঁর জটা।', 'He takes the form of a yaksha and wears matted locks.'),
    cue('पिनाक हस्ताय सनातनाय ।', 'सनातन शिव के हाथ में पिनाक धनुष है।', 'সনাতন শিবের হাতে পিনাক ধনুক।', 'The eternal one holds the bow Pinaka.'),
    cue('दिव्याय देवाय दिगम्बराय', 'ये दिव्य देव दिशाओं को वस्त्र मानते हैं।', 'এই দিব্য দেবের বসন সকল দিক।', 'The radiant god is clothed in the directions.'),
    cue('तस्मै यकाराय नमः शिवाय ॥', '‘य’ अक्षर के स्वरूप शिव को नमन।', '‘য’ অক্ষররূপী শিবকে প্রণাম।', 'I bow to Shiva in the syllable ya.'),

    cue('पञ्चाक्षरमिदं पुण्यं यः पठेच्छिव सन्निधौ ।', 'जो शिव के सम्मुख पवित्र पंचाक्षर का पाठ करता है,', 'যিনি শিবের সামনে পবিত্র পঞ্চাক্ষর পাঠ করেন,', 'For one who recites these sacred five syllables in Shiva’s presence,'),
    cue('शिवलोकमवाप्नोति शिवेन सह मोदते ॥', 'उसके लिए शिवलोक और शिव के साथ आनंद का वर्णन है।', 'তাঁর জন্য শিবলোকে শিবের সঙ্গে আনন্দের কথা বলা হয়েছে।', 'the verse describes delight in Shiva’s company in his realm.'),
  ],
}

const darshan = cue('जगन्नाथः स्वामी नयन पथ गामी भवतु मे ॥',
  'मेरे स्वामी जगन्नाथ मुझे दर्शन दें।',
  'আমার প্রভু জগন্নাথ যেন আমায় দর্শন দেন।',
  'May my Lord Jagannatha come into view.',
  ['jagannath swami nayana patha gami bhavatu me', 'जगन्नाथ स्वामी नयनपथगामी भवतु मे', 'জগন্নাথ স্বামী নয়নপথগামী ভবতু মে'])

const jagannatha = {
  id: 'jagannathashtakam',
  title: 'Jagannathashtakam',
  deity: 'Jagannatha',
  tradition: 'vaishnava',
  source: 'https://ebooks.iskcondesiretree.com/pdf/Holy_Dham/Others/Jagannathastakam.pdf',
  sourceName: 'ISKCON Desire Tree · Sri Sri Jagannathastakam',
  note: 'A prayer for a glimpse of Jagannatha, moving from Vrindavan to the temple and chariot at Puri in Odisha. Includes the closing blessing.',
  aliases: ['Jagannath Ashtakam', 'Jagannatha Ashtaka', 'Jagannathastakam', 'Jagannath Swami', 'Puri', 'Rath Yatra', 'Kadachit Kalindi', 'जगन्नाथाष्टकम्', 'जगन्नाथ अष्टक', 'জগন্নাথাষ্টকম্', 'জগন্নাথ অষ্টক', 'ଜଗନ୍ନାଥାଷ୍ଟକମ୍', 'ଜଗନ୍ନାଥ ଅଷ୍ଟକ'],
  lines: [
    cue('कदाचित् कालिन्दी तट विपिन सङ्गीतक रवो', 'कभी यमुना तट के वन में उनका संगीत गूँजता है।', 'কখনও যমুনার তীরের বনে তাঁর গান শোনা যায়।', 'At times his music rings through the woods along the Yamuna.'),
    cue('मुदाभीरी नारी वदन कमलास्वाद मधुपः ।', 'वे भँवरे की तरह गोपियों के मुख कमलों का रस आनंद से लेते हैं।', 'আনন্দে ভ্রমরের মতো তিনি গোপীদের মুখপদ্মের মধু পান করেন।', 'Like a joyful bee he tastes the nectar of the cowherd women’s lotus faces.'),
    cue('रमा शम्भु ब्रह्मामरपति गणेशार्चित पदो', 'लक्ष्मी, शिव, ब्रह्मा, इंद्र और गणेश उनके चरण पूजते हैं।', 'লক্ষ্মী, শিব, ব্রহ্মা, ইন্দ্র ও গণেশ তাঁর চরণ পূজা করেন।', 'Lakshmi, Shiva, Brahma, Indra and Ganesha honor his feet.'),
    darshan,

    cue('भुजे सव्ये वेणुं शिरसि शिखि पुच्छं कटि तटे', 'बाएँ हाथ में बाँसुरी, सिर पर मोरपंख और कमर पर', 'বাঁ হাতে বাঁশি, মাথায় ময়ূরের পালক আর কোমরে', 'A flute in his left hand, a peacock plume on his head, at his waist'),
    cue('दुकूलं नेत्रान्ते सहचर कटाक्षं विदधते ।', 'रेशमी वस्त्र है। वे कनखियों से साथियों को देखते हैं।', 'রেশমি বসন। তিনি আড়চোখে সঙ্গীদের দেখেন।', 'silk. He glances sideways at his companions.'),
    cue('सदा श्रीमद् वृन्दावन वसति लीला परिचयो', 'सुंदर वृंदावन की लीलाओं में वे सदा रमे हैं।', 'সুন্দর বৃন্দাবনের লীলায় তিনি সর্বদা মগ্ন।', 'He is forever at home in the playful life of lovely Vrindavan.'),
    darshan,

    cue('महाम्भोधेस् तीरे कनक रुचिरे नील शिखरे', 'समुद्र के किनारे, सोने से दमकते नील पर्वत पर,', 'সমুদ্রের ধারে, সোনার মতো দীপ্ত নীল পর্বতে,', 'On the shore of the ocean, on the blue hill aglow with gold,'),
    cue('वसन् प्रासादान्तः सहज बलभद्रेण बलिना ।', 'वे अपने बलवान भाई बलभद्र के साथ मंदिर में रहते हैं।', 'তিনি মন্দিরে থাকেন বলবান ভাই বলভদ্রের সঙ্গে।', 'he lives in the temple with his powerful brother Balabhadra.'),
    cue('सुभद्रा मध्यस्थः सकल सुर सेवावसर दो', 'बीच में सुभद्रा हैं। वे सब देवों को सेवा का अवसर देते हैं।', 'মাঝে সুভদ্রা। তিনি সকল দেবতাকে সেবার সুযোগ দেন।', 'With Subhadra between them, he welcomes the service of all the gods.'),
    darshan,

    cue('कृपा पारावारः सजल जलद श्रेणि रुचिरो', 'वे कृपा के सागर हैं, जल से भरी घटाओं जैसे सुंदर।', 'তিনি কৃপার সাগর, জলভরা মেঘের সারির মতো সুন্দর।', 'He is a sea of kindness, as lovely as banks of rain clouds.'),
    cue('रमा वाणी रामः स्फुरद् अमल पङ्केरुह मुखः ।', 'वे लक्ष्मी और सरस्वती का आनंद हैं। मुख निर्मल कमल सा चमकता है।', 'তিনি লক্ষ্মী ও সরস্বতীর আনন্দ। তাঁর মুখ নির্মল পদ্মের মতো উজ্জ্বল।', 'He delights Lakshmi and Saraswati. His face shines like a spotless lotus.'),
    cue('सुरेन्द्रैर् आराध्यः श्रुति गण शिखा गीत चरितो', 'श्रेष्ठ देव उनकी पूजा करते हैं, उपनिषद् उनकी महिमा गाते हैं।', 'দেবশ্রেষ্ঠরা তাঁর পূজা করেন, উপনিষদ তাঁর মহিমা গায়।', 'Chiefs among the gods worship him. The Upanishads sing of his deeds.'),
    darshan,

    cue('रथारूढो गच्छन् पथि मिलित भूदेव पटलैः', 'वे रथ पर आगे बढ़ते हैं। मार्ग में ब्राह्मणों के समूह जुटे हैं।', 'তিনি রথে এগিয়ে চলেন। পথে ব্রাহ্মণেরা দলে দলে জড়ো হন।', 'He rides his chariot past groups of priests gathered along the road.'),
    cue('स्तुति प्रादुर्भावं प्रति पदम् उपाकर्ण्य सदयः ।', 'हर कदम पर उठती स्तुति सुनकर उनका हृदय पसीजता है।', 'প্রতি পদে স্তবধ্বনি শুনে তাঁর হৃদয় করুণায় ভরে ওঠে।', 'At each step he listens with compassion to the swell of praise.'),
    cue('दया सिन्धुर् बन्धुः सकल जगतां सिन्धु सुतया', 'सागर की पुत्री लक्ष्मी के साथ वे दया के सागर और सबके बंधु हैं।', 'সাগরকন্যা লক্ষ্মীর সঙ্গে তিনি দয়ার সাগর, সকলের বন্ধু।', 'With Lakshmi, daughter of the sea, he is an ocean of mercy and a friend to all.'),
    darshan,

    cue('परब्रह्मापीडः कुवलय दलोत्फुल्ल नयनो', 'परब्रह्म के शिरोमणि प्रभु की आँखें नीले कमल की पंखुड़ियों सी खिली हैं।', 'পরব্রহ্মের শিরোমণি প্রভুর চোখ নীলপদ্মের পাপড়ির মতো প্রস্ফুটিত।', 'Crown of supreme reality, his eyes open like petals of the blue lotus.'),
    cue('निवासी नीलाद्रौ निहित चरणोऽनन्त शिरसि ।', 'वे नीलाद्रि पर रहते हैं। उनके चरण अनंत नाग के सिर पर हैं।', 'তিনি নীলাদ্রিতে থাকেন। তাঁর চরণ অনন্তনাগের মাথায়।', 'He lives on Niladri, his feet resting on the head of Ananta.'),
    cue('रसानन्दो राधा सरस वपुरालिङ्गन सुखो', 'वे रस का आनंद हैं और राधा के आलिंगन में सुख पाते हैं।', 'তিনি রসের আনন্দ, রাধার আলিঙ্গনে সুখ পান।', 'He is the joy of divine love and delights in Radha’s embrace.'),
    darshan,

    cue('न वै याचे राज्यं न च कनक माणिक्य विभवम्', 'मैं न राज्य माँगता हूँ, न सोने और माणिक की संपदा।', 'আমি রাজ্য চাই না, সোনা আর মণিমুক্তোর ঐশ্বর্যও চাই না।', 'I ask for neither a kingdom nor riches in gold and rubies.'),
    cue('न याचेऽहं रम्यां सकल जन काम्यां वर वधूम् ।', 'मैं ऐसी सुंदर वधू भी नहीं माँगता जिसकी सबको चाह हो।', 'সকলের কাম্য সুন্দরী বধূও আমি চাই না।', 'I do not ask for the lovely bride everyone desires.'),
    cue('सदा काले काले प्रमथ पतिना गीत चरितो', 'गणों के स्वामी शिव सदा उनकी लीला गाते हैं।', 'প্রমথদের প্রভু শিব সর্বদা তাঁর লীলাগান করেন।', 'Shiva, lord of the Pramathas, sings of him time and again.'),
    darshan,

    cue('हर त्वं संसारं द्रुततरम् असारं सुर पते', 'हे देवों के स्वामी, मुझे शीघ्र इस नश्वर संसार के चक्र से छुड़ाएँ।', 'হে দেবতাদের প্রভু, আমাকে শীঘ্রই এই অসার সংসারচক্র থেকে মুক্ত করো।', 'Lord of the gods, free me quickly from this fleeting round of existence.'),
    cue('हर त्वं पापानां विततिम् अपरां यादव पते ।', 'हे यादवों के स्वामी, मेरे अनगिनत पाप हर लें।', 'হে যাদবদের প্রভু, আমার অগণিত পাপ হরণ করো।', 'Lord of the Yadavas, take away my countless wrongs.'),
    cue('अहो दीनेऽनाथे निहित चरणो निश्चितम् इदम्', 'मुझे विश्वास है कि दीन, असहाय को आपके चरणों का आश्रय मिलता है।', 'আমার বিশ্বাস, দীন অনাথ তোমার চরণের আশ্রয় পায়।', 'This I believe, that your feet give refuge to the poor and helpless.'),
    darshan,

    cue('जगन्नाथाष्टकं पुण्यं यः पठेत् प्रयतः शुचिः ।', 'जो पवित्र और एकाग्र मन से जगन्नाथाष्टक पढ़ता है,', 'যিনি শুদ্ধ আর সংযত মনে জগন্নাথাষ্টক পাঠ করেন,', 'For one who recites this sacred hymn with purity and attention,'),
    cue('सर्व पाप विशुद्धात्मा विष्णुलोकं स गच्छति ॥', 'उसके लिए सभी पापों से शुद्ध होकर विष्णुलोक पहुँचने की बात कही गई है।', 'তাঁর সব পাপ মোচন ও বিষ্ণুলোকে যাওয়ার কথা বলা হয়েছে।', 'the closing verse speaks of freedom from sin and a place in Vishnu’s realm.'),
  ],
}

const ganesha = {
  id: 'ganesha-pancharatnam',
  title: 'Ganesha Pancharatnam',
  deity: 'Ganesha',
  tradition: 'ganapatya',
  source: 'https://sanskritdocuments.org/doc_ganesha/ganesha5.html',
  sourceName: 'Sanskrit Documents · Ganesha Pancharatna Stotram',
  note: 'The five “jewels” are verses in praise of Ganesha. A sixth verse describes the traditional morning recitation.',
  aliases: ['Ganesh Pancharatna', 'Ganesha Pancha Ratnam', 'Ganapathi Pancharatnam', 'Mudakaratta Modakam', 'गणेशपञ्चरत्नम्', 'गणेश पंचरत्न', 'मुदाकरात्तमोदकं', 'গণেশ পঞ্চরত্ন', 'মুদাকরাত্তমোদকং', 'கணேச பஞ்சரத்னம்', 'గణేశ పంచరత్నం'],
  lines: [
    cue('मुदा करात्त मोदकं सदा विमुक्ति साधकं', 'वे हर्ष से हाथ में मोदक लिए सदा मुक्ति का मार्ग खोलते हैं।', 'হাসিমুখে হাতে মোদক নিয়ে তিনি সর্বদা মুক্তির পথ খুলে দেন।', 'Joyfully holding a modak, he always opens the way to freedom.'),
    cue('कलाधरावतंसकं विलासि लोक रक्षकम् ।', 'चंद्रमा उनका आभूषण है। वे इस आनंदमय जगत की रक्षा करते हैं।', 'চাঁদ তাঁর অলংকার। তিনি এই আনন্দময় জগৎকে রক্ষা করেন।', 'He wears the moon as an ornament and guards the world at play.'),
    cue('अनायकैक नायकं विनाशितेभ दैत्यकं', 'वे बेसहारों के एकमात्र सहारे और हाथी रूपी दैत्य के संहारक हैं।', 'তিনি নিরাশ্রয়ের একমাত্র আশ্রয়, হাতিরূপী দৈত্যের সংহারক।', 'A guide to those without one, he overcame the elephant demon.'),
    cue('नताशुभाशु नाशकं नमामि तं विनायकम् ॥', 'उन्हीं विनायक को नमन जो झुकने वालों का अमंगल शीघ्र हरते हैं।', 'সেই বিনায়ককে প্রণাম, যিনি প্রণতদের অমঙ্গল দ্রুত দূর করেন।', 'I bow to Vinayaka, swift to dispel harm for those who bow to him.'),

    cue('नतेतराति भीकरं नवोदितार्क भास्वरं', 'वे अभिमानियों के लिए भयावह और उगते सूरज जैसे तेजस्वी हैं।', 'তিনি উদ্ধতদের কাছে ভয়ংকর, উদীয়মান সূর্যের মতো দীপ্ত।', 'He awes the unbowed and shines like the rising sun.'),
    cue('नमत् सुरारि निर्जरं नताधिकापदुद्धरम् ।', 'देव और उनके शत्रु उन्हें नमन करते हैं। वे शरणागत को घोर संकट से उबारते हैं।', 'দেবতা ও তাঁদের শত্রুরা তাঁকে প্রণাম করেন। তিনি শরণাগতকে ঘোর বিপদ থেকে উদ্ধার করেন।', 'Gods and their foes bow to him. He lifts his devotees out of great danger.'),
    cue('सुरेश्वरं निधीश्वरं गजेश्वरं गणेश्वरं', 'वे देवताओं, निधियों, हाथियों और गणों के स्वामी हैं।', 'তিনি দেবতা, ধনভাণ্ডার, হাতি আর গণদের প্রভু।', 'He rules the gods, treasures, elephants and the divine hosts.'),
    cue('महेश्वरं तमाश्रये परात्परं निरन्तरम् ॥', 'मैं सदा उन परमश्रेष्ठ महेश्वर का आश्रय लेता हूँ।', 'আমি সর্বদা সেই সর্বোচ্চ মহেশ্বরের আশ্রয় নিই।', 'I take constant refuge in the great Lord, higher than the highest.'),

    cue('समस्त लोक शङ्करं निरस्त दैत्य कुञ्जरं', 'वे सब लोकों का भला करते हैं और हाथी रूपी दैत्य को हराते हैं।', 'তিনি সকল লোকের মঙ্গল করেন, হস্তীরূপী দৈত্যকে হারান।', 'He brings good to every world and drives away the elephant demon.'),
    cue('दरेतरोदरं वरं वरेभ वक्त्रमक्षरम् ।', 'उनका उदर विशाल है और मुख श्रेष्ठ हाथी का है। वे अविनाशी हैं।', 'তাঁর পেট বিশাল, মুখ শ্রেষ্ঠ হাতির মতো। তিনি অবিনাশী।', 'He has a great belly and a noble elephant face. He is imperishable.'),
    cue('कृपाकरं क्षमाकरं मुदाकरं यशस्करं', 'वे कृपा, क्षमा, हर्ष और यश देते हैं।', 'তিনি কৃপা, ক্ষমা, আনন্দ আর যশ দান করেন।', 'He offers kindness, forgiveness, joy and honor.'),
    cue('मनस्करं नमस्कृतां नमस्करोमि भास्वरम् ॥', 'भक्तों के मन को सँवारने वाले उस तेजस्वी प्रभु को मेरा नमन।', 'ভক্তের মন গড়ে দেন যে জ্যোতির্ময় প্রভু, তাঁকে প্রণাম।', 'I bow to the radiant one who shapes the minds of those who honor him.'),

    cue('अकिञ्चनार्ति मार्जनं चिरन्तनोक्ति भाजनं', 'वे निर्धनों की पीड़ा मिटाते हैं। प्राचीन वाणी में उनकी स्तुति है।', 'তিনি নিঃস্বের কষ্ট মোছেন। প্রাচীন বাণীতে তাঁর স্তুতি আছে।', 'He wipes away the sorrows of the destitute. Ancient verses praise him.'),
    cue('पुरारि पूर्व नन्दनं सुरारि गर्व चर्वणम् ।', 'वे शिव के ज्येष्ठ पुत्र हैं, देवों के शत्रुओं का गर्व चूर करते हैं।', 'তিনি শিবের জ্যেষ্ঠ পুত্র, দেবশত্রুদের অহংকার চূর্ণ করেন।', 'Shiva’s firstborn, he shatters the pride of the gods’ enemies.'),
    cue('प्रपञ्च नाश भीषणं धनञ्जयादि भूषणं', 'जगत के लय में वे भयंकर हैं और धनंजय आदि से विभूषित हैं।', 'জগতের প্রলয়ে তিনি ভয়ংকর, ধনঞ্জয় আদি তাঁর অলংকার।', 'Fearsome at the world’s dissolution, he is adorned with Dhananjaya and others.'),
    cue('कपोल दान वारणं भजे पुराण वारणम् ॥', 'मैं उस पुरातन गजरूप प्रभु को भजता हूँ जिनकी कनपटी से मद बहता है।', 'প্রাচীন সেই গজরূপী প্রভুর ভজনা করি, যাঁর কপোল বেয়ে মদধারা ঝরে।', 'I worship the ancient elephant whose temples glisten with musth.'),

    cue('नितान्त कान्त दन्त कान्तिम् अन्तकान्तकात्मजं', 'उनका दाँत सुंदर और दीप्त है। वे मृत्यु के विजेता शिव के पुत्र हैं।', 'তাঁর দাঁত সুন্দর ও উজ্জ্বল। তিনি মৃত্যুজয়ী শিবের পুত্র।', 'His lovely tusk gleams. He is the son of Shiva, conqueror of death.'),
    cue('अचिन्त्य रूपम् अन्तहीनम् अन्तराय कृन्तनम् ।', 'वे असीम हैं, उनका रूप कल्पना से परे है और वे बाधाएँ काटते हैं।', 'তিনি অসীম, তাঁর রূপ চিন্তার অতীত, তিনি বাধা কেটে দেন।', 'Limitless and beyond imagining, he cuts through obstacles.'),
    cue('हृदन्तरे निरन्तरं वसन्तमेव योगिनां', 'वे योगियों के हृदय में सदा निवास करते हैं।', 'তিনি যোগীদের হৃদয়ে সর্বদা বাস করেন।', 'He lives forever in the hearts of yogis.'),
    cue('तमेकदन्तमेव तं विचिन्तयामि सन्ततम् ॥', 'मैं उन्हीं एकदंत का निरंतर ध्यान करता हूँ।', 'আমি সেই একদন্তের নিরন্তর ধ্যান করি।', 'I keep my mind on that one-tusked Lord.'),

    cue('महा गणेश पञ्च रत्नम् आदरेण योऽन्वहं', 'जो प्रतिदिन श्रद्धा से महागणेश के इन पाँच पदों का', 'যিনি রোজ শ্রদ্ধাভরে মহাগণেশের এই পাঁচ রত্ন', 'Whoever, day after day, reverently recites these five jewels of Ganesha'),
    cue('प्रजल्पति प्रभातके हृदि स्मरन् गणेश्वरम् ।', 'प्रातः पाठ करता है और हृदय में गणेश का स्मरण करता है,', 'ভোরে পাঠ করেন আর মনে গণেশকে স্মরণ করেন,', 'at dawn, holding the Lord of the hosts in the heart,'),
    cue('अरोगताम् अदोषतां सुसाहितीं सुपुत्रतां', 'उसके लिए आरोग्य, निर्मलता, उत्तम रचना का कौशल और सुपुत्र,', 'তাঁর জন্য সুস্বাস্থ্য, নির্মলতা, সাহিত্যপ্রতিভা ও সুসন্তান,', 'is blessed in the verse with health, integrity, literary skill, good children,'),
    cue('समाहितायुर् अष्ट भूतिम् अभ्युपैति सोऽचिरात् ॥', 'शांत जीवन और शीघ्र ही आठ सिद्धियों का वर्णन है।', 'শান্ত জীবন আর শীঘ্রই অষ্টসিদ্ধি লাভের কথা বলা হয়েছে।', 'a life of composure and the eight attainments soon to follow.'),
  ],
}

export const hymns = [nirvana, lakshmi, krishna, shiva, jagannatha, ganesha]
