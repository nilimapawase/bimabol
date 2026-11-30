# BimaBol QA report

## Cycle 4 (full-version, 2026-11-30)

| Check | Result |
|-------|--------|
| Trilingual FAQs (mr/hi/en) with source URL and verified_on | `npm run data:check` |
| Anchor salt stays on the phone; POST body is a 64-hex hash | `anchor.test.ts`, api.test |
| `/api/extract` without a model key | `{ error: "key not set" }`; report uses the local parser |
| App with `/api` aborted | Playwright `home still opens when the reference API is stopped` |
| CI | push to `full-version` runs build, test, e2e, compose, curl `/` and `/api/health` |

**Manual browser matrix (not run on a physical phone in this session):**

| Viewport | Flow | Notes |
|----------|------|--------|
| 360×740 | Home → tap mic, it stays listening → report by voice → case → 14447 link → delete | Type box stays hidden unless the mic permission is blocked |
| 1280×800 | Same plus FAQ, time receipt, print | Reference banner when API is up; phone copy when it is not |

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