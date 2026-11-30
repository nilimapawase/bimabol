# SPEC traceability (strict read of repo — 2026-11-30)

Status: **Done** | **Partial** | **Missing**

| ID | Requirement | Implementation | Status | Test |
|----|-------------|----------------|--------|------|
| R1 | Routes /, /report, /case/:id, /demo, /about | `src/App.tsx` | Done | Manual / build |
| R2 | Dexie storage; privacy flag localStorage | `src/db/database.ts`, `storage/store.ts` | Done | `caseService.test.ts` |
| R3 | Report flow steps 1–6 | `src/pages/ReportPage.tsx` | Done | Manual / parser tests |
| R4 | 36 districts, crops, loss, time parser | `src/parse/vocab.ts`, `reportParser.ts` | Done | `reportParser.test.ts` (25) |
| R5 | 72h clock colour + icon + reload | `src/domain/clock.ts`, `ClockDisplay.tsx` | Done | `clock.test.ts` |
| R6 | Reminders 24/12/6/1h | `clockReminders.ts`, `ClockDisplay` | Done | `clockReminders.test.ts` |
| R7 | Case script, 14447, WhatsApp, ticket | `CasePage.tsx` | Done | Manual |
| R8 | Evidence + photo SHA-256 IndexedDB | `utils/photo.ts`, `CasePage` | Done | Manual |
| R9 | Hash-chained event log + verify UI | `domain/hashChain.ts` | Done | `hashChain.test.ts` |
| R10 | Export print / share / JSON | `PrintPage.tsx`, `CasePage` | Done | Manual |
| R11 | Operator profiles | `HomePage`, `database.ensureDemoProfiles` | Done | Manual |
| R12 | Demo 10+10+5 parser box | `DemoPage`, `demoReportSentences.ts` | Done | Manual |
| R13 | Voice: beep, 8s, conf 0.6/0.35, latin retry | `VoiceMic.tsx`, `useRecognition.ts` | Done | Manual |
| R14 | Voice stays listening after one tap. Type box only if speech API is missing or mic permission is blocked | `VoiceMic.tsx`, `useRecognition.ts` | Done | Manual |
| R15 | Global mic dock all screens | `Shell.tsx`, `voiceSession.tsx` | Done | e2e |
| R16 | docker compose on port 8080, no keys | `Dockerfile`, `docker-compose.yml` | Done | CI workflow |
| R17 | Security headers CSP | `nginx/nginx.conf`, `vercel.json` | Done | curl in CI |
| R18 | Delete all wipes IDB + caches | `wipeAllData` | Done | Manual |
| R19 | Vitest parser/clock/hash/intents | `*.test.ts` | Done | `npm test` |
| R20 | Playwright e2e | `e2e/app.spec.ts` | Done | `npm run e2e` |
| R21 | docs/round1.txt | `docs/round1.txt` | Done | read |
| R22 | PWA BimaBol name, lang mr | `vite.config.ts`, `index.html` | Done | Manual |
| R23 | Reference API + snapshot | `server/index.mjs`, `public/reference-snapshot.json` | Done | `server/api.test.mjs` |
| R24 | Farmer data phone-only | `src/db/database.ts`, `phoneStore.ts` | Done | api.test + manual |
| R25 | Voice FAQ + sources | `CaseReferencePanel`, `/api/voice/answer` | Done | api.test |
| R26 | Time receipt anchor | `/api/anchor`, Case screen | Done | api.test |
| R27 | 48h/10d follow-up UI | `followUp.ts`, `CaseReferencePanel` | Done | unit test |
| R28 | Build ID + SW refresh | `buildMeta.ts`, `Shell.tsx` | Done | build |
| R29 | Demo via button only | `HomePage`, `phoneStore` | Done | manual |
| R30 | 128-bit per-case anchor salt, phone only | `src/domain/anchor.ts`, `CaseReferencePanel` | Done | `anchor.test.ts` |
| R31 | 40+ FAQs in Marathi, Hindi, and English | `data/faqs.json`, `scripts/data-check.mjs` | Done | `npm run data:check` |
| R32 | Extract optional; missing model key | `server/index.mjs`, `extractClient.ts` | Done | `api.test.mjs` |
| R33 | CI on `full-version`; compose default port 8080 | `.github/workflows/ci.yml` | Done | workflow |
| R34 | No farmer payload to the server | `database.ts`, `extractClient.ts` | Done | api 404 on `/api/profiles` |