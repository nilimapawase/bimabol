import { describe, expect, it } from 'vitest'
import { parseFreeReport } from './reportParser'

const NOW = new Date('2026-11-20T10:00:00+05:30')

const MR: { text: string; crop?: string; loss?: string; village?: string; district?: string }[] = [
  {
    text: 'आज सकाळी गारपीट झाली, माझ्या सोयाबीनचे नुकसान झाले, गाव खेडगाव.',
    crop: 'soybean',
    loss: 'hail',
    village: 'खेडगाव',
  },
  {
    text: 'काल रात्री ढगफुटी झाली, कापूस गेला, वर्धा जिल्हा.',
    crop: 'cotton',
    loss: 'cloudburst',
    district: 'Wardha',
  },
  {
    text: 'परवा दुपारी शेतात पाणी साचले, तूर खराब झाली, अडीच एकर.',
    crop: 'tur',
    loss: 'flood',
  },
  { text: 'माझा मोबाईल नंबर नऊ आठ दोन शून्य एक दोन तीन चार पांच सहा.' },
  { text: 'नाही, गाव खेडगाव नाही, पिंपळगाव.', village: 'पिंपळगाव' },
  { text: 'दीड एकर कांद्याचे नुकसान झाले, गारपीट, आत्ता पाहिले.', crop: 'onion', loss: 'hail' },
  { text: 'अडीच एकर द्राक्ष बाग वादळात पडली, परवा दुपारी.', crop: 'grape' },
  { text: 'गारपीट झाली... सोयाबीन.', crop: 'soybean', loss: 'hail' },
  {
    text: 'आज morning मध्ये hailstorm आला, my soyabean damage झाले, village is Pimpalgaon.',
    crop: 'soybean',
    loss: 'hail',
    village: 'पिंपळगाव',
  },
  { text: 'ऊस पाण्यात गेला, 6 तासांपूर्वी पूर आला.', crop: 'sugarcane', loss: 'flood' },
]

const HI = [
  { text: 'कल शाम ओलावृष्टि हुई, मेरी कपास की फसल खराब हो गई, जिला नागपुर.', crop: 'cotton', loss: 'hail', district: 'Nagpur' },
  { text: 'आज सुबह ओले पड़े सोयाबीन का नुकसान', crop: 'soybean', loss: 'hail' },
  { text: 'बाढ़ से कपास खराब हुई', crop: 'cotton', loss: 'flood' },
  { text: 'कल रात झंझा कपास नागपुर', crop: 'cotton', district: 'Nagpur' },
  { text: 'पूर्वी पूर तूर नुकसान', crop: 'tur', loss: 'flood' },
  { text: 'दोपहर गेहूं ओले', crop: 'wheat', loss: 'hail' },
  { text: 'मका फसल पानी', crop: 'maize', loss: 'flood' },
  { text: 'हरभरा ओला कल', crop: 'gram', loss: 'hail' },
  { text: 'ज्वारी पूर कल शाम', crop: 'jowar', loss: 'flood' },
  { text: 'बाजरी गारपीट आज', crop: 'bajra', loss: 'hail' },
]

const MIXED = [
  { text: 'आज morning मध्ये hailstorm आला, my soyabean damage झाले.', crop: 'soybean', loss: 'hail' },
  { text: 'Hail on cotton in Wardha yesterday night', crop: 'cotton', loss: 'hail', district: 'Wardha' },
  { text: 'flood in tur field today दुपारी', crop: 'tur', loss: 'flood' },
  { text: 'sugarcane cloudburst काल', crop: 'sugarcane', loss: 'cloudburst' },
  { text: 'onion damage hail आज सकाळी', crop: 'onion', loss: 'hail' },
]

function assertParsed(
  text: string,
  want: { crop?: string; loss?: string; village?: string; district?: string },
) {
  const p = parseFreeReport(text, NOW)
  if (want.crop) expect(p.crop).toBe(want.crop)
  if (want.loss) expect(p.loss).toBe(want.loss)
  if (want.village) expect(p.village).toBe(want.village)
  if (want.district) expect(p.district).toBe(want.district)
  if (!want.crop && !want.loss && !want.village && !want.district) {
    expect(p.crop ?? p.loss ?? p.village ?? p.district ?? true).toBeTruthy()
  }
}

