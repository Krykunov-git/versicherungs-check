import {
  ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, Check, Cigarette, Dumbbell,
  GraduationCap, Mountain, Ruler, Scale, ShieldCheck, UserRound, Users, X, type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { cleanText, maximumDate, validAnswer, type Question as QuestionDefinition } from '../questions'

type Props = {
  question: QuestionDefinition
  value: string
  detail: string
  showBack: boolean
  pending: boolean
  direction: 'forward' | 'back'
  onDraft: (id: string, value: string) => void
  onComplete: (answer: string, detail?: string) => void
  onBack: () => void
}

const icons: Record<string, LucideIcon> = {
  name: UserRound, birthDate: CalendarDays, occupation: BriefcaseBusiness, trainedOccupation: BookOpen,
  schoolDegree: BookOpen, universityDegree: GraduationCap, employment: BriefcaseBusiness, supervisesStaff: Users,
  staffCount: Users, physicalShare: Dumbbell, commercialShare: BriefcaseBusiness, smoker: Cigarette,
  height: Ruler, weight: Scale, dangerousHobbies: Mountain, pension: ShieldCheck,
}

function EmploymentIllustration() {
  return (
    <svg viewBox="0 0 144 80" className="employment-art" aria-hidden="true">
      <ellipse cx="70" cy="68" rx="62" ry="7" fill="#DDF1FC" />
      <circle cx="65" cy="39" r="32" fill="#E9F7FD" />
      <path d="M31 19h61a4 4 0 0 1 4 4v34H27V23a4 4 0 0 1 4-4Z" fill="#fff" stroke="#082D50" strokeWidth="2.5" />
      <path d="M33 25h57v26H33z" fill="#BCE6FA" />
      <path d="M42 43l9-8 9 5 12-10" fill="none" stroke="#007DBD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 57h83l-5 7H25Z" fill="#DDF1FC" stroke="#082D50" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M112 55V39m0 9c-9 0-12-5-12-10 7 0 12 3 12 10Zm0-3c7 0 12-4 12-10-6 0-11 3-12 10Z" fill="#BCE6FA" stroke="#007DBD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M104 54h17l-3 11h-11Z" fill="#DDF1FC" stroke="#082D50" strokeWidth="2" strokeLinejoin="round" />
      <rect x="12" y="46" width="31" height="22" rx="4" fill="#fff" stroke="#082D50" strokeWidth="2.5" />
      <path d="M22 46v-3a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v3M13 54h29m-17 0v3h5v-3" fill="none" stroke="#082D50" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export default function Question({
  question, value, detail, showBack, pending, direction, onDraft, onComplete, onBack,
}: Props) {
  const Icon = icons[question.id] ?? BriefcaseBusiness
  const heading = useRef<HTMLHeadingElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const followUp = question.kind === 'choice' && question.followUp?.value === value ? question.followUp : undefined
  const numeric = question.kind === 'number' || question.kind === 'percent'

  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  function choose(answer: string) {
    if (pending) return
    setError('')
    if (question.kind === 'choice' && question.followUp?.value === answer) {
      onDraft(question.id, answer)
    } else {
      onComplete(answer)
    }
  }

  function continueToNext(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    const answer = validAnswer(question, value)
    const details = followUp ? cleanText(detail, followUp.max) : undefined
    if (answer !== undefined && (!followUp || details !== undefined)) {
      onComplete(answer, details)
      return
    }
    const numberFormatter = new Intl.NumberFormat('de-DE')
    setError(numeric
      ? `Bitte gib einen Wert zwischen ${numberFormatter.format(question.min)} und ${numberFormatter.format(question.max)} ein.`
      : question.kind === 'date' ? 'Bitte gib ein gültiges Geburtsdatum ein, das nicht in der Zukunft liegt.'
        : 'Bitte fülle dieses Feld aus.')
    field.current?.focus()
  }

  return (
    <section className="survey-card" aria-labelledby="question-title">
      <div className={`question-content enter-${direction}`}>
        <div className="question-art">
          {question.id === 'employment' ? <EmploymentIllustration /> :
            <div className="question-icon"><Icon size={30} strokeWidth={1.65} aria-hidden="true" /></div>}
        </div>
        <h1 id="question-title" tabIndex={-1} ref={heading}>{question.title}</h1>
        {question.kind === 'choice' && <div className={question.options.length === 2 ? 'options options-pair' : 'options'}>
          {question.options.map(label => {
            const OptionIcon = label === 'Ja' ? Check : label === 'Nein' ? X :
              label === 'Angestellt' ? BriefcaseBusiness : UserRound
            return <button type="button" className="answer" key={label} aria-pressed={value === label}
              aria-disabled={pending || undefined} onClick={() => choose(label)}>
              <span className="answer-icon"><OptionIcon size={19} strokeWidth={1.75} aria-hidden="true" /></span>
              <span>{label}</span>
              {value === label
                ? <span className="answer-check"><Check size={16} strokeWidth={2.5} aria-hidden="true" /></span>
                : <ArrowRight className="answer-arrow" size={17} aria-hidden="true" />}
            </button>
          })}
        </div>}
      </div>
      {(question.kind !== 'choice' || followUp) &&
        <form className={`email-form question-form${followUp ? ' enter-forward' : ''}`} onSubmit={continueToNext} noValidate>
          {question.kind === 'percent' && <input className="question-range" type="range"
            min={question.min} max={question.max} step={1} value={validAnswer(question, value) ?? '50'}
            aria-label="Anteil in Prozent einstellen"
            onChange={event => { onDraft(question.id, event.target.value); setError('') }} />}
          {followUp && <label htmlFor="question-input">{followUp.title}</label>}
          <div className="question-input-wrap">
            <input id="question-input" ref={field} type={question.kind === 'date' ? 'date' : 'text'}
              placeholder={question.id === 'name' ? 'Vor- und Nachname' : undefined}
              inputMode={numeric ? question.decimals ? 'decimal' : 'numeric' : undefined}
              max={question.kind === 'date' ? maximumDate() : undefined}
              maxLength={followUp?.max ?? (question.kind === 'text' ? question.max : numeric ? 12 : undefined)}
              autoComplete={question.kind === 'date' ? 'bday' : question.kind === 'text' ? question.autocomplete : undefined}
              aria-label={followUp ? undefined : numeric && question.unit ? `${question.title} (${question.unit})` : question.title}
              aria-invalid={Boolean(error)} aria-describedby={error ? 'question-error' : undefined}
              required value={followUp ? detail : value}
              onChange={event => { onDraft(followUp?.id ?? question.id, event.target.value); setError('') }} />
            {numeric && question.unit && <span aria-hidden="true">{question.unit}</span>}
          </div>
          {error && <p className="submission-error" id="question-error" role="alert">{error}</p>}
          {question.kind === 'text' && question.shortcut &&
            <button type="button" className="answer question-shortcut" onClick={() => onComplete(question.shortcut!)}>
              <span className="answer-icon"><GraduationCap size={19} aria-hidden="true" /></span>
              <span>{question.shortcut}</span><ArrowRight className="answer-arrow" size={17} aria-hidden="true" />
            </button>}
          <button type="submit" className="restart-button" disabled={pending}>Weiter <ArrowRight size={17} aria-hidden="true" /></button>
        </form>}
      {showBack && <div className="card-bottom">
        <button className="back-button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button>
      </div>}
    </section>
  )
}
