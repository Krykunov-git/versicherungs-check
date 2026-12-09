import {
  Armchair, Baby, BriefcaseBusiness, CalendarDays, Car, Check, CircleHelp,
  ClipboardCheck, Coins, Dumbbell, GraduationCap, House, KeyRound, Landmark,
  Laptop, Layers, Leaf, ShieldCheck, Sparkles, TrendingUp, UserRound, Users,
  Wallet, X, type LucideIcon,
} from 'lucide-react'

export type Option = readonly [label: string, icon: LucideIcon]

type Question = {
  id: string
  title: string
  summary: string
  icon: LucideIcon
  options: readonly Option[]
}

const yesNo = [['Ja', Check], ['Nein', X]] as const
const coverage = [...yesNo, ['Weiß ich nicht', CircleHelp]] as const

export const questions: readonly Question[] = [
  { id: 'age', title: 'Wie alt bist du?', summary: 'Alter', icon: UserRound,
    options: [['Unter 25', Leaf], ['25–35', UserRound], ['36–50', BriefcaseBusiness], ['Über 50', CalendarDays]] },
  { id: 'employment', title: 'Wie ist deine berufliche Situation?', summary: 'Berufliche Situation', icon: BriefcaseBusiness,
    options: [['Angestellt', BriefcaseBusiness], ['Selbstständig', Laptop], ['Beamter / Beamtin', Landmark], ['Ausbildung / Studium', GraduationCap]] },
  { id: 'work', title: 'Welche Tätigkeit übst du überwiegend aus?', summary: 'Tätigkeit', icon: ClipboardCheck,
    options: [['Bürotätigkeit', Armchair], ['Körperliche Tätigkeit', Dumbbell], ['Gemischte Tätigkeit', Layers]] },
  { id: 'income', title: 'Wie hoch ist dein monatliches Nettoeinkommen?', summary: 'Nettoeinkommen', icon: Wallet,
    options: [['Unter 1.500 €', Coins], ['1.500–2.500 €', Wallet], ['2.500–4.000 €', TrendingUp], ['Über 4.000 €', Sparkles]] },
  { id: 'children', title: 'Hast du Kinder?', summary: 'Kinder', icon: Baby, options: yesNo },
  { id: 'housing', title: 'Wie wohnst du?', summary: 'Wohnsituation', icon: House,
    options: [['Zur Miete', KeyRound], ['Im Eigenheim', House], ['Sonstiges', Layers]] },
  { id: 'car', title: 'Besitzt du ein Auto?', summary: 'Auto', icon: Car, options: yesNo },
  { id: 'disability', title: 'Hast du bereits eine Berufsunfähigkeitsversicherung?', summary: 'Berufsunfähigkeitsversicherung', icon: ShieldCheck, options: coverage },
  { id: 'liability', title: 'Hast du eine private Haftpflichtversicherung?', summary: 'Private Haftpflichtversicherung', icon: ShieldCheck, options: coverage },
  { id: 'priority', title: 'Was möchtest du besonders absichern?', summary: 'Absicherungswunsch', icon: ShieldCheck,
    options: [['Mein Einkommen', Wallet], ['Meine Familie', Users], ['Mein Eigentum', House], ['Meine Altersvorsorge', CalendarDays]] },
]
