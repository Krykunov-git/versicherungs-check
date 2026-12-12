type Context = {
  request: Request
  next(): Promise<Response>
}

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' }

export async function onRequest({ request, next }: Context) {
  const url = new URL(request.url)
  if (url.protocol !== 'https:') {
    url.protocol = 'https:'
    return new Response(null, { status: 308, headers: { ...headers, Location: url.href } })
  }

  const response = await next()
  const protectedHeaders = new Headers(response.headers)
  for (const [name, value] of Object.entries(headers)) protectedHeaders.set(name, value)
  return new Response(response.body, {
    status: response.status, statusText: response.statusText, headers: protectedHeaders,
  })
}
