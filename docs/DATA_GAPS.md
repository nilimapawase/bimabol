# BimaBol — data gaps

Facts used in copy, FAQs, or pitch that are **not verified** from a primary source (MoAFW PDF, Lok Sabha answer, pmfby.gov.in, insurer operational circular). For each gap: what we need, where to get it, suggested owner.

---

## 1. Forty-eight hours vs seventy-two hours (intimation)

**What we need:** Single authoritative rule for **localized** and **post-harvest** individual intimation windows in the **current** operational guidelines (2023 revision vs later KRPH messaging).

**Conflict:** [pmfby.gov.in Operational Guidelines PDF](https://pmfby.gov.in/pdf/Oprational_Guidelines.pdf) §XV(c)(i) says **48 hours** for localized risks; Lok Sabha answers (AU2671, AS25) say **72 hours**.

**Where to get it:** Download latest PMFBY operational guidelines from pmfby.gov.in; call **14447** and ask recorded policy; agriculture office / insurer written circular for Kharif/Rabi 2026.

**Owner:** Research lead + legal review before pilot FAQ hard-codes one number.

**Used in app:** FAQs `72h-start`, `missed-72h`; clock uses **72h** per Lok Sabha (conservative for farmers = report immediately).

---

## 2. SMS ticket format after 14447

**What we need:** Exact wording and format of SMS/ticket after intimation or grievance on KRPH (length, alphanumeric rules, delivery time).

**Where to get it:** Place test calls from Maharashtra mobile (pilot); KRPH portal documentation; insurer FAQ PDF on icicilombard.com or nationalised bank PMFBY desk.

**Owner:** User performing **real phone test** (hackathon human-only task).

**Used in app:** Ticket validation `^[A-Za-z0-9]{4,30}$` in case flow; FAQ `ticket-format`, `no-sms`.

---

## 3. KRPH Marathi IVR script (live)

**What we need:** Official Marathi prompts on 14447 (menu order, fields asked, whether ticket is promised on call).

**Where to get it:** Recorded call; FOIA/RTI to DAC&FW; KRPH vendor docs if public.

**Owner:** User (field test).

**Used in app:** `call_scripts.json` lines are **coach** text, not verified IVR transcript.

---

## 4. Maharashtra GR 2026 — localized / individual cover

**What we need:** Whether Maharashtra notified **localized calamity** and **post-harvest** add-ons for Kharif 2026 / Rabi 2026–27, or area-yield only.

**Where to get it:** [krishi.maharashtra.gov.in](https://krishi.maharashtra.gov.in) government resolutions; press cited GR E-1667003 (3 Jul 2026) — fetch full PDF.

**Owner:** User / agri extension contact.

**Used in app:** FAQs imply 72h reporting still wise; **Partial** — mymaharashtra.in reports area-only GR (secondary).

---

## 5. Calamity hectares (Mar–Apr 2026 and May–Jun 2026)

**What we need:** Primary Agriculture Department bulletin with **2,04,835 ha / 29 districts** and **61,004 ha / 27 districts** figures.

**Where to get it:** Maharashtra agriculture directorate press note; PIB state; minister’s written reply in assembly.

**Owner:** Research / comms (deck only — not shown as pilot results).

**Used in:** `docs/round1.txt`, `DECK.md`, `RESEARCH.md` as **Reported**.

---

## 6. Wardha farmer — refused despite immediate call

**What we need:** Verifiable news or case detail for “called at once, rejected for late window” anecdote in round1 idea section.

**Where to get it:** Regional press archive; farmer union; insurer ombudsman anonymised trends.

**Owner:** User story research — **do not invent**.

**Used in:** Pitch narrative only; not in app logic.

---

## 7. National / state count of farmers missing 72h window

**What we need:** Any published statistic on late intimations or rejections for localized claims.

**Where to get it:** Lok Sabha unstarred questions; IRDAI annual report; insurer aggregate (unlikely public).

**Owner:** Academic / policy partner.

**Used in:** Impact section — currently **unknown** (stated honestly in DECK).

---

## 8. Post-harvest intimation: 48h in OG PDF vs 72h in Lok Sabha

**What we need:** Same as gap #1 but specifically for **cut-and-spread** losses (§XIV).

**Where to get it:** Op Guidelines PDF §XIV vs AS25 text; insurer claim manual.

**Owner:** Research lead.

---

## 9. Premium verification “within 48 hours”

**What we need:** Farmer-facing confirmation of bank’s 48h obligation after intimation (ICICI PDF restatement vs portal behaviour).

**Where to get it:** Bank PMFBY nodal officer; pmfby.gov.in farmer corner.

**Owner:** Pilot with loanee farmer.

**Used in:** FAQ / timeline rules — cite once verified.

---

## 10. Geo-tagged photo mandatory?

**What we need:** Whether Crop Insurance app **requires** GPS for localized intimation in 2026 builds, and whether intimation without geotag is accepted on 14447.

**Where to get it:** App release notes; pmfby.gov.in; controlled test submission.

**Owner:** User with Android + insured plot.

**Used in:** Evidence checklist copy references possible geotag ask.

---

## 11. WhatsApp 7065514447 — crop **loss intimation** vs status only

**What we need:** Whether WA bot accepts **new loss intimation** with same weight as 14447, or only policy/status menus.

**Where to get it:** pmfby.gov.in KRPH page; test message flow.

**Owner:** User.

**Used in:** `channels.json`, FAQ `whatsapp`.

---

## 12. District official names (Ahilyanagar, Dharashiv, CSN)

**What we need:** Official revenue district spellings for 2026 forms vs parser `vocab.ts`.

**Where to get it:** Maharashtra revenue department district list PDF.

**Owner:** Dev — update `data/districts.json` when verified.

---

## 13. Pilot success metrics (24/27 of 30 farmers)

**What we need:** Baseline timings from 5–10 farmer usability sessions before locking targets in DECK.

**Where to get it:** Field pilot — **no users yet**.

**Owner:** User / NGO partner.

---

## 14. FAQ source audit (all 42 rows)

**What we need:** Each `data/faqs.json` answer traced to primary source; replace “PMFBY / insurer pages” generics with specific URLs.

**Where to get it:** Cross-walk with [docs/RESEARCH.md](RESEARCH.md); manual review.

**Owner:** Research lead before hackathon judging.

---

## 15. Extract / STT keys in production

**What we need:** Policy decision: ship with **no** `EXTRACT_MODEL_KEY` / `SARVAM_API_KEY` (current default) vs enable in private deploy.

**Where to get it:** Project owner; hackathon rules say no keys in compose.

**Owner:** User.

---

# Ten-line honest summary

1. BimaBol is a **Marathi-first voice coach** for the **first hours after localized crop loss**; it does **not** file PMFBY claims.  
2. The **72-hour** clock in the app follows **Lok Sabha / KRPH messaging**; the **official PDF still says 48 hours** in places — treat that as unresolved until MoAFW clarifies.  
3. **Farmer records stay on the phone**; Docker only serves **reference FAQs and optional time receipts**.  
4. **14447** and the **Crop Insurance app** remain the official intimation paths; BimaBol prepares the farmer and keeps a **self-maintained log**.  
5. **No farmer has used this in production**; deck impact numbers are **targets**, not results.  
6. **SMS ticket format** and **Marathi IVR** wording are **not verified** without a real helpline test.  
7. **Maharashtra 2026** may not offer individual localized cover in every season — farmers must confirm with **14447** or the taluka agriculture officer.  
8. Competing products (app, WhatsApp, **Kisan e-Mitra**) cover **pieces** of the journey; **end-to-end Marathi voice coach** was **not found** as a single shipped product.  
9. **42 FAQs** ship with sources and dates but need a **primary-source audit** before pilot.  
10. Largest product risk: **false comfort** from a countdown timer — success is a **real 14447 intimation**, not the app log alone.