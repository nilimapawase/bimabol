# BimaBol (७२ तास)

Marathi-first voice PWA for the first hours after hail, flood, inundation, cloudburst, or landslide damages an insured crop, while the PMFBY intimation window is open.

The farmer speaks the loss. BimaBol reads it back, starts a conservative 72-hour clock, shows the words for helpline **14447**, saves the SMS ticket, and keeps evidence on the phone. It does not file a claim, predict a payout, give legal advice, or replace 14447, the Crop Insurance App, the bank, or the agriculture office.

The operational guidelines PDF says 48 hours in places. A Lok Sabha answer says 72 hours. The app says to report immediately, because the rule can vary by crop and calamity.

## Quick start

```bash
git clone -b full-version https://github.com/nilimapawase/bimabol.git
cd bimabol
docker compose up --build
```

Open **http://localhost:8080**. No `.env` and no API key. Set `BIMABOL_PORT` to change the host port (for example `BIMABOL_PORT=9091` when 8080 is taken).

## Run locally

```bash
npm ci
npm run dev
```

Open **http://localhost:5173**.

```bash
npm run build
npm test
npm run e2e
npm run data:check
npm run preview
```

## Tests

`npm test` runs Vitest (parser, clock, hash chain, intents) and the reference API test. `npm run e2e` runs Playwright. `npm run data:check` fails if any reference row lacks a source URL and `verified_on`, or if the FAQ file is under 42 rows.

## Demo data

Nothing is created until you tap **डेमो डेटा तयार करा** on Home. That profile is labelled **डेमो डेटा**. **डेमो डेटा काढा** removes it. On `/demo`, tap any of the 10 Marathi, 10 Hindi, and 5 mixed sentences to see the parsed crop, loss, district, and time.

## Browser limits

| Browser | Microphone | Spoken reply |
|---------|------------|--------------|
| Android Chrome on HTTPS | Best | Often has Marathi |
| Desktop Chrome on localhost | Works | Text on screen if no Marathi voice |
| iOS Safari | Limited | Limited |
| Firefox | Speech recognition often missing | Varies |

Web Speech needs a network and may send audio to the browser vendor. This app does not store that audio. If speech is missing, the microphone is blocked, recognition fails twice, or the phone is offline, the same step has a typed field. The clock still runs offline.

## Dependencies and fallbacks

- Phone: React, the local parser, IndexedDB. The report, clock, script, ticket, and evidence work with the API stopped.
- Optional reference API: 42 sourced FAQs, timelines, and call scripts. The built app also ships `public/reference-snapshot.json`.
- Optional time receipt: the phone adds a random salt, then posts only a 64-character hash. Names, mobiles, policy numbers, crops, villages, and photos are not sent.
- If the reference server or the speech service stops or becomes costly, typing and the on-phone snapshot still finish the flow. 14447 remains the official route.

## Privacy

No login. No Aadhaar, GPS, analytics, stored audio, or bank account number. Farmer records stay in IndexedDB on the phone. Docker SQLite holds reference rows and anchor hashes only. **Delete everything** wipes IndexedDB, localStorage, and caches.

The hash chain detects edits to the on-phone log. It uses the phone clock. It is not legal proof.

## Voice flow

1. **नुकसान सांगा**
2. For you, or for another farmer (the name is stored).
3. 10-digit mobile, policy number, bank branch name. Saved only after **हो**.
4. Free report. At most three gap questions.
5. Read-back. **हो** saves. **गाव बदला** fixes the village.
6. 72-hour clock. Green above 48 hours, amber from 24 to 48, red under 24, with an icon. Late copy still says to call 14447.
7. Script, Call **14447**, WhatsApp **7065514447** (policy and mobile only if you tick the box; default off).
8. Ticket by voice or typing, repeated character by character, saved with the time.
9. Evidence by voice or tap. Photos are resized to at most 1280px, hashed, and stored on the phone.

Commands on any step: हो, नाही, पुन्हा सांगा, हळू, थांबा, फोन करा, हिंदी, English, बदला.

## License

MIT.
