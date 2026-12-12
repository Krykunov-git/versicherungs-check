import { useEffect, useRef, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import EmailCopy from './components/EmailCopy'
import Review from './components/Review'
import Progress from './components/Progress'
import Question from './components/Question'
import Results from './components/Results'
import { activeAnswerFields, activeQuestions, completionCategory, isAnswered, questions, type Answers } from './questions'
import { rufimaLegalLinks, validEmail } from './submission'
import { useSubmission } from './useSubmission'

export default function App() {
  const [step, setStep] = useState(questions[0].id)
  const [answers, setAnswers] = useState<Answers>({})
  const [drafts, setDrafts] = useState<Answers>({})
  const [pending, setPending] = useState(false)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const timer = useRef<number | null>(null)
  const [copy, setCopy] = useState<boolean | null>(null)
  const [email, setEmail] = useState('')
  const [editing, setEditing] = useState(false)
  const visible = activeQuestions(answers)
  const path = [...visible.map(question => question.id), 'copy', 'review']
  const total = path.length - 1
  const reviewing = step === 'review'
  const question = visible.find(item => item.id === step)
  const mail = useSubmission()
  const copyReady = copy === false || (copy === true && validEmail(email.trim()))
  const answered = visible.filter(item => isAnswered(item, answers)).length + Number(copyReady)

  function cancelAdvance() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }

  useEffect(() => cancelAdvance, [])
  useEffect(() => { window.scrollTo(0, 0) }, [step, mail.outcome])

  function recordDraft(id: string, value: string) {
    setDrafts(previous => ({ ...previous, [id]: value }))
  }

  function openReview() {
    setEditing(false)
    setDirection('forward')
    setStep('review')
  }

  function complete(answer: string, details?: string) {
    if (!question || timer.current !== null) return
    recordDraft(question.id, answer)
    setDirection('forward')

    function advance() {
      if (!question) return
      const next = { ...answers, [question.id]: answer }
      if (question.kind === 'choice' && question.followUp && details !== undefined) {
        next[question.followUp.id] = details
      }
      const updatedPath = activeQuestions(next)
      const nextQuestion = editing
        ? updatedPath.find(item => !isAnswered(item, next))
        : updatedPath[updatedPath.findIndex(item => item.id === question.id) + 1]
      setAnswers(next)
      setStep(nextQuestion?.id ?? (editing && copyReady ? 'review' : 'copy'))
      setEditing(editing && Boolean(nextQuestion))
    }

    if (question.kind === 'choice' && details === undefined) {
      setPending(true)
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      timer.current = window.setTimeout(() => {
        timer.current = null
        setPending(false)
        advance()
      }, reduceMotion ? 0 : 240)
    } else {
      advance()
    }
  }

  function goBack() {
    cancelAdvance()
    setPending(false)
    setDirection('back')
    setStep(path[Math.max(0, path.indexOf(step) - 1)])
  }

  function chooseCopy(value: boolean) {
    setCopy(value)
    if (!value) openReview()
  }

  function editAnswer(id: string) {
    setEditing(true)
    setDirection('back')
    setStep(id)
  }

  function restart() {
    setAnswers({})
    setDrafts({})
    setCopy(null)
    setEmail('')
    setEditing(false)
    mail.reset()
    setDirection('back')
    setStep(questions[0].id)
  }

  const legalLinks = mail.config?.mode === 'live' ? mail.config : rufimaLegalLinks
  const followUpId = question?.kind === 'choice' ? question.followUp?.id : undefined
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
          <Progress step={Math.min(path.indexOf(step) + 1, total)} total={total}
            answered={answered} finished={reviewing} category={question?.category ?? completionCategory} />
        </header>
        {mail.outcome ? <Results outcome={mail.outcome} onRestart={restart} /> :
          reviewing ? <Review answers={answers} copy={copy === true} email={email.trim()}
            config={mail.config} configError={mail.configError} busy={mail.busy} attempted={mail.attempted}
            error={mail.error}
            onRetryConfig={mail.retryConfig} onEdit={editAnswer}
            onSubmit={healthConsentText => {
              const fields = activeAnswerFields(answers)
              const completed = Object.fromEntries(fields.map(({ id }) => [id, answers[id]]))
              void mail.submit({ answers: completed, copy: copy === true, email: copy ? email.trim() : '', healthConsentText })
            }} /> :
          step === 'copy' ? <EmailCopy copyEnabled={mail.config?.mode === 'live' && mail.config.copyEnabled} demo={mail.config?.mode !== 'live'} copy={copy} email={email} onChoose={chooseCopy}
            onEmail={setEmail} onContinue={openReview} onBack={goBack} /> :
          question && <Question key={question.id} question={question}
            value={drafts[question.id] ?? answers[question.id] ?? ''}
            detail={followUpId ? drafts[followUpId] ?? answers[followUpId] ?? '' : ''}
            pending={pending} showBack={step !== path[0]} direction={direction}
            onDraft={recordDraft} onComplete={complete} onBack={goBack} />}
        {step === path[0] && mail.config?.mode !== 'live' && <p className="bu-demo-label">Demo · Bitte nur fiktive Angaben verwenden.</p>}
        <footer className="survey-footer">
          <svg viewBox="0 0 640 84" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 69C157 72 220 58 299 34S545-13 640 17V84H0Z" fill="#22B6E9" />
            <path d="M0 74C177 84 247 72 335 46S522 1 640 33V84H0Z" fill="#007DBD" />
            <path d="M0 78C163 82 291 86 377 61S535 20 640 46V84H0Z" fill="#082D50" />
          </svg>
        </footer>
      </main>
      <footer className="legal-footer">
        {!mail.outcome && <p className="privacy"><LockKeyhole size={14} aria-hidden="true" /> Deine Antworten bleiben bis zum Absenden in diesem Browser.</p>}
        <nav className="legal-links" aria-label="Rechtliche Hinweise">
          <a href={legalLinks.imprintUrl} target="_blank" rel="noopener noreferrer">Impressum</a>
          <a href={legalLinks.privacyUrl} target="_blank" rel="noopener noreferrer">Datenschutz</a>
          <a href={legalLinks.initialInformationUrl} target="_blank" rel="noopener noreferrer">Erstinformation</a>
        </nav>
      </footer>
    </div>
  )
}
