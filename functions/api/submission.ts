import { activeAnswerFields, activeQuestions, cleanText, validAnswer, type Answers } from '../../src/questions'
import { validEmail, type Submission } from '../../src/submission'
import { buildMail } from '../../server/mail'

type Statement = {
  bind(...values: (string | number)[]): Statement
  first<T>(): Promise<T | null>
  run(): Promise<unknown>
}

type Env = {
  SUBMISSIONS_DB?: { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown> }
  SUBMISSION_MODE?: string
  BU_DELIVERY_APPROVED?: string
  RESEND_API_KEY?: string
  ADVISOR_EMAIL?: string
  MAIL_FROM_EMAIL?: string
  MAIL_LOGO_URL?: string
  PRIVACY_URL?: string
  TURNSTILE_SITE_KEY?: string
  TURNSTILE_SECRET_KEY?: string
  SUBMISSION_HASH_SECRET?: string
}

type Context = { request: Request; env: Env }
type Receipt = { fingerprint: string; created_at: number; advisor_sent: number; copy_sent: number }

const minute = 60_000
const maxBody = 8192
const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

function httpsUrl(value?: string) {
  try {
    const url = new URL(value ?? '')
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined
  } catch {
    return undefined
  }
}

function liveSettings(env: Env) {
  const db = env.SUBMISSIONS_DB
  const { RESEND_API_KEY: apiKey, ADVISOR_EMAIL: advisor, MAIL_FROM_EMAIL: from,
    TURNSTILE_SITE_KEY: siteKey, TURNSTILE_SECRET_KEY: turnstileSecret, SUBMISSION_HASH_SECRET: hashSecret } = env
  const privacyUrl = httpsUrl(env.PRIVACY_URL)
  const logoUrl = httpsUrl(env.MAIL_LOGO_URL)
  if (env.SUBMISSION_MODE !== 'live' || env.BU_DELIVERY_APPROVED !== 'true' || !db || !apiKey || !advisor || !validEmail(advisor) ||
      !from || !validEmail(from) || !siteKey || !turnstileSecret || !hashSecret || hashSecret.length < 32 ||
      !privacyUrl || !logoUrl) return null
  return { db, apiKey, advisor, from, siteKey, turnstileSecret, hashSecret, privacyUrl, logoUrl }
}

export function onRequestGet({ env }: Context) {
  const live = liveSettings(env)
  return live
    ? json({ mode: 'live', siteKey: live.siteKey, privacyUrl: live.privacyUrl })
    : json({ mode: 'demo', privacyUrl: httpsUrl(env.PRIVACY_URL) })
}

async function readJson(request: Request): Promise<unknown> {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('Empty request')
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let text = ''
  let bytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return JSON.parse(text + decoder.decode())
      bytes += value.byteLength
      if (bytes > maxBody) {
        await reader.cancel()
        throw new Error('Request too large')
      }
      text += decoder.decode(value, { stream: true })
    }
  } finally {
    reader.releaseLock()
  }
}

function validate(data: unknown): { submission: Submission; token: string } | null {
  if (!data || typeof data !== 'object') return null
  const item = data as Partial<Submission> & { token?: unknown }
  if (typeof item.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(item.id) ||
      !item.answers || typeof item.answers !== 'object' || Array.isArray(item.answers) ||
      typeof item.copy !== 'boolean' || typeof item.email !== 'string' ||
      (item.copy ? !validEmail(item.email) : item.email !== '') ||
      typeof item.token !== 'string' || item.token.length === 0 || item.token.length > 2048) return null

  const answers: Answers = {}
  for (const question of activeQuestions(item.answers)) {
    const value = validAnswer(question, item.answers[question.id])
    if (value === undefined) return null
    answers[question.id] = value
    if (question.kind === 'choice' && question.followUp?.value === value) {
      const details = cleanText(item.answers[question.followUp.id], question.followUp.max)
      if (details === undefined) return null
      answers[question.followUp.id] = details
    }
  }
  if (Object.keys(item.answers).length !== activeAnswerFields(answers).length) return null
  return { submission: { id: item.id, answers, copy: item.copy, email: item.email }, token: item.token }
}

