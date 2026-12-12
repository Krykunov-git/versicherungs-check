export const copyQuestion = 'Möchtest du eine Kopie deiner Antworten per E-Mail erhalten?'
export const copyLabel = (copy: boolean) => copy ? 'Ja, gerne' : 'Nein, danke'

export type Submission = {
  id: string
  answers: Record<string, string>
  copy: boolean
  email: string
  healthConsentText?: string
}

export const rufimaLegalLinks = {
  privacyUrl: 'https://rufima.de/datenschutz/',
  imprintUrl: 'https://rufima.de/impressum/',
  initialInformationUrl: 'https://rufima.de/erstinformation/',
}

export type SubmissionConfig =
  | { mode: 'demo' }
  | { mode: 'live'; privacyUrl: string; imprintUrl: string; initialInformationUrl: string; copyEnabled: boolean; healthConsentText?: string }

export function validEmail(value: string) {
  const local = value.split('@')[0]
  return value.length <= 254 && local.length <= 64 && !local.startsWith('.') &&
    !local.endsWith('.') && !local.includes('..') &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(value)
}
