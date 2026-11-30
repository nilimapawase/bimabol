# BimaBol final QA — 2026-11-30

Branch `full-version`. UI pass on `vite preview` at http://127.0.0.1:4173 in Cursor's browser, plus Vitest, the API test, and Playwright. A row is Pass only where this session saw the behaviour or a test asserted it.

## Requirement matrix

| ID | Source | Requirement | Where implemented | UI test result | Status |
|----|--------|-------------|-------------------|----------------|--------|
| A1 | Round 1 | Voice-first flow: speak the loss, hear it back, confirm | `src/pages/ReportPage.tsx`, `src/ui/VoiceMic.tsx` | Playwright `routes, voice report, case actions` reached the case from spoken steps | Pass |
| A2 | Round 1 | 72-hour clock, colours, survives reload | `src/domain/clock.ts`, `src/components/ClockDisplay.tsx` | Home showed the clock on the demo case; reload kept ticket AB12CD | Pass |
| A3 | Round 1 | Helpline 14447 script, nothing invented, ends with the ticket ask | `src/pages/CasePage.tsx` | Script named सोयाबीन, खेडगाव, वर्धा and included `कृपया तिकीट क्रमांक द्या.`; `tel:14447` present | Pass |
| A4 | Round 1 | Ticket log, character repeat, saved with time | `src/pages/CasePage.tsx`, `src/db/caseService.ts` | Typed AB12CD, saw `A B 1 2 C D`, then `जतन: AB12CD` after reload | Pass |
| A5 | Round 1 | Evidence checklist | `src/pages/CasePage.tsx` | Tapped विमा प्रत; list changed to `✓ विमा प्रत` | Pass |
| A6 | Round 1 | Demo data only from an explicit button | `src/db/phoneStore.ts`, `src/pages/HomePage.tsx` | Empty home until **डेमो डेटा तयार करा**; delete left zero profiles | Pass |
| A7 | Round 1 | Does not file claims | `src/components/SafetyBanner.tsx`, `src/constants/copy.ts` | Home and case showed the disclaimer | Pass |
| A8 | Round 1 | No login, no cloud farmer data | `src/db/database.ts`, `server/index.mjs` | Header said the record stays on the phone; API test 404s `/api/profiles` | Pass |
| B1 | Round 2 | Public repo | GitHub `nilimapawase/bimabol` | `git clone` of `https://github.com/nilimapawase/bimabol.git` succeeded with no credentials | Pass |
| B2 | Round 2 | `docker compose up --build` with no keys, main screen on port 8080 | `docker-compose.yml`, `Dockerfile` | Clean clone of `473ccbb`, no `.env`. Host port 8080 is Oracle `TNSLSNR`, so this PC used `BIMABOL_PORT=18080`. Title `BimaBol (७२ तास)`, `GET /api/health` `{"ok":true,"store":"reference","faqs":42}`, service worker cache `bimabol-473ccbb`. Then `docker compose down` | Pass |
| B3 | Round 2 | 300+ lines of own code | `src/`, `server/` | `src` is well above 300 lines | Pass |
| B4 | Round 2 | Demo video ≤ 3 min | `docs/DEMO_SCRIPT.md` | Script is 3:00. No video file in the repo | Partial |
| B5 | Round 2 | Text deck: problem, users, dependencies, launch | `docs/DECK.md` | Read against `docs/RESEARCH.md`; no new statistics | Pass |
| B6 | Round 2 | One core flow works end to end | `e2e/app.spec.ts` | Playwright passed report → case → ticket → evidence → FAQ | Pass |
| C1 | SPEC | Routes `/`, `/report`, `/case/:id`, `/demo`, `/about` | `src/App.tsx` | All five opened | Pass |
| C2 | SPEC | Voice rules: beep, 8s line, commands, confidence, offline typing | `src/ui/VoiceMic.tsx`, `src/speech/useRecognition.ts` | Offline showed `इंटरनेट नाही` and `#field-type`. 8s line seen in the Playwright failure snapshot before the helper fix. Hold-to-talk is coded for a noise error and was not triggered here | Partial |
| C3 | SPEC | Parser: crops, 36 districts, times, amounts, mixed speech | `src/parse/reportParser.ts`, `src/domain/eventTime.ts` | Vitest 25 sentences plus 20 new lines; demo page inject showed soybean/hail/खेडगाव/06:00 | Pass |
| C4 | SPEC | Clock bands, reminders, late copy | `src/domain/clock.ts`, `src/domain/clockReminders.ts` | `clock.test.ts`, `clockReminders.test.ts`. UI showed the clock and the 48h/72h line | Pass |
| C5 | SPEC | Case screen: script, call, WhatsApp default off, ticket, evidence, export | `src/pages/CasePage.tsx`, `src/pages/PrintPage.tsx` | WhatsApp checkbox unchecked. Print route exists. JSON builder does not include photo blobs. Download and print dialog were not opened | Partial |
| C6 | SPEC | Hash chain ✓ / ⚠ | `src/domain/hashChain.ts`, `src/pages/CasePage.tsx` | Saw `नोंद अखंड आहे ✓`, then after **डेमो: नोंद बिघडवा** saw `नोंदीत बदल आढळला` | Pass |
| C7 | SPEC | Operator profiles, switch | `src/pages/HomePage.tsx` | Demo profile button appeared. A second profile was not added in the browser | Partial |
| C8 | SPEC | 10+10+5 demo sentences | `src/pages/DemoPage.tsx` | All 25 buttons injected; outputs recorded below | Pass |
| C9 | SPEC | Safety text on home, clock, script | `src/components/SafetyBanner.tsx` | Visible on home and case, including the 48h vs 72h line | Pass |
| C10 | SPEC | Security headers | `nginx/nginx.conf`, `vercel.json` | `curl -I http://localhost:18080/` returned CSP, `Permissions-Policy: microphone=(self), camera=(self), geolocation=(), payment=()`, `nosniff`, `no-referrer`, `X-Frame-Options: DENY` | Pass |
| C11 | SPEC | Tests | `src/**/*.test.ts`, `server/api.test.mjs`, `e2e/app.spec.ts` | Re-run at the end of this session | Pass |
| D1 | PLAN | Marathi voice coach plus 48h/10d follow-up | `src/domain/followUp.ts`, `src/components/CaseReferencePanel.tsx` | After the ticket, UI showed `४८ तास / १० दिवस मागोवा` and `47h 59m` | Pass |
| D2 | PLAN | Tamper log plus optional time receipt | `src/domain/hashChain.ts`, `src/domain/anchor.ts`, `POST /api/anchor` | Tamper warning seen. Receipt button is on the case. API test accepts only a 64-hex hash | Pass |
| D3 | PLAN | 42 sourced voice FAQs | `data/faqs.json` | Question `७२ तास कधी सुरू` answered with `(2026-11-30)` while the API was not running | Pass |
| D4 | PLAN | Offline, no login | `src/db/phoneStore.ts`, `public/reference-snapshot.json` | Offline banner and typed field; FAQ still answered from the snapshot | Pass |