async function digest(secret: string, value: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const hash = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function onRequestPost({ request, env }: Context) {
  const settings = liveSettings(env)
  if (!settings) return json({ status: 'demo' }, 503)
  const url = new URL(request.url)
  if (url.protocol !== 'https:' || request.headers.get('Origin') !== url.origin) return json({ status: 'invalid' }, 403)
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
    return json({ status: 'invalid' }, 415)
  }
  const input = validate(await readJson(request).catch(() => null))
  if (!input) return json({ status: 'invalid' }, 400)

  const { db, hashSecret } = settings
  const { submission, token } = input
  const ip = request.headers.get('CF-Connecting-IP')
  if (!ip) return json({ status: 'unavailable' }, 503)

  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: settings.turnstileSecret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    })
    if (!verification.ok) return json({ status: 'unavailable' }, 503)
    const result = await verification.json() as { success?: boolean; hostname?: string; action?: string }
    if (!result.success || result.hostname !== url.hostname || result.action !== 'rufima_submit') {
      return json({ status: 'verification' }, 403)
    }

    const now = Date.now()
    const bucket = Math.floor(now / (10 * minute))
    const [fingerprint, ipHash] = await Promise.all([
      digest(hashSecret, JSON.stringify(submission)),
      digest(hashSecret, `ip:${bucket}:${ip}`),
    ])

    const limit = await db.prepare(`
      INSERT INTO submission_limits (ip_hash, bucket, count) VALUES (?, ?, 1)
      ON CONFLICT (ip_hash, bucket) DO UPDATE SET count = count + 1 WHERE count < 10
      RETURNING count
    `).bind(ipHash, bucket).first<{ count: number }>()
    if (!limit) return json({ status: 'rate_limit' }, 429)

    await db.batch([
      db.prepare('DELETE FROM submission_limits WHERE bucket < ?').bind(bucket - 1),
      db.prepare('DELETE FROM submission_receipts WHERE created_at < ?').bind(now - 30 * 24 * 60 * minute),
      db.prepare('INSERT OR IGNORE INTO submission_receipts (id, fingerprint, created_at) VALUES (?, ?, ?)')
        .bind(submission.id, fingerprint, now),
    ])
    const receipt = await db.prepare('SELECT * FROM submission_receipts WHERE id = ?').bind(submission.id).first<Receipt>()
    if (!receipt || receipt.fingerprint !== fingerprint) return json({ status: 'conflict' }, 409)
    if (receipt.advisor_sent && (!submission.copy || receipt.copy_sent)) {
      return json({ status: 'sent', copySent: submission.copy })
    }
    if (now - receipt.created_at > 23 * 60 * minute) return json({ status: 'expired' }, 409)

    async function send(customer: boolean, to: string, kind: 'advisor' | 'copy') {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${settings!.apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `rufima/${submission.id}/${kind}`,
        },
        body: JSON.stringify({ from: `rufima <${settings!.from}>`, to,
          ...buildMail(submission, receipt!.created_at, settings!.logoUrl, customer) }),
        signal: AbortSignal.timeout(8000),
      })
      const delivery = response.ok ? await response.json() as { id?: string } : null
      if (!delivery?.id) throw new Error('Mail service rejected the request')
      const markSent = kind === 'advisor'
        ? 'UPDATE submission_receipts SET advisor_sent = 1 WHERE id = ?'
        : 'UPDATE submission_receipts SET copy_sent = 1 WHERE id = ?'
      await db.prepare(markSent).bind(submission.id).run()
    }

    if (!receipt.advisor_sent) await send(false, settings.advisor, 'advisor')
    if (submission.copy && !receipt.copy_sent) await send(true, submission.email, 'copy')
    return json({ status: 'sent', copySent: submission.copy })
  } catch {
    return json({ status: 'unavailable' }, 503)
  }
}
