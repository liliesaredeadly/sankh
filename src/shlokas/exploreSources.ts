type Localized = Record<'en' | 'hi' | 'bn', string>
type Source = { reference: Localized, note: Localized, url: string }

const text = (en: string, hi: string, bn: string): Localized => ({ en, hi, bn })

export const exploreSources: Record<string, Source> = {
  vakratunda: {
    reference: text('Siddhivinayaka Puja Stuti · 1', 'सिद्धिविनायक पूजा स्तुति · १', 'সিদ্ধিবিনায়ক পূজা স্তুতি · ১'),
    note: text(
      'This invocation to Ganesha opens the hymn in this edition. The edition joins सूर्यकोटिसमप्रभ, which SANKH spaces for easier reading.',
      'इस संस्करण में स्तुति की शुरुआत इसी गणेश वंदना से होती है। यहाँ सूर्यकोटिसमप्रभ जुड़ा हुआ है। पढ़ने में आसानी के लिए SANKH ने इसे दो भागों में लिखा है।',
      'এই সংস্করণে স্তুতির শুরুতেই গণেশের এই বন্দনা আছে। এখানে সূর্যকোটিসমপ্রভ একসঙ্গে লেখা। পড়ার সুবিধার জন্য SANKH শব্দটি দুই ভাগে দেখায়।',
    ),
    url: 'https://sanskritdocuments.org/doc_ganesha/siddhivinAyakaShoDashopachArapUjAstutiH1.html',
  },
  gayatri: {
    reference: text('Rigveda 3.62.10', 'ऋग्वेद ३.६२.१०', 'ঋগ্বেদ ৩.৬২.১০'),
    note: text(
      'The verse to Savitr begins with तत्. In this recitation, Om and the names of the three worlds come first. SANKH omits the Vedic pitch marks.',
      'सविता देव की ऋचा तत् से शुरू होती है। इस पाठ में पहले ॐ और तीन लोकों के नाम आते हैं। SANKH में वैदिक स्वरचिह्न नहीं दिए गए हैं।',
      'সবিতা দেবের উদ্দেশে এই ঋকের শুরু তৎ দিয়ে। এই পাঠে তার আগে ওঁ ও তিন লোকের নাম আছে। SANKH-এ বৈদিক স্বরচিহ্ন দেওয়া হয়নি।',
    ),
    url: 'https://vedicheritage.gov.in/hi/samhitas/rigveda/shakala-samhita/rigveda-shakala-samhita-mandal-03-sukta-062/',
  },
  saraswati: {
    reference: text('Saraswati Stotram · 5', 'सरस्वती स्तोत्र · ५', 'সরস্বতী স্তোত্র · ৫'),
    note: text(
      'This prayer for the start of study is the fifth verse in the linked edition. The speaker addresses the goddess directly as सरस्वति, with a short final i.',
      'पढ़ाई शुरू करने की यह प्रार्थना इस संस्करण का पाँचवाँ श्लोक है। देवी को सीधे संबोधित करते समय सरस्वति में अंतिम इ छोटी है।',
      'পড়াশোনা শুরুর এই প্রার্থনা এই সংস্করণের পঞ্চম শ্লোক। দেবীকে সরাসরি সম্বোধন করায় সরস্বতি শব্দের শেষে হ্রস্ব ই আছে।',
    ),
    url: 'https://sanskritdocuments.org/doc_devii/sarasvatiAgastya.html',
  },
  shantakaram: {
    reference: text('Vishnu Sahasranamavali · Dhyana', 'विष्णु सहस्रनामावली · ध्यान', 'বিষ্ণু সহস্রনামাবলি · ধ্যান'),
    note: text(
      'This edition places the meditation just before the list of Vishnu’s thousand names. Its four lines form one verse.',
      'इस संस्करण में विष्णु के हज़ार नामों की सूची से ठीक पहले यह ध्यान है। इसकी चारों पंक्तियाँ मिलकर एक श्लोक बनाती हैं।',
      'এই সংস্করণে বিষ্ণুর হাজার নামের তালিকার ঠিক আগে এই ধ্যান আছে। চারটি পঙ্‌ক্তি মিলিয়ে একটি শ্লোক।',
    ),
    url: 'https://sanskritdocuments.org/doc_vishhnu/vishnaam.html',
  },
  mahamrityunjaya: {
    reference: text('Rigveda 7.59.12', 'ऋग्वेद ७.५९.१२', 'ঋগ্বেদ ৭.৫৯.১২'),
    note: text(
      'The verse to Rudra begins with त्र्यम्बकं. This recitation adds Om at the start and presents the verse without Vedic pitch marks.',
      'रुद्र की ऋचा त्र्यम्बकं से शुरू होती है। इस पाठ में आरम्भ में ॐ जोड़ा गया है और वैदिक स्वरचिह्न नहीं दिए गए हैं।',
      'রুদ্রের উদ্দেশে এই ঋকের শুরু ত্র্যম্বকং দিয়ে। এই পাঠে শুরুতে ওঁ যোগ করা হয়েছে এবং বৈদিক স্বরচিহ্ন দেওয়া হয়নি।',
    ),
    url: 'https://vedicheritage.gov.in/samhitas/rigveda/shakala-samhita-2/mandal-07/rigveda-shakala-samhita-mandal-07-sukta-059/',
  },
  'sarva-mangala': {
    reference: text('Devi Mahatmyam 11.10', 'देवी माहात्म्य ११.१०', 'দেবীমাহাত্ম্য ১১.১০'),
    note: text(
      'In the Narayani Stuti, this verse addresses the goddess as Gauri and Narayani. Several neighbouring verses share the same closing salutation.',
      'नारायणी स्तुति के इस श्लोक में देवी को गौरी और नारायणी कहकर पुकारा गया है। आसपास के कई श्लोक भी इसी प्रणाम के साथ समाप्त होते हैं।',
      'নারায়ণী স্তুতির এই শ্লোকে দেবীকে গৌরী ও নারায়ণী বলে ডাকা হয়েছে। এর আশপাশের কয়েকটি শ্লোকও একই প্রণাম দিয়ে শেষ হয়।',
    ),
    url: 'https://sanskritdocuments.org/doc_devii/durga700.html',
  },
  mahalakshmi: {
    reference: text('Mahalakshmi Ashtakam · 1', 'महालक्ष्मी अष्टकम् · १', 'মহালক্ষ্মী অষ্টকম্ · ১'),
    note: text(
      'Only the opening verse of this eight-verse hymn appears here. The linked edition shows both spellings of the closing phrase, नमोऽस्तु ते and नमोऽस्तुते.',
      'यहाँ आठ श्लोकों के स्तोत्र का पहला श्लोक है। इस संस्करण में अंतिम पद के दोनों रूप मिलते हैं, नमोऽस्तु ते और नमोऽस्तुते।',
      'এখানে আট শ্লোকের স্তোত্রটির প্রথম শ্লোক আছে। এই সংস্করণে শেষ কথাটি দু’ভাবে লেখা হয়েছে, नमोऽस्तु ते ও नमोऽस्तुते।',
    ),
    url: 'https://sanskritdocuments.org/doc_devii/mahaalakshmyashhTakaM.html',
  },
  'asato-ma': {
    reference: text('Brihadaranyaka Upanishad 1.3.28', 'बृहदारण्यक उपनिषद् १.३.२८', 'বৃহদারণ্যক উপনিষদ ১.৩.২৮'),
    note: text(
      'The three requests appear together in this passage. The opening Om and the three calls for peace at the end belong to the recitation shown here.',
      'इस अंश में तीनों प्रार्थनाएँ एक साथ आती हैं। आरम्भ में ॐ और अंत में तीन बार शान्तिः कहना यहाँ दिए गए पाठ की परंपरा है।',
      'এই অংশে তিনটি প্রার্থনা একসঙ্গে আছে। শুরুতে ওঁ আর শেষে তিনবার শান্তিঃ বলা এখানে দেওয়া পাঠের রীতি।',
    ),
    url: 'https://gretil.sub.uni-goettingen.de/gretil/1_sanskr/1_veda/4_upa/brupsb1u.htm',
  },
  sarve: {
    reference: text('Traditional prayer for well-being', 'सर्वकल्याण की पारंपरिक प्रार्थना', 'সকলের মঙ্গলের জন্য প্রচলিত প্রার্থনা'),
    note: text(
      'The exact origin of this wording is uncertain. The linked recitation closes with three calls for peace.',
      'इस पाठ का मूल ग्रंथ निश्चित नहीं है। इस संस्करण में अंत में तीन बार शांति की प्रार्थना की गई है।',
      'এই পাঠের মূল উৎস নিশ্চিতভাবে জানা যায় না। এই সংস্করণের শেষে তিনবার শান্তি কামনা করা হয়েছে।',
    ),
    url: 'https://greenmesg.org/stotras/vedas/om_sarve_bhavantu_sukhinah.php',
  },
  'gita-2-47': {
    reference: text('Bhagavad Gita 2.47', 'भगवद्गीता २.४७', 'ভগবদ্গীতা ২.৪৭'),
    note: text(
      'Krishna is speaking to Arjuna. The second line completes the teaching by warning against attachment to inaction.',
      'कृष्ण अर्जुन से बात कर रहे हैं। दूसरी पंक्ति में वे सचेत करते हैं कि कर्म से दूर रहने की आदत भी एक तरह की आसक्ति बन सकती है।',
      'কৃষ্ণ এখানে অর্জুনকে উপদেশ দিচ্ছেন। দ্বিতীয় পঙ্‌ক্তিতে তিনি সাবধান করছেন, কাজ এড়িয়ে চলাও এক ধরনের আসক্তি হয়ে উঠতে পারে।',
    ),
    url: 'https://vedabase.io/en/library/bg/2/47/',
  },
  'om-namah-shivaya': {
    reference: text('Om Namah Shivaya · Japa', 'ॐ नमः शिवाय · जप', 'ওঁ নমঃ শিবায় · জপ'),
    note: text(
      'The five syllables of नमः शिवाय form the core salutation. This version begins with Om, making six syllables in all.',
      'नमः शिवाय में पाँच अक्षर हैं। इस पाठ में पहले ॐ जोड़ने से कुल छह अक्षर होते हैं।',
      'নমঃ শিবায় মন্ত্রে পাঁচটি অক্ষর আছে। এই পাঠে শুরুতে ওঁ যোগ করায় মোট ছয়টি অক্ষর হয়েছে।',
    ),
    url: 'https://greenmesg.org/stotras/shiva/om_namah_shivaya_japa.php',
  },
  rama: {
    reference: text('Nama Ramayanam · Refrain', 'नाम रामायण · टेक', 'নাম রামায়ণ · ধুয়া'),
    note: text(
      'These two lines recur throughout the hymn. SANKH follows the reading राम्, while the linked edition prints राम.',
      'ये दो पंक्तियाँ स्तोत्र में बार-बार आती हैं। SANKH के पाठ में राम् है और इस संस्करण में राम लिखा है।',
      'এই দুটি পঙ্‌ক্তি স্তোত্রে বারবার ফিরে আসে। SANKH-এর পাঠে राम् আছে, আর এই সংস্করণে লেখা হয়েছে राम।',
    ),
    url: 'https://sanskritdocuments.org/doc_raama/naamaraamaayana.html',
  },
}
