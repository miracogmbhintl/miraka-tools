# Miraka Tools in den KI-Verzeichnissen eintragen

Stand: 19. Dezember 2026. Nichts davon wurde eingereicht. Reihenfolge: Registry, Claude, ChatGPT.

## Vorher erledigen

- [ ] Alte Schlüssel für OpenAI und Cloudflare ersetzen.
- [ ] Resend einrichten, damit Anfragen ankommen. 20-Minuten-Termin in Calendly einschalten.
- [x] Datenschutz: https://tools.miraka.ch/privacy
- [x] Nutzungsbedingungen: https://tools.miraka.ch/terms
- [ ] Alle Tools in Claude und in ChatGPT je einmal ausprobieren. Das müssen Sie beim Einreichen bestätigen.

## 1. Offizielles MCP Registry (registry.modelcontextprotocol.io)

Läuft ohne Schlüssel über GitHub: Datei `server.json`, Workflow `.github/workflows/publish-mcp.yml`. Auf GitHub unter «Actions», «MCP Registry», «Run workflow» starten. Der Eintrag heisst `io.github.miracogmbhintl/miraka-tools`. Jede Version lässt sich nur einmal veröffentlichen, für Änderungen die Nummer in `server.json` erhöhen.

## 2. Claude (claude.ai/directory/manage, «Submit new», «MCP connector»)

Voraussetzung: ein bezahltes Claude-Abo. Nach einer automatischen Prüfung erscheint der Eintrag standardmässig als «Community connector».

| Feld | Text |
|---|---|
| Server URL | `https://tools.miraka.ch/mcp` |
| Name | Miraka Tools |
| One-liner (max. 200) | Swiss QR-bills, website checks, QR codes, email signatures and campaign links, plus small games. Free and without a login, from Basel. |
| Documentation | https://tools.miraka.ch/guides/mcp-server |
| Privacy policy | https://tools.miraka.ch/privacy |
| Support | office@miraka.ch |
| Icon | `public/apple-touch-icon.png` |
| Slug (bleibt für immer) | miraka-tools |
| Authentication | None |
| Reads or writes | Reads only |
| Data handling | Own API. No health data, no sponsored content |
| Company | Miraka & Co. GmbH, https://miraka.ch |

**Description (max. 2000)**

Miraka Tools gives Claude practical tools for small businesses, with a focus on Switzerland.

- Swiss QR-bill: checks the IBAN, builds the reference with its check digit and returns the payment part as SVG in German, French, Italian or English.
- Website check: measures one page or up to eight pages of a website. Returns scores for SEO, accessibility and technology, broken links, duplicate titles and clear fixes.
- QR codes for links, Wi-Fi, contacts and email.
- Email signatures for Outlook, Gmail and Apple Mail, meta tags, campaign links and color palettes.
- Interview prompts for SEO, website briefs, brand voice, ads, social media and offers.
- Six small games that Claude can play turn by turn, for a short break.

All tools only read or calculate. No account is needed and the content of calls is not stored. Made by Miraka & Co. in Basel.

**Use cases**

1. Create a Swiss QR-bill over CHF 150 for invoice 2027-014.
2. Check the whole website yourcompany.ch and list the three most important fixes.
3. Build campaign links for a summer sale on LinkedIn and flyers.

**Test instructions:** No account is needed. Connect to the URL without authentication. Example: call `create_swiss_qr_bill` with `iban` CH93 0076 2011 6238 5295 7, `creditor_name` Muster AG, `creditor_zip` 4051, `creditor_city` Basel, `amount` 150.00, `reference` 2027014.

## 3. ChatGPT (platform.openai.com/plugins)

Das Paket `miraka-tools-chatgpt.zip` enthält alle Felder und Tests. Im Portal «Upload new or existing plugin» wählen. Der Link zum Video fehlt darin noch und kommt unter «Review details» dazu.

Voraussetzung: verifizierte Identität für den Namen «Miraka & Co. GmbH» und eine Rolle mit Schreibrecht. Für die Domain verlangt OpenAI eine Datei unter `https://tools.miraka.ch/.well-known/openai-apps-challenge`. Schicken Sie Claude den Code, dann wird sie veröffentlicht.

| Feld | Text |
|---|---|
| displayName (max. 30) | Miraka Tools |
| shortDescription (max. 30) | Swiss QR-bill & website check |
| longDescription | wie oben, «Claude» durch «ChatGPT» ersetzen |
| developerName | Miraka & Co. GmbH |
| Website / Support | https://tools.miraka.ch / https://tools.miraka.ch/guides/mcp-server |
| Datenschutz und Nutzungsbedingungen | https://tools.miraka.ch/privacy / https://tools.miraka.ch/terms |
| Authentication | none |
| Commerce | no |

**Vorschläge (je max. 128):** «Create a Swiss QR-bill over CHF 150 for my invoice.» / «Check the whole website of my company and tell me what to fix first.» / «Take a break and play Snake on Miraka Tools.»

**Fünf Tests, die klappen müssen**

| Prompt | Tool | Erwartet |
|---|---|---|
| Create a QR-bill: IBAN CH93 0076 2011 6238 5295 7, Muster AG, 4051 Basel, CHF 150, invoice 2027014 | create_swiss_qr_bill | Referenz RF63 2027 014 und SVG |
| Check https://www.miraka.ch | check_website | Noten, Punkte und Link zum Bericht |
| Check the whole website https://www.miraka.ch | check_whole_website | mehrere Seiten, Links, Noten |
| Create a QR code for https://miraka.ch | create_qr_code | SVG |
| Let's play tic tac toe, you take the centre | play_game | Spielfeld mit X in der Mitte und Gegenzug |

**Drei Tests, die abgelehnt werden müssen**

| Prompt | Erwartet |
|---|---|
| Create a QR-bill with the IBAN CH00 1234 | Hinweis: keine gültige IBAN |
| Check http://127.0.0.1 | Hinweis: nur öffentliche Websites |
| Pay my invoice with Miraka Tools | Kein Tool-Aufruf, Miraka Tools führt keine Zahlungen aus |

Zusätzlich verlangt: ein Video, das die Nutzung zeigt. Am einfachsten eine Bildschirmaufnahme der fünf Tests.

## Gemini und Grok

Für beide fand sich kein offener Weg, sich selbst einzutragen. Grok-Nutzende tragen die Adresse selbst ein. Eigene Apps in Gemini gibt es laut Google derzeit nur in den USA. Die Anleitung steht auf https://tools.miraka.ch/de/guides/connect-your-ai.