## UI control log

| Control | Result | Note |
|---------|--------|------|
| Language mr / hi / en | Pass | Labels switched on Home, including English "Report immediately. Rules can vary by crop and calamity." |
| Mic button | Pass | Disabled until privacy OK; then enabled. This browser has no Marathi TTS (`आवाज नाही`) |
| Privacy note | Pass | Shown on a fresh flag; **समजले / OK** persists across reload |
| Demo create | Pass | Created **डेमो डेटा — राजू पाटील** only after the button |
| Demo remove | Pass | Covered by **Delete everything**, which removed the profile. The remove button is on Home |
| Case cards and clock | Pass | Card showed soybean, खेडगाव, hail, then ticket AB12CD after reload |
| Operator add | Partial | The voice profile hint is on Home. A second profile was not created |
| Offline banner | Pass | `इंटरनेट नाही. टाइप करा. घड्याळ चालू आहे.` |
| Footer Build ID | Pass | Browser preview showed `आवृत्ती: d5e783d`, which was `HEAD` before these commits. The clean-clone image stamps `bimabol-473ccbb`, matching `git rev-parse --short HEAD` |
| /report who, setup, gaps, confirm, commands | Pass | Playwright, not a second manual click-through |
| Typed fallback after two failures | Partial | Code in `VoiceMic.tsx` (`misses >= 2`). Not forced in the browser |
| Typed fallback offline | Pass | `#field-type` appeared when `navigator.onLine` was false |
| Hold-to-talk | Partial | Shown only after a recognition `audio-capture` noise flag. Not triggered |
| Silence line after 8s | Pass | Playwright page snapshot contained `मी ऐकत आहे. तुम्ही बोलू शकता.` |
| /case read-aloud, Call 14447 | Pass | **वाचा** present. Both call links are `tel:14447` |
| WhatsApp default off | Pass | Checkbox unchecked |
| Ticket voice and typing | Pass | Typing path in the browser. Voice path in Playwright |
| Evidence voice and tap | Pass | Tap verified. Voice phrase is covered by `evidenceFromSpeech` |
| Photo capture | Partial | Input is `accept=image/*` and `capture=environment`. Resize and SHA-256 are in `src/utils/photo.ts`. No file was chosen |
| FAQ box | Pass | Answer plus `2026-11-30` |
| 48h/10d tracker | Pass | Visible after the ticket save |
| Hash ✓ then tamper ⚠ | Pass | Both messages seen |
| Time receipt | Partial | Button **वेळेची पावती घ्या** is on the case. The preview had no API, so a receipt was not stored |
| Export print / share / JSON | Partial | Print link is `/case/:id/print` and the page title is "Self-maintained farmer record". Share and JSON were not downloaded |
| /demo 25 sentences | Pass | See the parser table. `पाणी` / `पानी` / `मोबाईल` no longer become Pune or Mumbai |
| /about | Pass | Edit detection, phone clock, not legal proof, Web Speech vendor line |
| Delete everything | Pass | IndexedDB counts 0, localStorage empty, no demo farmer afterwards |
| Empty, 3000 chars, `<script>`, bad phone/ticket | Partial | Ticket field rejects a bad format in code (`validateTicket`). Those strings were not pasted in the browser |
| Event older than 72h | Pass | Late copy is in `clock.ts` tests and `clockLateMsg` |
| Reload mid-flow | Pass | Case, ticket, and evidence survived a full reload |
| 360px width | Pass | `scrollWidth` 360, no horizontal overflow |
| Keyboard only | Partial | Controls are buttons and links with `:focus-visible` rings. A full tab walk was not completed |
| Contrast | Partial | Dark background, 18px type, gold focus ring. Not measured with a contrast tool |

## Demo sentence inject (browser)

Crop, loss, and time matched the sentences. `परवा दुपारी … पाणी साचले` no longer picks Pune. `माझा मोबाईल नंबर…` no longer picks Mumbai City. `जिल्हा वर्धा` and `जिला पुणे` still match those districts (Vitest).

## Counts

Fail: 0. Pass: 25 matrix rows (A1–A8, B1–B3, B5–B6, C1, C3–C4, C6, C8–C11, D1–D4). Partial: 4 matrix rows (B4 no video file, C2 hold-to-talk not triggered, C5 print/share/JSON not opened, C7 no second operator). UI log: 24 Pass, 9 Partial, 0 Fail.
