import { useCallback, useEffect, useRef, useState } from 'react'
import type { SpeechLang } from './useSpeech'

const FAILURE_ERRORS = new Set(['network', 'audio-capture'])

function getRecognitionCtor():
  | (new () => SpeechRecognition)
  | undefined {
  if (typeof window === 'undefined') return undefined
  return window.SpeechRecognition ?? window.webkitSpeechRecognition
}

export type RecognitionFailureReason =
  | 'no-speech'
  | 'network'
  | 'audio-capture'
  | 'not-allowed'
  | 'unsupported'
  | 'other'

export function useRecognition(lang: SpeechLang) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [confidence, setConfidence] = useState<number | null>(null)
  const [failureCount, setFailureCount] = useState(0)
  const [permissionDenied, setPermissionDenied] = useState(false)
  const [supported, setSupported] = useState(true)
  const [lastNoise, setLastNoise] = useState(false)
  const recRef = useRef<SpeechRecognition | null>(null)
  const langRef = useRef(lang)
  const genRef = useRef(0)
  const keepRef = useRef(false)
  langRef.current = lang

  useEffect(() => {
    setSupported(!!getRecognitionCtor())
  }, [])

  useEffect(() => {
    if (recRef.current) recRef.current.lang = lang
  }, [lang])

  const stop = useCallback(() => {
    keepRef.current = false
    genRef.current += 1
    const rec = recRef.current
    recRef.current = null
    try {
      rec?.abort()
    } catch {
      /* already ended */
    }
    setListening(false)
  }, [])

  const start = useCallback((overrideLang?: SpeechLang) => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) {
      setSupported(false)
      return
    }
    const mine = ++genRef.current
    keepRef.current = true
    const previous = recRef.current
    recRef.current = null
    try {
      previous?.abort()
    } catch {
      /* already ended */
    }

    const rec = new Ctor()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = overrideLang ?? langRef.current
    rec.maxAlternatives = 1
    let finalText = ''

    rec.onstart = () => {
      if (mine !== genRef.current) return
      setListening(true)
    }
    rec.onresult = (event: SpeechRecognitionEvent) => {
      if (mine !== genRef.current) return
      let text = ''
      let conf = 0
      let isFinal = false
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]!
        text += result[0]!.transcript
        if (result.isFinal) {
          isFinal = true
          conf = result[0]!.confidence
        }
      }
      setTranscript(text)
      if (conf > 0) setConfidence(conf)
      if (isFinal && text.trim()) finalText = text.trim()
    }
    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (mine !== genRef.current) return
      if (event.error === 'aborted' || event.error === 'no-speech') return
      if (event.error === 'not-allowed') {
        keepRef.current = false
        setPermissionDenied(true)
        setFailureCount((c) => c + 1)
        setListening(false)
        return
      }
      if (event.error === 'audio-capture') setLastNoise(true)
      if (event.error === 'network') {
        setFailureCount((c) => c + 1)
        return
      }
      if (FAILURE_ERRORS.has(event.error)) setFailureCount((c) => c + 1)
    }
    rec.onend = () => {
      if (mine !== genRef.current) return
      if (finalText) {
        keepRef.current = false
        setListening(false)
        return
      }
      if (!keepRef.current) {
        setListening(false)
        return
      }
      window.setTimeout(() => {
        if (mine !== genRef.current || !keepRef.current) return
        try {
          rec.start()
        } catch {
          /* start while already running */
        }
      }, 400)
    }

    recRef.current = rec
    try {
      rec.start()
    } catch {
      if (mine === genRef.current) setListening(false)
    }
  }, [])

  const toggle = useCallback(() => {
    if (listening) stop()
    else start()
  }, [listening, start, stop])

  const resetFailures = useCallback(() => {
    setFailureCount(0)
    setPermissionDenied(false)
  }, [])

  const clearTranscript = useCallback(() => {
    setTranscript('')
    setConfidence(null)
  }, [])

  const clearNoise = useCallback(() => setLastNoise(false), [])

  return {
    listening,
    transcript,
    confidence,
    failureCount,
    permissionDenied,
    supported,
    start,
    stop,
    toggle,
    resetFailures,
    clearTranscript,
    lastNoise,
    clearNoise,
  }
}
