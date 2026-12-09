# Versicherungs-Check

Interaktive Demo zur Berufsunfähigkeitsversicherung mit 16 oder 17 Fragen und einer Zusammenfassung. Die Anwendung verarbeitet Antworten ausschließlich im Arbeitsspeicher des Browsers.

## Lokal starten

```sh
npm ci
npm run dev
```

Der lokale Server gibt seine Adresse im Terminal aus. Mit `npm run build` lässt sich die Produktionsversion erstellen. `npm run preview` zeigt den Inhalt von `dist` lokal an.

## Fragen bearbeiten

Fragen, Kurzbezeichnungen, Antwortoptionen und Icons stehen in `src/questions.ts`.

## Veröffentlichung

Cloudflare Pages, Netlify oder Vercel können das Projekt direkt aus dem Repository bauen. Als Build-Befehl `npm run build` und als Ausgabeverzeichnis `dist` verwenden. Bei Vercel das Vite-Framework wählen. Für Netlify sind die Einstellungen bereits in `netlify.toml` hinterlegt. Alternativ das lokal gebaute Verzeichnis `dist` auf einem statischen Hostingdienst bereitstellen.

Für GitHub Pages in den Repository-Einstellungen unter **Pages → Source** die Option **GitHub Actions** wählen. Der Workflow veröffentlicht jeden Push auf `main`.

## Lizenz

MIT, siehe [LICENSE](LICENSE).

### Cloudflare Pages

Für die Veröffentlichung das Git-Repository mit Cloudflare Pages verbinden und `npm run build` als Build-Befehl sowie `dist` als Ausgabeverzeichnis angeben. Alternativ den Inhalt von `dist` per Direct Upload bereitstellen. Die Umfrage ist unter `/` erreichbar. Cloudflare Pages leitet `/versicherung-demo.html` auf `/versicherung-demo` um.

### E-Mail-Versand auf Cloudflare Pages

Der statische GitHub-Pages-Build läuft im Demomodus. Für den echten Versand ein **Git-integriertes Cloudflare-Pages-Projekt** aus dem Repository erstellen, die Build-Einstellungen oben verwenden und `functions/` im Projektstamm belassen. Nur `dist` per Drag-and-drop hochzuladen stellt die Serverfunktion nicht bereit.

1. Eine D1-Datenbank erstellen, `db/schema.sql` darauf anwenden und die Datenbank im Pages-Projekt als `SUBMISSIONS_DB` binden. Beispiel: `npx wrangler d1 execute <datenbankname> --remote --file=db/schema.sql`.
2. Eine Absenderdomain in Resend verifizieren und einen auf diese Domain beschränkten Sendeschlüssel erstellen. Ein Turnstile-Widget für den veröffentlichten Hostnamen einrichten.
3. Die folgenden Werte im Pages-Projekt für die Produktionsumgebung hinterlegen. Die als geheim markierten Werte verschlüsselt als **Secrets** hinterlegen.
4. Erneut bereitstellen und den echten Versand zunächst mit einem freigegebenen Testpostfach prüfen.

| Variable | Wert |
| --- | --- |
| `SUBMISSION_MODE` | `live` fordert den Versand an. |
| `BU_DELIVERY_APPROVED` | Erst nach dokumentierter Freigabe des Versand- und Verarbeitungsprozesses für Gesundheitsdaten auf `true` setzen. |
| `ADVISOR_EMAIL` | Empfängeradresse der Versicherungsberatung. |
| `MAIL_FROM_EMAIL` | Absenderadresse auf der verifizierten Resend-Domain. |
| `MAIL_LOGO_URL` | Freigegebene öffentliche HTTPS-Adresse des Rufima-Logos, vorzugsweise PNG. |
| `PRIVACY_URL` | Öffentliche HTTPS-Adresse der freigegebenen Datenschutzerklärung. |
| `RESEND_API_KEY` | Resend-Sendeschlüssel, geheim. |
| `TURNSTILE_SITE_KEY` | Öffentlicher Turnstile-Sitekey. |
| `TURNSTILE_SECRET_KEY` | Turnstile-Secret, geheim. |
| `SUBMISSION_HASH_SECRET` | Zufälliges serverseitiges Geheimnis, mindestens 32 Zeichen, beispielsweise mit `openssl rand -hex 32`. |

Vor der Aktivierung den tatsächlichen Verarbeitungsablauf einschließlich Resend und Cloudflare Turnstile mit der freigegebenen Datenschutzerklärung abgleichen. Im Demomodus erfolgt kein Versand. D1 speichert keine Antworten oder E-Mail-Adressen im Klartext. Bei späteren Anfragen werden alte technische Versandnachweise nach 30 Tagen und Rate-Limit-Einträge aus abgelaufenen Zeitfenstern entfernt. Für fehlgeschlagene Anfragen besteht ein Wiederholungsfenster von 23 Stunden. Ein bereits bestätigter Teilversand wird nicht wiederholt. Die Anzeige nach erfolgreichem Versand setzt die Annahme durch Resend voraus, eine Zustellung im Posteingang wird dadurch nicht garantiert.

Die BU-Checkliste erhebt personenbezogene Daten und Angaben zu Gesundheit und Freizeit. Vor dem Produktivstart muss Rufima unter anderem die Rechtsgrundlagen, Empfänger, Datenschutzhinweise, Aufbewahrung und Zugriffsrechte sowie den konkreten Versandweg für die Beratung und die optionale Kopie freigeben. Die Funktion akzeptiert Übermittlungen nur über HTTPS. HTTPS zum Dienst ersetzt keine Ende-zu-Ende-Verschlüsselung von E-Mails. Wenn eine geschützte Zustellung erforderlich ist, den genehmigten Versandweg vor der Aktivierung integrieren. Die Eingaben werden im Browser nur im Arbeitsspeicher gehalten. Die Anwendung nutzt keine Analyse-Dienste.
