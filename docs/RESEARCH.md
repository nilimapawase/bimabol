# BimaBol (७२ तास) — research notes

Primary sources first. Accessed **2026-11-30** unless noted. Status: **Verified** (direct official text), **Reported** (press/insurer restatement), **Unverified** (not confirmed from a primary source).

## PMFBY claims (localized loss intimation)

| Claim | Paraphrase | Source URL | Accessed | Status |
|-------|------------|------------|----------|--------|
| 72-hour intimation for localized calamities | Farmers must intimate loss within **72 hours** of the event for localized calamities and post-harvest losses settled per farm; call toll-free **14447**; also app, state govt, insurer, bank | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2671_L4FgDu.pdf | 2026-11-30 | Verified |
| Same 72h rule in starred answer | Localized perils (hail, landslide, inundation, cloud burst, natural fire) and post-harvest losses: intimation within **72 hours** via **14447** or other channels | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AS25_tpFUNy.pdf | 2026-11-30 | Verified |
| No extension of 72h proposed | Govt aware of app glitches and weak networks; **no proposal** to extend the time limit; KRPH for grievances | AU2671 PDF (above) | 2026-11-30 | Verified |
| Localized perils list | Hailstorm, landslide, inundation, cloud burst, natural fire (lightning); individual farm basis | AS25 PDF; Op Guidelines §XV | 2026-11-30 | Verified |
| Post-harvest window | Harvested crop in cut-and-spread / small bundles up to **14 days** after harvest; cyclone/cyclonic/unseasonal rains & hailstorms | https://pmfby.gov.in/pdf/Oprational_Guidelines.pdf §XIV | 2026-11-30 | Verified |
| **48h vs 72h intimation (localized)** | Op Guidelines §XV(c)(i) says immediate intimation **within 48 hours** for localized risks; Lok Sabha answers say **72 hours** | Op Guidelines PDF §XV; AU2671 | 2026-11-30 | Unverified (reconcile) |
| Post-harvest intimation 48h in older OG text | §XIV(c) lists **within 48 hours** for post-harvest loss reporting in same PDF | Op Guidelines PDF §XIV | 2026-11-30 | Verified (text); conflicts with Lok Sabha 72h messaging |
| Central toll-free / KRPH | Pan-India **14447**, Krishi Rakshak Portal & Helpline | https://pmfby.gov.in/krph/ | 2026-11-30 | Verified |
| WhatsApp chatbot | **7065514447** listed on official contact pages | https://pmfby.gov.in/contact | 2026-11-30 | Verified |
| Crop Insurance app | Official Android app (DAC&FW): registration, premium, **crop-loss intimation** with photos; track status | https://play.google.com/store/apps/details?id=in.farmguide.farmerapp.central | 2026-11-30 | Verified |
| Channels of intimation | Toll-free first; also insurance company, bank, local agriculture/district officials; mobile app with pictures | Op Guidelines §XV; ICICI Lombard claims process PDF | 2026-11-30 | Verified |
| Required intimation content | **Survey-number-wise** insured crop and **acreage affected**; premium verification (bank within **48h** of request per insurer docs) | https://www.icicilombard.com/docs/default-source/crop-insurance/claims-process.pdf | 2026-11-30 | Verified |
| Surveyor appointment timeline | Insurer appoints loss assessor **within 48 hours** of receipt of information | Op Guidelines §XV (PDF lines ~710–711) | 2026-11-30 | Verified |
| Assessment completion | Loss assessment completed **within next 10 days** after assessor appointment | Op Guidelines §XV | 2026-11-30 | Verified |
| Claim settlement after assessment | Settlement/payment within **next 15 days** (subject to premium receipt) | Op Guidelines §XV | 2026-11-30 | Verified |
| SMS / ticket after helpline call | Farmers receive a **ticket / grievance number** on SMS to track KRPH complaints | Reported in secondary guides (e.g. BigHaat, sangopang.com); not quoted verbatim on pmfby.gov.in | Various | Reported |
| App docket ID after intimation | Marathi press describes **Docket id** after Crop Insurance app Crop Loss Intimation submit | https://agrowon.esakal.com/agro-special/report-crop-damage-within-72-hours | 2024-09-07 | Reported |
| Late intimation consequence | Late intimation commonly cited as **rejection ground**; no govt plan to extend window (AU2671) | AU2671 | 2026-11-30 | Verified (policy stance); individual cases vary |
| Grievance layers | DGRC/SGRC under revised guidelines; **14447** linked to insurers’ databases | AS25 PDF | 2026-11-30 | Verified |
| Widespread vs individual | If **>25%** of insured area in unit affected, localized individual rules may not apply; on-account / area approach (Op Guidelines note) | Op Guidelines §XV | 2026-11-30 | Verified |
| Area approach default | Season-end yield shortfall: enrolled farmers **need not file** individual claims | AS25 PDF (a) | 2026-11-30 | Verified |

### Marathi terms (helplines / press)

| Term | Meaning / use | Source | Status |
|------|---------------|--------|--------|
| पूर्वसूचना | Advance notice of loss | Agrowon article | Reported |
| पीक नुकसानीची पूर्वसूचना | Crop loss advance intimation (app menu) | Agrowon | Reported |
| तिकीट क्रमांक | Ticket number (BimaBol script; aligns with grievance tracking language) | Product + secondary KRPH guides | Reported |
| कृषी रक्षक | Krishi Rakshak branding | pmfby.gov.in/krph | Verified |
| फसल बीमा करो, सुरक्षा कवच पाओ | PMFBY tagline on portal | pmfby.gov.in | Verified |

### Maharashtra districts (36)

