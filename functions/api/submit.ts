import { activeAnswerFields, activeQuestions, cleanText, validAnswer, type Answers } from '../../src/questions'
import { validEmail, type Submission, type SubmissionConfig } from '../../src/submission'
import { buildMail } from '../../server/mail'
import { googleScriptUrl, hmac, sendGoogleMail, type MailResult } from '../../server/google-mail'

import { initializeSubmissionDatabase, type SubmissionDatabase } from '../../server/submission-db'

type Env = {
  RUFIMA_LIVE_APPROVED?: string
  RUFIMA_PRIVACY_URL?: string
  RUFIMA_IMPRESSUM_URL?: string
  RUFIMA_ERSTINFORMATION_URL?: string
  RUFIMA_CUSTOMER_COPY_APPROVED?: string
  RUFIMA_HEALTH_CONSENT_TEXT?: string
  SUBMISSIONS_DB?: SubmissionDatabase
  GOOGLE_APPS_SCRIPT_URL?: string
  RUFIMA_SHARED_SECRET?: string
}

type Context = { request: Request; env: Env }
type Receipt = { fingerprint: string; created_at: number; advisor_sent: number; copy_sent: number }

const demoAnswers = {
  name: 'TEST – Fiktive Rufima-Anfrage', birthDate: '1990-01-01', occupation: 'Fiktiver Testberuf',
  trainedOccupation: 'Fiktive Testausbildung', schoolDegree: 'Testabschluss', universityDegree: 'Kein Studienabschluss',
  employment: 'Angestellt', supervisesStaff: 'Nein', physicalShare: '25', commercialShare: '75',
  smoker: 'Nein', height: '175', weight: '70', dangerousHobbies: 'Nein', pension: '1500',
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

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
  const mailSecret = env.RUFIMA_SHARED_SECRET
  const scriptUrl = googleScriptUrl(env.GOOGLE_APPS_SCRIPT_URL)
  if (!db || !scriptUrl || !mailSecret || mailSecret.length < 32) return null

  if (env.RUFIMA_LIVE_APPROVED !== 'true') return { db, scriptUrl, mailSecret, config: { mode: 'demo' } as const }

  const privacyUrl = httpsUrl(env.RUFIMA_PRIVACY_URL)
  const imprintUrl = httpsUrl(env.RUFIMA_IMPRESSUM_URL)
  const initialInformationUrl = httpsUrl(env.RUFIMA_ERSTINFORMATION_URL)
  if (!privacyUrl || !imprintUrl || !initialInformationUrl) return null
  const healthConsentText = env.RUFIMA_HEALTH_CONSENT_TEXT?.trim() || undefined
  if (healthConsentText && healthConsentText.length > 1200) return null

  return {
    db, scriptUrl, mailSecret,
    config: {
      mode: 'live' as const, privacyUrl, imprintUrl, initialInformationUrl,
      copyEnabled: env.RUFIMA_CUSTOMER_COPY_APPROVED === 'true', healthConsentText,
    },
  }
}

export function onRequestGet({ env }: Context) {
  const settings = liveSettings(env)
  return settings ? json(settings.config) : json({ status: 'unavailable' }, 503)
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

function validate(data: unknown, config: SubmissionConfig): Submission | null {
  if (!data || typeof data !== 'object') return null
  const item = data as Partial<Submission> & { demo?: unknown }
  if (typeof item.id !== 'string' || !uuid.test(item.id)) return null
  if (config.mode === 'demo') {
    return item.demo === true && Object.keys(item).length === 2
      ? { id: item.id, answers: demoAnswers, copy: false, email: '' }
      : null
  }
  if (item.demo !== undefined || item.healthConsentText !== config.healthConsentText) return null
  if (item.copy && !config.copyEnabled) return null
  if (!item.answers || typeof item.answers !== 'object' || Array.isArray(item.answers) ||
      typeof item.copy !== 'boolean' || typeof item.email !== 'string' ||
      (item.copy ? !validEmail(item.email) : item.email !== '')) return null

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
  return { id: item.id, answers, copy: item.copy, email: item.email, healthConsentText: config.healthConsentText }
}

export async function onRequestPost({ request, env }: Context) {
  const settings = liveSettings(env)
  if (!settings) return json({ status: 'unavailable' }, 503)
  const url = new URL(request.url)
  if (url.protocol !== 'https:' || request.headers.get('Origin') !== url.origin) return json({ status: 'invalid' }, 403)
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
    return json({ status: 'invalid' }, 415)
  }
  const validated = validate(await readJson(request).catch(() => null), settings.config)
  if (!validated) return json({ status: 'invalid' }, 400)

  const submission: Submission = validated
  const { db, scriptUrl, mailSecret } = settings
  const demo = settings.config.mode === 'demo'
  const ip = request.headers.get('CF-Connecting-IP')
  if (!ip) return json({ status: 'unavailable' }, 503)

  try {
    await initializeSubmissionDatabase(db)
    const now = Date.now()
    const bucket = Math.floor(now / (10 * minute))
    const dayStartBucket = Math.floor(bucket / 144) * 144
    const [fingerprint, ipHash] = await Promise.all([
      hmac(mailSecret, `demo:submission:
${JSON.stringify(submission)}`),
      hmac(mailSecret, `demo:ip:${bucket}:${ip}`),
    ])

    async function reserveAttempt(key: string, maximum: number, window = bucket) {
      return db.prepare(`
        INSERT INTO submission_limits (ip_hash, bucket, count) VALUES (?, ?, 1)
        ON CONFLICT (ip_hash, bucket) DO UPDATE SET count = count + 1 WHERE count < ?
        RETURNING count
      `).bind(key, window, maximum).first<{ count: number }>()
    }
    if (!await reserveAttempt(ipHash, 10) || !await reserveAttempt('demo-global', 20)) {
      return json({ status: 'rate_limit' }, 429)
    }

    await db.batch([
      db.prepare(`DELETE FROM submission_limits WHERE
        (ip_hash <> 'demo-daily' AND bucket < ?) OR (ip_hash = 'demo-daily' AND bucket < ?)`)
        .bind(bucket - 1, dayStartBucket),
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

    if (demo && !await reserveAttempt('demo-daily', 20, dayStartBucket)) {
      return json({ status: 'quota' }, 429)
    }

    const submittedAt = receipt.created_at

    async function send(kind: 'advisor' | 'copy'): Promise<MailResult> {
      const customer = kind === 'copy'
      const { text, html } = buildMail(submission, submittedAt, customer, demo)
      const result = await sendGoogleMail(scriptUrl, mailSecret, {
        id: submission.id, kind, recipient: customer ? submission.email : '', createdAt: submittedAt, text, html,
      })
      if (result !== 'sent') return result
      const markSent = kind === 'advisor'
        ? 'UPDATE submission_receipts SET advisor_sent = 1 WHERE id = ?'
        : 'UPDATE submission_receipts SET copy_sent = 1 WHERE id = ?'
      await db.prepare(markSent).bind(submission.id).run()
      return 'sent'
    }

    if (!receipt.advisor_sent) {
      const result = await send('advisor')
      if (result !== 'sent') return json({ status: result }, 503)
    }
    if (submission.copy && !receipt.copy_sent) {
      const result = await send('copy')
      if (result === 'uncertain') return json({ status: 'copy_uncertain' }, 503)
      if (result !== 'sent') return json({ status: 'copy_pending' }, 503)
    }
    return json({ status: 'sent', copySent: submission.copy })
  } catch {
    return json({ status: 'unavailable' }, 503)
  }
}
