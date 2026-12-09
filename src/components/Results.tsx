import { useEffect, useRef } from 'react'
import { ArrowLeft, House, Info, RotateCcw, ShieldCheck, Wallet } from 'lucide-react'
import { questions } from '../questions'

const categories = [
  { label: 'Berufsunfähigkeit', icon: Wallet },
  { label: 'Private Haftpflicht', icon: ShieldCheck },
  { label: 'Hausrat', icon: House },
]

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
      <h2>Deine persönliche Versicherungsübersicht.</h2>
      <div className="demo-note"><Info size={19} aria-hidden="true" /><p>Dies ist eine Demonstration und keine individuelle Versicherungsempfehlung. Die Kategorien sind Beispiele.</p></div>
      <ul className="categories" aria-label="Beispielkategorien">
        {categories.map(({ label, icon: Icon }) => <li key={label}><Icon size={19} aria-hidden="true" />{label}</li>)}
      </ul>
      <h3>Deine Antworten</h3>
      <dl className="summary">
        {questions.map(({ id, summary }) => <div key={id}><dt>{summary}</dt><dd>{answers[id]}</dd></div>)}
      </dl>
      <div className="result-actions">
        <button className="back-button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> Zurück</button>
        <button className="restart-button" onClick={onRestart}><RotateCcw size={17} aria-hidden="true" /> Neu starten</button>
      </div>
    </section>
  )
}