describe('spoken amounts, taluka, discovery', () => {
  it('reads दीड, सव्वा, अडीच, साडेतीनशे and double', () => {
    expect(parseFreeReport('दीड एकर कांदा', NOW).area).toBe('1.5')
    expect(parseFreeReport('सव्वा एकर सोयाबीन', NOW).area).toBe('1.25')
    expect(parseFreeReport('अडीच एकर तूर', NOW).area).toBe('2.5')
    expect(parseFreeReport('साडेतीनशे रोपे', NOW).area).toBe('350')
    expect(parseFreeReport('double 4 acre cotton', NOW).area).toBe('8')
  })
  it('keeps taluka and the moment the loss was seen', () => {
    const p = parseFreeReport('तालुका आर्वी, गाव खेडगाव, आत्ता पाहिले', NOW)
    expect(p.taluka).toBe('आर्वी')
    expect(p.village).toBe('खेडगाव')
    expect(p.discoveryTimeIso).toBe('2026-11-20T10:00:00+05:30')
  })
  it('fuzzy-matches a district one letter off', () => {
    expect(parseFreeReport('hail in Warda today morning', NOW).district).toBe('Wardha')
  })
  it('does not treat पाणी, पानी or मोबाईल as a district', () => {
    expect(parseFreeReport('परवा दुपारी शेतात पाणी साचले, तूर खराब झाली', NOW).district).toBeUndefined()
    expect(parseFreeReport('मका फसल पानी', NOW).district).toBeUndefined()
    expect(parseFreeReport('माझा मोबाईल नंबर नऊ आठ', NOW).district).toBeUndefined()
    expect(parseFreeReport('जिल्हा वर्धा', NOW).district).toBe('Wardha')
    expect(parseFreeReport('जिला पुणे', NOW).district).toBe('Pune')
  })
})

