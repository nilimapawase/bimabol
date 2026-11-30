# BimaBol (७२ तास) — full version plan

Marathi-first voice PWA for the first hours after localized crop loss in Maharashtra while the PMFBY intimation window runs. **Does not file claims.** This document maps [docs/round1.txt](round1.txt) and [docs/SPEC.md](SPEC.md) to the repo, records contradictions, and lists remaining work.

**Baseline read:** 2026-11-30. **Code:** ~4,500+ lines in `src/**/*.ts(x)`.

---

## 1. Executive summary

BimaBol speaks with the farmer, builds a confirmed record, runs a conservative **72-hour** clock, coaches the **14447** call (script stepper), saves a ticket, tracks **48h / 10d** follow-up milestones (informational), keeps a hash-chained log, optional **वेळेची पावती** via `/api/anchor`, and answers sourced FAQs by voice. Farmer data lives in **IndexedDB only**; Docker serves **reference data + anchors**.

---

## 2. Contradictions (explicit)

| Topic | Side A | Side B | Plan assumption |
|-------|--------|--------|-----------------|
| Farmer data location | Older README / hackathon notes: SQLite CRUD | round1 L23, SPEC HR4: no cloud copy | **Resolved in code:** `src/db/database.ts` → `phoneStore` only; server `store: reference` |
| Typing fallback | `docs/QA_REPORT.md` cycle 2: typing removed | SPEC L22, round1 L37–38 | **Current:** voice is the path. The type box is only for a missing speech API or a blocked microphone (`VoiceMic.tsx`). A tap keeps the mic on (`useRecognition.ts`). |
| “No backend” | `docs/DECK.md` L13 | Reference API + anchors | **DECK stale** — thin reference API is in scope |
| Ports | `docker-compose.yml` `${BIMABOL_PORT:-8080}:8080`; CI may use 9091 | SPEC HR1 mentions 9091; QA cycle 2 “8080” | Document **8080 default host**, **8787 API**, override `BIMABOL_PORT` |
| Demo seed | Auto-seed on first open (old) | Explicit demo control | **Done:** `phoneStore.createDemoProfile` + Home `demoCreate` (`HomePage.tsx` L125) |
| Server stack | Greenfield Fastify (not in repo) | `node:http` + `node:sqlite` | **Extend** `server/index.mjs` + `server/seedReference.mjs` (done) |

---

## 3. Gap tables

Status: **Done** | **Partial** | **Missing**. Evidence uses `file:symbol` or path.

### 3A. `docs/round1.txt` Prompt (lines 19–40)

| ID | Line / requirement | Status | Evidence |
|----|-------------------|--------|----------|
| P-L19 | Build scope: Marathi voice, 72h, 14447, ticket, dated log; no claim/legal replace | Done | `CasePage.tsx`, `SafetyBanner.tsx`, `AboutPage.tsx` |
| P-L21 | USERS: smallholder, family, CSC; Marathi/Varhadi; hi/en mix | Partial | Voice + operator profiles; **Varhadi not named** in copy |
| P-L23 | BUILD: React/Vite/Tailwind/SW/Dexie; no login; no cloud farmer copy; Sarvam proxy optional; no Aadhaar/GPS/audio/bank acct | Partial | Stack Done; **Sarvam** `POST /api/stt` → 501 (`server/index.mjs`); farmer data phone-only Done |
| P-L25 | VOICE FLOW: calm MR, beep, 8s prompt, global commands | Partial | `VoiceMic.tsx`, `useRecognition.ts`; 8s in recognition hook |
| P-L27 | Step 1 Open: **नुकसान सांगा** | Done | `HomePage.tsx`, `ReportPage.tsx` |
| P-L28 | Step 2 Who: self / other + name | Done | `ReportPage.tsx`, `classifyWho` in `reportVoice.ts` |
| P-L29 | Step 3 Setup: mobile, policy, branch; हो saves | Done | `ReportPage.tsx`, `tenDigitMobile` |
| P-L30 | Step 4 Free report + earliest time IST | Done | `reportParser.ts`, `eventTime.ts` |
| P-L31 | Step 5 Gaps ≤3 questions | Done | `ReportPage.tsx` gap step |
| P-L32 | Step 6 Confirm + गाव बदला | Done | `parseConfirmIntent`, `voiceCommand` changeVillage |
| P-L33 | Step 7 Clock 72h, colours, reload, reminders 24/12/6/1, late copy | Done | `clock.ts`, `ClockDisplay.tsx`, `clockReminders.ts` |
| P-L34 | Step 8 Script, 14447, WhatsApp 7065514447 | Done | `CasePage.tsx`, `helpline.ts` |
| P-L35 | Step 9 Ticket SMS, char repeat, save time | Done | `CasePage.tsx`, `saveTicket` |
| P-L36 | Step 10 Evidence + share/print record | Done | `CasePage.tsx`, `PrintPage.tsx`, `photo.ts` |
| P-L38 | Safety copy on home/clock/script/log | Done | `SafetyBanner.tsx`, `copy.ts` |
| P-L39 | Widespread / wildlife / paddy: ask 14447 | Partial | `reportParser.ts` `flagsSpecialLoss`; `i18n.ts:specialRules` |
| P-L40 | Noise, mixed speech, offline, demo sentences | Partial | Parser tests 25 sentences; mic stays on after a tap; type box only if speech is missing or blocked; demo on `/demo` |

