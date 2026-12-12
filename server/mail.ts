import { activeAnswerFields, completionCategory, formatAnswer } from '../src/questions'
import { copyLabel, copyQuestion, type Submission } from '../src/submission'

const escape = (text: string) => text.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)

export function buildMail(submission: Submission, date: number, customer: boolean, demo: boolean) {
  const dateLabel = new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Berlin',
  }).format(date)
  const title = customer ? 'Deine Antworten zum Versicherungs-Check' : 'Neue Anfrage zur Berufsunfähigkeitsversicherung – Rufima'
  const categories = new Map<string, [string, string][]>()
  for (const { id, title, category } of activeAnswerFields(submission.answers)) {
    const rows = categories.get(category) ?? []
    rows.push([title, formatAnswer(id, submission.answers[id])])
    categories.set(category, rows)
  }

  const completion: [string, string][] = [[copyQuestion, copyLabel(submission.copy)]]
  if (submission.copy) completion.push(['E-Mail für die Kopie', submission.email])
  categories.set(completionCategory, completion)
  if (!customer && submission.healthConsentText) {
    categories.set('Einwilligung', [
      ['Ausdrücklich erteilt am (Europe/Berlin)', dateLabel],
      ['Angezeigter Wortlaut', submission.healthConsentText],
    ])
  }

  const text = [...categories].map(([category, rows]) =>
    `${category}\n${rows.map(([question, answer]) => `${question}\n${answer}`).join('\n\n')}`).join('\n\n')
  const sections = [...categories].map(([category, rows]) => {
    const htmlRows = rows.map(([question, answer]) =>
      `<tr><th scope="row" align="left" style="border-bottom:1px solid #ddecf8;padding:10px 8px;color:#526b82;font-weight:500;vertical-align:top;overflow-wrap:anywhere">${escape(question)}</th><td style="border-bottom:1px solid #ddecf8;padding:10px 8px;font-weight:bold;vertical-align:top;overflow-wrap:anywhere">${escape(answer)}</td></tr>`).join('')
    return `<h2 style="margin:22px 0 2px;padding:8px;border-radius:6px;background:#ddecf8;color:#082d50;font-size:16px">${escape(category)}</h2><table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px">${htmlRows}</table>`
  }).join('')

  return {
    subject: title,
    text: `rufima GmbH & Co. KG\n\n${title}\nAusgefüllt am ${dateLabel} (Europe/Berlin)${demo ? '\nRufima-Demo – fiktive Angaben' : ''}\n\n${text}`,
    html: `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f3f8fc;font-family:Arial,sans-serif;color:#071c36"><div style="max-width:620px;margin:0 auto;padding:16px"><div style="background:#082d50;color:white;padding:22px;border-radius:16px 16px 0 0"><p style="margin:0;color:#e5f5ff;font-size:26px;font-weight:bold">rufima</p><p style="margin:4px 0 0;color:#e5f5ff">GmbH &amp; Co. KG</p></div><div style="background:white;padding:20px;border-radius:0 0 16px 16px"><h1 style="font-size:23px;margin:0 0 10px">${escape(title)}</h1><p style="color:#526b82">Ausgefüllt am ${escape(dateLabel)} (Europe/Berlin)</p>${demo ? '<p style="color:#082d50;font-weight:bold">Rufima-Demo – fiktive Angaben</p>' : ''}${sections}</div></div></body></html>`,
  }
}
