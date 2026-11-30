# BimaBol research notes

Accessed **30 Nov 2026**. Labels: **Verified** (primary), **Reported** (secondary), **Unverified**.

## PMFBY process (sourced claims)

| Claim | Paraphrase | Source | Accessed | Status |
|-------|------------|--------|----------|--------|
| 72h intimation for localized calamity | Farmer must intimate loss within 72 hours of the event for localized calamities assessed per farm | https://www.sbigeneral.in/claimprocess | 2026-11-30 | Verified |
| Localized perils | Hailstorm, landslide, inundation, cloud burst, natural fire from lightning on isolated farms | https://www.universalsompo.com/pradhanmantri-fasal-bima-yojna/ | 2026-11-30 | Verified |
| Channels | 14447, bank branch, local agriculture dept, district official, Crop Insurance app | https://www.sbigeneral.in/claimprocess | 2026-11-30 | Verified |
| Lok Sabha: 72h on 14447 | No proposal to extend 72h; app glitches and weak network noted | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2671_L4FgDu.pdf | 2026-11-30 | Verified |
| Surveyor appointment | Insurer appoints surveyor within 48 hours of farmer intimation | https://www.sbigeneral.in/claimprocess | 2026-11-30 | Verified |
| Loss assessment timeline | Assessment within 10 days of surveyor appointment (IFFCO Tokio); some insurers say 72h from appointment | https://www.iffcotokio.co.in/pradhan-mantri-fasal-bima-yojana | 2026-11-30 | Reported |
| Intimation contents | Survey-number-wise crop, affected acreage, bank/enrollment number, farmer identity fields | https://www.bajajgeneralinsurance.com/pradhan-mantri-fasal-bima-yojana.html | 2026-11-30 | Verified |
| KRPH / 14447 | Pan-India toll-free linked to insurers; 24×7 grievance and guidance | https://pmfby.gov.in/krph/ | 2026-11-30 | Verified |
| WhatsApp PMFBY | Official chatbot number 7065514447 | https://pmfby.gov.in/contact | 2026-11-30 | Verified |
| Wild animal losses | Now optional state add-on; not default PMFBY cover | Lok Sabha AU2671 PDF | 2026-11-30 | Verified |
| Late intimation | Farmers should still report; rejection risk if outside window | round1 Wardha press narrative + Lok Sabha | 2026-11-30 | Reported |
| MH unseasonal damage 2026 | Press-cited state figures: ~2.04 lakh ha (29 dist, Mar–Apr); ~61k ha (27 dist, May–Jun) | docs/round1.txt cites press; not re-fetched | 2026-11-30 | Reported |

## Competing products (as of 30 Nov 2026)

| Product | What it does | Evidence |
|---------|--------------|----------|
| Krishi Rakshak 14447 | Phone/web grievance and claim guidance | pmfby.gov.in/krph |
| PMFBY WhatsApp 7065514447 | Chatbot information | pmfby.gov.in/contact |
| Crop Insurance app | Official mobile intimation channel | PMFBY guidelines / insurers |
| Kisan e-Mitra | Voice AI for PM-KISAN; PMFBY upgrade reported | PIB Sep 2024 (Reported) |
| Fasal Rakshak / 72 Ghante / Fasal Nuksan Sahayak | Named in round1; independent verification **Unverified** — see DATA_GAPS |

## BimaBol differentiators check

| Claim | Found elsewhere? | Notes |
|-------|------------------|-------|
| (a) Marathi voice coach whole 72h + 48h follow-up script | **Not found** as one integrated Marathi PWA | Helpline/app give reporting, not full on-device coached timeline |
| (b) Personal tamper-evident timeline + optional server time receipt without farmer data on server | **Partial** | Client hash chain common pattern; signed receipt without PII **not found** in crop apps |
| (c) Sourced voice FAQ, “ask 14447” when unknown | **Partial** | KRPH answers live; static sourced FAQ deck **not found** |
| (d) Offline-first, no login, no cloud farmer copy | **Partial** | Official apps need accounts/network; BimaBol Dexie model is distinct when server holds only reference data |

**Do not claim “first in India”.**

## Maharashtra districts

36 districts with Marathi names are listed in `src/parse/vocab.ts` (in-app parser). Reference seed uses the same list with `source_url` https://www.maharashtra.gov.in (administrative divisions — **Reported**; verify against latest state notification if contestable).

## Marathi terms (farmer / helpline)

| Concept | Terms |
|---------|--------|
| Hail | गारपीट, ओला |
| Flood / waterlogging | पूर, पाणी साचले |
| Ticket | तिकीट क्रमांक |
| Policy / enrolment | पॉलिसी, अर्ज क्रमांक, नोंदणी |
| Survey / plot id | सर्वे नंबर, गट नंबर |
| Crop | पीक |
| Loss | नुकसान |