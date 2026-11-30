import { writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'data')
mkdirSync(dataDir, { recursive: true })

const src = 'PMFBY / insurer pages'
const url = 'https://pmfby.gov.in/krph/'
const verified = '2026-11-30'

const meta = { source_name: src, source_url: url, verified_on: verified }

const districts = [
  ['Ahmednagar', 'अहमदनगर'], ['Akola', 'अकोला'], ['Amravati', 'अमरावती'],
  ['Aurangabad', 'औरंगाबाद'], ['Beed', 'बीड'], ['Bhandara', 'भंडारा'],
  ['Buldhana', 'बुलढाणा'], ['Chandrapur', 'चंद्रपूर'], ['Dhule', 'धुळे'],
  ['Gadchiroli', 'गडचिरोली'], ['Gondia', 'गोंदिया'], ['Hingoli', 'हिंगोली'],
  ['Jalgaon', 'जळगाव'], ['Jalna', 'जालना'], ['Kolhapur', 'कोल्हापूर'],
  ['Latur', 'लातूर'], ['Mumbai City', 'मुंबई'], ['Mumbai Suburban', 'मुंबई उपनगर'],
  ['Nagpur', 'नागपूर'], ['Nanded', 'नांदेड'], ['Nandurbar', 'नंदुरबार'],
  ['Nashik', 'नाशिक'], ['Osmanabad', 'धाराशिव'], ['Palghar', 'पालघर'],
  ['Parbhani', 'परभणी'], ['Pune', 'पुणे'], ['Raigad', 'रायगड'],
  ['Ratnagiri', 'रत्नागिरी'], ['Sangli', 'सांगली'], ['Satara', 'सातारा'],
  ['Sindhudurg', 'सिंधुदुर्ग'], ['Solapur', 'सोलापूर'], ['Thane', 'ठाणे'],
  ['Wardha', 'वर्धा'], ['Washim', 'वाशिम'], ['Yavatmal', 'यवतमाळ'],
].map(([en, mr], i) => ({
  id: `d${i + 1}`,
  name_en: en,
  name_mr: mr,
  ...meta,
  source_url: 'https://www.maharashtra.gov.in',
}))

const crops = [
  ['soybean', 'सोयाबीन', 'Soybean'],
  ['cotton', 'कापूस', 'Cotton'],
  ['tur', 'तूर', 'Tur'],
  ['jowar', 'ज्वारी', 'Jowar'],
  ['paddy', 'भात', 'Paddy'],
  ['wheat', 'गहू', 'Wheat'],
  ['onion', 'कांदा', 'Onion'],
  ['sugarcane', 'ऊस', 'Sugarcane'],
  ['banana', 'केळी', 'Banana'],
].map(([id, mr, en]) => ({ id, name_mr: mr, name_en: en, ...meta }))

const perils = [
  { id: 'hail', name_mr: 'गारपीट', name_en: 'Hailstorm', ...meta },
  { id: 'flood', name_mr: 'पूर / पाणी साचले', name_en: 'Inundation', ...meta },
  { id: 'cloudburst', name_mr: 'ढगफुटी', name_en: 'Cloud burst', ...meta },
  { id: 'landslide', name_mr: 'भूस्खलन', name_en: 'Landslide', ...meta },
]

const channels = [
  { id: '14447', name_mr: 'कृषी रक्षक हेल्पलाइन १४४४७', name_en: 'KRPH 14447', action: 'tel:14447', ...meta },
  { id: 'wa', name_mr: 'PMFBY WhatsApp ७०६५५१४४४७', name_en: 'PMFBY WhatsApp', action: 'https://wa.me/917065514447', ...meta, source_url: 'https://pmfby.gov.in/contact' },
  { id: 'app', name_mr: 'Crop Insurance अॅप', name_en: 'Crop Insurance App', ...meta },
  { id: 'bank', name_mr: 'बँक शाखा', name_en: 'Bank branch', ...meta },
  { id: 'agri', name_mr: 'कृषी विभाग', name_en: 'Agriculture office', ...meta },
]

