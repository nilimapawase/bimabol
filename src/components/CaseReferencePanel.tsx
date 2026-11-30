import { useEffect, useMemo, useState } from 'react'
import type { CaseRecord } from '../db/types'
import { loadReference, askVoice } from '../reference/referenceClient'
import { assessmentDueMs, formatCountdown, surveyorDueMs } from '../domain/followUp'
import { t } from '../i18n'
import type { SpeechLang } from '../speech/useSpeech'
import { useSpeech } from '../speech/useSpeech'
import { saveCase } from '../db/database'
import { isAnchorSalt, randomAnchorSalt, saltedHeadHash } from '../domain/anchor'

type ScriptRow = { id: string; order: number; line_mr: string; if_ask_mr?: string }
type ReadyRow = { id: string; label_mr: string }
type TimelineRow = { id: string; rule_mr: string; source_url: string }

export function CaseReferencePanel({ c, lang, onCase }: { c: CaseRecord; lang: SpeechLang; onCase: (n: CaseRecord) => void }) {
  const { speak } = useSpeech(lang)
  const [ready, setReady] = useState<string[]>([])
  const [step, setStep] = useState(0)
  const [scripts, setScripts] = useState<ScriptRow[]>([])
  const [readyItems, setReadyItems] = useState<ReadyRow[]>([])
  const [rules, setRules] = useState<TimelineRow[]>([])
  const [faqQ, setFaqQ] = useState('')
  const [faqA, setFaqA] = useState('')
  const [anchorMsg, setAnchorMsg] = useState('')

  useEffect(() => {
    void loadReference().then((snap) => {
      setScripts((snap.call_scripts as unknown as ScriptRow[]).sort((a, b) => a.order - b.order))
      setReadyItems(snap.ready_items as unknown as ReadyRow[])
      setRules(snap.timeline_rules as unknown as TimelineRow[])
    })
  }, [])

  const script = scripts[step]

  useEffect(() => {
    const onScript = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail
      if (detail === 'back') setStep((s) => Math.max(0, s - 1))
      if (detail === 'next') setStep((s) => Math.min(Math.max(scripts.length - 1, 0), s + 1))
      if (detail === 'repeat') {
        const line = scripts[step]?.line_mr
        if (line) speak(line)
      }
    }
    window.addEventListener('bimabol-script', onScript)
    return () => window.removeEventListener('bimabol-script', onScript)
  }, [scripts, step, speak])

  const surveyorDue = useMemo(() => (c.ticketSavedAt ? surveyorDueMs(c.ticketSavedAt) : null), [c.ticketSavedAt])
  const assessmentDue = useMemo(
    () => (c.surveyorVisitAt ? assessmentDueMs(c.surveyorVisitAt) : null),
    [c.surveyorVisitAt],
  )

  const toggleReady = (id: string) => {
    setReady((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
  }

  const ask = async (text: string) => {
    const res = await askVoice(text, lang)
    if (res.confidence < 0.35 || !res.answer) {
      const msg = t(lang, 'faqNone')
      setFaqA(msg)
      speak(msg)
      return
    }
    setFaqA(`${res.answer} (${res.sources?.[0]?.verified_on ?? ''})`)
    speak(res.answer)
  }

  const anchor = async () => {
    const head = c.events.length ? c.events[c.events.length - 1]!.hash : '0'.repeat(64)
    const salt = isAnchorSalt(c.anchorSalt) ? c.anchorSalt : randomAnchorSalt()
    const hash = await saltedHeadHash(head, salt)
    let res: Response
    try {
      res = await fetch('/api/anchor', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ hash }),
    })
    } catch {
      const next = { ...c, anchorSalt: salt }
      await saveCase(next)
      onCase(next)
      setAnchorMsg(t(lang, 'serverOff'))
      return
    }
    if (!res.ok) {
      const next = { ...c, anchorSalt: salt }
      await saveCase(next)
      onCase(next)
      setAnchorMsg(t(lang, 'serverOff'))
      return
    }
    const body = (await res.json()) as { hash: string; signature: string; signedAt: string }
    const next = { ...c, anchorSalt: salt, anchorReceipt: body }
    await saveCase(next)
    onCase(next)
    setAnchorMsg(t(lang, 'anchorOk'))
  }

  const verifyAnchor = async () => {
    const receipt = c.anchorReceipt
    if (!receipt) return
    const res = await fetch(
      `/api/anchor/verify?hash=${encodeURIComponent(receipt.hash)}&sig=${encodeURIComponent(receipt.signature)}`,
    )
    if (!res.ok) {
      setAnchorMsg(t(lang, 'anchorBad'))
      return
    }
    const body = (await res.json()) as { valid?: boolean }
    setAnchorMsg(body.valid ? t(lang, 'anchorValid') : t(lang, 'anchorBad'))
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="card">
        <p className="kicker">{t(lang, 'readyTitle')}</p>
        <ul className="flex flex-col gap-2">
          {readyItems.map((item) => (
            <li key={item.id}>
              <button type="button" className={`btn w-full text-left ${ready.includes(item.id) ? 'primary' : ''}`} onClick={() => toggleReady(item.id)}>
                {ready.includes(item.id) ? '✓ ' : ''}
                {item.label_mr}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <p className="kicker">{t(lang, 'callHelper')}</p>
        {script && <p className="text-xl font-semibold">{script.line_mr}</p>}
        {script?.if_ask_mr && <p className="text-sm text-[var(--muted)]">{script.if_ask_mr}</p>}
        <div className="mt-2 flex gap-2">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            {t(lang, 'back')}
          </button>
          <button type="button" className="btn" disabled={!scripts.length || step >= scripts.length - 1} onClick={() => setStep((s) => Math.min(scripts.length - 1, s + 1))}>
            {t(lang, 'next')}
          </button>
          <button type="button" className="btn" onClick={() => script && speak(script.line_mr)}>
            {t(lang, 'repeat')}
          </button>
        </div>
      </section>

      {c.ticket && (
        <section className="card">
          <p className="kicker">{t(lang, 'followTitle')}</p>
          {surveyorDue && (
            <p>
              {t(lang, 'surveyorDue')}: {formatCountdown(surveyorDue)} — {rules.find((r) => r.id === 'surveyor-48h')?.rule_mr}
            </p>
          )}
          <label className="text-sm">
            {t(lang, 'surveyorVisit')}
            <input
              type="datetime-local"
              className="ml-2 rounded border border-slate-600 bg-slate-900 px-2"
              onChange={(e) => {
                const iso = e.target.value ? new Date(e.target.value).toISOString() : undefined
                void (async () => {
                  const next = { ...c, surveyorVisitAt: iso }
                  await saveCase(next)
                  onCase(next)
                })()
              }}
            />
          </label>
          {assessmentDue && (
            <p className="mt-2">
              {t(lang, 'assessDue')}: {formatCountdown(assessmentDue)}
            </p>
          )}
        </section>
      )}

      <section className="card">
        <p className="kicker">{t(lang, 'faqTitle')}</p>
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void ask(faqQ)
          }}
        >
          <input
            className="min-h-12 rounded-xl border border-slate-500 bg-slate-900 px-3"
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            placeholder={t(lang, 'faqPlaceholder')}
          />
          <button type="submit" className="btn">
            {t(lang, 'faqAsk')}
          </button>
        </form>
        {faqA && <p className="mt-2 text-sm">{faqA}</p>}
      </section>

      <section className="card">
        <button type="button" className="btn" onClick={() => void anchor()}>
          {t(lang, 'anchorBtn')}
        </button>
        <p className="text-sm text-[var(--muted)]">{t(lang, 'anchorNote')}</p>
        {c.anchorReceipt && (
          <>
            <p className="text-xs break-all">
              {c.anchorReceipt.signedAt} — {c.anchorReceipt.signature.slice(0, 16)}…
            </p>
            <button type="button" className="btn" onClick={() => void verifyAnchor()}>
              {t(lang, 'anchorVerify')}
            </button>
          </>
        )}
        {anchorMsg && <p>{anchorMsg}</p>}
      </section>
    </div>
  )
}