# Miraka Tools

21 Werkzeuge und Spiele auf Deutsch und Englisch für Web, Design und Marketing. Astro, React und Cloudflare Pages. Designregeln: [DESIGN.md](DESIGN.md).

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

**Veröffentlichen:** Jeder Push auf `main` geht über Cloudflare Pages (Projekt `miraka-tools`) live. Andere Branches erhalten eine eigene Vorschau-Adresse.

Einmalig in Cloudflare hinterlegen, unter Workers & Pages, `miraka-tools`, Settings, Variables and Secrets. Danach neu veröffentlichen:

| Name | Wofür |
|---|---|
| `OPENAI_API_KEY` | schriftliche Einschätzung im Website-Check |
| `RESEND_API_KEY` | Anfrageformular (Konto bei resend.com) |
| `CONTACT_FROM` | Absender, zum Beispiel `Miraka Tools <tools@miraka.ch>`. Die Domain muss bei Resend bestätigt sein. |
| `CONTACT_TO` | Empfänger, freiwillig. Standard: office@miraka.ch |

Ohne Resend bietet das Formular eine vorausgefüllte E-Mail an.


## Sicherheit

- Schlüssel nie über `import.meta.env` lesen: Das schreibt sie in den Build. Immer `getSecret()` aus `astro:env/server` verwenden.
- Keine gebauten Pakete und keine Tokens einchecken.
- Anfragen an die eigene API (`/api`) sind auf rund 10 pro Minute und Besucher begrenzt (`src/server/guard.ts`). Auf Pages zählt der Code selbst, pro Rechenzentrum.

## KI-Agenten

Agenten können die Tools nutzen und die Spiele spielen. Erklärt wird das auf `/agents`.

- `/mcp`: MCP-Server (Streamable HTTP, ohne Login und ohne Sitzungen). Er spricht die Version 2026-07-28 und die älteren ab 2025-03-26. Code: `src/server/mcp.ts`.
- `/agent/<tool>?…`: dieselben Tools als einfache Webadresse. Tools mit persönlichen Daten oder Bankdaten sind dort gesperrt.
- `/llms.txt`: Beschreibung für Agenten, entsteht aus der Liste in `src/server/agent-tools.ts`. Ein neues Tool wird nur dort eingetragen.
- WebMCP: `src/lib/web-agent.ts` meldet die Tools bei Agenten im Browser an, sobald der Browser `document.modelContext` kennt.
- Spiele: `src/lib/agent-games.ts`. Es wird nichts gespeichert, der Spielstand steht als kurzer Text in jeder Antwort. Weil er sich fälschen lässt, gibt es für Agenten keinen Bonus.
- Grenzen pro Minute und Adresse: 30 Checks einer Seite, 8 Checks einer ganzen Website, 240 andere Aufrufe. Der Website-Check für Agenten läuft ohne OpenAI und kostet nichts.

## Website-Check

- Eine Seite: `src/server/audit.ts`. Ganze Website: `src/server/check-whole-site.ts`, bis zu acht Seiten und 16 weitere Links, ohne KI. Mehr geht auf Cloudflare Pages nicht ohne Weiteres, weil die Zahl der Abrufe pro Anfrage begrenzt ist.
- Noten: `scoresOf` in `src/lib/audit-types.ts`. Bestanden zählt 100, Verbessern 50, Beheben 0.
- Der Bericht für Menschen ist `/de/analysis?url=…&site=1`. Der Link prüft beim Öffnen neu, es wird nichts gespeichert.

## Ratgeber und Festtagsspiele

- Ratgeber: `src/lib/articles.ts`. Ein neuer Eintrag erscheint automatisch in Übersicht, Sitemap und llms.txt. Bei Änderungen `updated` anpassen.
- Festtagsspiele: Regeln in `src/lib/holiday.ts`. Vom 25. November bis 10. Januar stehen sie auf der Startseite in einem eigenen Bereich, sonst bei «Kurze Pause».
- Einträge in KI-Verzeichnissen: Texte und Checklisten in `docs/eintraege/`.

## Inhalte neben den Tools

Tipps, Quizfragen, Ziele und passende Tools stehen für alle Seiten in `src/lib/guides.ts`, immer Englisch und Deutsch nebeneinander. Die Frage des Tages auf der Startseite wechselt täglich durch diese Liste.

## Bilder für den Blog

`public/blog/` enthält je ein Titelbild pro Blogbeitrag. Nach dem Veröffentlichen sind sie unter `https://tools.miraka.ch/blog/tools-<name>.jpg` erreichbar und lassen sich von dort in Webflow übernehmen.

## Versteckter Bonus in den Spielen

Wer ihn findet, wählt zwischen 10% Rabatt und einem kostenlosen Gespräch. Der Bonus erscheint:

| Spiel | Auslöser |
|---|---|
| Tic Tac Toe | drei Siege gegen «Einfach» oder ein Unentschieden gegen «Unschlagbar» |
| Snake | der zehnte Bissen ist ein türkises Paket |
| Ampersand Run | ab Mittwoch schwebt ein türkiser Umschlag vorbei, mit einem Sprung erreichbar |
| Päcklifang | ab Woche 3 fällt ein türkises Päckli |
| Mitternacht am Rhein | Haus 5 oder ein späteres beleuchten |
| Stadtkurier | ab Tour 3 liegt ein türkises Paket auf der Strasse, oder alle fünf Touren geschafft |

- **Rabattcode:** `POST /api/bonus` schickt ihn per E-Mail an die Person und an `CONTACT_TO`. Pro E-Mail-Adresse gibt es immer denselben Code. Er wird mit `RESEND_API_KEY` berechnet: Wird der Schlüssel ersetzt, ändern sich die Codes, deshalb gilt die E-Mail an Miraka als Beleg. Eingelöste Codes werden nicht automatisch gesperrt.
- **Gespräch:** Nach der E-Mail-Adresse erscheint derselbe Calendly-Kalender wie bei der Anfrage.
- Ohne `RESEND_API_KEY` und `CONTACT_FROM` öffnet sich stattdessen eine vorbereitete E-Mail.

## Kostenlose Anfrage mit PDF und Termin

Gilt für Website-Check, Google- und Social-Vorschau und alle KI-Assistenten. Die übrigen Tools behalten das einfache Anfrageformular.

1. Resultate werden 30 Tage im Browser der Besucher gespeichert (`src/lib/results.ts`). An Miraka geht erst etwas, wenn jemand absendet.
2. «Kostenlose Anfrage erstellen» fragt Firma, Name und E-Mail ab und listet die gespeicherten Resultate auf.
3. `POST /api/request` erstellt daraus ein PDF und schickt es an `CONTACT_TO`. Jede Anfrage hat eine Nummer wie `MT-261218-K7QF`.
4. Danach erscheint der Calendly-Kalender. Anfragenummer, Firma und Website werden in die Fragen 1 und 4 des Termins eingesetzt. Wird die Reihenfolge der Fragen in Calendly geändert, `a1` und `a4` in `src/components/Booking.tsx` anpassen.
5. Nach der Buchung kommt eine zweite E-Mail mit demselben Betreff und dem PDF.

Die Terminart steht in `src/lib/bonus.ts` (`BOOKING_URL`) und muss in Calendly aktiv sein. Ist sie es nicht, sehen Besucher den Hinweis, dass Miraka einen Termin vorschlägt.
