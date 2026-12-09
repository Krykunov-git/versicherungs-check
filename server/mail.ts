import { activeAnswerFields, formatAnswer } from '../src/questions'
import { copyLabel, copyQuestion, type Submission } from '../src/submission'

const escape = (text: string) => text.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)

export function buildMail(submission: Submission, date: number, logoUrl: string, customer: boolean) {
  const dateLabel = new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Berlin',
  }).format(date)
  const title = customer ? 'Deine Antworten zum Versicherungs-Check' : 'Neue Versicherungsanfrage – Rufima'
  const rows = activeAnswerFields(submission.answers).map(({ id, title }) => [title, formatAnswer(id, submission.answers[id])])
  rows.push([copyQuestion, copyLabel(submission.copy)])
  if (!customer && submission.copy) rows.push(['E-Mail für die Kopie', submission.email])

  const htmlRows = rows.map(([question, answer]) =>
    `<tr><th scope="row" align="left" style="border-bottom:1px solid #ddecf8;padding:12px 8px;color:#526b82;font-weight:500;vertical-align:top">${escape(question)}</th><td style="border-bottom:1px solid #ddecf8;padding:12px 8px;font-weight:bold;vertical-align:top">${escape(answer)}</td></tr>`).join('')
  return {
    subject: title,
    text: `rufima GmbH & Co. KG\n\n${title}\nAusgefüllt am ${dateLabel} (Europe/Berlin)\n\n` +
      rows.map(([question, answer]) => `${question}\n${answer}`).join('\n\n'),
    html: `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f3f8fc;font-family:Arial,sans-serif;color:#071c36"><div style="max-width:620px;margin:0 auto;padding:16px"><div style="background:#082d50;color:white;padding:22px;border-radius:16px 16px 0 0"><img src="${escape(logoUrl)}" alt="rufima GmbH &amp; Co. KG" width="160" style="max-width:100%;height:auto"></div><div style="background:white;padding:20px;border-radius:0 0 16px 16px"><h1 style="font-size:23px;margin:0 0 10px">${escape(title)}</h1><p style="color:#526b82">Ausgefüllt am ${escape(dateLabel)} (Europe/Berlin)</p><table style="width:100%;border-collapse:collapse;font-size:14px">${htmlRows}</table></div></div></body></html>`,
  }
}
