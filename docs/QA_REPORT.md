# BimaBol QA report

## Cycle 2 (2026-11-30)

- Removed every typing fallback. Voice and large tap buttons only.
- One microphone dock on every route (`Shell` + `voiceSession`).
- Docker and CI use host port **8080**.
- `docs/round1.txt` and `.env.example` are tracked.
- `npm test` 24 passed. `npm run e2e` 1 passed (mock speech, full report to case).
- Browser check on http://localhost:5173: home profiles, demo parse (soybean/hail/खेडगाव), report **माझे** then spoken loss then **हो**, case integrity, tel:14447, WhatsApp, evidence tick, about, delete confirmation cancelled.

# BimaBol QA report (Chat Q — cycle 1)

**Date:** 2026-11-30  
**Commands run:** `npm run build` ✓ · `npm test` ✓ (24 tests, 8 files)

## Automated status

| Check | Result |
|-------|--------|
| `npm run build` | Pass |
| `npm test` | Pass (parser 25 sentences, clock, hash chain, intents) |
| `npm run e2e` | **Missing** — no Playwright script in `package.json` |
| Docker local | Not run this session (CI uses `localhost:9191`) |

## Fixes in cycle 1

- **Typed fallback (SPEC):** `VoiceMic` now shows a text field when `showTypedFallback` (2+ STT errors / permission / unsupported) or when offline; wired to same `onHeard` path as voice.
- **Offline copy:** Shell banner text aligned with SPEC (type + clock still runs).
- **README:** Corrected claim that typing was removed.

## High / medium gaps (remaining)

1. **Global voice dock (PARTIAL):** Per-page `VoiceMic` on Home, Report, Case; no persistent dock with global commands (help, open case, clock time) on About/Demo.
2. **Chat Q docs (MISSING before this run):** `docs/round1.txt` not in repo — add from Round 1 hackathon file.
3. **`.env.example`:** SPEC requires it; create manually if editor blocks (comments only).
4. **Playwright e2e (MISSING):** Plan Section 8 Phase 3 — full flow with mock STT/TTS.
5. **Docker host port:** App uses **9191→8080** (documented in README/CI). Hackathon text often says `localhost:8080`; friend test must use **9191** unless port mapping is changed.
6. **Legacy `FlowPage.tsx`:** Unused route; typed fallback was only there until cycle 1.
7. **Setup step typed fields:** SPEC “field only” big buttons for mobile/policy/branch on setup — still voice + generic typed box (PARTIAL).

## Manual phone tests (user)

See `docs/MANUAL_TEST.md`.

## Assumptions

- Prior chats completed A1/A2/B (Dexie, report flow, case screen, Docker, CI).
- No pilot user statistics invented.