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

const faqTemplates = [
  ['72h-start', '७२ तास कधी सुरू', 'When do 72 hours start', 'स्थानिक आपत्ती घडलेल्या वेळेपासून ७२ तास.', '72 hours start from the time of the localized calamity.'],
  ['missed-72h', 'वेळ निघाली', 'I missed 72 hours', 'तरीही आत्ताच १४४४७ ला कळवा; उशीरा नोंदणी नाकारली जाऊ शकते.', 'Still call 14447 now; late intimation may be rejected.'],
  ['what-say-14447', '१४४४७ ला काय सांगू', 'What to say on 14447', 'नाव, गाव, पीक, नुकसान, वेळ, मोबाईल, पॉलिसी क्रमांक.', 'Name, village, crop, loss, time, mobile, policy number.'],
  ['no-sms', 'SMS तिकीट नाही', 'No SMS ticket', 'कॉल पुन्हा करा; तिकीट क्रमांक विचारा.', 'Call again and ask for ticket reference.'],
  ['surveyor-when', 'सर्व्हेक्षक कधी येईल', 'When will surveyor come', 'तिकीट घेतल्यापासून ४८ तासांत नेमणी अपेक्षित.', 'Surveyor appointment expected within 48h of intimation.'],
  ['surveyor-late', 'सर्व्हेक्षक आला नाही', 'Surveyor did not come', '१४४४७ वर तिकीट क्रमांक सांगून पुन्हा कळवा.', 'Call 14447 again quoting ticket number.'],
  ['busy-line', 'लाईन व्यस्त', 'Line busy', 'थोड्या वेळाने पुन्हा डायल करा; बँक/कृषी कार्यालयातही लिहून द्या.', 'Retry; also inform bank or agriculture office in writing.'],
  ['who-can-report', 'कोण कळवू शकतो', 'Who can report', 'शेतकरी, कुटुंबीय, ऑपरेटर — अधिकृत प्रक्रिया अथवा १४४४७.', 'Farmer, family, operator — official channels or 14447.'],
  ['covered-perils', 'कोणते नुकसान', 'Which perils', 'गारपीट, भूस्खलन, पूर, ढगफुटी, वीज प्रज्वलन (स्थानिक).', 'Hail, landslide, inundation, cloud burst, lightning fire (localized).'],
  ['photos', 'फोटो कसे', 'How to take photos', 'दिनांक दिसेल अशा फोटो; अधिकृत अॅपला जिओटॅग लागू शकतो.', 'Dated photos; official app may need geotag.'],
  ['harvested-crop', 'पीक कापले', 'Crop already harvested', 'तरीही १४४४७ ला विचारा; नियम पिकानुसार बदलतात.', 'Still ask 14447; rules vary by crop.'],
  ['offline', 'इंटरनेट नाही', 'No internet', 'टाइप करून नोंद ठेवा; घड्याळ चालू आहे.', 'Type to keep record; clock still runs.'],
  ['legal-proof', 'कायदेशीर पुरावा', 'Legal proof', 'ही अॅप नोंद कायदेशीर पुरावा नाही; १४४४७ हा अधिकृत मार्ग.', 'App log is not legal proof; 14447 is official.'],
  ['whatsapp', 'WhatsApp', 'WhatsApp bot', '७०६५५१४४४७ — माहिती; तिकीट नाही मिळाला तर १४४४७.', '7065514447 for info; if no ticket use 14447.'],
  ['wild-animal', 'जंगली प्राणी', 'Wild animals', 'सामान्य PMFBY मध्ये नाही; राज्य ऐच्छिक जोड शकते.', 'Not default PMFBY; state add-on possible.'],
  ['paddy-water', 'भात पाण्यात', 'Paddy inundation', 'नियम वेगळे असू शकतात; १४४४७ विचारा.', 'Rules may differ; ask 14447.'],
  ['rejection', 'नकार', 'Claim rejected', 'DGRC/KRPH द्वारे आक्षेप नोंदवा.', 'Objection via DGRC/KRPH.'],
  ['operator-mode', 'ऑपरेटर', 'Operator mode', 'दुसऱ्या शेतकऱ्याचे नाव नोंदवा; डेटा या फोनवरच.', 'Store other farmer name; data stays on phone.'],
  ['delete', 'सर्व पुसा', 'Delete all', 'सर्व नोंदी या फोनवरून पुसल्या जातात.', 'Wipes records on this phone only.'],
  ['time-receipt', 'वेळ पावती', 'Time receipt', 'ऐच्छिक सर्व्हर-स्वाक्षरी; कायदेशीर नाही.', 'Optional server signature; not legal proof.'],
]