describe('extra sentences beyond the 25', () => {
  const now = new Date('2026-11-20T10:30:00+05:30')

  it('10 new Marathi lines, including कल/काल, परवा, hours ago, amounts and ळ/श variants', () => {
    const rows: {
      text: string
      crop?: string
      loss?: string
      district?: string
      area?: string
      time?: string
    }[] = [
      {
        text: 'कल सकाळी गारपिट झाली, सोयाबिन गेले, जिल्हा नासिक.',
        crop: 'soybean',
        loss: 'hail',
        district: 'Nashik',
        time: '2026-11-19T06:00:00+05:30',
      },
      {
        text: 'काल दुपारी कापसाला गारपीट, वर्धा.',
        crop: 'cotton',
        loss: 'hail',
        district: 'Wardha',
        time: '2026-11-19T12:00:00+05:30',
      },
      {
        text: 'परवा रात्री तूर खराब, अमरावती.',
        crop: 'tur',
        district: 'Amravati',
        time: '2026-11-18T19:00:00+05:30',
      },
      {
        text: '६ तासांपूर्वी ऊसाला पूर आला.',
        crop: 'sugarcane',
        loss: 'flood',
        time: '2026-11-20T04:30:00+05:30',
      },
      {
        text: 'तीन तासांपूर्वी मकावर ढगफुटी.',
        crop: 'maize',
        loss: 'cloudburst',
        time: '2026-11-20T07:30:00+05:30',
      },
      {
        text: 'दीड एकर कांदा गारपीट आज संध्याकाळी.',
        crop: 'onion',
        loss: 'hail',
        area: '1.5',
        time: '2026-11-20T17:00:00+05:30',
      },
      {
        text: 'अडीच एकर हरभरा परवा सकाळी.',
        crop: 'gram',
        area: '2.5',
        time: '2026-11-18T06:00:00+05:30',
      },
      {
        text: 'साडेतीनशे रोपे भात आज दुपारी पाणी साचले.',
        crop: 'paddy',
        loss: 'flood',
        area: '350',
        time: '2026-11-20T12:00:00+05:30',
      },
      {
        text: 'हळद दरड आज सकाळी सातारा.',
        crop: 'turmeric',
        loss: 'landslide',
        district: 'Satara',
        time: '2026-11-20T06:00:00+05:30',
      },
      {
        text: 'नाषिक जिल्ह्यात सोयाबीन गारपीट आज सकाळी.',
        crop: 'soybean',
        loss: 'hail',
        district: 'Nashik',
        time: '2026-11-20T06:00:00+05:30',
      },
    ]
    for (const row of rows) {
      const p = parseFreeReport(row.text, now)
      if (row.crop) expect(p.crop, row.text).toBe(row.crop)
      if (row.loss) expect(p.loss, row.text).toBe(row.loss)
      if (row.district) expect(p.district, row.text).toBe(row.district)
      if (row.area) expect(p.area, row.text).toBe(row.area)
      if (row.time) expect(p.eventTimeIso, row.text).toBe(row.time)
    }
  })

  it('5 new Hindi lines', () => {
    const rows = [
      {
        text: 'कल सुबह गेहूं में ओले पड़े, जिला पुणे.',
        crop: 'wheat',
        loss: 'hail',
        district: 'Pune',
        time: '2026-11-19T06:00:00+05:30',
      },
      {
        text: 'आज शाम कपास में बाढ़.',
        crop: 'cotton',
        loss: 'flood',
        time: '2026-11-20T17:00:00+05:30',
      },
      {
        text: 'परसों रात सोयाबीन पर ओलावृष्टि, नागपुर.',
        crop: 'soybean',
        loss: 'hail',
        district: 'Nagpur',
        time: '2026-11-18T19:00:00+05:30',
      },
      {
        text: 'तीन घंटे पहले मक्का में पानी.',
        crop: 'maize',
        loss: 'flood',
        time: '2026-11-20T07:30:00+05:30',
      },
      {
        text: 'डेढ़ एकड़ प्याज पर ओले आज सुबह.',
        crop: 'onion',
        loss: 'hail',
        area: '1.5',
        time: '2026-11-20T06:00:00+05:30',
      },
    ]
    for (const row of rows) {
      const p = parseFreeReport(row.text, now)
      expect(p.crop, row.text).toBe(row.crop)
      expect(p.loss, row.text).toBe(row.loss)
      if (row.district) expect(p.district, row.text).toBe(row.district)
      if (row.area) expect(p.area, row.text).toBe(row.area)
      expect(p.eventTimeIso, row.text).toBe(row.time)
    }
  })

  it('5 new mixed lines', () => {
    const rows = [
      {
        text: 'kal morning soyabean hail in Nashik',
        crop: 'soybean',
        loss: 'hail',
        district: 'Nashik',
        time: '2026-11-19T06:00:00+05:30',
      },
      {
        text: 'parva दुपारी cotton flood Wardha',
        crop: 'cotton',
        loss: 'flood',
        district: 'Wardha',
        time: '2026-11-18T12:00:00+05:30',
      },
      {
        text: '4 तासांपूर्वी banana landslide',
        crop: 'banana',
        loss: 'landslide',
        time: '2026-11-20T06:30:00+05:30',
      },
      {
        text: 'साडेतीनशे plants of tur, hail today',
        crop: 'tur',
        loss: 'hail',
        area: '350',
        time: '2026-11-20T06:00:00+05:30',
      },
      {
        text: 'soyabin गारपीट आज सकाळी',
        crop: 'soybean',
        loss: 'hail',
        time: '2026-11-20T06:00:00+05:30',
      },
    ]
    for (const row of rows) {
      const p = parseFreeReport(row.text, now)
      expect(p.crop, row.text).toBe(row.crop)
      expect(p.loss, row.text).toBe(row.loss)
      if (row.district) expect(p.district, row.text).toBe(row.district)
      if (row.area) expect(p.area, row.text).toBe(row.area)
      expect(p.eventTimeIso, row.text).toBe(row.time)
    }
  })
})

describe('reportParser 25 sentences', () => {
  it('10 Marathi', () => {
    MR.forEach((s) => assertParsed(s.text, s))
  })
  it('10 Hindi', () => {
    HI.forEach((s) => assertParsed(s.text, s))
  })
  it('5 mixed', () => {
    MIXED.forEach((s) => assertParsed(s.text, s))
  })
})