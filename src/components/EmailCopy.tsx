import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Mail, X } from 'lucide-react'
import { copyLabel, copyQuestion, validEmail } from '../submission'

type Props = {
  copyEnabled: boolean
  demo: boolean
  copy: boolean | null
  email: string
  onChoose: (copy: boolean) => void
  onEmail: (email: string) => void
  onContinue: () => void
  onBack: () => void
}

export default function EmailCopy({ copyEnabled, demo, copy, email, onChoose, onEmail, onContinue, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [showError, setShowError] = useState(false)
  const error = showError && !validEmail(email.trim())

  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  function continueToReview(event: FormEvent) {
    event.preventDefault()
    if (validEmail(email.trim())) onContinue()
    else {
      setShowError(true)
      field.current?.focus()
    }
  }

  return (
    <section className="survey-card enter-forward" aria-labelledby="copy-title">
      <div className="question-content">
        <div className="question-art"><div className="question-icon"><Mail size={30} aria-hidden="true" /></div></div>
        <h1 id="copy-title" ref={heading} tabIndex={-1}>{copyQuestion}</h1>
        <div className="options options-pair">
          {[true, false].map(choice => {
            const Icon = choice ? Mail : X
            return <button type="button" className="answer" key={String(choice)} aria-pressed={copy === choice} disabled={!copyEnabled && choice}
              onClick={() => { setShowError(false); onChoose(choice) }}>
              <span className="answer-icon"><Icon size={19} aria-hidden="true" /></span>
              <span>{copyLabel(choice)}</span>
              {copy === choice
                ? <span className="answer-check"><Check size={16} aria-hidden="true" /></span>
                : <ArrowRight className="answer-arrow" size={17} aria-hidden="true" />}
            </button>
          })}
        </div>
      </div>
      {!copyEnabled && <p className="submission-privacy">{demo ? 'In der Demo ist keine E-Mail-Kopie verfügbar.' : 'Eine Kopie per E-Mail ist derzeit nicht verfügbar.'}</p>}
      {copyEnabled && copy === true && <form className="email-form enter-forward" onSubmit={continueToReview} noValidate>
        <label htmlFor="copy-email">Deine E-Mail-Adresse</label>
        <input id="copy-email" ref={field} type="email" autoComplete="email" maxLength={254}
          placeholder="name@beispiel.de" required value={email} onChange={event => onEmail(event.target.value)}
          aria-invalid={error} aria-describedby={error ? 'email-error' : undefined} />
        {error && <p id="email-error" className="submission-error" role="alert">Bitte gib eine gültige E-Mail-Adresse ein.</p>}
        <button className="restart-button" type="submit">Zur Übersicht <ArrowRight size={17} aria-hidden="true" /></button>
      </form>}
      <div className="card-bottom"><button className="back-button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button></div>
    </section>
  )
}
