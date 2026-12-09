export const copyQuestion = 'Möchtest du eine Kopie deiner Antworten per E-Mail erhalten?'
export const copyLabel = (copy: boolean) => copy ? 'Ja, gerne' : 'Nein, danke'

export type Submission = {
  id: string
  answers: Record<string, string>
  copy: boolean
  email: string
}

export type SubmissionConfig =
  | { mode: 'demo'; privacyUrl?: string }
  | { mode: 'live'; privacyUrl: string; siteKey: string }

export function validEmail(value: string) {
  const local = value.split('@')[0]
  return value.length <= 254 && local.length <= 64 && !local.startsWith('.') &&
    !local.endsWith('.') && !local.includes('..') &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(value)
}
