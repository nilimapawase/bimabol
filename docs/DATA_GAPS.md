# Data gaps (30 Nov 2026)

Facts we wanted for BimaBol reference data but could **not** verify from a primary government or insurer source as of this date. Do not ship these in `data/*.json` until verified.

| Topic | Why unverified | Where to get it |
|-------|----------------|-----------------|
| Maharashtra district → insurer mapping for **current** PMFBY season | Seasonal tenders change; no single official open JSON found | State agriculture department seasonal notification PDF; `pmfby.gov.in` season pages |
| Official Marathi script farmers receive on **SMS ticket** after 14447 | Insurer-specific; not in public guideline PDFs | Call 14447 test line or insurer PMFBY FAQ |
| Exact wording KRPH executives use when asking for survey/gat number | Call-centre scripts not published | Recorded calls / insurer training materials (if shared) |
| Count of farmers missing 72h window in Maharashtra | No published statistic | Pilot measurement only |
| Taluka-level official names dataset (licensed) | No open MH taluka API in repo scope | data.gov.in / LGD (with license terms) |
| Loss assessment **within 10 days of surveyor appointment** vs **within 72h of appointment** (Bajaj cites 72h completion) | Insurer pages disagree on wording | PMFBY operational guidelines PDF on pmfby.gov.in |
| Geotagged photo **mandatory** vs recommended in Crop Insurance app | Mixed secondary articles | NCIP / app release notes |
| Kisan e-Mitra PMFBY upgrade completion date | PIB says upgrade planned; not verified live | https://static.pib.gov.in |
| Fasal Rakshak / 72 Ghante / Fasal Nuksan Sahayak feature sets | App store listings sparse or unofficial | Play Store search + manual install test |
| Marathi rejection reasons frequency (late intimation vs mismatch) | No MH-specific stats | DGRC annual reports if published |