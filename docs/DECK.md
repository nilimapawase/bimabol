# BimaBol pitch deck text (export to PDF)

Facts below were checked against `docs/RESEARCH.md` and `docs/DATA_GAPS.md` on 2026-11-30. This is not legal advice.

## Problem and solution

Under PMFBY, a Lok Sabha answer (4 August 2026, AU2671) says a farmer must intimate localised crop loss within 72 hours, including on toll-free 14447. The operational guidelines PDF still says 48 hours in places. BimaBol shows both and tells the farmer to report immediately, because the rule can vary by crop and calamity.

BimaBol (७२ तास) is a Marathi-first voice PWA. The farmer speaks the loss, hears a read-back, confirms, sees a conservative 72-hour clock, gets the words for helpline 14447, says the SMS ticket, and keeps evidence on the phone. It does not file a claim, predict a payout, or give legal advice.

Farmer names, mobiles, policy numbers, crops, villages, and photos stay on the phone (IndexedDB). The server holds only sourced reference data and optional time-receipt hashes.

## Who and how many

The people in the flow are insured smallholders in Maharashtra, family members, and service-centre operators. Press reports, citing the state agriculture department, put unseasonal rain and hail at 2,04,835 hectares across 29 districts (14 March–2 April 2026). A May–June 2026 figure of 61,004 hectares across 27 districts is in the Round 1 note and is not yet tied to a primary bulletin here. Not all of that land was insured. There is no published count of farmers who miss the 72-hour window. **No pilot users yet.**

## Depends on / what if costly or stops

- Reference server (Docker or the bundled snapshot): 42 FAQs, timelines, and call scripts, each with a source URL and `verified_on`. If that server stops, the phone keeps the last snapshot and the whole report flow still runs offline by typing.
- Web Speech: needs a network and may send audio to the browser vendor. This app does not store audio. If speech fails, is blocked, or becomes costly, the same steps use a typed field and large buttons.
- Optional time receipt: the phone posts only a 64-character hash. If the receipt service stops, the on-phone hash chain still runs.
- 14447, the Crop Insurance app, the bank, and the agriculture office remain the official routes. BimaBol does not replace them.

## Launch plan

No farmer has used this yet. First, time the same steps with 5–10 farmers. A later target, not a result, is about 30 insured farmers in one district: at least 24 save a 14447 ticket within 24 hours of speaking, and at least 27 confirmed records contain crop, village, loss, and time.

What was not found as of 2026-11-30, as one shipped product, is a Marathi flow that speaks the loss, reads it back, coaches the 14447 script, takes the ticket character by character, and keeps that log only on the phone, with a sourced voice FAQ and an optional time receipt. Pieces exist separately: 14447, the Crop Insurance app, WhatsApp 7065514447, Kisan e-Mitra, and informal 72-hour explainers.
