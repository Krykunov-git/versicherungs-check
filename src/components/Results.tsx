import { useEffect, useRef } from 'react'
import { ArrowLeft, Info, RotateCcw } from 'lucide-react'
import { questions } from '../questions'

export default function Results({ answers, onRestart, onBack }: {
  answers: Record<string, string>; onRestart: () => void; onBack: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  return (
    <section className="survey-card results enter-forward" aria-labelledby="result-title">
      <div className="result-intro">
        <div className="success-icon" aria-hidden="true">
          <svg width="35" height="35" viewBox="0 0 32 32" fill="none">
            <path d="m7 16 6 6 12-12" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
          </svg>
        </div>
        <h1 id="result-title" tabIndex={-1} ref={heading}>Vielen Dank!</h1>
        <p>Du hast alle Fragen erfolgreich beantwortet.</p>
      </div>
      <h2>Deine Antworten</h2>
      <dl className="summary">
        {questions.map(({ id, summary }) => <div key={id}><dt>{summary}</dt><dd>{answers[id]}</dd></div>)}
      </dl>
      <div className="demo-note"><Info size={19} aria-hidden="true" /><p>Dies ist eine Demonstration und keine individuelle Versicherungsempfehlung.</p></div>
      <div className="result-actions">
        <button className="back-button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button>
        <button className="restart-button" onClick={onRestart}><RotateCcw size={17} aria-hidden="true" /> Neu starten</button>
      </div>
    </section>
  )
}
