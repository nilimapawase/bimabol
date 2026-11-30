# BimaBol QA report

## Cycle 3 (full-version branch, 2026-11-30)

**Assumption:** Farmer PII never stored on server; reference rows only per `docs/PLAN.md`.

| Check | Result |
|-------|--------|
| `npm run build` | Pass |
| `npm test` | Pass (30 vitest + API test) |
| `npm run e2e` | Pass |
| `npm run data:check` | Pass (41 FAQs) |
| Farmer CRUD on server | Removed |
| Typed fallback | Restored in `VoiceMic` + docs |

**Automated:** reference health, FAQ match, anchor sign/verify, follow-up dates, parser 25 sentences, hash chain, clock.

**Manual phone tests:** see `docs/MANUAL_TEST.md` — real 14447 dial, Marathi TTS on device.

**Human-only:** portal submit, YouTube video, deck PDF re-export with updated backend wording.

## Cycle 2 (2026-11-30) — superseded on storage model

Prior cycle noted voice-only and SQLite farmer sync; full-version migrates to phone-only + reference API.