const timeline_rules = [
  {
    id: 'intimation-72h',
    rule_mr: 'स्थानिक आपत्तीनंतर ७२ तासांत नुकसानाची माहिती द्या.',
    hours_from: 'event',
    offset_hours: 72,
    ...meta,
    source_url: 'https://www.sbigeneral.in/claimprocess',
  },
  {
    id: 'surveyor-48h',
    rule_mr: 'शेतकऱ्याच्या माहितीनंतर ४८ तासांत सर्व्हेक्षक नेमणे अपेक्षित.',
    hours_from: 'ticket',
    offset_hours: 48,
    ...meta,
    source_url: 'https://www.sbigeneral.in/claimprocess',
  },
  {
    id: 'assessment-10d',
    rule_mr: 'सर्व्हेक्षक नेमण्यानंतर १० दिवसांत नुकसान पडताळणी (अधिकृत मार्गदर्शक).',
    hours_from: 'surveyor_visit',
    offset_hours: 240,
    ...meta,
    source_url: 'https://www.iffcotokio.co.in/pradhan-mantri-fasal-bima-yojana',
  },
]

const ready_items = [
  { id: 'mobile', label_mr: '१० अंकी मोबाईल', ...meta },
  { id: 'policy', label_mr: 'पॉलिसी किंवा नोंदणी क्रमांक', ...meta },
  { id: 'crop', label_mr: 'पीक आणि सर्वे/गट नंबर', ...meta },
  { id: 'area', label_mr: 'प्रभावित शेता क्षेत्र', ...meta },
  { id: 'time', label_mr: 'नुकसानाची तारीख आणि वेळ', ...meta },
  { id: 'passbook', label_mr: 'बँक पासबुक (खाते क्रमांक सांगू नका)', ...meta },
]

const call_scripts = [
  {
    id: 'open',
    order: 1,
    line_mr: 'नमस्कार. मी [नाव] बोलतो/बोलते.',
    if_ask_mr: 'नाव विचारल्यास पूर्ण नाव सांगा.',
    ...meta,
  },
  {
    id: 'loss',
    order: 2,
    line_mr: 'गाव [गाव], जिल्हा [जिल्हा]. [पीक] वरील [नुकसान] झाले.',
    if_ask_mr: 'पीक व नुकसान पुन्हा सांगा.',
    ...meta,
  },
  {
    id: 'time',
    order: 3,
    line_mr: 'घटना [वेळ] ला झाली.',
    if_ask_mr: 'वेळ अचूक सांगा; शक्य असल्यास सकाळ/संध्याकाळ.',
    ...meta,
  },
  {
    id: 'ticket',
    order: 4,
    line_mr: 'कृपया तिकीट क्रमांक द्या.',
    if_ask_mr: 'SMS तिकीट मिळेपर्यंत वाट पहा; नंतर क्रमांक लिहा.',
    ...meta,
  },
]

