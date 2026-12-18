# Miraka Tools

19 Werkzeuge auf Deutsch und Englisch für Web, Design und Marketing. Astro, React und Cloudflare Workers. Designregeln: [DESIGN.md](DESIGN.md).

## Lokal starten

```sh
npm ci
cp env.template .env   # OPENAI_API_KEY eintragen, optional
npm run dev            # http://localhost:3000
```

Ohne OpenAI-Schlüssel läuft alles ausser der schriftlichen Einschätzung in Website Intelligence.

## Prüfen

```sh
npm run check   # Typprüfung
npm test        # Logiktests
npm run build
```

## Veröffentlichen

Einmalig online hinterlegen, jeweils mit `npx wrangler secret put NAME`:

| Name | Wofür |
|---|---|
| `OPENAI_API_KEY` | schriftliche Einschätzung im Website-Check |
| `RESEND_API_KEY` | Anfrageformular (Konto bei resend.com) |
| `CONTACT_FROM` | Absender, zum Beispiel `Miraka Tools <tools@miraka.ch>`. Die Domain muss bei Resend bestätigt sein. |
| `CONTACT_TO` | Empfänger, freiwillig. Standard: office@miraka.ch |

Danach `bash .wrangler-deploy.sh`. Ohne Resend bietet das Formular eine vorausgefüllte E-Mail an.

Der Worker heisst in `wrangler.jsonc` weiterhin `astro`. Wer den Namen ändert, legt bei Cloudflare einen neuen Worker an.

## Sicherheit

- Schlüssel nie über `import.meta.env` lesen: Das schreibt sie in den Build. Immer `getSecret()` aus `astro:env/server` verwenden.
- Keine gebauten Pakete und keine Tokens einchecken.
- Website-Prüfungen sind auf 10 pro Minute und Besucher begrenzt (`ratelimits` in `wrangler.jsonc`).

## Bilder für den Blog

`public/blog/` enthält je ein Titelbild pro Blogbeitrag. Nach dem Veröffentlichen sind sie unter `https://tools.miraka.ch/blog/tools-<name>.jpg` erreichbar und lassen sich von dort in Webflow übernehmen.
