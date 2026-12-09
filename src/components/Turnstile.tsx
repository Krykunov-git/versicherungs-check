import { useEffect, useRef } from 'react'

type Widget = {
  render: (node: HTMLElement, options: {
    sitekey: string
    action: string
    language: string
    size: 'flexible'
    callback: (token: string) => void
    'expired-callback': () => void
    'error-callback': () => void
  }) => string
  remove: (id: string) => void
}

type TurnstileWindow = Window & { turnstile?: Widget }
let loader: Promise<Widget> | undefined

function loadWidget() {
  const browser = window as TurnstileWindow
  if (browser.turnstile) return Promise.resolve(browser.turnstile)
  loader ??= new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => browser.turnstile ? resolve(browser.turnstile) : reject()
    script.onerror = () => reject()
    document.head.append(script)
  }).catch((error: unknown) => {
    loader = undefined
    throw error
  })
  return loader
}

export default function Turnstile({ siteKey, onToken, onError }: {
  siteKey: string; onToken: (token: string) => void; onError: () => void
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    let widget: Widget | undefined
    let id: string | undefined
    void loadWidget().then(api => {
      if (!active || !host.current) return
      widget = api
      id = api.render(host.current, {
        sitekey: siteKey, action: 'rufima_submit', language: 'de', size: 'flexible',
        callback: onToken, 'expired-callback': () => onToken(''), 'error-callback': onError,
      })
    }).catch(() => { if (active) onError() })
    return () => {
      active = false
      if (id !== undefined) widget?.remove(id)
    }
  }, [siteKey, onToken, onError])

  return <div className="verification-widget" ref={host} aria-label="Sicherheitsprüfung" />
}
