type Props = {
  category: string
  step: number
  total: number
  answered: number
  finished: boolean
}

export default function Progress({ step, total, answered, finished, category }: Props) {
  const percent = Math.round(answered / total * 100)
  const remaining = total - answered

  return (
    <div className="progress">
      <div className="progress-ring" role="progressbar" aria-label="Beantwortete Fragen" aria-valuenow={percent}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="ring-track" cx="50" cy="50" r="44" />
          <circle className="ring-value" cx="50" cy="50" r="44" pathLength="100"
            strokeDasharray={100} strokeDashoffset={100 - percent} opacity={percent ? 1 : 0} />
        </svg>
        <span aria-hidden="true">{percent} %</span>
      </div>
      <p className="progress-category">{category}</p>
      <div className="progress-meta">
        <strong>{finished ? `${total} Fragen beantwortet` : `Frage ${step} von ${total}`}</strong>
        <span>{finished ? 'Abgeschlossen' : remaining === 1 ? 'Noch 1 Frage' : `Noch ${remaining} Fragen`}</span>
      </div>
    </div>
  )
}
