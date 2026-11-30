import type { SpeechLang } from '../speech/useSpeech'
import { t, tMode } from '../i18n'
import { useServerStore } from '../storageMode'

export function AboutPage({ lang }: { lang: SpeechLang }) {
  const serverStore = useServerStore()
  return (
    <article className="card rise flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{t(lang, 'aboutTitle')}</h1>
      <p>{tMode(lang, 'about1', serverStore)}</p>
      <p>{t(lang, 'about2')}</p>
      <p>{t(lang, 'about3')}</p>
    </article>
  )
}