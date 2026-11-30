import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export type VoiceHandler = (text: string) => void

type Actions = {
  dispatch: VoiceHandler
  bind: (id: symbol, prompt: string, onHeard: VoiceHandler) => void
  unbind: (id: symbol) => void
}

const ActionsContext = createContext<Actions | null>(null)
const PromptContext = createContext<string>('')

export function VoiceProvider({
  idlePrompt,
  children,
}: {
  idlePrompt: string
  children: ReactNode
}) {
  const [prompt, setPrompt] = useState(idlePrompt)
  const heard = useRef<VoiceHandler>(() => {})
  const active = useRef<symbol | null>(null)
  const idleRef = useRef(idlePrompt)
  idleRef.current = idlePrompt

  useEffect(() => {
    if (!active.current) setPrompt(idlePrompt)
  }, [idlePrompt])

  const actions = useMemo<Actions>(
    () => ({
      dispatch: (text) => heard.current(text),
      bind: (id, nextPrompt, onHeard) => {
        active.current = id
        heard.current = onHeard
        setPrompt(nextPrompt)
      },
      unbind: (id) => {
        if (active.current !== id) return
        active.current = null
        heard.current = () => {}
        setPrompt(idleRef.current)
      },
    }),
    [],
  )

  return (
    <ActionsContext.Provider value={actions}>
      <PromptContext.Provider value={prompt}>{children}</PromptContext.Provider>
    </ActionsContext.Provider>
  )
}

export function useVoiceSession(prompt: string, onHeard: VoiceHandler) {
  const actions = useContext(ActionsContext)
  const id = useRef(Symbol('voice'))
  const heard = useRef(onHeard)
  heard.current = onHeard

  useEffect(() => {
    if (!actions) return
    const token = id.current
    actions.bind(token, prompt, (text) => heard.current(text))
    return () => actions.unbind(token)
  }, [actions, prompt])
}

export function useVoiceDock(): { prompt: string; dispatch: VoiceHandler } {
  const actions = useContext(ActionsContext)
  const prompt = useContext(PromptContext)
  if (!actions) throw new Error('VoiceProvider is missing')
  return { prompt, dispatch: actions.dispatch }
}
