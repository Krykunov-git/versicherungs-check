import { hmac } from '../server/google-mail'

type Context = {
  request: Request
  env: { RUFIMA_DEMO_PASSWORD?: string }
  next(): Promise<Response>
}

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' }

export async function onRequest({ request, env, next }: Context) {
  const url = new URL(request.url)
  if (url.protocol !== 'https:') {
    url.protocol = 'https:'
    return new Response(null, { status: 308, headers: { ...headers, Location: url.href } })
  }

  const password = env.RUFIMA_DEMO_PASSWORD
  if (!password || password.length < 24) {
    return new Response('Die geschlossene Rufima-Demo ist derzeit nicht verfügbar.', { status: 503, headers })
  }

  const authorization = request.headers.get('Authorization') ?? ''
  const encoded = /^Basic ([a-z0-9+/=]{1,512})$/i.exec(authorization)?.[1]
  let credentials = ''
  if (encoded) {
    try { credentials = atob(encoded) } catch { /* Invalid Basic authentication. */ }
  }

  // Compare fixed-length keyed digests instead of comparing the password directly.
  const [presented, expected] = await Promise.all([
    hmac(password, credentials),
    hmac(password, `demo:${password}`),
  ])
  let difference = 0
  for (let index = 0; index < expected.length; index += 1) {
    difference |= presented.charCodeAt(index) ^ expected.charCodeAt(index)
  }
  if (difference !== 0) {
    return new Response('Zugang zur geschlossenen Rufima-Demo erforderlich.', {
      status: 401,
      headers: { ...headers, 'WWW-Authenticate': 'Basic realm="Rufima Demo"' },
    })
  }

  const response = await next()
  const protectedHeaders = new Headers(response.headers)
  for (const [name, value] of Object.entries(headers)) protectedHeaders.set(name, value)
  return new Response(response.body, {
    status: response.status, statusText: response.statusText, headers: protectedHeaders,
  })
}
