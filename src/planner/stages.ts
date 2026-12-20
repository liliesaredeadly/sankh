import { l, offeringSupplies, pujas, recipe, regionalItems, regionalNote, type Local, type Plan } from './model.ts'

export const practice={
  common:l('Common practice','सामान्य विधि','প্রচলিত পদ্ধতি'),
  regional:l('Regional custom','क्षेत्रीय परंपरा','আঞ্চলিক রীতি'),
  family:l('Optional family custom','वैकल्पिक पारिवारिक रीति','ঐচ্ছিক পারিবারিক রীতি'),
  confirm:l('Confirm with your priest','पंडित से पुष्टि करें','পুরোহিতের সঙ্গে মিলিয়ে নিন')
}

type Stage = {title:Local, summary:Local, body:Local, items:string[], practice:keyof typeof practice, prayer?:boolean}

export function stages(plan:Plan):Stage[] {
  const {puja,region}=plan
  const entry=pujas[puja]
  const regional=regionalItems(puja,region)
  const steps:Stage[]=[
    {
      title:l('Prepare the space','पूजा स्थल तैयार करें','পুজোর জায়গা সাজান'),
      summary:l('Clean the space and set out water.','स्थान साफ़ करके जल रखें।','জায়গা পরিষ্কার করে জল রাখুন।'),
      body:l('Clean the space. Place a cloth on a stable platform, arrange the image or murti and set out water and the offering tray.','स्थान साफ़ करें। चौकी पर कपड़ा बिछाकर चित्र या मूर्ति रखें। पास में जल और पूजा की थाली रखें।','জায়গা পরিষ্কার করে মজবুত পিঁড়িতে কাপড় বিছিয়ে ছবি বা প্রতিমা বসান। জল আর পুজোর থালা সাজান।'),
      items:['base','cloth','image','water','tray'],practice:'common'
    },
    {
      title:l('Arrange the offerings','भोग की तैयारी','নৈবেদ্য সাজান'),
      summary:l('Prepare the offerings as your family does.','घर की रीति से भोग तैयार करें।','বাড়ির রীতি মেনে নৈবেদ্য সাজান।'),
      body:regionalNote(puja,region),
      items:[...regional,...recipe(plan).ingredients,...plan.custom].map(i=>i.id),
      practice:region==='family'?'family':'regional'
    },
    {
      title:l('Open the puja','पूजा आरंभ करें','পুজোর সূচনা'),
      summary:l('Sit together and state your intention.','साथ बैठकर अपना भाव बताएं।','একসঙ্গে বসে পুজোর উদ্দেশ্য স্মরণ করুন।'),
      body:l('Sit together and state your intention. Ask your priest to lead any formal sankalpa, kalash setup and invocation.','साथ बैठकर अपना भाव बताएं। औपचारिक संकल्प, कलश स्थापना और आवाहन के लिए पंडित का मार्गदर्शन लें।','একসঙ্গে বসে পুজোর উদ্দেশ্য স্মরণ করুন। আনুষ্ঠানিক সংকল্প, ঘটস্থাপন ও আবাহনে পুরোহিতের নির্দেশ নিন।'),
      items:puja==='satyanarayana'?['water','rice','kalash','thread']:['water','rice'],practice:'confirm',prayer:!!entry.shloka
    },
    {
      title:['satyanarayana','lakshmi','ganesh','saraswati'].includes(puja)
        ? l('Offer flowers','पुष्प अर्पित करें','ফুল নিবেদন করুন') : l('Offer a prayer','प्रार्थना करें','প্রার্থনা করুন'),
      summary:l('Say a prayer with your family.','परिवार के साथ प्रार्थना करें।','পরিবারের সঙ্গে প্রার্থনা করুন।'),
      body:entry.offering,
      items:offeringSupplies(puja),
      practice:'common'
    },
    {
      title:l('Light the lamp','दीप जलाएँ','প্রদীপ জ্বালান'),
      summary:l('Never leave a burning lamp unattended.','जलता दीया अकेला न छोड़ें।','জ্বলন্ত প্রদীপ ছেড়ে যাবেন না।'),
      body:l('If customary, offer incense and light the lamp. Keep flames away from cloth and stay with the lamp.','परंपरा हो तो धूप दिखाएँ और दीया जलाएँ। लौ कपड़े से दूर रखें और दीया जलता न छोड़ें।','রীতি থাকলে ধূপ দেখান আর প্রদীপ জ্বালান। আগুন কাপড় থেকে দূরে রাখুন। জ্বলন্ত প্রদীপের কাছে থাকুন।'),
      items:['lamp','wick','ghee','matches','incense'],practice:'family'
    },
    {
      title:l('Present the food','नैवेद्य चढ़ाएँ','ভোগ নিবেদন করুন'),
      summary:l('Offer fruit on a clean plate.','साफ़ थाली में फल चढ़ाएँ।','পরিষ্কার থালায় ফল দিন।'),
      body:l('Set out fruit and the prepared dish on clean plates. Offer them with the words or quiet prayer your family uses.','साफ़ थालियों में फल और तैयार भोग रखें। अपने घर की प्रार्थना या मौन भाव से अर्पण करें।','পরিষ্কার থালায় ফল আর রান্না করা ভোগ সাজান। বাড়ির প্রার্থনা বলে বা নীরবে নিবেদন করুন।'),
      items:['fruit','coconut','tray',...regional.filter(i=>i.id==='kheel'||i.id==='kul').map(i=>i.id)],practice:'common'
    }
  ]
  if (puja==='satyanarayana') steps.push({
    title:l('Listen to the katha','कथा सुनें','ব্রতকথা শুনুন'),
    summary:l('Read or listen to the story together.','मिलकर कथा पढ़ें या सुनें।','একসঙ্গে ব্রতকথা পড়ুন বা শুনুন।'),
    body:l('Read or listen to the Satyanarayana katha together. Follow your family’s text and confirm where this reading falls in your sequence.','मिलकर सत्यनारायण कथा पढ़ें या सुनें। परिवार में प्रचलित पाठ लें और कथा का क्रम पंडित से पूछें।','একসঙ্গে সত্যনারায়ণের পাঁচালি পড়ুন বা শুনুন। পরিবারে প্রচলিত বই ব্যবহার করুন এবং কখন পড়বেন তা পুরোহিতের সঙ্গে মিলিয়ে নিন।'),
    items:['katha'],practice:'confirm'
  })
  steps.push({
    title:l('Close and share prasad','समापन और प्रसाद वितरण','সমাপ্তি ও প্রসাদ বিতরণ'),
    summary:l('Give thanks and share prasad.','आभार व्यक्त करें और प्रसाद बाँटें।','কৃতজ্ঞতা জানিয়ে প্রসাদ বিতরণ করুন।'),
    body:l('Join in aarti if customary. Thank the deity and ask your priest about any formal closing rites. Share prasad with everyone present.','परंपरा हो तो आरती करें। आभार व्यक्त करें और समापन के विशेष नियम पंडित से पूछें। सबको प्रसाद बाँटें।','রীতি থাকলে আরতিতে যোগ দিন। কৃতজ্ঞতা জানিয়ে সমাপ্তির বিশেষ নিয়ম পুরোহিতকে জিজ্ঞেস করুন। সকলকে প্রসাদ দিন।'),
    items:['tray','lamp','bell'],practice:'confirm'
  })
  return steps
}
