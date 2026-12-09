export default function Progress({ step, total }: { step: number; total: number }) {
  const percent = Math.round(step / total * 100)
  const remaining = total - step

  return (
    <div className="progress">
      <div className="flex items-center justify-between gap-3">
        <span className="step-label">Frage {step} von {total}</span>
        <span className="progress-percent">{percent} %</span>
      </div>
      <div className="progress-track" role="progressbar" aria-label="Fortschritt" aria-valuenow={percent}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <p className="progress-note">{remaining === 1 ? 'Noch 1 Frage' : `Noch ${remaining} Fragen`}</p>
    </div>
  )
}
