# Miraka Tools: Designregeln

Abgeleitet aus dem bestehenden Auftritt: grauer Grund, dicker schwarzer Rahmen, Inter Tight, Orange. Alle Werte stehen in `src/styles/miraka.css`.

## Grundsatz

**Der dicke schwarze Rahmen zeigt immer das Ergebnis.** Auf der Startseite rahmt er die Tools, in einem Tool das, was es liefert: QR-Code, Palette, Bilder, Bericht. Eingaben stehen in ruhigen weissen Flächen mit feiner Linie.

## Farben

| Name | Wert | Einsatz |
|---|---|---|
| Grund | `#F2F2F2` | Seitenhintergrund |
| Fläche | `#FFFFFF` | Eingaben und Ergebnisse |
| Tinte | `#1A1A1A` | Text, Hauptknöpfe, aktive Auswahl |
| Rahmen | `#000000` | nur der dicke Rahmen |
| Orange | `#F37021` | Website-Karte, Hover, Fokus, Regler, Anfrage-Knopf |
| Linie | `#DADADA` | feine Trennlinien |
| Gedämpft | `#5F5C5D` | Hinweise |
| Gut / Schlecht | `#13795B` / `#B3263F` | nur für Prüfergebnisse und Fehler |

Orange ist keine Textfarbe für normalen Text: Auf Weiss ist der Kontrast zu schwach. Auf Orange steht immer Tinte, nie Weiss.

## Schrift

Inter Tight, mit der Seite ausgeliefert (keine Verbindung zu Google Fonts). Titel 900, Zwischentitel 750, Beschriftungen 650, Text 400. Code in der Systemschrift mit fester Breite. Überschriften und Knöpfe in normaler Schreibweise, nicht in Grossbuchstaben.

## Formen und Aufbau

- Rahmen 5 px, Radius 20 px. Auf dem Handy 3 px und 14 px.
- Flächen Radius 14 px, Knöpfe und Felder 10 px, Höhe mindestens 44 px (kleine Knöpfe 36 px).
- Links Eingaben, rechts Ergebnis. Auf dem Handy untereinander, bei Spielen zuerst das Spielfeld.
- Die Startseite hat Kopf und Fuss von miraka.ch (`src/components/site`). Ändert sich die Navigation in Webflow, muss sie dort nachgezogen werden.
- Tools und Spiele öffnen als eigene Ansicht ohne Kopf. Der ganze linke Rand ist der Zurück-Knopf, auf dem Handy steht er oben links. Der Fuss bleibt.
- Alle Gruppen der Startseite, auch «Kurze Pause», verwenden dieselbe Karte.

## Verhalten

- Ergebnisse aktualisieren sich sofort, wenn sich eine Einstellung ändert.
- Meldungen sagen, was los ist und was hilft. Keine Browser-Pop-ups für Fehler.
- Ein Knopf sagt, was passiert: «Download PNG», nicht «Submit».

## Sprachen

Englisch ist die Ausgangssprache, Deutsch (Schweiz) liegt unter `/de`. Texte stehen im Code als `t('English text')`, die Übersetzung in `src/lib/de.ts`. `npm test` meldet jeden fehlenden Text.

## Neues Tool ergänzen

1. Eintrag in `src/lib/tools.ts` (Startseite, Titel und Sitemap folgen automatisch).
2. Komponente in `src/components/` aus den Bausteinen in `src/components/kit`.
3. Seite in `src/pages/` nach dem Muster von `qr.astro`, dazu die deutsche Version in `src/pages/de/`.
4. Neue Texte in `src/lib/de.ts` übersetzen.
5. Ein neuer KI-Assistent braucht nur einen Eintrag in `src/lib/helper-prompts.ts` und eine Seite.
