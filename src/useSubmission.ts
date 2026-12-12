import { useEffect, useRef, useState } from 'react'
import type { Outcome } from './components/Results'
import type { Submission, SubmissionConfig } from './submission'

const endpoint = `${import.meta.env.BASE_URL}api/submit`

const messages: Record<string, string> = {
  unavailable: 'Der E-Mail-Versand ist derzeit nicht verfügbar. Deine Antworten bleiben erhalten.',
  copy_pending: 'Deine Anfrage wurde angenommen. Die E-Mail-Kopie konnte noch nicht übermittelt werden. Bitte versuche es erneut.',
  busy: 'Deine Anfrage wird noch verarbeitet. Bitte warte kurz und versuche es erneut.',
  quota: 'Das tägliche E-Mail-Limit wurde erreicht. Bitte versuche es später erneut.',
  uncertain: 'Der Versand konnte nicht eindeutig bestätigt werden. Bitte wende dich an die Versicherungsberatung.',
  copy_uncertain: 'Deine Anfrage wurde angenommen. Der Versand der E-Mail-Kopie konnte nicht eindeutig bestätigt werden. Bitte wende dich an die Versicherungsberatung.',
  invalid: 'Die Angaben konnten nicht geprüft werden. Deine Antworten bleiben erhalten.',
  rate_limit: 'Zu viele Versandversuche. Bitte warte einige Minuten und versuche es erneut.',
  expired: 'Das Zeitfenster für diesen Versand ist abgelaufen. Bitte wende dich an die Versicherungsberatung.',
  conflict: 'Diese Anfrage konnte nicht erneut versendet werden. Bitte wende dich an die Versicherungsberatung.',
}

export function useSubmission() {
  const [config, setConfig] = useState<SubmissionConfig>()
  const [configError, setConfigError] = useState(false)
  const [configVersion, setConfigVersion] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [outcome, setOutcome] = useState<Outcome>()
  const submissionId = useRef<string | null>(null)
  const sending = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    setConfigError(false)
    void (async () => {
      try {
        const response = await fetch(endpoint, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]), cache: 'no-store' })
        if (controller.signal.aborted) return
        if (!response.ok) throw new Error()
        const data = await response.json() as SubmissionConfig
        if (controller.signal.aborted) return
        if (data.mode !== 'live' && data.mode !== 'demo') throw new Error()
        setConfig(data)
      } catch {
        if (!controller.signal.aborted) setConfigError(true)
      }
    })()
    return () => controller.abort()
  }, [configVersion])

  async function submit(data: Omit<Submission, 'id'>) {
    if (sending.current || !config) return
    sending.current = true
    setBusy(true)
    setAttempted(true)
    setError('')
    try {
      submissionId.current ??= crypto.randomUUID()
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config.mode === 'demo' ? { demo: true, id: submissionId.current } : { ...data, id: submissionId.current }),
        signal: AbortSignal.timeout(45000),
      })
      const result = await response.json() as { status?: string; copySent?: boolean }
      if (!response.ok || result.status !== 'sent' || result.copySent !== (config.mode === 'live' && data.copy)) {
        setError(messages[result.status ?? ''] ?? 'Die Übermittlung konnte nicht bestätigt werden. Bitte versuche es erneut.')
        return
      }
      setOutcome(config.mode === 'demo' ? 'demo-sent' : result.copySent ? 'sent-with-copy' : 'sent')
    } catch {
      setError('Die Übermittlung konnte nicht bestätigt werden. Bitte versuche es erneut.')
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  function reset() {
    submissionId.current = null
    setAttempted(false)
    setOutcome(undefined)
    setError('')
  }

  return {
    config, configError, busy, attempted, error, outcome,
    retryConfig: () => setConfigVersion(version => version + 1),
    submit, reset,
  }
}
