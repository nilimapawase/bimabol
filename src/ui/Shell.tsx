import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { SpeechLang } from '../speech/useSpeech'
import { useSpeech } from '../speech/useSpeech'
import { dialHelpline, helplineHref } from '../constants/helpline'
import { t, tMode } from '../i18n'
import { useServerStore } from '../storageMode'
import { voiceCommand } from '../flow/reportVoice'
import { VoiceMic } from './VoiceMic'
import { useVoiceDock } from '../speech/voiceSession'
import { clockState } from '../domain/clock'
import { getActiveProfileId, getCase, listAllCases, listCases, listProfiles } from '../db/database'
import { registerSW } from 'virtual:pwa-register'
import { BUILD_ID, BUILD_TIME } from '../config/buildMeta'
import { askVoice } from '../reference/referenceClient'

type Props = {
  lang: SpeechLang
  onLangChange: (lang: SpeechLang) => void
  children: ReactNode
  onDeleteAll: () => void
  resetKey?: number
}

export function Shell({ lang, onLangChange, children, onDeleteAll }: Props) {
  const serverStore = useServerStore()
  const dock = useVoiceDock()
  const { speak } = useSpeech(lang)
  const navigate = useNavigate()
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [needRefresh, setNeedRefresh] = useState(false)
  const location = useLocation()
  const links = [
    { to: '/', label: t(lang, 'navHome') },
    { to: '/report', label: t(lang, 'navReport') },
    { to: '/demo', label: t(lang, 'navDemo') },
    { to: '/about', label: t(lang, 'navAbout') },
  ]

  useEffect(() => {
    registerSW({
      onNeedRefresh() {
        setNeedRefresh(true)
      },
    })
  }, [])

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

  const active = (to: string) =>
    location.pathname === to || (to !== '/' && location.pathname.startsWith(to))

  const speakClock = async () => {
    const caseMatch = location.pathname.match(/^\/case\/([^/]+)/)
    let eventIso: string | undefined
    if (caseMatch) {
      eventIso = (await getCase(caseMatch[1]!))?.eventTimeIso
    }
    if (!eventIso) {
      const pid = await getActiveProfileId()
      const cases = await listCases(pid)
      eventIso = cases[0]?.eventTimeIso
    }
    if (!eventIso) {
      speak(t(lang, 'noCases'))
      return
    }
    const state = clockState(Date.parse(eventIso))
    if (state.late) speak(t(lang, 'clockLateMsg'))
    else speak(`${state.hours} ${t(lang, 'hours')} ${state.minutes} ${t(lang, 'mins')}`)
  }

  const onDockHeard = (text: string) => {
    const command = voiceCommand(text)
    if (command === 'call') {
      dialHelpline()
      dock.dispatch(text)
      return
    }
    if (command === 'hindi') {
      onLangChange('hi-IN')
      return
    }
    if (command === 'english') {
      onLangChange('en-IN')
      return
    }
    if (command === 'marathi') {
      onLangChange('mr-IN')
      return
    }
    if (command === 'help') {
      speak(t(lang, 'helpLine'))
      return
    }
    if (command === 'clock') {
      void speakClock()
      return
    }
    if (command === 'report' && location.pathname !== '/report') {
      navigate('/report')
      return
    }
    if (command === 'ask') {
      void (async () => {
        const q = text.replace(/विचारा|ask question|पृच्छा/gi, '').trim()
        const res = await askVoice(q || text, lang)
        if (res.answer) {
          const when = res.sources?.[0]?.verified_on
          speak(when ? `${res.answer}` : res.answer)
        } else speak(t(lang, 'faqNone'))
      })()
      return
    }
    if (command === 'example') {
      navigate('/demo')
      return
    }
    if (command === 'next' || command === 'back' || command === 'repeat') {
      window.dispatchEvent(new CustomEvent('bimabol-script', { detail: command }))
      return
    }
    if (command === 'ticket' && !location.pathname.startsWith('/case/')) {
      void (async () => {
        const cases = await listAllCases()
        const latest = cases[0]
        if (!latest) {
          speak(t(lang, 'noCases'))
          return
        }
        navigate(`/case/${latest.id}`)
      })()
      return
    }
    if (command === 'allReports') {
      void (async () => {
        const [cases, profiles] = await Promise.all([listAllCases(), listProfiles()])
        if (!cases.length) {
          speak(t(lang, 'noCases'))
          return
        }
        const line = cases
          .slice(0, 5)
          .map((c) => {
            const name = profiles.find((p) => p.id === c.profileId)?.name ?? ''
            return [name, c.village, c.crop].filter(Boolean).join(' ')
          })
          .join('. ')
        speak(line)
      })()
      return
    }
    dock.dispatch(text)
  }

  return (
    <div className="app-shell">
      {!online && (
        <div className="card" role="status">
          {t(lang, 'offline')}
        </div>
      )}
      {needRefresh && (
        <div className="card flex flex-wrap items-center justify-between gap-2" role="status">
          <span>{t(lang, 'swUpdate')}</span>
          <button type="button" className="btn primary" onClick={() => window.location.reload()}>
            {t(lang, 'refreshApp')}
          </button>
        </div>
      )}
      <header className="flex flex-col gap-3">
        <div className="brand">
          <Link to="/" className="brand-mark">
            <span className="brand-seal">७२</span>
            <span>
              <h1>BimaBol</h1>
              <p>{tMode(lang, 'brandSub', serverStore)}</p>
            </span>
          </Link>
          <label className="lang-row">
            <span className="sr-only">भाषा</span>
            <select
              aria-label="भाषा"
              value={lang}
              onChange={(e) => onLangChange(e.target.value as SpeechLang)}
            >
              <option value="mr-IN">मराठी</option>
              <option value="hi-IN">हिंदी</option>
              <option value="en-IN">English</option>
            </select>
          </label>
        </div>
        <nav className="nav-row" aria-label="मुख्य मार्ग">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className={active(l.to) ? 'active' : ''}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="stage flex flex-1 flex-col gap-4">{children}</main>
      <VoiceMic lang={lang} prompt={dock.prompt} onHeard={onDockHeard} />
      <div className="dock">
        {confirmDelete ? (
          <>
            <button type="button" className="danger" onClick={() => setConfirmDelete(false)}>
              {t(lang, 'no')}
            </button>
            <button
              type="button"
              className="call"
              onClick={() => {
                setConfirmDelete(false)
                onDeleteAll()
              }}
            >
              {t(lang, 'deleteYes')}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="danger" onClick={() => setConfirmDelete(true)}>
              {t(lang, 'delete')}
            </button>
            <a className="call" href={helplineHref()}>
              {t(lang, 'call')}
            </a>
          </>
        )}
      </div>
      {confirmDelete && (
        <p className="text-center text-sm text-[var(--gold)]">{tMode(lang, 'deleteAsk', serverStore)}</p>
      )}
      <p className="text-center text-xs text-[var(--muted)]">
        {t(lang, 'buildId')}: {BUILD_ID}
        {BUILD_TIME ? ` · ${BUILD_TIME.slice(0, 19)}` : ''}
      </p>
    </div>
  )
}