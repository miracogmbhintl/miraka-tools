# Miraka Tools

Elf Werkzeuge für Web, Design und Marketing. Astro, React und Cloudflare Workers. Designregeln: [DESIGN.md](DESIGN.md).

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

Einmalig den Schlüssel online hinterlegen: `npx wrangler secret put OPENAI_API_KEY`. Danach `bash .wrangler-deploy.sh`.

Der Worker heisst in `wrangler.jsonc` weiterhin `astro`. Wer den Namen ändert, legt bei Cloudflare einen neuen Worker an.

## Sicherheit

- Schlüssel nie über `import.meta.env` lesen: Das schreibt sie in den Build. Immer `getSecret()` aus `astro:env/server` verwenden.
- Keine gebauten Pakete und keine Tokens einchecken.
- Website-Prüfungen sind auf 10 pro Minute und Besucher begrenzt (`ratelimits` in `wrangler.jsonc`).
