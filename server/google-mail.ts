type Mail = {
  id: string
  kind: 'advisor' | 'copy'
  recipient: string
  createdAt: number
  text: string
  html: string
}

export type MailResult = 'sent' | 'busy' | 'quota' | 'uncertain' | 'unavailable' | 'mail_auth' | 'mail_invalid' | 'mail_gateway'

export async function hmac(secret: string, value: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const hash = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}

export function googleScriptUrl(value?: string) {
  try {
    const url = new URL(value ?? '')
    return url.origin === 'https://script.google.com' && !url.username && !url.password && !url.search && !url.hash &&
      /^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname) ? url.href : undefined
  } catch {
    return undefined
  }
}

export async function sendGoogleMail(url: string, secret: string, mail: Mail): Promise<MailResult> {
  const payload = JSON.stringify(mail)
  const timestamp = Date.now()
  const signature = await hmac(secret, `${timestamp}\n${payload}`)
  const signal = AbortSignal.timeout(15000)
  try {
    let response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timestamp, payload, signature }),
      redirect: 'manual',
      signal,
    })
    if (response.status === 302 || response.status === 303) {
      const location = response.headers.get('Location')
      if (!location) return 'unavailable'
      const redirect = new URL(location)
      if (redirect.origin !== 'https://script.googleusercontent.com' ||
          redirect.username || redirect.password || redirect.pathname !== '/macros/echo') return 'unavailable'
      // Read only this validated hop. Any further redirect fails the response check below.
      response = await fetch(redirect, { redirect: 'manual', signal })
    }

    if (!response.ok || !response.headers.get('Content-Type')?.includes('application/json')) return 'mail_gateway'
    const result = await response.json() as { status?: string; id?: string; kind?: string }
    if (result.status === 'unauthorized') return 'mail_auth'
    if (result.status === 'invalid') return 'mail_invalid'
    if (result.id !== mail.id || result.kind !== mail.kind) return 'unavailable'
    switch (result.status) {
      case 'sent':
      case 'busy':
      case 'quota':
      case 'uncertain':
        return result.status
      default:
        return 'unavailable'
    }
  } catch {
    return 'unavailable'
  }
}
