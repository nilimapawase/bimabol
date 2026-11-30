# BimaBol full-version plan (this repo)

**Decision (30 Nov 2026):** Farmer profiles, cases, photos stay **only** in Dexie (`bimabol-phone`). Server SQLite holds **reference data + anchor receipts** and optional `/api/extract`. Evolve `server/index.mjs` (keep `node:sqlite` for Docker Alpine compatibility).

## Contradictions (must fix)

| Issue | Evidence | Resolution |
|-------|----------|------------|
| Farmer data on server | `server/index.mjs` CRUD | Remove in Phase 1; `database.ts` → phone only |
| Typing fallback | QA cycle 2 vs `VoiceMic.tsx` 224–248 vs SPEC | Keep SPEC behaviour; fix TRACEABILITY/README/QA |
| DECK “no backend” vs README SQLite | docs | DECK/README: reference API only |
| Ports 9091 vs 8080 | compose, CI | `BIMABOL_PORT` default 8080; `.env` 9091 on dev PC |
| Auto demo seed | `phoneStore.seed`, `seedDemoProfiles` | Button “डेमो डेटा तयार करा” only |
| Fastify in master prompt | Actual stack | **Extend** existing Node HTTP server |

## Gap table (summary)

| ID | Requirement | Status | Evidence |
|----|-------------|--------|----------|
| R1–4 | Routes, Dexie, report, parser | Done | `App.tsx`, `ReportPage`, tests |
| R5–6 | Clock + reminders | Done | `clock.ts`, tests |
| R7–10 | Case, evidence, hash, export | Done | `CasePage`, `hashChain.ts` |
| R11 | Profiles | Partial → Done after demo button | `HomePage` |
| R12 | Demo sentences | Done | `DemoPage` |
| R13–14 | Voice + typing fallback | Partial | Restore docs; permission path |
| R15 | Global mic | Done | `Shell`, `voiceSession` |
| R16 | Docker no keys | Done | compose |
| R17–20 | Security, delete, tests, e2e | Done | CI, playwright |
| D1 | Reference API + snapshot | Missing → Phase 1–2 | — |
| D2 | Voice FAQ sourced | Missing → Phase 3 | — |
| D3 | Server anchor receipt | Missing → Phase 1–3 | — |
| D4 | 48h/10d follow-up tracker | Missing → Phase 3 | — |
| D5 | Call readiness + in-call stepper | Missing → Phase 3 | — |
| D6 | Build ID + SW update banner | Missing → Phase 0 | — |

Round 1 prompt steps 1–10: steps 1–9 **Done** in app; step 10 evidence/share **Done**; coach/tracker/FAQ **Partial** after Phase 3.

## Architecture

```
PWA (Dexie farmers) ──GET──► nginx:8080 ──► API:8787 ──► SQLite (reference + anchors)
         │                              POST /api/extract, /api/anchor
         └── IndexedDB reference cache + public/reference-snapshot.json
```

## Reference schema (every row)

`source_name`, `source_url`, `verified_on` (ISO date).

Tables: `districts`, `crops`, `perils`, `channels`, `timeline_rules`, `faqs`, `call_scripts`, `ready_items`, `anchors` (hash, signed_at, signature).

## API (target)

| Method | Path | Purpose |
|--------|------|---------|
| GET | /api/health | `{ ok, store: 'reference' }` |
| GET | /api/reference/:table | List (table enum) |
| GET | /api/faq?q= | Search FAQs |
| POST | /api/voice/answer | Intent match `{ text, lang }` |
| POST | /api/anchor | Sign `{ hash }` |
| GET | /api/anchor/verify?hash=&sig= | Verify |
| POST | /api/extract | Existing null-only parser |
| POST | /api/stt | 501 unless `SARVAM_API_KEY` |

## Voice coverage (new)

| Screen | Marathi commands |
|--------|------------------|
| Global | फोन करा, विचारा, उदाहरण, घड्याळ, तिकीट, पुढे, मागे, पुन्हा |
| Call helper | पुढे, मागे, पुन्हा सांगा |
| FAQ | विचारा + read answer |

## Phases and gates

| Phase | Hours | Gate |
|-------|-------|------|
| 0 Hygiene | 2 | tests green, tag, branch |
| 1 Server pivot | 4 | api.test passes, no farmer routes |
| 2 Data + snapshot | 3 | `npm run data:check` |
| 3 Frontend features | 6 | e2e extended |
| 4–8 QA/docs/deploy | 4 | TRACEABILITY, CI |

**Cut order:** STT proxy, talukas, animation polish, push reminders.

## Human-only

Real 14447 call, YouTube demo, deck PDF export, portal submit.