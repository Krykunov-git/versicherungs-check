import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { questions } from '../questions'
import Progress from './Progress'

type Props = {
  index: number
  selected?: string
  pending: boolean
  direction: 'forward' | 'back'
  onChoose: (answer: string) => void
  onBack: () => void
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
      <Progress step={index + 1} total={questions.length} />
      <div key={question.id} className={`question-content enter-${direction}`}>
        <div className="question-icon"><Icon size={28} strokeWidth={1.7} aria-hidden="true" /></div>
        <h1 id="question-title" tabIndex={-1} ref={heading}>{question.title}</h1>
        <div className="options">
          {question.options.map(([label, OptionIcon]) => (
            <button type="button" className="answer" key={label} aria-pressed={selected === label}
              aria-disabled={pending || undefined} onClick={() => onChoose(label)}>
              <span className="answer-icon"><OptionIcon size={19} strokeWidth={1.75} aria-hidden="true" /></span>
              <span>{label}</span>
              {selected === label
                ? <Check className="answer-arrow" size={18} aria-hidden="true" />
                : <ArrowRight className="answer-arrow" size={17} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      <div className="card-bottom">
        {index > 0 ? <button className="back-button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button> : null}
        <span className="step-dots" aria-hidden="true">
          {questions.map(({ id }, dot) => <span className={dot === index ? 'current' : dot < index ? 'visited' : ''} key={id} />)}
        </span>
      </div>
    </section>
  )
}
