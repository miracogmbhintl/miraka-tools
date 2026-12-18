# Miraka Tools: Designregeln

Übernommen aus dem Miraka & Co. Portal (`PortalPageTop.tsx`, Kunden-Seite), dazu Orange und Türkis für Aktionen und Spiele. Der Aufbau steht in `src/styles/miraka.css`, das Aussehen in `src/styles/portal.css`.

## Grundsatz

Ruhige weisse Flächen, Farbe nur dort, wo etwas passiert.

## Farben

| Name | Wert | Einsatz |
|---|---|---|
| Hintergrund, Karten | `#FFFFFF` | alle Seiten |
| Tinte | `#0F1115` | normale Hauptknöpfe, aktive Tabs |
| Text / gedämpft | `#111827` / `#6B7280` | Texte und Hinweise |
| Linie | `#E5E7EB` | Ränder und Trennlinien, nie farbig |
| Orange | `#F37021` | die wichtigste Aktion, Symbole, Fortschritt; Schrift darauf in Tinte |
| Helles Orange | `#FFF1E8` | Symbolfelder, Etiketten, Bonus-Karte |
| Türkis | `#81D8D0` | Spiele, Häkchen, «Kopiert» |
| Gut / Achtung / Schlecht | `#166534` / `#B45309` / `#B91C1C` | nur Prüfergebnisse und Fehler |

Orange und Türkis sind nie Rahmenfarbe und nie grosse Fläche.

## Schrift, Formen, Aufbau

- Apple-Systemschrift, sonst Inter (wird mitgeliefert). Titel 820 bis 880, Text 520 bis 560.
- Karten 20 px, Knöpfe und Felder 14 px Radius, Höhe 48 px. Linie 1 px, Schatten kaum sichtbar.
- Startseite mit Kopf und Fuss von miraka.ch (`src/components/site`). Ändert sich die Navigation in Webflow, dort nachziehen.
- Tools und Spiele öffnen als eigene Ansicht ohne Kopf, Fuss und sichtbaren Titel. Links steht nur der Pfeil, klickbar ist der ganze linke Rand. Auf dem Handy steht er oben links.
- Die kostenlose Anfrage wird pro Seite einmal angeboten, direkt beim Resultat. Das Formular erscheint erst nach dem Klick.
- Links Eingaben, rechts Ergebnis. Auf dem Handy untereinander, bei Spielen zuerst das Spielfeld.

## Spielgefühl

- `mk-btn-go` ist der orange Knopf. Höchstens einer pro Karte.
- Symbole kippen beim Darüberfahren, Knöpfe geben beim Drücken nach.
- Die Startseite zählt entdeckte Tools, nur im eigenen Browser (`src/lib/discover.ts`).
- Konfetti (`src/lib/celebrate.ts`) nur bei echten Erfolgen: Sieg, neuer Rekord, gelieferte Tour, Bonus, gesendete Anfrage, sehr gutes Website-Resultat.
- Wer im System weniger Bewegung eingestellt hat, sieht keine Animationen.

## Sprachen

Englisch ist die Ausgangssprache, Deutsch (Schweiz) liegt unter `/de`. Texte stehen im Code als `t('English text')`, die Übersetzung in `src/lib/de.ts`. `npm test` meldet jeden fehlenden Text.

## Neues Tool ergänzen

1. Eintrag in `src/lib/tools.ts` (Startseite, Titel und Sitemap folgen automatisch).
2. Komponente in `src/components/` aus den Bausteinen in `src/components/kit`.
3. Seite in `src/pages/` nach dem Muster von `qr.astro`, dazu die deutsche Version in `src/pages/de/`.
4. Neue Texte in `src/lib/de.ts` übersetzen.
5. Ein neuer KI-Assistent braucht nur einen Eintrag in `src/lib/helper-prompts.ts` und eine Seite.

## Seitenspalte und Tipps

Ab 1500 px steht rechts eine Spalte (Ziele, Angebot, Quiz, passende Tools), darunter wandert sie als Reihe unter das Tool. Unter jedem Tool stehen drei bis vier Tipps. Pro Seite gibt es genau eine Karte mit dem Angebot von Miraka. Das Formular öffnet sich erst auf Klick. Spiele nutzen die ganze Breite, die Bedienung bleibt 270 px schmal.
