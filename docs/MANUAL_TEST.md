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

## Microphone

- [ ] Tap **माइक** once. The label switches to **बंद** and stays there while you speak. It must not flip back to **माइक** on its own.
- [ ] No **हे उत्तर टाइप करा** box on Home, Report, Demo, or About while the mic is allowed.
- [ ] After a phrase, the next prompt is spoken and the mic listens again.

## Fallbacks

- [ ] Airplane mode: offline banner; clock still runs. Speech needs a network, so tap the mic again when you are back online.
- [ ] Browser with no speech API, or microphone permission blocked: one typed field for that step.
- [ ] Every screen shows the gold microphone dock and **14447** plus **Delete everything** (English) / **सर्व काढून टाका**

## Operator

- [ ] Switch **डेमो डेटा** vs **ऑपरेटर** profiles; cases stay separate

## Docker (friend test)

```bash
git clone <your-repo>
cd bimabol
docker compose up --build
```

With no `.env`, open **http://localhost:8080**. On this PC Oracle already owns `127.0.0.1:8080`, so a git-ignored `.env` with `BIMABOL_PORT=9091` is the local override. CI curls port 8080.