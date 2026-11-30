import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'
import { parseConfirmIntent } from '../flow/intents'
import { voiceCommand } from '../flow/reportVoice'
import { PrivacyNote, shouldBlockMic } from '../speech/PrivacyNote'
import { mostlyLatin } from '../speech/latinHeavy'
import { useRecognition } from '../speech/useRecognition'
import { useSpeech, type SpeechLang } from '../speech/useSpeech'

type Props = {
  lang: SpeechLang
  prompt: string
  onHeard: (text: string) => void
}

function beep() {
  try {
    const Ctx = window.AudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.04
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.08)
    osc.onended = () => void ctx.close()
  } catch {
    /* beep is optional */
  }
}

export function VoiceMic({ lang, prompt, onHeard }: Props) {
  const { speak, visibleOnly } = useSpeech(lang)
  const rec = useRecognition(lang)
  const [privacy, setPrivacy] = useState(shouldBlockMic)
  const [waiting, setWaiting] = useState(false)
  const [pending, setPending] = useState('')
  const [typed, setTyped] = useState('')
  const [misses, setMisses] = useState(0)
  const [online, setOnline] = useState(() => navigator.onLine)
  const heard = useRef(onHeard)
  const prev = useRef(false)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const holdMode = useRef(false)
  const sttRetry = useRef<0 | 1 | 2>(0)
  heard.current = onHeard

  const clearHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current)
    holdTimer.current = null
  }

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  useEffect(() => {
    if (!rec.listening) {
      setWaiting(false)
      return
    }
    const id = window.setTimeout(() => {
      setWaiting(true)
      speak(t(lang, 'stillListening'))
    }, 8000)
    return () => window.clearTimeout(id)
  }, [rec.listening, lang, speak])

  const startListen = useRef(rec.start)
  startListen.current = rec.start

  useEffect(() => {
    if (privacy) return
    let started = false
    const begin = () => {
      if (started) return
      started = true
      beep()
      startListen.current()
    }
    speak(prompt, { onend: begin })
    return () => {
      started = true
    }
  }, [prompt, privacy, speak])

  useEffect(() => {
    if (rec.lastNoise) {
      speak(t(lang, 'noiseHigh'))
      rec.clearNoise()
    }
  }, [rec.lastNoise, rec, lang, speak])

  useEffect(() => {
    const was = prev.current
    prev.current = rec.listening
    if (was && !rec.listening) {
      const text = rec.transcript.trim()
      const conf = rec.confidence
      if (
        text &&
        lang === 'mr-IN' &&
        mostlyLatin(text) &&
        sttRetry.current < 2
      ) {
        sttRetry.current = (sttRetry.current + 1) as 1 | 2
        const alt: SpeechLang = sttRetry.current === 1 ? 'en-IN' : 'hi-IN'
        rec.clearTranscript()
        beep()
        rec.start(alt)
        return
      }
      sttRetry.current = 0
      if (text) {
        const cmd = voiceCommand(text)
        if (cmd === 'stop') {
          rec.clearTranscript()
          return
        }
        if (cmd === 'slow') {
          speak(prompt, { rate: 0.65 })
          rec.clearTranscript()
          return
        }
        if (parseConfirmIntent(text) === 'repeat') {
          speak(prompt)
          rec.clearTranscript()
          return
        }
        if (pending && parseConfirmIntent(text) === 'yes') {
          heard.current(pending)
          setPending('')
          setMisses(0)
        } else if (pending && parseConfirmIntent(text) === 'no') {
          setPending('')
          setMisses((n) => n + 1)
          speak(t(lang, 'lowConf'))
        } else if (conf !== null && conf > 0 && conf < 0.35) {
          setMisses((n) => n + 1)
          speak(t(lang, 'lowConf'))
        } else if (conf !== null && conf > 0 && conf < 0.6) {
          setPending(text)
          speak(`${t(lang, 'heard')}: ${text}. ${t(lang, 'right')}`)
        } else {
          heard.current(text)
        }
      }
      rec.clearTranscript()
    }
  }, [rec.listening, rec.transcript, rec, lang, pending, speak])

  return (
    <div className="voice-box">
      <PrivacyNote open={privacy} onDismiss={() => setPrivacy(false)} />
      <p className="text-lg">{prompt}</p>
      <p className="text-center text-sm text-[var(--muted)]">{t(lang, 'holdMic')}</p>
      <button
        type="button"
        className={`mic-orb ${rec.listening ? 'live' : ''}`}
        disabled={privacy || !rec.supported}
        aria-pressed={rec.listening}
        aria-label={rec.listening ? t(lang, 'micStop') : t(lang, 'micStart')}
        onClick={() => {
          if (privacy || !rec.supported) return
          if (holdMode.current) {
            holdMode.current = false
            return
          }
          if (!rec.listening) {
            beep()
            rec.start()
          } else rec.stop()
        }}
        onPointerDown={(e) => {
          if (privacy || !rec.supported) return
          holdMode.current = false
          clearHold()
          holdTimer.current = setTimeout(() => {
            holdMode.current = true
            if (!rec.listening) {
              beep()
              rec.start()
            }
          }, 400)
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {
            /* synthetic clicks may not capture */
          }
        }}
        onPointerUp={(e) => {
          clearHold()
          if (holdMode.current) rec.stop()
          try {
            e.currentTarget.releasePointerCapture(e.pointerId)
          } catch {
            /* already released */
          }
        }}
        onPointerCancel={() => {
          clearHold()
          if (holdMode.current) rec.stop()
          holdMode.current = false
        }}
      >
        {rec.listening ? t(lang, 'micStop') : t(lang, 'micStart')}
      </button>
      {rec.transcript && (
        <p className="text-center text-[var(--gold)]">
          {t(lang, 'heard')}: {rec.transcript}
        </p>
      )}
      {waiting && <p className="text-center">{t(lang, 'stillListening')}</p>}
      {(!online || !rec.supported || rec.permissionDenied || rec.failureCount + misses >= 2) && (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const value = typed.trim()
            if (!value) return
            heard.current(value)
            setTyped('')
            setMisses(0)
          }}
        >
          <label className="text-sm" htmlFor="field-type">
            {t(lang, 'typeThis')}
          </label>
          <input
            id="field-type"
            className="min-h-12 rounded-xl border border-slate-500 bg-slate-900 px-3 text-lg"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
          <button type="submit" className="btn min-h-12">
            {t(lang, 'typeSend')}
          </button>
        </form>
      )}
      {visibleOnly && <p className="text-center text-sm text-[var(--muted)]">{t(lang, 'noVoice')}</p>}
      {!rec.supported && (
        <p className="text-center text-sm text-[var(--muted)]">{t(lang, 'micRequired')}</p>
      )}
    </div>
  )
}
