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
| `RUFIMA_HEALTH_CONSENT_TEXT` | Nur bei ausdrücklicher Einwilligung als Grundlage: von Rufima freigegebener Wortlaut, bis 1200 Zeichen. Die Checkbox ist nicht vorausgewählt, und Wortlaut sowie Übermittlungszeit werden in der Beratungs-E-Mail festgehalten. Bei anderer dokumentierter Grundlage leer lassen. |
| `RUFIMA_CUSTOMER_COPY_APPROVED` | Nur bei separater Freigabe des Kopieversands auf `true` setzen. Sonst bleibt der Kopieversand gesperrt. |
| `RUFIMA_LIVE_APPROVED` | Nach Rufimas Freigabe auf `true` setzen und neu bereitstellen. Der Server akzeptiert ohne gültige Datenschutzhinweis- und Impressum-URL keine echten Einsendungen. Entfernen der Freigabe schaltet zurück auf synthetische Testdaten. |

Derzeit wird die E-Mail-Adresse nur für die optionale Kopie erhoben. Ohne Kopie muss Rufima den Rückkontakt anhand bereits vorhandener Kontaktdaten sicherstellen oder ein freigegebenes Kontaktfeld festlegen.
