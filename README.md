# BimaBol (७२ तास)

Marathi voice assistant for the first hours after hail, flood, or a similar localised crop loss in Maharashtra, while the PMFBY 72-hour window is still open.

The farmer speaks. BimaBol turns that into a record (crop, village, loss, time), reads it back, starts a conservative clock, reads the words for helpline **14447**, saves the SMS ticket, and keeps evidence on the phone. It does not file a claim, predict a payout, or replace 14447, the Crop Insurance App, the bank, or the agriculture office.

Speaking and listening complete every step. Tap the gold microphone once. It stays on while you speak, including after you lift your finger, until a phrase is heard or you tap it again. The keyboard stays hidden. A type box appears only when this browser has no speech API or the microphone permission is blocked.

## 72-hour clock (where to see it)

- **Home** — on the status card for the case with the least time left (animated ring, live seconds).
- **Case screen** — full clock after you save a report.

The clock counts down from **72 hours after the event time** (earliest plausible time in that period, Asia/Kolkata). Colours: green above 48h, amber 24–48h, red under 24h, grey if late. It **updates every second** and **survives reload**. Spoken reminders at **24h, 12h, 6h, and 1h** left on the case screen (and in the browser if you allow notifications). If late, the app says to call 14447 anyway and keep the record.

## Run locally

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. The dev server is pinned to that port.

```bash
npm run build
npm test
npm run preview
```

## Live updates (Vercel)

