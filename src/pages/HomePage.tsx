import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SafetyBanner } from '../components/SafetyBanner'
import { ClockDisplay } from '../components/ClockDisplay'
import { clockState } from '../domain/clock'
import {
  getActiveProfileId,
  listAllCases,
  listCases,
  listProfiles,
  phoneStore,
  setActiveProfileId,
  upsertProfile,
} from '../db/database'
import type { CaseRecord, Profile } from '../db/types'
import { cropLabel, lossLabel } from '../parse/reportParser'
import { t, tMode } from '../i18n'
import { useServerStore } from '../storageMode'
import { parseDigits } from '../parse/digits'
import type { SpeechLang } from '../speech/useSpeech'
import { useVoiceSession } from '../speech/voiceSession'

export function HomePage({ lang }: { lang: SpeechLang }) {
  const serverStore = useServerStore()
  const [cases, setCases] = useState<CaseRecord[]>([])
  const [allCases, setAllCases] = useState<CaseRecord[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [activeId, setActiveId] = useState('')
  const [draftProfile, setDraftProfile] = useState('')

  const reload = async () => {
    const pid = await getActiveProfileId()
    setActiveId(pid)
    setProfiles(await listProfiles())
    setCases(await listCases(pid))
    setAllCases(await listAllCases())
  }

  useEffect(() => {
    void reload()
  }, [])

  const board = useMemo(() => {
    const withTicket = cases.filter((c) => c.ticket).length
    const evidenceDone = cases.filter((c) =>
      Object.values(c.evidence).every(Boolean),
    ).length
    const soonest = cases.reduce<CaseRecord | null>((best, c) => {
      if (!best) return c
      return clockState(Date.parse(c.eventTimeIso)).remainingMs <
        clockState(Date.parse(best.eventTimeIso)).remainingMs
        ? c
        : best
    }, null)
    return { withTicket, evidenceDone, soonest }
  }, [cases])

  const saveProfile = (profileName: string, profileMobile: string) => {
    if (!profileName.trim()) return
    const id = crypto.randomUUID()
    void upsertProfile({
      id,
      name: profileName.trim(),
      mobile: profileMobile.trim(),
    }).then(() => {
      setDraftProfile('')
      setActiveProfileId(id)
      return reload()
    })
  }

  const onProfileVoice = (text: string) => {
    const raw = String(parseDigits(text))
    const digits = raw.replace(/\D/g, '').slice(-10)
    const maybeName = text
      .replace(/\d/g, ' ')
      .replace(/[०-९]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (digits.length === 10) {
      saveProfile(maybeName || draftProfile || t(lang, 'newName'), digits)
      return
    }
    setDraftProfile((d) => (d ? `${d} ${maybeName}` : maybeName))
  }

  useVoiceSession(t(lang, 'openLine'), onProfileVoice)

  return (
    <div className="flex flex-col gap-4">
      <SafetyBanner lang={lang} speakOnMount />
      <section className="card tilt rise">
        <p className="kicker">{tMode(lang, 'status', serverStore)}</p>
        <p className="mb-3 text-sm text-[var(--muted)]">{tMode(lang, 'statusNote', serverStore)}</p>
        <div className="stat-grid">
          <div className="stat">
            <b>{cases.length}</b>
            <span>{t(lang, 'cases')}</span>
          </div>
          <div className="stat">
            <b>{board.withTicket}</b>
            <span>{t(lang, 'tickets')}</span>
          </div>
          <div className="stat">
            <b>{board.evidenceDone}</b>
            <span>{t(lang, 'evidence')}</span>
          </div>
        </div>
        {board.soonest && (
          <div className="mt-3">
            <ClockDisplay
              eventTimeIso={board.soonest.eventTimeIso}
              lang={lang}
              caseId={board.soonest.id}
              speakReminders
            />
          </div>
        )}
      </section>

      <section className="card flex flex-wrap gap-2">
        <button
          type="button"
          className="btn"
          onClick={() => void phoneStore.createDemoProfile().then(reload)}
        >
          {t(lang, 'demoCreate')}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => void phoneStore.deleteDemoProfile().then(reload)}
        >
          {t(lang, 'demoDelete')}
        </button>
      </section>

      <section className="card">
        <p className="kicker">{t(lang, 'whoFor')}</p>
        <div className="mt-2 flex flex-col gap-2">
          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`btn text-left ${activeId === p.id ? 'primary' : ''}`}
              onClick={() => {
                setActiveProfileId(p.id)
                setActiveId(p.id)
                void listCases(p.id).then(setCases)
              }}
            >
              {p.name}
              <span className="block text-sm opacity-80">{p.mobile || t(lang, 'noMobile')}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]">{t(lang, 'profileVoiceSay')}</p>
      </section>

      <p className="text-lg">{t(lang, 'openLine')}</p>
      <Link to="/report" className="hero-cta">
        {t(lang, 'tellLoss')}
      </Link>

      <section>
        <p className="kicker">{t(lang, 'allReports')}</p>
        <p className="mb-2 text-sm text-[var(--muted)]">{tMode(lang, 'statusNote', serverStore)}</p>
        {allCases.length === 0 ? (
          <p className="text-[var(--muted)]">{t(lang, 'noCases')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {allCases.map((c) => {
              const who = profiles.find((p) => p.id === c.profileId)
              return (
                <li key={c.id}>
                  <Link to={`/case/${c.id}`} className="card block no-underline text-inherit">
                    <p className="text-lg font-semibold">{who?.name ?? c.otherFarmerName ?? t(lang, 'whoFor')}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {c.crop ? cropLabel(c.crop) : t(lang, 'noCrop')} · {c.village ?? t(lang, 'noVillage')} ·{' '}
                      {c.loss ? lossLabel(c.loss) : t(lang, 'noLoss')}
                      {c.ticket ? ` · ${c.ticket}` : ''}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section>
        <p className="kicker">{t(lang, 'cases')}</p>
        {cases.length === 0 ? (
          <p className="text-[var(--muted)]">{t(lang, 'noCases')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {cases.map((c) => (
              <li key={c.id}>
                <Link to={`/case/${c.id}`} className="card block no-underline text-inherit">
                  <p className="text-lg font-semibold">
                    {c.crop ? cropLabel(c.crop) : t(lang, 'noCrop')} · {c.village ?? t(lang, 'noVillage')} ·{' '}
                    {c.loss ? lossLabel(c.loss) : t(lang, 'noLoss')}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    {c.ticket ? `${t(lang, 'ticketSaved')} ${c.ticket}` : t(lang, 'noTicket')}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}