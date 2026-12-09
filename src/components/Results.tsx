import { useEffect, useRef } from 'react'
import { Info, RotateCcw } from 'lucide-react'

export type Outcome = 'demo' | 'sent' | 'sent-with-copy'

export default function Results({ outcome, onRestart }: { outcome: Outcome; onRestart: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  return (
    <section className="survey-card results enter-forward" aria-labelledby="result-title">
      <div className="result-intro">
        <div className="success-icon" aria-hidden="true">
          {outcome === 'demo' ? <Info size={32} /> :
            <svg width="35" height="35" viewBox="0 0 32 32" fill="none">
              <path d="m7 16 6 6 12-12" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
            </svg>}
        </div>
        <h1 id="result-title" tabIndex={-1} ref={heading}>{outcome === 'demo' ? 'Demo abgeschlossen' : 'Vielen Dank!'}</h1>
        <p>{outcome === 'demo'
          ? 'Deine Angaben wurden nicht übermittelt. Es wurden keine E-Mails versendet.'
          : 'Deine Angaben wurden erfolgreich übermittelt.'}</p>
        {outcome !== 'demo' && <p>Wir werden uns mit dir in Verbindung setzen.</p>}
        {outcome === 'sent-with-copy' && <p>Eine Kopie deiner Antworten wurde an deine E-Mail-Adresse gesendet.</p>}
      </div>
      <button className="restart-button" onClick={onRestart}><RotateCcw size={17} aria-hidden="true" /> Neu starten</button>
    </section>
  )
}