Official revenue districts per state count. BimaBol parser list: `src/parse/vocab.ts` → `DISTRICTS` (36 entries). Marathi labels in repo include renames: **Ahilyanagar** (Ahmednagar), **Chhatrapati Sambhajinagar** (Aurangabad), **Dharashiv** (Osmanabad). Cross-check against current `krishi.maharashtra.gov.in` district list before pilot — **Unverified** for 2026 spelling in all govt forms.

### Maharashtra calamity hectares (recent)

| Claim | Figure | Period | Source URL | Accessed | Status |
|-------|--------|--------|------------|----------|--------|
| Unseasonal rain/hail — preliminary state agriculture report | **2,04,835 ha**, **29 districts** | 14 Mar–2 Apr 2026 | https://www.hindustantimes.com/cities/mumbai-news/unseasonal-rain-batters-maharashtra-rabi-crops-over-500-000-acres-damaged-101775413858913.html | 2026-11-30 | Reported (press cites dept) |
| Same (Marathi press) | **2,04,835 ha**, 29 districts | 14 Mar–2 Apr 2026 | https://maharashtratimes.com/maharashtra/mumbai-news/maharashtra-29-districts-hit-by-unseasonal-rains-2-lakh-4835-hectares-affected/articleshow/130031519.cms | 2026-11-30 | Reported |
| Minister quote “five lakh hectares” preliminary | ~5 lakh ha (assessment ongoing) | Apr 2026 | https://indianexpress.com/article/cities/mumbai/unseasonal-rain-after-loss-in-rabi-season-farmers-head-for-difficult-khariff-season-commencing-june-10620413/ | 2026-11-30 | Reported |
| May–June unseasonal damage | **61,004 ha**, **27 districts** (incl. ~18,121 ha banana) | May–Jun 2026 | docs/round1.txt; needs PIB/GR cite | — | Unverified in this pass |
| National count farmers missing 72h window | None published | — | — | — | Unverified |

---

## Competing products (not “first in India”)

Legend for differentiators: **(a)** Marathi voice coach 72h + 48h follow-up, **(b)** tamper-evident log + server time receipt, **(c)** sourced voice FAQ, **(d)** offline-first, no login.

| Product | What it does | Evidence URL | (a) | (b) | (c) | (d) |
|---------|----------------|--------------|-----|-----|-----|-----|
| **Krishi Rakshak 14447** | Official toll-free intimation/grievance; 24×7 per secondary guides | pmfby.gov.in/krph | **Partial** (voice phone, no Marathi coach script) | Not found | Not found | N/A |
| **PMFBY WhatsApp 7065514447** | Menu bot: policy status, claim status, crop loss info | pmfby.gov.in/contact | Not found | Not found | Partial (official) | No |
| **Crop Insurance app** (DAC&FW) | OTP/login; loss form + photos; policy PDF | Google Play listing | Not found | Not found | Partial (in-app FAQ) | No |
| **Kisan e-Mitra** | AI Q&A incl. PMFBY; **Marathi** among 11 languages; voice/text | https://www.chatbot.pmkisan.gov.in/Home/Index ; PIB Feb 2026 | Not found (scheme Q&A, not 72h coach) | Not found | Partial | No |
| **PMFBY web / AI bot** | pmfby.gov.in web bot for status | bighaat.com / citizen guides | Not found | Not found | Partial | No |
| **Fasal Rakshak / 72 Ghante** (informal) | Hindi/English blogs on 72h rule + clock imagery | bignews18.in, sangopang.com | **Reported** (clock/script content; not verified Marathi E2E app) | Not found | Rare | Varies |
| **Fasal Nuksan Sahayak** | Third-party guides/checklists | avatarnews.in, citizennest.com | Reported | Not found | Rare | Varies |
| **Insurer apps / portals** (IFFCO, ICICI Lombard, etc.) | Company toll-frees + claim portals | Insurer websites | Not found | Not found | Partial | No |
| **Marathi voice intimation coach** (integrated speak→confirm→14447 script→ticket→local log) | — | Web search 2026-11-30 | **Not found** as one product | **Not found** | **Not found** | **Not found** |

### Differentiator summary (BimaBol target vs market)

| Differentiator | Market scan (2026-11-30) | Notes |
|----------------|--------------------------|-------|
| **(a) Marathi voice coach 72h+48h** | **Not found** end-to-end; partial pieces (14447, app, Hindi clocks) | BimaBol repo has 72h clock (`src/domain/clock.ts`); **no** 48h/10d coach UI |
| **(b) Tamper log + server time receipt** | **Not found** | Repo: client hash chain (`src/domain/hashChain.ts`); no `/api/anchor` |
| **(c) Sourced voice FAQ** | Partial (gov bots, static FAQ PDFs) | No `data/*.json` reference KB in repo |
| **(d) Offline-first no login** | Partial (PWA possible); official apps need OTP | Repo: Dexie on Vercel; Docker path copies farmer data to SQLite |

---

## Sources consulted

| Domain | Use |
|--------|-----|
| sansad.in (Lok Sabha PDFs) | 72h rule, KRPH, no extension |
| pmfby.gov.in | KRPH, contact, operational guidelines PDF |
| agriculture.gov.in / PIB | Kisan e-Mitra, AI on PMFBY (secondary fetch) |
| play.google.com | Crop Insurance app publisher |
| icicilombard.com | Claim process restatement |
| Maharashtra press | Hectare figures, Marathi app steps |

**Do not treat this file as legal advice.** Rules vary by crop, peril, state notification, and season. Farmers must use **14447**, the Crop Insurance app, bank, or agriculture office for official intimation.