# Manual test checklist (Android Chrome + real mic)

Use HTTPS (Vercel) or `localhost`. Allow microphone when prompted.

## Report (voice)

- [ ] Home → **नुकसान सांगा** → who (mine / other)
- [ ] Speak a Marathi loss sentence (crop, village, hail/flood, time)
- [ ] Read-back → **हो** → case opens
- [ ] Clock shows green/amber/red with icon; reload keeps countdown

## Case

- [ ] Script visible; optional read-aloud text on screen if no Marathi TTS
- [ ] **14447** opens dialer (`tel:14447`)
- [ ] WhatsApp opens; policy/mobile only if checkbox on
- [ ] Ticket: speak or type 4–30 chars; character confirm; saved
- [ ] Evidence ticks; one photo; integrity **नोंद अखंड आहे ✓**

## Fallbacks

- [ ] Airplane mode: offline banner; clock still runs; microphone is the only input
- [ ] Every screen shows the gold microphone dock (no typing field)

## Operator

- [ ] Switch **डेमो डेटा** vs **ऑपरेटर** profiles; cases stay separate

## Docker (friend test)

```bash
git clone <your-repo>
cd bimabol
docker compose up --build
```

Open **http://localhost:9091** — main screen, no `.env`. Do not use port 8080; that port is Oracle on this PC.