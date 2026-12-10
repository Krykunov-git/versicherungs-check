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

### Geschlossene Demo auf Cloudflare Pages

Das Demo-Deployment läuft über HTTPS. Pages schützt Seite, statische Dateien und `/api/submit` mit einem Browser-Login. Das Projekt verwendet D1 und den bereits eingerichteten Google Apps Script. Die Tabellen und Indizes erstellt die Function automatisch vor der ersten gültigen Anfrage. `db/schema.sql` bleibt als Referenz für bestehende Datenbanken.

1. Im Cloudflare-Pages-Projekt unter **Settings → Variables and Secrets** für die gewünschte Umgebung das verschlüsselte Secret `RUFIMA_DEMO_PASSWORD` hinzufügen. Ein zufälliges ASCII-Passwort mit mindestens 24 Zeichen wählen, beispielsweise Ausgabe von `openssl rand -hex 16`. Der Benutzername lautet `demo`. Erst nach Eingabe der Zugangsdaten ist die Anwendung erreichbar.
2. Unter **Settings → Bindings** die vorhandene D1-Datenbank als `SUBMISSIONS_DB` binden, falls die Bindung fehlt. `GOOGLE_APPS_SCRIPT_URL` (Google-Web-App-URL mit `/exec`) und `RUFIMA_SHARED_SECRET` (verschlüsselt, identisch in den Google Script Properties) müssen in derselben Umgebung vorhanden sein. Auf Google-Seite muss der Handler aus [`google-apps-script/Code.gs`](google-apps-script/Code.gs) als Web-App-Version bereitgestellt sein.
3. Die Version mit Pages Functions bereitstellen. Bei einer Git-Anbindung die gewünschte Branch-Version mit `npm run build` und dem Ausgabeverzeichnis `dist` bereitstellen. Bei Direct Upload aus dem Projektstamm nach der Anmeldung an Wrangler `npm run build` und `npx wrangler pages deploy dist --project-name=versicherungs-check --branch=main` ausführen. Die Option `--branch` muss dem im Pages-Projekt konfigurierten Produktionsbranch entsprechen. Ein reiner Datei-Upload im Dashboard veröffentlicht die Functions nicht.
4. Über HTTPS einloggen und ausschließlich fiktive Angaben verwenden. Bei einer Testanfrage ohne Kopie erhält `H.Rau@rufima.de` einen Brief. Bei Wahl der Kopie wird ein zweiter Brief an die angegebene Testadresse gesendet. Ein angezeigter Erfolg bedeutet, dass `MailApp.sendEmail` für die benötigten Nachrichten erfolgreich zurückgekehrt ist. Den Eingang getrennt prüfen.

Der Browser sendet nur an die gleichartige Website-Origin. Cloudflare validiert Antworten und begrenzt Versandversuche pro IP und global, signiert den Aufruf an Apps Script und folgt der bestätigten Antwortumleitung serverseitig. D1 und Apps Script halten technische Versandnachweise, um bestätigte Briefe beim Wiederholen zu überspringen. Ist das Ergebnis eines MailApp-Aufrufs unklar, erfolgt für diese Nachricht kein automatischer Neuversand. Antworten verbleiben bis zur Übermittlung im Arbeitsspeicher. Personendaten werden nicht in Anwendungslogs geschrieben. Der statische GitHub-Pages-Build stellt keinen Mailversand bereit.
