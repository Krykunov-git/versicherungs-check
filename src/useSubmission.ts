import { useCallback, useEffect, useRef, useState } from 'react'
import type { Outcome } from './components/Results'
import type { Submission, SubmissionConfig } from './submission'

const endpoint = `${import.meta.env.BASE_URL}api/submission`

const messages: Record<string, string> = {
  demo: 'Der E-Mail-Versand ist derzeit deaktiviert. Deine Antworten bleiben erhalten.',
  invalid: 'Die Angaben konnten nicht geprüft werden. Deine Antworten bleiben erhalten.',
  rate_limit: 'Zu viele Versandversuche. Bitte warte einige Minuten und versuche es erneut.',
  verification: 'Die Sicherheitsprüfung ist abgelaufen. Bitte bestätige sie erneut.',
  expired: 'Das Zeitfenster für diesen Versand ist abgelaufen. Bitte wende dich an die Versicherungsberatung.',
  conflict: 'Diese Anfrage konnte nicht erneut versendet werden. Bitte wende dich an die Versicherungsberatung.',
}

export function useSubmission(reviewing: boolean) {
  const [config, setConfig] = useState<SubmissionConfig>()
  const [configError, setConfigError] = useState(false)
  const [configVersion, setConfigVersion] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [outcome, setOutcome] = useState<Outcome>()
  const [token, setToken] = useState('')
  const [widgetVersion, setWidgetVersion] = useState(0)
  const [verificationError, setVerificationError] = useState(false)
  const submissionId = useRef<string | null>(null)
  const sending = useRef(false)

  useEffect(() => {
    if (!reviewing) return
    const controller = new AbortController()
    setConfigError(false)
    void (async () => {
      try {
        const response = await fetch(endpoint, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]), cache: 'no-store' })
        if (controller.signal.aborted) return
        if (response.status === 404) {
          setConfig({ mode: 'demo' })
          return
        }
        // Vite's static preview can serve the HTML entry point for missing routes.
        if (response.ok && response.headers.get('Content-Type')?.includes('text/html')) {
          setConfig({ mode: 'demo' })
          return
        }
        if (!response.ok) throw new Error()
        const data = await response.json() as SubmissionConfig
        if (controller.signal.aborted) return
        if (data.mode !== 'demo' && !(data.mode === 'live' && data.siteKey && data.privacyUrl)) throw new Error()
        setConfig(data)
      } catch {
        if (!controller.signal.aborted) setConfigError(true)
      }
    })()
    return () => controller.abort()
  }, [reviewing, configVersion])

  const onToken = useCallback((value: string) => {
    setToken(value)
    if (value) setVerificationError(false)
  }, [])

  const onVerificationError = useCallback(() => {
    setToken('')
    setVerificationError(true)
  }, [])

  function retryVerification() {
    setToken('')
    setVerificationError(false)
    setWidgetVersion(previous => previous + 1)
  }

  async function submit(data: Omit<Submission, 'id'>) {
    if (sending.current || !config) return
    if (config.mode === 'demo') {
      setOutcome('demo')
      return
    }
    if (!token) return
    sending.current = true
    setBusy(true)
    setAttempted(true)
    setError('')
    try {
      submissionId.current ??= crypto.randomUUID()
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, id: submissionId.current, token }),
        signal: AbortSignal.timeout(30000),
      })
      const result = await response.json() as { status?: string; copySent?: boolean }
      if (!response.ok || result.status !== 'sent' || result.copySent !== data.copy) {
        setError(messages[result.status ?? ''] ?? 'Die Übermittlung konnte nicht bestätigt werden. Bitte versuche es erneut.')
        return
      }
      setOutcome(result.copySent ? 'sent-with-copy' : 'sent')
    } catch {
      setError('Die Übermittlung konnte nicht bestätigt werden. Bitte versuche es erneut.')
    } finally {
      sending.current = false
      setBusy(false)
      retryVerification()
    }
  }

  function reset() {
    submissionId.current = null
    setAttempted(false)
    setOutcome(undefined)
    setError('')
    retryVerification()
  }

  return {
    config, configError, busy, attempted, error, outcome, token, widgetVersion, verificationError,
    onToken, onVerificationError, retryVerification, retryConfig: () => setConfigVersion(version => version + 1),
    submit, reset,
  }
}
