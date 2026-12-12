import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ClipboardCheck, LoaderCircle, Pencil, Send } from 'lucide-react'
import { activeAnswerFields, formatAnswer } from '../questions'
import { copyLabel, type SubmissionConfig } from '../submission'

type Props = {
  answers: Record<string, string>
  copy: boolean
  email: string
  config?: SubmissionConfig
  configError: boolean
  busy: boolean
  attempted: boolean
  error: string
  onRetryConfig: () => void
  onEdit: (id: string) => void
  onSubmit: (healthConsentText?: string) => void
}

export default function Review(props: Props) {
  const consentText = props.config?.mode === 'live' ? props.config.healthConsentText : undefined
  const [acceptedText, setAcceptedText] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])
  const rows = activeAnswerFields(props.answers).map(({ id, summary, step }) => ({
    id, label: summary, step, answer: formatAnswer(id, props.answers[id]),
  }))
  rows.push({ id: 'copy', step: 'copy', label: 'E-Mail-Kopie', answer: copyLabel(props.copy) })
  return (
    <section className="survey-card results enter-forward" aria-labelledby="review-title">
      <div className="result-intro">
        <div className="question-icon"><ClipboardCheck size={28} aria-hidden="true" /></div>
        <h1 id="review-title" ref={heading} tabIndex={-1}>Deine Antworten prüfen</h1>
      </div>
      <dl className="summary review-summary">
        {rows.map(({ id, label, step, answer }) => <div key={id}>
          <dt>{label}</dt>
          <dd><span>{answer}</span>{props.copy && id === 'copy' && <span>{props.email}</span>}</dd>
          {!props.attempted && <button className="edit-answer" onClick={() => props.onEdit(step)}
            aria-label={`${label} ändern`}><Pencil size={16} aria-hidden="true" /></button>}
        </div>)}
      </dl>
      {props.config && <p className="submission-privacy">{props.config.mode === 'demo' ? 'Beim Absenden erhält Rufima eine Test-E-Mail mit vordefinierten Beispieldaten. Deine Eingaben bleiben im Browser.' : 'Beim Absenden erhält Rufima deine Angaben.'}</p>}
      {consentText && <label className="submission-privacy block">
        <input type="checkbox" className="mr-2 align-middle" checked={acceptedText === consentText}
          disabled={props.attempted} onChange={event => setAcceptedText(event.target.checked ? consentText : undefined)} />
        {consentText}
      </label>}
      {props.configError && <p className="submission-error" role="alert">Der E-Mail-Versand ist derzeit nicht verfügbar. Deine Angaben wurden nicht übermittelt. <button className="inline-action" onClick={props.onRetryConfig}>Erneut laden</button></p>}
      {props.error && <p className="submission-error" role="alert">{props.error}</p>}
      <div className="review-actions">
        {!props.attempted && <button className="back-button" onClick={() => props.onEdit('copy')}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button>}
        <button className="restart-button submit-button" disabled={props.busy || !props.config || Boolean(consentText && acceptedText !== consentText)}
          onClick={() => props.onSubmit(acceptedText)} aria-busy={props.busy}>
          {props.busy ? <LoaderCircle className="submission-spinner" size={18} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {props.busy ? 'Wird übermittelt …' : 'Absenden'}
        </button>
      </div>
    </section>
  )
}
