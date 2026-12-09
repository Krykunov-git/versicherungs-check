# Versicherungs-Check

Interaktive Demo mit zehn Fragen und einer Zusammenfassung. Die Anwendung verarbeitet Antworten ausschließlich im Arbeitsspeicher des Browsers.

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
