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
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  )
  const [misses, setMisses] = useState(0)
  const [holdTalk, setHoldTalk] = useState(false)
  const heard = useRef(onHeard)
  const prev = useRef(false)
  const sttRetry = useRef<0 | 1 | 2>(0)
  const armed = useRef(false)
  const silenceSpoken = useRef(false)
  heard.current = onHeard

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => {
      setOnline(false)
      speak(t(lang, 'offline'))
    }
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [lang, speak])

  useEffect(() => {
    if (!rec.listening) {
      setWaiting(false)
      silenceSpoken.current = false
      return
    }
    const id = window.setTimeout(() => setWaiting(true), 8000)
    return () => window.clearTimeout(id)
  }, [rec.listening])

  useEffect(() => {
    if (!waiting || silenceSpoken.current) return
    silenceSpoken.current = true
    speak(t(lang, 'stillListening'))
  }, [waiting, lang, speak])

  useEffect(() => {
    if (rec.failureCount >= 2) setMisses(rec.failureCount)
  }, [rec.failureCount])

  const startListen = useRef(rec.start)
  startListen.current = rec.start

  useEffect(() => {
    if (privacy) return
    let cancel = false
    speak(prompt, {
      onend: () => {
        if (cancel || !armed.current) return
        beep()
        startListen.current()
      },
    })
    return () => {
      cancel = true
    }
  }, [prompt, privacy, speak])

  useEffect(() => {
    if (rec.lastNoise) {
      setHoldTalk(true)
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
          armed.current = false
          rec.clearTranscript()
          return
        }
        if (cmd === 'slow') {
          speak(prompt, { rate: 0.65, onend: () => startListen.current() })
          rec.clearTranscript()
          return
        }
        if (parseConfirmIntent(text) === 'repeat') {
          speak(prompt, { onend: () => startListen.current() })
          rec.clearTranscript()
          return
        }
        if (pending && parseConfirmIntent(text) === 'yes') {
          heard.current(pending)
          setPending('')
        } else if (pending && parseConfirmIntent(text) === 'no') {
          setPending('')
          speak(t(lang, 'lowConf'), { onend: () => startListen.current() })
        } else if (conf !== null && conf > 0 && conf < 0.35) {
          setMisses((n) => n + 1)
          speak(t(lang, 'lowConf'), { onend: () => startListen.current() })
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
      <p className="text-center text-sm text-[var(--muted)]">
        {holdTalk ? t(lang, 'holdTalk') : t(lang, 'holdMic')}
      </p>
      <button
        type="button"
        className={`mic-orb ${rec.listening ? 'live' : ''}`}
        disabled={privacy || !rec.supported}
        aria-pressed={rec.listening}
        aria-label={rec.listening ? t(lang, 'micStop') : t(lang, 'micStart')}
        onPointerDown={(e) => {
          if (!holdTalk || privacy || !rec.supported) return
          e.preventDefault()
          armed.current = true
          beep()
          rec.start()
        }}
        onPointerUp={() => {
          if (!holdTalk) return
          armed.current = false
          rec.stop()
        }}
        onPointerLeave={() => {
          if (!holdTalk || !rec.listening) return
          armed.current = false
          rec.stop()
        }}
        onClick={() => {
          if (holdTalk || privacy || !rec.supported) return
          if (!rec.listening) {
            armed.current = true
            beep()
            rec.start()
          } else {
            armed.current = false
            rec.stop()
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {rec.listening ? t(lang, 'micStop') : t(lang, 'micStart')}
      </button>
      {rec.transcript && (
        <p className="text-center text-[var(--gold)]">
          {t(lang, 'heard')}: {rec.transcript}
        </p>
      )}
      {waiting && <p className="text-center">{t(lang, 'stillListening')}</p>}
      {(!rec.supported || rec.permissionDenied || !online || misses >= 2) && (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const value = typed.trim()
            if (!value) return
            heard.current(value)
            setTyped('')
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
