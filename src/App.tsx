import { useEffect, useRef, useState } from 'react'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import Question from './components/Question'
import Results from './components/Results'
import { questions } from './questions'

export default function App() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const timer = useRef<number | null>(null)
  const finished = index === questions.length

  function cancelAdvance() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }

  useEffect(() => cancelAdvance, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [index])

  function choose(answer: string) {
    if (timer.current !== null) return
    const id = questions[index].id
    setAnswers(previous => ({ ...previous, [id]: answer }))
    setPending(true)
    setDirection('forward')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => {
      timer.current = null
      setPending(false)
      setIndex(previous => previous + 1)
    }, reduceMotion ? 0 : 155)
  }

  function goBack() {
    cancelAdvance()
    setPending(false)
    setDirection('back')
    setIndex(previous => Math.max(0, previous - 1))
  }

  function restart() {
    setAnswers({})
    setDirection('back')
    setIndex(0)
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner flex items-center justify-between gap-3">
          <div className="brand flex items-center gap-3">
            <span className="brand-icon"><ShieldCheck size={23} strokeWidth={1.8} aria-hidden="true" /></span>
            <span>Versicherungs<span className="brand-accent">-Check</span></span>
          </div>
          <span className="demo-badge"><span aria-hidden="true" />Demo</span>
        </div>
      </header>
      <main className={finished ? 'main-content main-results' : 'main-content'}>
        {finished ? <Results answers={answers} onRestart={restart} onBack={goBack} /> :
          <Question index={index} selected={answers[questions[index].id]} pending={pending}
            direction={direction} onChoose={choose} onBack={goBack} />}
        <p className="privacy"><LockKeyhole size={14} aria-hidden="true" /> Deine Antworten bleiben auf diesem Gerät.</p>
      </main>
    </div>
  )
}
