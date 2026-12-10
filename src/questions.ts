export type Answers = Record<string, string>

export const completionCategory = 'E-Mail-Kopie und Abschluss'
const personal = 'Persönliche Angaben'
const profession = 'Beruf und Ausbildung'
const health = 'Gesundheit und Freizeit'
const coverage = 'Gewünschter Versicherungsschutz'

type Base = {
  id: string
  title: string
  summary: string
  category: string
  when?: { id: string; value: string }
}

type Field =
  | { kind: 'text'; max: number; shortcut?: string; autocomplete?: string }
  | { kind: 'date' }
  | { kind: 'number' | 'percent'; min: number; max: number; decimals: number; unit: string }

export type Question = Base & (Field | {
  kind: 'choice'
  options: readonly string[]
  followUp?: { value: string; id: string; title: string; summary: string; max: number }
})

const yesNo = ['Ja', 'Nein'] as const
const percent = { kind: 'percent', min: 0, max: 100, decimals: 0, unit: '%' } as const

export const questions: readonly Question[] = [
  { id: 'name', title: 'Wie lautet dein vollständiger Name?', summary: 'Vollständiger Name', category: personal, kind: 'text', max: 120, autocomplete: 'name' },
  { id: 'birthDate', title: 'Wann bist du geboren?', summary: 'Geburtsdatum', category: personal, kind: 'date' },
  { id: 'occupation', title: 'Was ist dein aktueller Beruf?', summary: 'Aktueller Beruf', category: profession, kind: 'text', max: 120 },
  { id: 'trainedOccupation', title: 'Welchen Beruf hast du erlernt?', summary: 'Erlernter Beruf', category: profession, kind: 'text', max: 120 },
  { id: 'schoolDegree', title: 'Welchen Schulabschluss hast du?', summary: 'Schulabschluss', category: profession, kind: 'text', max: 120 },
  { id: 'universityDegree', title: 'Welchen Studienabschluss hast du?', summary: 'Studienabschluss', category: profession, kind: 'text', max: 120, shortcut: 'Kein Studienabschluss' },
  { id: 'employment', title: 'Wie ist dein beruflicher Status?', summary: 'Beruflicher Status', category: profession, kind: 'choice', options: ['Angestellt', 'Selbstständig'] },
  { id: 'supervisesStaff', title: 'Hast du Personalverantwortung?', summary: 'Personalverantwortung', category: profession, kind: 'choice', options: yesNo },
  { id: 'staffCount', title: 'Für wie viele Mitarbeiter bist du verantwortlich?', summary: 'Anzahl der Mitarbeiter', category: profession,
    when: { id: 'supervisesStaff', value: 'Ja' }, kind: 'number', min: 1, max: 10_000_000, decimals: 0, unit: '' },
  { id: 'physicalShare', title: 'Wie hoch ist der Anteil deiner körperlichen Tätigkeit?', summary: 'Körperliche Tätigkeit', category: profession, ...percent },
  { id: 'commercialShare', title: 'Wie hoch ist der Anteil deiner kaufmännischen Tätigkeit?', summary: 'Kaufmännische Tätigkeit', category: profession, ...percent },
  { id: 'smoker', title: 'Bist du Raucher?', summary: 'Raucher', category: health, kind: 'choice', options: yesNo },
  { id: 'height', title: 'Wie groß bist du?', summary: 'Größe', category: health, kind: 'number', min: 1, max: 300, decimals: 1, unit: 'cm' },
  { id: 'weight', title: 'Wie viel wiegst du?', summary: 'Gewicht', category: health, kind: 'number', min: 0.1, max: 1000, decimals: 1, unit: 'kg' },
  { id: 'dangerousHobbies', title: 'Hast du gefährliche Hobbys?', summary: 'Gefährliche Hobbys', category: health, kind: 'choice', options: yesNo,
    followUp: { value: 'Ja', id: 'hobbyDetails', title: 'Welche gefährlichen Hobbys übst du aus?', summary: 'Beschreibung der Hobbys', max: 240 } },
  { id: 'pension', title: 'Wie hoch soll deine monatliche BU-Rente sein?', summary: 'Monatliche BU-Rente', category: coverage,
    kind: 'number', min: 0.01, max: 1_000_000, decimals: 2, unit: '€' },
]

export function activeQuestions(answers: Answers) {
  return questions.filter(({ when }) => !when || answers[when.id] === when.value)
}

export function maximumDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date())
}

export function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed && trimmed.length <= max && !/[\x00-\x1f\x7f]/.test(trimmed) ? trimmed : undefined
}

export function validAnswer(question: Question, value: unknown): string | undefined {
  if (question.kind === 'text') return cleanText(value, question.max)
  if (typeof value !== 'string') return undefined
  if (question.kind === 'choice') return question.options.includes(value) ? value : undefined
  if (question.kind === 'date') {
    if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) || value > maximumDate()) return undefined
    const date = new Date(value)
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : undefined
  }
  const normalized = value.trim().replace(',', '.')
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(normalized)) return undefined
  if ((normalized.split('.')[1]?.length ?? 0) > question.decimals) return undefined
  const number = Number(normalized)
  return number >= question.min && number <= question.max ? String(number) : undefined
}

export function isAnswered(question: Question, answers: Answers) {
  const value = validAnswer(question, answers[question.id])
  if (value === undefined) return false
  const followUp = question.kind === 'choice' ? question.followUp : undefined
  return !followUp || value !== followUp.value || cleanText(answers[followUp.id], followUp.max) !== undefined
}

export function activeAnswerFields(answers: Answers) {
  return activeQuestions(answers).flatMap(question => {
    const fields = [{ id: question.id, title: question.title, summary: question.summary, category: question.category, step: question.id }]
    if (question.kind === 'choice' && question.followUp && answers[question.id] === question.followUp.value) {
      fields.push({ ...question.followUp, category: question.category, step: question.id })
    }
    return fields
  })
}

export function formatAnswer(id: string, value: string) {
  const question = questions.find(question => question.id === id)
  if (question?.kind === 'date') return value.split('-').reverse().join('.')
  if (question?.kind === 'number' || question?.kind === 'percent') {
    const formatted = new Intl.NumberFormat('de-DE', { maximumFractionDigits: question.decimals }).format(Number(value.replace(',', '.')))
    return question.unit ? `${formatted} ${question.unit}` : formatted
  }
  return value
}
