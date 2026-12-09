import { useEffect, useRef } from 'react'
import { ArrowLeft, ClipboardCheck, Info, LoaderCircle, Pencil, Send } from 'lucide-react'
import { activeAnswerFields, formatAnswer } from '../questions'
import { copyLabel, type SubmissionConfig } from '../submission'
import Turnstile from './Turnstile'

type Props = {
  answers: Record<string, string>
  copy: boolean
  email: string
  config?: SubmissionConfig
  configError: boolean
  busy: boolean
  attempted: boolean
  error: string
  token: string
  widgetVersion: number
  verificationError: boolean
  onToken: (token: string) => void
  onVerificationError: () => void
  onRetryVerification: () => void
  onRetryConfig: () => void
  onEdit: (id: string) => void
  onSubmit: () => void
}

export default function Review(props: Props) {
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
      {props.config?.mode === 'live' ?
        <p className="submission-privacy">Beim Absenden werden deine Angaben, einschließlich deiner Angaben zu Gesundheit und Freizeit, zur Bearbeitung an die Versicherungsberatung übermittelt. Nur auf Wunsch geht eine separate Kopie an deine E-Mail-Adresse. Für den Versand wird Resend und für den Spamschutz Cloudflare Turnstile eingesetzt.</p> :
        props.config?.mode === 'demo' && <div className="demo-note"><Info size={19} aria-hidden="true" /><p>Demomodus. Deine Angaben bleiben in diesem Browser. Es werden keine E-Mails versendet.</p></div>}
      {props.config?.privacyUrl
        ? <p className="submission-privacy"><a href={props.config.privacyUrl} target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a></p>
        : props.config?.mode === 'demo' && <p className="submission-privacy">Die Datenschutzerklärung wird vor der Aktivierung des Versands verlinkt.</p>}
      {props.config?.mode === 'live' && <Turnstile key={props.widgetVersion} siteKey={props.config.siteKey}
        onToken={props.onToken} onError={props.onVerificationError} />}
      {props.verificationError && <p className="submission-error" role="alert">Die Sicherheitsprüfung konnte nicht geladen werden. <button className="inline-action" onClick={props.onRetryVerification}>Erneut laden</button></p>}
      {props.configError && <p className="submission-error" role="alert">Der Versandstatus konnte nicht geladen werden. <button className="inline-action" onClick={props.onRetryConfig}>Erneut laden</button></p>}
      {props.error && <p className="submission-error" role="alert">{props.error}</p>}
      <div className="review-actions">
        {!props.attempted && <button className="back-button" onClick={() => props.onEdit('copy')}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button>}
        <button className="restart-button submit-button" disabled={props.busy || !props.config || (props.config.mode === 'live' && !props.token)}
          onClick={props.onSubmit} aria-busy={props.busy}>
          {props.busy ? <LoaderCircle className="submission-spinner" size={18} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {props.busy ? 'Wird übermittelt …' : 'Absenden'}
        </button>
      </div>
    </section>
  )
}