/** id, mr intent, hi intent, en intent, answer mr, answer hi, answer en */
const faqRows = [
  ['72h-start', '७२ तास कधी सुरू', '७२ घंटे कब शुरू', 'When do 72 hours start', 'स्थानिक आपत्ती घडलेल्या वेळेपासून ७२ तास.', 'स्थानीय आपदा के समय से ७२ घंटे शुरू होते हैं.', '72 hours start from the time of the localized calamity.'],
  ['missed-72h', 'वेळ निघाली', 'समय निकल गया', 'I missed 72 hours', 'तरीही आत्ताच १४४४७ ला कळवा; उशीरा नोंदणी नाकारली जाऊ शकते.', 'फिर भी अभी १४४४७ पर बताएं; देर से सूचना अस्वीकार हो सकती है.', 'Still call 14447 now; late intimation may be rejected.'],
  ['what-say-14447', '१४४४७ ला काय सांगू', '१४४४७ पर क्या बोलें', 'What to say on 14447', 'नाव, गाव, पीक, नुकसान, वेळ, मोबाईल, पॉलिसी क्रमांक.', 'नाम, गाँव, फसल, नुकसान, समय, मोबाइल, पॉलिसी नंबर.', 'Name, village, crop, loss, time, mobile, policy number.'],
  ['no-sms', 'SMS तिकीट नाही', 'एसएमएस टिकट नहीं', 'No SMS ticket', 'कॉल पुन्हा करा; तिकीट क्रमांक विचारा.', 'दोबारा कॉल करें और टिकट नंबर पूछें.', 'Call again and ask for the ticket number.'],
  ['surveyor-when', 'सर्व्हेक्षक कधी येईल', 'सर्वेक्षक कब आएगा', 'When will surveyor come', 'तिकीट घेतल्यापासून ४८ तासांत नेमणी अपेक्षित.', 'टिकट के बाद ४८ घंटे में सर्वेक्षक की नियुक्ति अपेक्षित है.', 'Surveyor appointment is expected within 48 hours of intimation.'],
  ['surveyor-late', 'सर्व्हेक्षक आला नाही', 'सर्वेक्षक नहीं आया', 'Surveyor did not come', '१४४४७ वर तिकीट क्रमांक सांगून पुन्हा कळवा.', '१४४४७ पर टिकट नंबर बताकर फिर सूचना दें.', 'Call 14447 again and quote the ticket number.'],
  ['busy-line', 'लाईन व्यस्त', 'लाइन व्यस्त', 'Line busy', 'थोड्या वेळाने पुन्हा डायल करा; बँक किंवा कृषी कार्यालयात लिहून द्या.', 'थोड़ी देर बाद फिर डायल करें; बैंक या कृषि कार्यालय में लिखकर दें.', 'Retry later; also inform the bank or agriculture office in writing.'],
  ['who-can-report', 'कोण कळवू शकतो', 'कौन सूचना दे सकता है', 'Who can report', 'शेतकरी, कुटुंबीय किंवा ऑपरेटर — अधिकृत मार्ग किंवा १४४४७.', 'किसान, परिवार या ऑपरेटर — आधिकारिक रास्ता या १४४४७.', 'Farmer, family, or operator — official channels or 14447.'],
  ['covered-perils', 'कोणते नुकसान', 'कौन सा नुकसान', 'Which perils', 'गारपीट, भूस्खलन, पूर, ढगफुटी, विजेमुळे आग (स्थानिक).', 'ओलावृष्टि, भूस्खलन, जलभराव, बादल फटना, बिजली से आग (स्थानीय).', 'Hail, landslide, inundation, cloudburst, and lightning fire on isolated farms.'],
  ['photos', 'फोटो कसे', 'फोटो कैसे लें', 'How to take photos', 'दिनांक दिसेल असे फोटो ठेवा. अधिकृत अॅपला जिओटॅग लागू शकतो.', 'तारीख दिखे ऐसे फोटो रखें. आधिकारिक ऐप जियोटैग माँग सकता है.', 'Keep dated photos. The official app may ask for a geotagged photo.'],
  ['harvested-crop', 'पीक कापले', 'फसल कट गई', 'Crop already harvested', 'तरीही १४४४७ ला विचारा; नियम पिकानुसार बदलतात.', 'फिर भी १४४४७ से पूछें; नियम फसल के अनुसार बदलते हैं.', 'Still ask 14447; rules vary by crop.'],
  ['offline', 'इंटरनेट नाही', 'इंटरनेट नहीं', 'No internet', 'टाइप करून नोंद ठेवा; घड्याळ चालू आहे.', 'टाइप करके रिकॉर्ड रखें; घड़ी चलती रहती है.', 'Type the record; the clock still runs.'],
  ['legal-proof', 'कायदेशीर पुरावा', 'कानूनी सबूत', 'Legal proof', 'ही अॅप नोंद कायदेशीर पुरावा नाही. १४४४७ हा अधिकृत मार्ग आहे.', 'यह ऐप रिकॉर्ड कानूनी सबूत नहीं है. १४४४७ आधिकारिक रास्ता है.', 'This app record is not legal proof. 14447 is the official route.'],
  ['whatsapp', 'WhatsApp', 'व्हाट्सऐप', 'WhatsApp bot', '७०६५५१४४४७ माहितीसाठी. तिकीट नसेल तर १४४४७.', '७०६५५१४४४७ जानकारी के लिए. टिकट न मिले तो १४४४७.', '7065514447 is for information. If there is no ticket, use 14447.'],
  ['wild-animal', 'जंगली प्राणी', 'जंगली जानवर', 'Wild animals', 'सामान्य PMFBY मध्ये नाही. राज्य ऐच्छिक जोड शकते.', 'सामान्य पीएमएफबीवाई में नहीं. राज्य वैकल्पिक जोड़ सकता है.', 'Not default PMFBY cover. A state may add it as an option.'],
  ['paddy-water', 'भात पाण्यात', 'धान पानी में', 'Paddy inundation', 'नियम वेगळे असू शकतात. १४४४७ ला विचारा.', 'नियम अलग हो सकते हैं. १४४४७ से पूछें.', 'Rules may differ. Ask 14447.'],
  ['rejection', 'नकार', 'दावा अस्वीकार', 'Claim rejected', 'आक्षेप DGRC किंवा KRPH मार्गे नोंदवा.', 'आपत्ति डीजीआरसी या केआरपीएच के जरिए दर्ज करें.', 'Raise an objection through DGRC or KRPH.'],
  ['operator-mode', 'ऑपरेटर', 'ऑपरेटर मोड', 'Operator mode', 'दुसऱ्या शेतकऱ्याचे नाव नोंदवा. डेटा या फोनवरच राहतो.', 'दूसरे किसान का नाम लिखें. डेटा इसी फ़ोन पर रहता है.', 'Record the other farmer’s name. Data stays on this phone.'],
  ['delete', 'सर्व पुसा', 'सब मिटाएँ', 'Delete all', 'सर्व नोंदी या फोनवरून पुसल्या जातात.', 'सारी नोंद इसी फ़ोन से मिटती है.', 'Delete everything wipes records on this phone only.'],
  ['time-receipt', 'वेळ पावती', 'समय की रसीद', 'Time receipt', 'ऐच्छिक स्वाक्षरी फक्त हॅशवर. कायदेशीर पुरावा नाही.', 'वैकल्पिक हस्ताक्षर सिर्फ़ हैश पर. कानूनी सबूत नहीं.', 'Optional signature is only on a hash. It is not legal proof.'],
  ['policy-number', 'पॉलिसी कुठे', 'पॉलिसी कहाँ है', 'Where is policy', 'पासबुक, बँक किंवा नोंदणी एसएमएस पहा.', 'पासबुक, बैंक या नामांकन एसएमएस देखें.', 'Check the passbook, the bank, or the enrolment SMS.'],
  ['bank-branch', 'बँक शाखा', 'बैंक शाखा', 'Bank branch', 'शाखेचे नाव सांगा. खाते क्रमांक या अॅपमध्ये ठेवू नका.', 'शाखा का नाम बताएं. खाता नंबर इस ऐप में न रखें.', 'Say the branch name. Do not store an account number in this app.'],
  ['area-acre', 'किती एकर', 'कितने एकड़', 'How many acres', 'प्रभावित क्षेत्र शक्य तितके अचूक सांगा.', 'प्रभावित क्षेत्र जितना हो सके उतना सही बताएं.', 'State the affected area as accurately as you can.'],
  ['taluka', 'तालुका', 'तहसील', 'Taluka', 'गावासोबत तालुका सांगा.', 'गाँव के साथ तहसील बताएं.', 'Say the taluka along with the village.'],
  ['district', 'जिल्हा', 'जिला', 'District', 'महाराष्ट्रातील जिल्ह्याचे नाव सांगा.', 'महाराष्ट्र के जिले का नाम बताएं.', 'Say the Maharashtra district name.'],
  ['login', 'लॉगिन', 'लॉगिन चाहिए', 'Login needed', 'नाही. बिमाबोलला लॉगिन नाही.', 'नहीं. बिमाबोल में लॉगिन नहीं है.', 'No. BimaBol has no login.'],
  ['cloud-data', 'क्लाउड', 'क्लाउड कॉपी', 'Cloud copy', 'शेतकऱ्याची नोंद सर्व्हरवर जात नाही.', 'किसान की नोंद सर्वर पर नहीं जाती.', 'The farmer record is not sent to the server.'],
  ['aadhaar', 'आधार', 'आधार कार्ड', 'Aadhaar', 'आधार क्रमांक मागत नाही आणि साठवत नाही.', 'आधार नंबर नहीं माँगते और सहेजते नहीं.', 'This app does not ask for or store an Aadhaar number.'],
  ['gps', 'GPS', 'जीपीएस', 'GPS', 'जीपीएस स्थान साठवत नाही.', 'जीपीएस जगह सहेजते नहीं.', 'This app does not store a GPS location.'],
  ['audio-store', 'ध्वनी', 'आवाज़ सहेजना', 'Stored audio', 'बोललेला आवाज साठवत नाही.', 'बोली हुई आवाज़ सहेजते नहीं.', 'Spoken audio is not stored.'],
  ['marathi-voice', 'मराठी आवाज', 'मराठी आवाज़ नहीं', 'Marathi TTS', 'आवाज नसेल तर मजकूर स्क्रीनवर दिसतो.', 'आवाज़ न हो तो लिखावट स्क्रीन पर दिखती है.', 'If there is no voice, the words stay on screen.'],
  ['family', 'कुटुंब', 'परिवार सदस्य', 'Family member', 'कुटुंबीय शेतकऱ्यासाठी बोलू शकतात.', 'परिवार किसान के लिए बोल सकता है.', 'A family member can speak for the farmer.'],
  ['csc', 'CSC', 'सीएससी ऑपरेटर', 'CSC operator', 'ऑपरेटर दुसऱ्या शेतकऱ्याचे नाव नोंदवू शकतो.', 'ऑपरेटर दूसरे किसान का नाम लिख सकता है.', 'An operator can record another farmer’s name.'],
  ['ticket-format', 'तिकीट स्वरूप', 'टिकट का रूप', 'Ticket format', 'तिकीट ४ ते ३० अक्षरे किंवा अंक.', 'टिकट ४ से ३० अक्षर या अंक.', 'A ticket is 4 to 30 letters or digits.'],
  ['confirm-yes', 'हो नाही', 'हाँ नहीं', 'Yes no voice', 'हो किंवा नाही म्हणून पुष्टी करा.', 'हाँ या नहीं बोलकर पुष्टि करें.', 'Confirm by saying yes or no.'],
  ['slow', 'हळू', 'धीरे बोलो', 'Speak slow', 'हळू बोला. अॅप पुन्हा ऐकेल.', 'धीरे बोलें. ऐप फिर सुनेगा.', 'Speak slowly. The app will listen again.'],
  ['repeat', 'पुन्हा', 'दोहराएँ', 'Repeat', 'पुन्हा सांगा. तीच ओळ वाचली जाईल.', 'फिर से कहें. वही पंक्ति पढ़ी जाएगी.', 'Say it again. The same line is read.'],
  ['call-now', 'फोन', 'अभी फ़ोन', 'Call now', 'आत्ता १४४४७ वर कळवा.', 'अभी १४४४७ पर बताएं.', 'Call 14447 now.'],
  ['clock-colour', 'रंग', 'घड़ी का रंग', 'Clock colors', 'हिरवा, पिवळा, लाल — उरलेला वेळ. रंगासोबत चिन्ह आहे.', 'हरा, पीला, लाल — बचा समय. रंग के साथ निशान है.', 'Green, amber, and red show time left, with an icon as well as colour.'],
  ['late-still', 'उशीरा कळवा', 'देर से बताएं', 'Report late', 'उशीर वाटत असला तरी आत्ता १४४४७ ला कळवा.', 'देर लगे तब भी अभी १४४४७ पर बताएं.', 'Even if it may be late, call 14447 now and keep the record.'],
  ['assessment-10d', '१० दिवस', '१० दिन आकलन', '10 day assessment', 'सर्व्हेक्षक नेमणीनंतर १० दिवस हा मार्गदर्शक कालावधी आहे. काही कंपन्या वेगळे शब्द वापरतात.', 'सर्वेक्षक नियुक्ति के बाद १० दिन एक मार्गदर्शक अवधि है. कुछ कंपनियाँ अलग शब्द लिखती हैं.', 'Ten days after surveyor appointment is a published guide. Some insurers word the deadline differently.'],
  ['passbook-photo', 'पासबुक फोटो', 'पासबुक फोटो', 'Passbook photo', 'पासबुकचा फोटो पुरावा असू शकतो. खाते क्रमांक साठवू नका.', 'पासबुक की फोटो सबूत हो सकती है. खाता नंबर न सहेजें.', 'A passbook photo can be evidence. Do not store the account number.'],
]

const faqs = faqRows.map(([id, imr, ihi, ien, amr, ahi, aen]) => ({
  id,
  intents_mr: [imr],
  intents_hi: [ihi],
  intents_en: [ien],
  answer_mr: amr,
  answer_hi: ahi,
  answer_en: aen,
  confidence_keywords: [...imr.split(/\s+/), ...ihi.split(/\s+/), ...ien.toLowerCase().split(/\s+/)].filter((w) => w.length > 1),
  ...meta,
}))

for (const [name, rows] of [
  ['districts', districts],
  ['crops', crops],
  ['perils', perils],
  ['channels', channels],
  ['timeline_rules', timeline_rules],
  ['ready_items', ready_items],
  ['call_scripts', call_scripts],
  ['faqs', faqs],
]) {
  writeFileSync(join(dataDir, `${name}.json`), JSON.stringify(rows, null, 2))
}

const snapshot = { generated: new Date().toISOString(), districts, crops, perils, channels, timeline_rules, ready_items, call_scripts, faqs }
mkdirSync(join(root, 'public'), { recursive: true })
writeFileSync(join(root, 'public', 'reference-snapshot.json'), JSON.stringify(snapshot))
console.log('data + snapshot ok', faqs.length, 'faqs')