### 3B. `docs/SPEC.md`

| Section | Status | Evidence |
|---------|--------|----------|
| HR1 Public repo, docker compose, no keys | Done | `docker-compose.yml`, no secrets in compose |
| HR2 Substantial original code | Done | ~4500+ src lines |
| HR3 No secrets in git | Done | `.gitignore` |
| HR4 No Aadhaar/GPS/analytics/audio/login/**cloud farmer data** | Done | `database.ts` phone-only; types omit forbidden fields |
| PURPOSE | Done | Copy across app |
| STACK | Done | `package.json` `bimabol`, dexie, vitest, PWA |
| ROUTES /, /report, /case/:id, /demo, /about | Done | `App.tsx` |
| VOICE RULES | Done | Typed fallback restored; global dock `Shell.tsx` + `voiceSession.tsx` |
| REPORT FLOW steps 1–6 | Done | `ReportPage.tsx` |
| PARSER | Done | `vocab.ts` 36 districts, `reportParser.test.ts` |
| CLOCK | Done | `clock.test.ts` |
| CASE SCREEN | Done | Script, call, WA, ticket, evidence + `CaseReferencePanel.tsx` |
| TAMPER-EVIDENT LOG | Done | `hashChain.ts`; optional anchor `CaseReferencePanel.tsx`, `/api/anchor` |
| OPERATOR MODE | Done | Profiles in Dexie |
| DEMO DATA | Done | `demoReportSentences.ts`; explicit `demoCreate` |
| SAFETY TEXT | Done | `SafetyBanner.tsx` |
| SECURITY headers | Done | `nginx/nginx.conf`, `vercel.json` |
| TESTS | Done | `npm test`, `e2e/app.spec.ts` |
| DOCS README, DECK, DEMO_SCRIPT | Done | README, DECK, DEMO_SCRIPT; 42 FAQs |
| NOT IN SCOPE | Done | No claim filing in code |

### 3C. Round 2 hackathon rules

| Rule | Status | Evidence |
|------|--------|----------|
| Public GitHub repo | Done | Assumed; CI on push |
| `docker compose up --build` no keys | Done | compose env PORT/BIMABOL_DB only |
| 300+ lines substantial code | Done | src line count |
| Demo video | Missing | `DEMO_SCRIPT.md` only; no linked recording |
| Deck | Partial | `DECK.md`, `BimaBol-deck.pdf` |
| Optional live HTTPS link | Partial | Vercel flow in README |

### 3D. Claimed differentiators

| Diff | Status | Evidence |
|------|--------|----------|
| (a) Marathi voice coach 72h + 48h follow-up | Done | Clock + `CaseReferencePanel.tsx` + `followUp.ts` + `timeline_rules.json` |
| (b) Tamper log + server time receipt | Done | `hashChain.ts` + `/api/anchor` + `anchor.ts` |
| (c) Sourced voice FAQ | Done | `data/faqs.json` (42), `referenceClient.ts`, `/api/voice/answer` |
| (d) Offline-first no login | Done | Dexie + bundled `public/reference-snapshot.json` |

---

## 4. Target architecture (this repo)

```mermaid
flowchart TB
  subgraph phone [Phone PWA]
    UI[React routes]
    Dexie[(bimabol-phone)]
    Parser[reportParser]
    Chain[hashChain]
    RefClient[referenceClient]
    RefCache[(bimabol-reference IDB)]
    Snap[reference-snapshot.json]
  end
  subgraph host [Docker optional]
    Nginx[nginx :8080]
    API[server/index.mjs]
    SQLite[(reference plus anchors)]
  end
  UI --> Dexie
  UI --> Parser
  UI --> Chain
  UI --> RefClient
  RefClient -->|online| Nginx
  Nginx --> API
  API --> SQLite
  RefClient --> RefCache
  RefClient --> Snap
  Chain -->|optional POST| API
```

**Keep:** Vite React PWA, `src/parse`, `src/flow`, `src/speech`, vitest, Playwright, docker nginx + api.

**Implemented (reference track):**

- Farmer profiles/cases/photos: **always** Dexie (`database.ts`).
- Server SQLite: reference rows + `anchors` only (`server/seedReference.mjs` `migrateSchema`).
- Seed at API start from `data/*.json`.
- Build ships `public/reference-snapshot.json`.
- Client order: live `/api/reference/*` → IDB cache → bundle (`referenceClient.ts` `loadReference`).

**Server evolution choice:** **Extend `node:http` in `server/index.mjs`** (rate limit, FAQ match, anchor HMAC). Fastify rewrite = cut list.

### 4.1 Reference schema (every row)

JSON objects in `data/*.json` loaded into SQLite `payload` columns. Required fields on FAQ and rule rows:

- `source_name`, `source_url`, `verified_on` (on each FAQ in `data/faqs.json`).

**Anchors table:** `hash` (SHA-256 chain head), `signed_at` (ISO), `signature` (HMAC with host key in `data/anchor.key` — hash + time only on wire; no farmer payload).

### 4.2 API list (current + target)

| Method | Path | Status | Notes |
|--------|------|--------|-------|
| GET | `/api/health` | Done | `{ store: 'reference', faqs }` |
| GET | `/api/reference/{table}` | Done | `ready`, `scripts`, `timeline`, `faqs`, `channels`, `districts`, `crops`, `perils` |
| GET | `/api/faq?q=` | Done | `faqMatch.mjs` |
| POST | `/api/voice/answer` | Done | Sources in response |
| POST | `/api/anchor` | Done | Optional receipt |
| GET | `/api/anchor/verify` | Done | HMAC verify |
| POST | `/api/extract` | Partial | Needs `EXTRACT_MODEL_KEY`; else `{ error: 'key not set' }` |
| POST | `/api/stt` | Missing | 501 without `SARVAM_API_KEY` |
| — | `/api/profiles`, `/api/cases` | Removed | Was contradiction; no longer in server |

---

## 5. Voice coverage table

| Screen / step | Marathi | Hindi | English | In repo (`reportVoice.ts` / Shell) |
|---------------|---------|-------|---------|-------------------------------------|
| Global dock | हो, नाही, पुन्हा सांगा, बदला; हळू, थांबा; फोन करा / 14447; हिंदी, English, मराठी | Same intents via i18n | help, slow, stop, call | `intents.ts`, `voiceCommand` |
| Global FAQ | **विचारा** | पृच्छा | ask question | `voiceCommand` → `ask`; Shell L116–124 |
| Demo | **उदाहरण**, डेमो वाक्य | — | example sentences | → `/demo` |
| Call script stepper | **पुढे**, **मागे**, पुन्हा | next/back/repeat aliases | next, back, repeat | CustomEvent `bimabol-script`; `CaseReferencePanel.tsx` |
| Ticket shortcut | तिकीट | — | ticket | Navigate latest case |
| Home | नुकसान सांगा, सर्व नोंदी, घड्याळ | — | start report, all reports, clock | Shell handlers |
| Report who | माझे / दुसऱ्याचे | classifyWho | — | ReportPage + voice |
| Report confirm | हो, नाही, गाव बदला | — | — | `parseConfirmIntent` |
| Case ticket | (prompt i18n) | — | — | `CasePage` voice session |
| Case evidence | फोटो काढले, policy, passbook | — | — | `evidenceFromSpeech` |

**Gap:** Varhadi-specific phrases not listed; FAQ voice does not read full `source_url` aloud (answer + verified_on only).

---

## 6. Knowledge base outline (42 FAQ intents in `data/faqs.json`)

| # | Intent id | Topic |
|---|-----------|--------|
| 1 | 72h-start | When 72h starts |
| 2 | missed-72h | Missed window |
| 3 | what-say-14447 | What to say on helpline |
| 4 | no-sms | No SMS received |
| 5 | surveyor-when | Surveyor 48h |
| 6 | surveyor-late | Late surveyor |
| 7 | busy-line | Busy helpline |
| 8 | who-can-report | Family/CSC reporting |
| 9 | covered-perils | Covered perils |
| 10 | photos | Evidence photos |
| 11 | harvested-crop | Post-harvest 14d |
| 12 | offline | Offline use |
| 13 | legal-proof | Log not legal proof |
| 14 | whatsapp | WhatsApp bot |
| 15 | wild-animal | Wildlife rules |
| 16 | paddy-water | Paddy inundation |
| 17 | rejection | Rejection reasons |
| 18 | operator-mode | Operator profiles |
| 19 | delete | Delete everything |
| 20 | time-receipt | वेळेची पावती |
| 21 | policy-number | Policy field |
| 22 | bank-branch | Branch name only |
| 23 | area-acre | Area optional |
| 24 | taluka | Taluka |
| 25 | district | District |
| 26 | login | No login |
| 27 | cloud-data | No cloud farmer copy |
| 28 | aadhaar | No Aadhaar |
| 29 | gps | No GPS |
| 30 | audio-store | No stored audio |
| 31 | marathi-voice | Marathi TTS limits |
| 32 | family | Family member use |
| 33 | csc | CSC operator |
| 34 | ticket-format | Ticket format |
| 35 | confirm-yes | हो confirm |
| 36 | slow | हळू |
| 37 | repeat | पुन्हा |
| 38 | call-now | Call now |
| 39 | clock-colour | Clock colours |
| 40 | late-still | Late still call |
| 41 | assessment-10d | 10-day assessment |
| 42 | passbook-photo | Passbook photo |

**Maintenance:** Re-verify `source_url` against [docs/RESEARCH.md](RESEARCH.md); fix any FAQ that cites non-primary URLs.

---

## 7. New UI (full version) — status

| Feature | Status | Location |
|---------|--------|----------|
| Call readiness checklist | Done | `CaseReferencePanel` + `ready_items.json` |
| In-call script stepper + voice पुढे/मागे | Done | `call_scripts.json`, script events |
| Ticket + 48h/10d follow-up tracker | Done | `followUp.ts`, timeline rules; user marks `surveyorVisitAt` |
| Voice Q&A with sources | Done | `askVoice`, FAQ card on case |
| Optional वेळेची पावती | Done | `anchorBtn`, `/api/anchor` |

---

## 8. Phases, hours, gates

| Phase | Hours | Scope | Gate |
|-------|-------|-------|------|
| 0 | 4 | RESEARCH, PLAN, DATA_GAPS (this task) | Docs committed |
| 1 | 16–24 | Phone-only + reference API + data JSON | **Met:** `database.ts`, `server/index.mjs`, `data/*.json` |
| 2 | 12–16 | FAQ voice, stepper, trackers | **Met:** `CaseReferencePanel`, 42 FAQs |
| 3 | 8 | Anchor + export honesty | **Met:** anchor flow + About copy |
| 4 | 8 | Hackathon deliverables | **Open:** demo video, DECK sync, real 14447 test |
| 5 | 6–10 | Hardening | Pilot feedback, FAQ primary-source audit, STT proxy if funded |

**Cut list (last):** Sarvam STT proxy, full taluka gazetteer, Fastify migration, clock animation polish.

**Human-only tasks:** Real phone test 14447, YouTube demo, deck PDF refresh, pmfby portal spot-check, Maharashtra GR for localized cover 2026.

---

## 9. Remaining engineering (post-docs)

1. Update `docs/DECK.md` to mention reference API (not “no backend”).
2. Record demo video per `DEMO_SCRIPT.md`.
3. Align CI friend-test port docs (8080 vs 9091) with `BIMABOL_PORT`.
4. Audit all 42 FAQ answers against primary sources (see DATA_GAPS).
5. Optional: implement Sarvam STT when key available; keep 501 default.

---

## 10. Honest summary pointer

See **10-line summary** at end of [docs/DATA_GAPS.md](DATA_GAPS.md).