# Versicherungs-Check

Interaktive Checkliste zur Berufsunfähigkeitsversicherung mit 16 oder 17 Fragen und einer Zusammenfassung. Der Browser hält die Eingaben bis zum Absenden im Arbeitsspeicher. Den echten E-Mail-Versand übernimmt eine Cloudflare Pages Function.

## Lokal starten

```sh
npm ci
npm run dev
```

Der lokale Server gibt seine Adresse im Terminal aus. Mit `npm run build` lässt sich die Produktionsversion erstellen. `npm run preview` zeigt den Inhalt von `dist` lokal an.

## Fragen bearbeiten

Fragen, Kurzbezeichnungen und Antwortoptionen stehen in `src/questions.ts`. Die Icons sind in `src/components/Question.tsx` zugeordnet.

## Veröffentlichung

Cloudflare Pages, Netlify oder Vercel können das Projekt direkt aus dem Repository bauen. Als Build-Befehl `npm run build` und als Ausgabeverzeichnis `dist` verwenden. Bei Vercel das Vite-Framework wählen. Für Netlify sind die Einstellungen bereits in `netlify.toml` hinterlegt. Alternativ das lokal gebaute Verzeichnis `dist` auf einem statischen Hostingdienst bereitstellen.

Für GitHub Pages in den Repository-Einstellungen unter **Pages → Source** die Option **GitHub Actions** wählen. Der Workflow veröffentlicht jeden Push auf `main`.

## Lizenz

MIT, siehe [LICENSE](LICENSE).

### Öffentliche Demo auf Cloudflare Pages

Die Demo ist über HTTPS ohne Browser-Login erreichbar. Bis zur Freigabe durch Rufima akzeptiert `/api/submit` nur die ID einer Testanfrage. Das Formular behält Eingaben im Browser und der Server verschickt einen vordefinierten synthetischen Datensatz an `H.Rau@rufima.de`. E-Mail-Kopien sind in der Demo deaktiviert. Der öffentliche Demo-Versand ist zusätzlich auf 20 Versandversuche pro UTC-Tag begrenzt.

Der Server verwendet die bestehende D1-Bindung `SUBMISSIONS_DB` sowie `GOOGLE_APPS_SCRIPT_URL` und `RUFIMA_SHARED_SECRET`. Tabellen werden bei Bedarf automatisch erstellt. Die Cloudflare-Produktion wird aus dem bestehenden Branch `rufima-closed-demo` gebaut. Für einen Direktdeploy vom Projektstamm `npm run build` und `npx wrangler pages deploy dist --project-name=versicherungs-check --branch=rufima-closed-demo` ausführen.

IP- und globale Ratenlimits, Same-Origin-Prüfung, signierte Apps-Script-Aufrufe und D1-Versandnachweise bleiben aktiv. Die Bestätigung im Browser bestätigt die erfolgreiche Rückkehr von `MailApp.sendEmail`, der tatsächliche Posteingang wird separat geprüft.

### Freigabe für echte Kundendaten

Rufima dokumentiert vor der Aktivierung die Verantwortlichkeit, Zwecke und Rechtsgrundlagen (auch für Gesundheitsdaten), Datenschutzhinweise, Zugriff und Löschfristen, die eingesetzten Anbieter und den freigegebenen Übermittlungsweg. Bei hohem Risiko außerdem die Erforderlichkeit einer Datenschutz-Folgenabschätzung prüfen. Das aktuelle MailApp-Setup erzeugt keine Ende-zu-Ende-Verschlüsselung. Der Versand realer Antworten und insbesondere die optionale Kopie per E-Mail dürfen erst nach Freigabe des konkreten Versandwegs aktiviert werden.

Cloudflare Pages → Settings → Variables and Secrets → Production:

