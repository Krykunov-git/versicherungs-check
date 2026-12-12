import { useEffect, useRef } from 'react'
import { RotateCcw } from 'lucide-react'

export type Outcome = 'demo-sent' | 'sent' | 'sent-with-copy'

export default function Results({ outcome, onRestart }: { outcome: Outcome; onRestart: () => void }) {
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
        {outcome === 'demo-sent' ? <p>Der Testdatensatz wurde erfolgreich an Rufima übermittelt.</p> :
          <><p>Deine Angaben wurden erfolgreich an Rufima übermittelt.</p><p>Wir werden uns zeitnah bei dir melden.</p></>}
        {outcome === 'sent-with-copy' && <p>Eine Kopie deiner Antworten wurde an deine E-Mail-Adresse gesendet.</p>}
      </div>
      <button className="restart-button" onClick={onRestart}><RotateCcw size={17} aria-hidden="true" /> Neu starten</button>
    </section>
  )
}
