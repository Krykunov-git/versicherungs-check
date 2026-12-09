import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { questions } from '../questions'

type Props = {
  index: number
  selected?: string
  pending: boolean
  direction: 'forward' | 'back'
  onChoose: (answer: string) => void
  onBack: () => void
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

export default function Question({ index, selected, pending, direction, onChoose, onBack }: Props) {
  const question = questions[index]
  const Icon = question.icon
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (index > 0 || direction === 'back') heading.current?.focus({ preventScroll: true })
  }, [index, direction])

  return (
    <section className="survey-card" aria-labelledby="question-title">
      <div key={question.id} className={`question-content enter-${direction}`}>
        <div className="question-art">
          {question.id === 'employment' ? <EmploymentIllustration /> :
            <div className="question-icon"><Icon size={30} strokeWidth={1.65} aria-hidden="true" /></div>}
        </div>
        <h1 id="question-title" tabIndex={-1} ref={heading}>{question.title}</h1>
        <div className={question.options.length === 2 ? "options options-pair" : "options"}>
          {question.options.map(([label, OptionIcon]) => (
            <button type="button" className="answer" key={label} aria-pressed={selected === label}
              aria-disabled={pending || undefined} onClick={() => onChoose(label)}>
              <span className="answer-icon"><OptionIcon size={19} strokeWidth={1.75} aria-hidden="true" /></span>
              <span>{label}</span>
              {selected === label
                ? <span className="answer-check"><Check size={16} strokeWidth={2.5} aria-hidden="true" /></span>
                : <ArrowRight className="answer-arrow" size={17} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      {index > 0 && <div className="card-bottom">
        <button className="back-button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button>
      </div>}
    </section>
  )
}