| Variable | Einstellung |
| --- | --- |
| `RUFIMA_PRIVACY_URL` | Freigegebener öffentlicher HTTPS-Link zum Datenschutzhinweis für die BU-Anfrage. |
| `RUFIMA_IMPRESSUM_URL` | Freigegebener öffentlicher HTTPS-Link zum Impressum. |
| `RUFIMA_ERSTINFORMATION_URL` | Freigegebener öffentlicher HTTPS-Link zur Erstinformation. |
| `RUFIMA_HEALTH_CONSENT_TEXT` | Nur bei ausdrücklicher Einwilligung als Grundlage: von Rufima freigegebener Wortlaut, bis 1200 Zeichen. Die Checkbox ist nicht vorausgewählt, und Wortlaut sowie Übermittlungszeit werden in der Beratungs-E-Mail festgehalten. Bei anderer dokumentierter Grundlage leer lassen. |
| `RUFIMA_CUSTOMER_COPY_APPROVED` | Nur bei separater Freigabe des Kopieversands auf `true` setzen. Sonst bleibt der Kopieversand gesperrt. |
| `RUFIMA_LIVE_APPROVED` | Nach Rufimas Freigabe auf `true` setzen und neu bereitstellen. Der Server akzeptiert ohne gültige URLs für Datenschutz, Impressum und Erstinformation keine echten Einsendungen. Entfernen der Freigabe schaltet zurück auf synthetische Testdaten. |

Derzeit wird die E-Mail-Adresse nur für die optionale Kopie erhoben. Ohne Kopie muss Rufima den Rückkontakt anhand bereits vorhandener Kontaktdaten sicherstellen oder ein freigegebenes Kontaktfeld festlegen.

### Deutsche Entwürfe zur Freigabe durch Rufima

