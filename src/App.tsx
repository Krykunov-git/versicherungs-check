import { useEffect, useRef, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import EmailCopy from './components/EmailCopy'
import Review from './components/Review'
import Progress from './components/Progress'
import Question from './components/Question'
import Results from './components/Results'
import { questions } from './questions'
import { useSubmission } from './useSubmission'

export default function App() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [progressBeforeAdvance, setProgressBeforeAdvance] = useState<number | null>(null)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const timer = useRef<number | null>(null)
  const [copy, setCopy] = useState<boolean | null>(null)
  const [email, setEmail] = useState('')
  const [editing, setEditing] = useState(false)
  const total = questions.length + 1
  const reviewing = index === total
  const mail = useSubmission(reviewing)
  const answered = Object.keys(answers).length + (copy !== null ? 1 : 0)

  function cancelAdvance() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }

  useEffect(() => cancelAdvance, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [index, mail.outcome])

  function choose(answer: string) {
    if (timer.current !== null) return
    const id = questions[index].id
    setAnswers(previous => ({ ...previous, [id]: answer }))
    setProgressBeforeAdvance(answered)
    setDirection('forward')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => {
      timer.current = null
      setProgressBeforeAdvance(null)
      setIndex(previous => editing ? total : previous + 1)
      setEditing(false)
    }, reduceMotion ? 0 : 240)
  }

  function goBack() {
    cancelAdvance()
    setProgressBeforeAdvance(null)
    setDirection('back')
    setIndex(previous => Math.max(0, previous - 1))
  }

  function openReview() {
    setEditing(false)
    setIndex(total)
  }

  function chooseCopy(value: boolean) {
    setCopy(value)
    if (!value) {
      setEmail('')
      openReview()
    }
  }

  function editAnswer(questionIndex: number) {
    setEditing(true)
    setDirection('back')
    mail.onToken('')
    setIndex(questionIndex)
  }

  function restart() {
    setAnswers({})
    setCopy(null)
    setEmail('')
    setEditing(false)
    mail.reset()
    setDirection('back')
    setIndex(0)
  }

  return (
    <div className="app-shell">
      <main className="main-content">
        <header className="survey-hero">
          <svg className="hero-waves" viewBox="0 0 640 215" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 104C124 178 245 22 367 50S518 169 640 76V215H0Z" fill="#22B6E9" fillOpacity=".08" />
            <path d="M0 173C167 198 220 49 393 99S553 199 640 133V215H0Z" fill="#007DBD" fillOpacity=".26" />
            <path d="M0 197C121 213 251 154 337 158S514 221 640 161V215H0Z" fill="#22B6E9" fillOpacity=".12" />
          </svg>
          <div className="brand">
            <img className="brand-mark" src={`${import.meta.env.BASE_URL}rufima-mark.svg`} alt="" />
            <div className="brand-wordmark">
              <span className="brand-name">rufima</span>
              <span className="brand-legal">GmbH &amp; Co. KG</span>
            </div>
          </div>
          <Progress step={Math.min(index + 1, total)} total={total}
            answered={progressBeforeAdvance ?? answered} finished={reviewing} />
        </header>
        {mail.outcome ? <Results outcome={mail.outcome} onRestart={restart} /> :
          reviewing ? <Review answers={answers} copy={copy === true} email={email.trim()}
            config={mail.config} configError={mail.configError} busy={mail.busy} attempted={mail.attempted}
            error={mail.error} token={mail.token} widgetVersion={mail.widgetVersion} verificationError={mail.verificationError}
            onToken={mail.onToken} onVerificationError={mail.onVerificationError} onRetryVerification={mail.retryVerification}
            onRetryConfig={mail.retryConfig} onEdit={editAnswer}
            onSubmit={() => { void mail.submit({ answers, copy: copy === true, email: copy ? email.trim() : '' }) }} /> :
          index === questions.length ? <EmailCopy copy={copy} email={email} onChoose={chooseCopy}
            onEmail={setEmail} onContinue={openReview} onBack={goBack} /> :
          <Question index={index} selected={answers[questions[index].id]} pending={progressBeforeAdvance !== null}
            direction={direction} onChoose={choose} onBack={goBack} />}
        <footer className="survey-footer">
          <svg viewBox="0 0 640 84" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 69C157 72 220 58 299 34S545-13 640 17V84H0Z" fill="#22B6E9" />
            <path d="M0 74C177 84 247 72 335 46S522 1 640 33V84H0Z" fill="#007DBD" />
            <path d="M0 78C163 82 291 86 377 61S535 20 640 46V84H0Z" fill="#082D50" />
          </svg>
        </footer>
        {!mail.outcome && <p className="privacy"><LockKeyhole size={14} aria-hidden="true" /> Deine Antworten bleiben bis zum Absenden in diesem Browser.</p>}
      </main>
    </div>
  )
}