1. Push to the `main` branch on GitHub.
2. [Vercel](https://vercel.com/new) imports this repo once (Vite, `npm run build`, output `dist`).
3. Each new push to `main` rebuilds and updates the live HTTPS URL automatically.

Open that link on Android Chrome, allow the microphone, and add to Home screen.

## Environment variables and API keys

None. Do not create a `.env` file. `.env.example` only explains that there is no key.

| Name | Required | Purpose |
|------|----------|---------|
| — | — | No API key, no database password, no speech-vendor key |

Web Speech, when the browser supports it, sends audio to the browser vendor. That is not a key you put in this repo. If speech is unavailable, the gold microphone shows that, and the same steps still have large buttons.

## What is new in Round 2

From the Round 1 starter: speech hooks, the step flow, and the basic parser. Written for Round 2: SQLite API, phone database when that API is absent, the 72-hour clock, hash-chained log, case screen, evidence, export, operator profiles, Docker Compose, and CI.

## Docker (production build in a container)

```bash
docker compose up --build
```

Open **http://localhost:8080** (or set `BIMABOL_PORT=9091` in a local `.env` if port 8080 is taken). No secret keys. Docker runs nginx plus a **reference API** (sourced PMFBY data, FAQ, optional time receipts). **Farmer profiles, cases, and photos stay on the phone** (IndexedDB). The header shows **संदर्भ सर्व्हर जोडला** when `/api/health` reports `reference`. Vercel serves the static app with bundled `public/reference-snapshot.json`.

**14447** is a `tel:14447` link. Android Chrome opens the dialer. A Windows PC has no dialer, so Windows asks which app should handle the call (choose Phone Link, then Always).

After you change code: run `docker compose up --build` again to refresh the container image.

## Phone

| Browser | Microphone | Spoken reply |
|---------|------------|--------------|
| Android Chrome on Vercel HTTPS | Best | Often has Marathi |
| Desktop Chrome on localhost:5173 | Works | Text on screen if no Marathi voice |
| iOS Safari | Unreliable | Limited |
| Firefox | Not supported | Varies |

**Gold microphone:** the app speaks the next line, beeps, then listens. A farmer who cannot read does not have to read the screen: say the answer in Marathi, Hindi, or English. Hold the button or tap once if the mic is quiet. Before the first use, a privacy note says speech may go to the browser's speech service.

## Where a spoken report is stored

Nothing is copied to a cloud account. Farmer records stay in IndexedDB (`bimabol-phone`) on every deploy. Docker SQLite holds only reference tables and anchor hashes (`data/bimabol.sqlite` on the API volume).

Open **मुख्य**. **सर्व शेतकऱ्यांच्या नोंदी** lists every farmer saved on this phone. Say **सर्व नोंदी** and the app reads the latest ones aloud. Open a row to hear the 14447 script again.

## Voice flow (matches the product spec)

1. **नुकसान सांगा** — spoken opening line on Home.
2. Who: for you or for another farmer (say it, or tap **माझे** / **दुसऱ्याचे**).
3. Mobile, policy, branch — by voice, then **हो**.
4. Free report sentence; gaps at most three times.
5. Read-back; **हो** saves, **गाव बदला** fixes village, **हिंदी** / **English** / **फोन करा**.
6. Animated 72-hour clock and reminders.
7. 14447 script spoken; Call **14447**; WhatsApp **7065514447**.
8. Ticket by voice, character repeat, then save.
9. Evidence by voice (`फोटो काढले`, policy, passbook, …) or camera for photos only.

## Demo data

On **Home**, tap **डेमो डेटा तयार करा** to create the labelled demo profile (deletable). On **`/demo`**, tap **10 Marathi, 10 Hindi, and 5 mixed** sentences (`src/config/demoReportSentences.ts`) to inject parser output.

```bash
npm run e2e
```

### End-to-end voice checklist (manual, HTTPS)

1. Home → **नुकसान सांगा** → Report: who → setup (**हो**) → speak loss → read-back (**हो**).
2. Case: hear clock + 14447 script; **Call 14447**; say ticket → character repeat → **हो**.
3. Evidence: say **फोटो काढले** or tap checklist; **Share** / **Print** (Self-maintained farmer record).
4. Reload: clock and record persist; reminders fire once per threshold on the case screen.
5. Offline banner: the clock still runs. Speech needs a network; use the microphone again when you are back online.

**Marathi (10):**

1. आज सकाळी गारपीट झाली, माझ्या सोयाबीनचे नुकसान झाले, गाव खेडगाव.
2. काल रात्री ढगफुटी झाली, कापूस गेला, वर्धा जिल्हा.
3. परवा दुपारी शेतात पाणी साचले, तूर खराब झाली, अडीच एकर.
4. माझा मोबाईल नंबर नऊ आठ दोन शून्य एक दोन तीन चार पांच सहा.
5. नाही, गाव खेडगाव नाही, पिंपळगाव.
6. दीड एकर कांद्याचे नुकसान झाले, गारपीट, आत्ता पाहिले.
7. अडीच एकर द्राक्ष बाग वादळात पडली, परवा दुपारी.
8. गारपीट झाली... सोयाबीन.
9. आज morning मध्ये hailstorm आला, my soyabean damage झाले, village is Pimpalgaon.
10. ऊस पाण्यात गेला, 6 तासांपूर्वी पूर आला.

**Hindi (10):**

1. कल शाम ओलावृष्टि हुई, मेरी कपास की फसल खराब हो गई, जिला नागपुर.
2. आज सुबह ओले पड़े सोयाबीन का नुकसान
3. बाढ़ से कपास खराब हुई
4. कल रात झंझा कपास नागपुर
5. पूर्वी पूर तूर नुकसान
6. दोपहर गेहूं ओले
7. मका फसल पानी
8. हरभरा ओला कल
9. ज्वारी पूर कल शाम
10. बाजरी गारपीट आज

## Privacy

Farmer names, mobiles, policy numbers, crops, villages, and photos stay in IndexedDB on the phone. Docker SQLite holds sourced reference rows and anchor hashes only. No login, no Aadhaar number, no GPS, no bank account number, no stored audio, no analytics. See [SECURITY.md](SECURITY.md).

On this PC, if port 8080 is already in use, create a git-ignored `.env` with `BIMABOL_PORT=9091`. CI leaves the variable unset and curls `http://localhost:8080`.

## License

MIT.