Die verlinkte [Datenschutzerklärung](https://rufima.de/datenschutz/) beschreibt unter anderem Kontaktformulare, Server-Logs und WordPress-Statistik. Sie benennt den BU-Check, Cloudflare Pages/D1 und Google Apps Script/MailApp nicht. Die folgenden Texte sind Entwürfe. Rufima ergänzt die offenen Punkte und veröffentlicht die Datenschutzhinweise vor Freigabe des Live-Versands.

#### Wortlaut für die Einwilligung, falls Rufima diese Rechtsgrundlage wählt

> Ich willige ausdrücklich ein, dass die rufima GmbH & Co. KG die von mir im BU-Check gemachten Angaben, einschließlich meiner Angaben zu Gesundheit und Freizeit, verarbeitet, um meine Anfrage zur Berufsunfähigkeitsversicherung zu prüfen und mir eine Beratung zu ermöglichen. Die Einwilligung ist freiwillig. Ich kann sie jederzeit mit Wirkung für die Zukunft per E-Mail an service@rufima.de widerrufen. Die Rechtmäßigkeit der Verarbeitung bis zum Widerruf bleibt unberührt. Weitere Informationen finde ich unter „Datenschutz“ unterhalb des Formulars.

Den Wortlaut erst nach Freigabe als `RUFIMA_HEALTH_CONSENT_TEXT` hinterlegen. Eine etwaige Kopie an die anfragende Person bleibt eine getrennte Wahl und setzt einen gesondert freigegebenen Versandweg voraus.

#### Ergänzung der Datenschutzerklärung – BU-Check

**Verantwortlicher und Kontakt.** Für den BU-Check ist die rufima GmbH & Co. KG, Meckenheimer Straße 2, 67435 Neustadt-Mußbach, verantwortlich. Kontakt: service@rufima.de. **[Datenschutzbeauftragte Person und Kontaktdaten ergänzen, sofern einschlägig.]**

**Daten und Zweck.** Zur Bearbeitung Ihrer Beratungsanfrage zur Berufsunfähigkeitsversicherung verarbeiten wir Ihre Identifikationsdaten, Angaben zu Beruf und Ausbildung, Versicherungswunsch sowie Angaben zu Gesundheit und Freizeit. Eine E-Mail-Adresse wird erfasst, wenn die separat angebotene Kopie gewählt wird. Die Eingaben verbleiben bis zum Absenden im Browser. Beim Absenden werden die Angaben an Rufima zur Bearbeitung Ihrer Anfrage und zur Vorbereitung einer Beratung übermittelt. Ohne die erforderlichen Angaben kann die Anfrage über dieses Formular nicht bearbeitet werden. **[Kategorien, Pflichtfelder, Rückkontakt und freigegebenen Kopieversand anhand des finalen Ablaufs bestätigen.]**

**Rechtsgrundlagen.** **[Für jeden Zweck die konkret gewählte Rechtsgrundlage nach Art. 6 DSGVO und bei Gesundheitsdaten zusätzlich die einschlägige Ausnahme nach Art. 9 Abs. 2 DSGVO eintragen. Falls die Verarbeitung auf Einwilligung beruht, Freiwilligkeit, Widerruf und Weg zur Kontaktaufnahme aufführen. Rechtsgrundlage für Sicherheits- und Versandnachweise getrennt prüfen.]**

**Hosting, Sicherheit und Versand.** Cloudflare Pages stellt die Anwendung und ihre serverseitige Schnittstelle bereit. Cloudflare D1 speichert technische Versandnachweise und schlüsselgebundene Prüfdaten für Missbrauchs- und Duplikatschutz. Die Antworten selbst werden nicht als Datensatz in D1 gespeichert. Google Apps Script und MailApp verarbeiten die zu versendenden Inhalte im Auftrag des vorgesehenen Versandkontos. Die Anfrage wird an die zuständige Rufima-Beratung übermittelt. Eine Kopie erfolgt nur auf Wunsch, falls diese Funktion freigegeben und verfügbar ist. **[Vertragspartner, Rollen, tatsächliche Verarbeitungsorte, Auftragsverarbeitung, Empfänger und gegebenenfalls Drittlandübermittlungen samt Garantien und Bezugsweg ergänzen. Versandkonto und konkreten Sicherheitsstandard für beide Versandwege bestätigen.]**

**Speicherdauer.** **[Fristen oder Kriterien für Anfrage, Mailpostfächer und sonstige beteiligte Systeme festlegen. Technischer Ist-Stand: D1 räumt alte Versandnachweise nach 30 Tagen bei nachfolgenden Anfragen auf; Apps Script räumt seine technischen Nachweise nach 24 Stunden bei nachfolgenden Anfragen auf. Anbieterprotokolle, E-Mail-Aufbewahrung und tatsächlich durchgesetzte Löschfristen separat prüfen.]**

**Ihre Rechte.** Abhängig von den gesetzlichen Voraussetzungen stehen Ihnen Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch zu. Eine auf Einwilligung gestützte Verarbeitung kann mit Wirkung für die Zukunft widerrufen werden. Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren. **[Zuständige Aufsichtsbehörde und die ergänzenden Informationen nach Art. 13 DSGVO bestätigen.]**

#### Ablauf für den finalen Wechsel

1. Freigabe und veröffentlichte Datenschutzhinweise dokumentieren. Den Versandweg an die Beratung und gegebenenfalls den getrennten Kopieversand bestätigen.
2. In der Cloudflare-Produktionsumgebung die drei Rechtslinks prüfen und die freigegebenen Einstellungen für Einwilligung und Kopieversand hinterlegen.
3. Erst danach `RUFIMA_LIVE_APPROVED=true` setzen und die bestehende Produktionsversion neu bereitstellen. `GET /api/submit` muss dann `mode: "live"` liefern. Die bisherige Website-Adresse bleibt gleich.
4. Eine ausdrücklich als Test gekennzeichnete fiktive Anfrage im Kundenmodus absenden. Prüfen, dass der tatsächliche Inhalt des Testformulars bei Rufima ankommt, keine Demo-Hinweise erscheinen und ein wiederholter Request keine zweite E-Mail auslöst.