const moreFaqs = [
  ['policy-number', 'पॉलिसी कुठे', 'Where is policy', 'पासबुक, बँक किंवा नोंदणी SMS.'],
  ['bank-branch', 'बँक शाखा', 'Bank branch', 'नाव सांगा; खाते क्रमांक अॅपमध्ये संग्रहित करू नका.'],
  ['area-acre', 'किती एकर', 'How many acres', 'जास्त शक्य तेवढे अचूक क्षेत्र सांगा.'],
  ['taluka', 'तालुका', 'Taluka', 'गावासोबत तालुका सांगा.'],
  ['district', 'जिल्हा', 'District', 'महाराष्ट्रातील ३६ जिल्ह्यांपैकी नाव.'],
  ['login', 'लॉगिन', 'Login needed', 'नाही; बिमाबोल लॉगिन नाही.'],
  ['cloud-data', 'क्लाउड', 'Cloud copy', 'शेतकरी नोंद क्लाउडवर नाही.'],
  ['aadhaar', 'आधार', 'Aadhaar', 'आधार गरज नाही.'],
  ['gps', 'GPS', 'GPS', 'GPS संग्रहित नाही.'],
  ['audio-store', 'ध्वनी', 'Stored audio', 'ध्वनी संग्रहित नाही.'],
  ['marathi-voice', 'मराठी आवाज', 'Marathi TTS', 'नसेल तर मजकूर स्क्रीनवर.'],
  ['family', 'कुटुंब', 'Family member', 'कुटुंबीय बोलू शकतात.'],
  ['csc', 'CSC', 'CSC operator', 'ऑपरेटर नाव नोंदवू शकतो.'],
  ['ticket-format', 'तिकीट स्वरूप', 'Ticket format', '४ ते ३० अक्षरे/अंक.'],
  ['confirm-yes', 'हो नाही', 'Yes no voice', 'हो / नाही ने पुष्टी.'],
  ['slow', 'हळू', 'Speak slow', 'हळू म्हणा.'],
  ['repeat', 'पुन्हा', 'Repeat', 'पुन्हा सांगा.'],
  ['call-now', 'फोन', 'Call now', 'फोन करा — १४४४७.'],
  ['clock-colour', 'रंग', 'Clock colors', 'हिरवा/पिवळा/लाल — वेळ शिल्लक.'],
  ['late-still', 'उशीरा कळवा', 'Report late', 'उशीरा तरी १४४४७.'],
  ['assessment-10d', '१० दिवस', '10 day assessment', 'सर्व्हेक्षकानेमणीनंतर १० दिवस (मार्गदर्शक).'],
]

const faqs = [
  ...faqTemplates.map(([id, imr, ien, amr, aen]) => ({
    id,
    intents_mr: [imr],
    intents_en: [ien],
    answer_mr: amr,
    answer_en: aen,
    confidence_keywords: imr.toLowerCase().split(/\s+/),
    ...meta,
  })),
  ...moreFaqs.map(([id, imr, ien, amr]) => ({
    id,
    intents_mr: [imr],
    intents_en: [ien],
    answer_mr: amr,
    answer_en: amr,
    confidence_keywords: [imr, ien.toLowerCase()],
    ...meta,
  })),
]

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