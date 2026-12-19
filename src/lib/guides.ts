/** What stands next to and below each tool: tips, one quiz question and related pages. Every text is [English, German]. */
import type { Lang } from './i18n';

type Text = [en: string, de: string];
interface Guide { tips: [title: Text, text: Text][]; quiz: { q: Text; options: Text[]; right: number; why: Text }; next: [string, string, string] }
const same = (s: string): Text => [s, s];

export const guides: Record<string, Guide> = {
  '/analysis': {
    tips: [
      [['Search', 'Suche'], ['Title, description, headings, structured data, robots.txt and sitemap: can Google read and understand the page?', 'Titel, Beschreibung, Überschriften, strukturierte Daten, robots.txt und Sitemap: Kann Google die Seite lesen und verstehen?']],
      [['Sharing', 'Teilen'], ['Title, text and image that appear when someone sends your link on WhatsApp or LinkedIn.', 'Titel, Text und Bild, die erscheinen, wenn jemand Ihren Link über WhatsApp oder LinkedIn verschickt.']],
      [['Visitors', 'Besucher'], ['Mobile settings, image descriptions and language, so that everyone can use the page.', 'Einstellungen fürs Handy, Bildbeschreibungen und Sprache, damit alle die Seite nutzen können.']],
      [['Technical', 'Technik'], ['Encryption, response time and size of the page. You get a fix for everything that fails.', 'Verschlüsselung, Antwortzeit und Grösse der Seite. Zu allem, was nicht stimmt, gibt es eine Lösung.']],
    ],
    quiz: { q: ['What does "noindex" on a page do?', 'Was bewirkt «noindex» auf einer Seite?'], options: [['The page loads faster', 'Die Seite lädt schneller'], ['It stays out of search results', 'Sie erscheint nicht in der Suche'], ['It needs a password', 'Sie braucht ein Passwort']], right: 1, why: ['Search engines leave the page out. After a relaunch it is sometimes forgotten, and the website disappears from Google.', 'Suchmaschinen lassen die Seite weg. Nach einem Relaunch geht das manchmal vergessen, und die Website verschwindet aus Google.'] },
    next: ['/meta-tags', '/seo-setup', '/website-brief'],
  },
  '/meta-tags': {
    tips: [
      [['The important part first', 'Das Wichtige zuerst'], ['Google cuts long titles. Put what you offer at the start and your name at the end.', 'Google kürzt lange Titel. Schreiben Sie Ihr Angebot an den Anfang und Ihren Namen ans Ende.']],
      [['One title per page', 'Ein Titel pro Seite'], ['If every page has the same title, nobody can tell them apart in the results.', 'Wenn alle Seiten gleich heissen, kann sie in den Resultaten niemand unterscheiden.']],
      [['Show something real', 'Zeigen Sie etwas Echtes'], ['A photo of your work gets more attention than a logo on white. 1200 x 630 pixels fit everywhere.', 'Ein Foto Ihrer Arbeit fällt mehr auf als ein Logo auf Weiss. 1200 x 630 Pixel passen überall.']],
    ],
    quiz: { q: ['Does Google always show your description?', 'Zeigt Google immer Ihre Beschreibung an?'], options: [['Yes, word for word', 'Ja, Wort für Wort'], ['Only if you pay', 'Nur gegen Bezahlung'], ['No, it often picks its own text', 'Nein, oft wählt Google selbst einen Text']], right: 2, why: ['Google often takes a passage from the page that fits the search better. A good description raises the chance that yours is used.', 'Google nimmt oft eine Stelle der Seite, die besser zur Suche passt. Eine gute Beschreibung erhöht die Chance, dass Ihre erscheint.'] },
    next: ['/analysis', '/seo-setup', '/image-compressor'],
  },
  '/seo-setup': {
    tips: [
      [['Take half an hour', 'Nehmen Sie sich eine halbe Stunde'], ['Your AI asks first and writes afterwards. Good answers decide how good the result is.', 'Ihre KI fragt zuerst und schreibt danach. Gute Antworten entscheiden, wie gut das Resultat wird.']],
      [['Use real words', 'Echte Worte verwenden'], ['Note how customers describe their problem on the phone. That is what they type into Google.', 'Notieren Sie, wie Kunden am Telefon ihr Problem beschreiben. Genau das tippen sie bei Google ein.']],
      [['Test the code', 'Code testen'], ["Check finished schema blocks with Google's Rich Results Test before they go live.", 'Prüfen Sie fertige Schema-Blöcke mit dem Test für Rich-Suchergebnisse von Google, bevor sie online gehen.']],
    ],
    quiz: { q: ['What is schema markup for?', 'Wozu dient Schema-Markup?'], options: [['It tells machines what a text means', 'Es sagt Maschinen, was ein Text bedeutet'], ['It makes the page prettier', 'Es macht die Seite schöner'], ['It protects against copying', 'Es schützt vor Kopien']], right: 0, why: ['Visitors do not see it. Search engines and AI assistants learn from it that "4051" is a postcode and not a price.', 'Besucher sehen es nicht. Suchmaschinen und KI-Assistenten erkennen damit, dass «4051» eine Postleitzahl ist und kein Preis.'] },
    next: ['/analysis', '/meta-tags', '/brand-voice'],
  },
  '/website-brief': {
    tips: [
      [['Goal before pages', 'Ziel vor Seiten'], ['"More inquiries for kitchens" helps an agency more than "we need five pages".', '«Mehr Anfragen für Küchen» hilft einer Agentur mehr als «wir brauchen fünf Seiten».']],
      [['Name the budget', 'Budget nennen'], ['A range is enough. Without it you get offers that cannot be compared.', 'Ein Rahmen genügt. Ohne ihn erhalten Sie Offerten, die sich nicht vergleichen lassen.']],
      [['Plan texts and photos', 'Texte und Fotos einplanen'], ['Missing content delays projects more often than the technology does.', 'Fehlende Inhalte verzögern Projekte häufiger als die Technik.']],
    ],
    quiz: { q: ['Where was the World Wide Web invented?', 'Wo wurde das World Wide Web erfunden?'], options: [same('Silicon Valley'), ['At CERN near Geneva', 'Am CERN bei Genf'], ['At MIT in Boston', 'Am MIT in Boston']], right: 1, why: ['Tim Berners-Lee proposed it at CERN in 1989. The first website was about the project itself.', 'Tim Berners-Lee schlug es 1989 am CERN vor. Die erste Website handelte vom Projekt selbst.'] },
    next: ['/brand-voice', '/analysis', '/offer-helper'],
  },
  '/brand-voice': {
    tips: [
      [['Bring your own texts', 'Eigene Texte mitbringen'], ['Three emails you like say more about your voice than ten adjectives.', 'Drei E-Mails, die Ihnen gefallen, sagen mehr über Ihren Ton als zehn Adjektive.']],
      [['Decide on Sie or du', 'Sie oder du festlegen'], ['In German, choose one form of address and keep to it on every channel.', 'Wählen Sie eine Anrede und bleiben Sie auf allen Kanälen dabei.']],
      [['Paste it every time', 'Jedes Mal mitgeben'], ['Put the short version at the start of every AI chat, and texts stop sounding like everyone else.', 'Stellen Sie die Kurzversion an den Anfang jedes KI-Chats. So klingen Texte nicht mehr wie bei allen anderen.']],
    ],
    quiz: { q: ['Which letter does Swiss German spelling not use?', 'Welchen Buchstaben braucht man in der Schweiz nicht?'], options: [same('ä'), same('y'), same('ß')], right: 2, why: ['Switzerland writes "Strasse" and "gross". The ß gives away at once that a text comes from elsewhere.', 'In der Schweiz schreibt man «Strasse» und «gross». Ein ß verrät sofort, dass ein Text nicht von hier kommt.'] },
    next: ['/social-planner', '/website-brief', '/brand-kit'],
  },
  '/google-ads': {
    tips: [
      [['Start with one service', 'Mit einem Angebot starten'], ['One well-made campaign shows you more than five small ones that share the budget.', 'Eine gute Kampagne zeigt Ihnen mehr als fünf kleine, die sich das Budget teilen.']],
      [['Exclude words', 'Wörter ausschliessen'], ['"Free", "job" or "training" cost clicks without customers. Enter them as negative keywords.', '«Gratis», «Job» oder «Ausbildung» kosten Klicks ohne Kunden. Tragen Sie sie als ausschliessende Keywords ein.']],
      [['Measure inquiries', 'Anfragen messen'], ['Without conversion tracking you only see clicks, not whether anyone got in touch.', 'Ohne Conversion-Tracking sehen Sie nur Klicks, nicht ob sich jemand gemeldet hat.']],
    ],
    quiz: { q: ['How long may a headline in a Google search ad be?', 'Wie lang darf ein Anzeigentitel bei Google sein?'], options: [['30 characters', '30 Zeichen'], ['60 characters', '60 Zeichen'], ['90 characters', '90 Zeichen']], right: 0, why: ['30 characters for headlines, 90 for descriptions. The prompt makes your AI count every line.', '30 Zeichen für Titel, 90 für Beschreibungen. Der Prompt lässt Ihre KI jede Zeile nachzählen.'] },
    next: ['/campaign-links', '/offer-helper', '/analysis'],
  },
  '/social-planner': {
    tips: [
      [['Better one than none', 'Lieber einer als keiner'], ['One post a week all year beats five in January and silence afterwards.', 'Ein Beitrag pro Woche übers ganze Jahr schlägt fünf im Januar und danach Stille.']],
      [['Collect while you work', 'Beim Arbeiten sammeln'], ['Take a photo of every job. In the evening nobody can remember what was worth showing.', 'Machen Sie bei jedem Auftrag ein Foto. Am Abend weiss niemand mehr, was sehenswert war.']],
      [['Ask for permission', 'Um Erlaubnis fragen'], ['Show customers and staff only if they have agreed.', 'Zeigen Sie Kunden und Mitarbeitende nur, wenn sie einverstanden sind.']],
    ],
    quiz: { q: ['Which format fills the whole phone screen?', 'Welches Format füllt den ganzen Handybildschirm?'], options: [same('16:9'), same('9:16'), same('1:1')], right: 1, why: ['9:16 is upright, as in stories and reels. 16:9 is the same format lying down.', '9:16 ist hochkant, wie bei Storys und Reels. 16:9 ist dasselbe Format quer.'] },
    next: ['/brand-voice', '/image-compressor', '/campaign-links'],
  },
  '/offer-helper': {
    tips: [
      [['Count every hour', 'Jede Stunde zählen'], ['Travel, emails and corrections belong in the price too.', 'Auch Fahrt, E-Mails und Korrekturen gehören in den Preis.']],
      [['Say what is not included', 'Sagen, was nicht dabei ist'], ['Clear limits prevent discussions when the customer wants a little more.', 'Klare Grenzen ersparen Diskussionen, wenn der Kunde noch etwas mehr möchte.']],
      [['Offer something smaller', 'Kleiner statt billiger'], ['If the price is too high, reduce the content and not the hourly rate.', 'Ist der Preis zu hoch, kürzen Sie den Umfang und nicht den Stundensatz.']],
    ],
    quiz: { q: ['You sell for 100 francs and have costs of 70. How much profit does a 20% discount take?', 'Sie verkaufen für 100 Franken und haben 70 Franken Kosten. Wie viel Gewinn kosten 20% Rabatt?'], options: [['20%', '20%'], ['Half', 'Die Hälfte'], ['Two thirds', 'Zwei Drittel']], right: 2, why: ['Instead of 30 francs you keep 10. Discounts come out of your profit, not out of your costs.', 'Statt 30 Franken bleiben 10. Rabatte gehen vom Gewinn ab, nicht von den Kosten.'] },
    next: ['/qr-bill', '/website-brief', '/google-ads'],
  },
  '/image-compressor': {
    tips: [
      [['Resize first', 'Zuerst verkleinern'], ['Phone photos are often 4000 pixels wide. 1600 to 2000 are enough for a website.', 'Handyfotos sind oft 4000 Pixel breit. Für eine Website genügen 1600 bis 2000.']],
      [['WebP for the web', 'WebP fürs Web'], ['WebP files are usually smaller than JPG at the same quality. All current browsers show them.', 'WebP-Dateien sind bei gleicher Qualität meist kleiner als JPG. Alle aktuellen Browser zeigen sie an.']],
      [['Name your files', 'Dateien benennen'], ['"kitchen-oak-basel.webp" tells Google more than "IMG_4837.webp".', '«kueche-eiche-basel.webp» sagt Google mehr als «IMG_4837.webp».']],
    ],
    quiz: { q: ['Which format cannot be transparent?', 'Welches Format kann nicht transparent sein?'], options: [same('PNG'), same('WebP'), same('JPG')], right: 2, why: ['JPG fills transparent areas with a color. Use PNG, WebP or SVG for logos.', 'JPG füllt transparente Stellen mit einer Farbe. Nehmen Sie für Logos PNG, WebP oder SVG.'] },
    next: ['/image-color-picker', '/meta-tags', '/social-planner'],
  },
  '/color-picker': {
    tips: [
      [['One main color', 'Eine Hauptfarbe'], ['Use it only for what people should click. If everything is orange, nothing stands out.', 'Brauchen Sie sie nur für das, was man anklicken soll. Ist alles orange, fällt nichts auf.']],
      [['Check the contrast', 'Kontrast prüfen'], ['Light text on a light color looks elegant on your screen and is unreadable in the sun.', 'Heller Text auf heller Farbe wirkt am Bildschirm elegant und ist in der Sonne unlesbar.']],
      [['Use the steps', 'Stufen nutzen'], ['50 to 200 suit backgrounds, 500 to 600 buttons, 800 to 900 text.', '50 bis 200 passen für Flächen, 500 bis 600 für Buttons, 800 bis 900 für Text.']],
    ],
    quiz: { q: ['What contrast does normal text need (WCAG AA)?', 'Welchen Kontrast braucht normaler Text (WCAG AA)?'], options: [same('2:1'), same('4.5:1'), same('21:1')], right: 1, why: ['4.5 to 1 for normal text, 3 to 1 for large text. 21 to 1 is black on white, the maximum.', '4.5 zu 1 für normalen Text, 3 zu 1 für grossen. 21 zu 1 ist Schwarz auf Weiss, das Maximum.'] },
    next: ['/image-color-picker', '/brand-kit', '/qr'],
  },
  '/image-color-picker': {
    tips: [
      [['Start from a real photo', 'Vom echten Foto ausgehen'], ['Colors from your workshop or your product suit you better than any trend palette.', 'Farben aus Ihrer Werkstatt oder Ihrem Produkt passen besser zu Ihnen als jede Trendpalette.']],
      [['Mind the light', 'Auf das Licht achten'], ['Lamps turn photos yellow. Take the picture by day near a window.', 'Lampen färben Fotos gelb. Fotografieren Sie bei Tageslicht in der Nähe eines Fensters.']],
      [['Keep the small accents', 'Kleine Akzente behalten'], ['The color with the smallest share is often the best one for buttons.', 'Die Farbe mit dem kleinsten Anteil ist oft die beste für Buttons.']],
    ],
    quiz: { q: ['How many colors can a HEX code describe?', 'Wie viele Farben kann ein HEX-Code beschreiben?'], options: [['About 65,000', 'Rund 65 000'], ['About 1 million', 'Rund 1 Million'], ['About 16.7 million', 'Rund 16.7 Millionen']], right: 2, why: ['256 levels each of red, green and blue make 16,777,216 colors.', 'Je 256 Stufen Rot, Grün und Blau ergeben 16 777 216 Farben.'] },
    next: ['/color-picker', '/brand-kit', '/image-compressor'],
  },
  '/qr-bill': {
    tips: [
      [['IBAN or QR-IBAN?', 'IBAN oder QR-IBAN?'], ['The QR-IBAN needs a reference every time. If you are unsure, take your normal IBAN.', 'Die QR-IBAN braucht jedes Mal eine Referenz. Wenn Sie unsicher sind, nehmen Sie Ihre normale IBAN.']],
      [['Use the invoice number', 'Rechnungsnummer angeben'], ['It becomes the payment reference, so you can match incoming payments at once.', 'Daraus wird die Zahlungsreferenz. So ordnen Sie Zahlungseingänge sofort zu.']],
      [['Scan before sending', 'Vor dem Versand scannen'], ['Check account, amount and reference once in your banking app.', 'Prüfen Sie Konto, Betrag und Referenz einmal in Ihrer Banking-App.']],
    ],
    quiz: { q: ['Since when have the old orange and red payment slips been invalid?', 'Seit wann sind die alten orangen und roten Einzahlungsscheine ungültig?'], options: [['October 2020', 'Oktober 2020'], ['October 2022', 'Oktober 2022'], ['They still work', 'Sie gelten noch']], right: 1, why: ['The last day was 30 September 2022. Since then only the QR-bill has been accepted.', 'Der letzte Tag war der 30. September 2022. Seither gilt nur noch die QR-Rechnung.'] },
    next: ['/offer-helper', '/brand-kit', '/email-signature'],
  },
  '/email-signature': {
    tips: [
      [['Keep it short', 'Kurz halten'], ['Name, role, company, phone and website are enough. Nobody reads ten lines.', 'Name, Funktion, Firma, Telefon und Website genügen. Zehn Zeilen liest niemand.']],
      [['Logo from your website', 'Logo von der Website'], ['A logo with its own web address does not weigh down your emails as an attachment.', 'Ein Logo mit eigener Webadresse bläht Ihre E-Mails nicht als Anhang auf.']],
      [['Test it once', 'Einmal testen'], ['Send yourself an email and open it on the phone and in dark mode.', 'Schicken Sie sich eine E-Mail und öffnen Sie sie am Handy und im Dunkelmodus.']],
    ],
    quiz: { q: ['With what does the classic Outlook for Windows display emails?', 'Womit stellt das klassische Outlook für Windows E-Mails dar?'], options: [['With Chrome', 'Mit Chrome'], ['With Word', 'Mit Word'], ['With Excel', 'Mit Excel']], right: 1, why: ['That is why modern web design breaks there. Our signature uses tables, which Word understands.', 'Darum geht modernes Webdesign dort kaputt. Unsere Signatur nutzt Tabellen, die versteht Word.'] },
    next: ['/brand-kit', '/campaign-links', '/qr'],
  },
  '/qr': {
    tips: [
      [['At least 2 cm', 'Mindestens 2 cm'], ['On posters, a tenth of the viewing distance works well: 20 cm for two metres.', 'Bei Plakaten passt ein Zehntel der Distanz: 20 cm bei zwei Metern.']],
      [['Say what happens', 'Sagen, was passiert'], ['"Scan for the menu" gets more scans than a code without a word.', '«Scannen und Speisekarte ansehen» bringt mehr als ein Code ohne Worte.']],
      [['Leave white space', 'Rand frei lassen'], ['The empty margin belongs to the code. Without it many phones find nothing.', 'Der leere Rand gehört zum Code. Ohne ihn finden viele Handys nichts.']],
    ],
    quiz: { q: ['What was the QR code invented for?', 'Wofür wurde der QR-Code erfunden?'], options: [['Concert tickets', 'Konzerttickets'], ['Restaurant menus', 'Speisekarten'], ['Car parts', 'Autoteile']], right: 2, why: ['The Japanese company Denso Wave developed it in 1994 to track parts in car production.', 'Die japanische Firma Denso Wave entwickelte ihn 1994, um Teile in der Autoproduktion zu verfolgen.'] },
    next: ['/campaign-links', '/color-picker', '/qr-bill'],
  },
  '/campaign-links': {
    tips: [
      [['Decide on one spelling', 'Eine Schreibweise festlegen'], ['Analytics treats "Summer" and "summer" as two campaigns. We write everything in lower case.', 'Analytics zählt «Sommer» und «sommer» als zwei Kampagnen. Wir schreiben alles klein.']],
      [['Not on your own website', 'Nicht auf der eigenen Website'], ['Tracking links between your own pages overwrite where the visitor came from.', 'Kampagnenlinks zwischen eigenen Seiten überschreiben, woher der Besuch kam.']],
      [['Measure flyers too', 'Auch Flyer messen'], ['Turn the flyer link into a QR code and you can see how many people scanned it.', 'Machen Sie aus dem Flyer-Link einen QR-Code und Sie sehen, wie viele ihn gescannt haben.']],
    ],
    quiz: { q: ['What does the U in UTM stand for?', 'Wofür steht das U in UTM?'], options: [same('Universal'), same('Urchin'), same('User')], right: 1, why: ['Urchin was the software that became Google Analytics in 2005. UTM means Urchin Tracking Module.', 'Aus der Software Urchin wurde 2005 Google Analytics. UTM heisst Urchin Tracking Module.'] },
    next: ['/qr', '/google-ads', '/social-planner'],
  },
  '/brand-kit': {
    tips: [
      [['Fill it in once', 'Einmal ausfüllen'], ['QR-bill, signature, QR code and prompts then already know your details.', 'QR-Rechnung, Signatur, QR-Code und Prompts kennen danach Ihre Angaben.']],
      [['It stays with you', 'Es bleibt bei Ihnen'], ['Everything is stored in this browser only. On another device you enter it again.', 'Alles ist nur in diesem Browser gespeichert. Auf einem anderen Gerät geben Sie es neu ein.']],
      [['Use your main color', 'Hauptfarbe nehmen'], ['Take the color of your buttons, not that of the background.', 'Nehmen Sie die Farbe Ihrer Buttons, nicht die des Hintergrunds.']],
    ],
    quiz: { q: ['Which logo file stays sharp at any size?', 'Welche Logodatei bleibt in jeder Grösse scharf?'], options: [same('SVG'), same('PNG'), same('JPG')], right: 0, why: ['SVG describes shapes instead of pixels. Ask for it when someone designs your logo.', 'SVG beschreibt Formen statt Pixel. Verlangen Sie diese Datei, wenn jemand Ihr Logo gestaltet.'] },
    next: ['/email-signature', '/qr-bill', '/brand-voice'],
  },
  '/html': {
    tips: [
      [['Start with the phone', 'Beim Handy anfangen'], ['If it works at 390 pixels, the desktop is easy.', 'Wenn es bei 390 Pixeln funktioniert, ist der Desktop einfach.']],
      [['Let your AI write', 'Die KI schreiben lassen'], ['Ask for "one HTML file with styles included", paste it here and see it at once.', 'Verlangen Sie «eine HTML-Datei mit eingebauten Styles», fügen Sie sie ein und sehen Sie das Ergebnis sofort.']],
      [['Save a picture', 'Als Bild speichern'], ['The PNG download is handy for showing a draft to someone.', 'Mit dem PNG-Download zeigen Sie jemandem schnell einen Entwurf.']],
    ],
    quiz: { q: ['What does the H in HTML stand for?', 'Wofür steht das H in HTML?'], options: [same('Home'), same('High'), same('Hyper')], right: 2, why: ['HyperText Markup Language. Hypertext is text with links that lead to other texts.', 'HyperText Markup Language. Hypertext ist Text mit Links, die zu anderen Texten führen.'] },
    next: ['/color-picker', '/image-compressor', '/analysis'],
  },
  '/gifts': {
    tips: [
      [['Parcel first', 'Zuerst das Päckli'], ['There is never an icicle in the column of a parcel. Go there and you are safe.', 'In der Spalte eines Päcklis hängt nie ein Eiszapfen. Wer dorthin fährt, ist sicher.']],
      [['Short ways', 'Kurze Wege'], ['The next parcel falls at most two columns away. You do not have to cross the whole field.', 'Das nächste Päckli fällt höchstens zwei Spalten weiter. Sie müssen nie das ganze Feld überqueren.']],
      [['Look up in week 3', 'Ab Woche 3 nach oben schauen'], ['One parcel has a different color. It is worth catching.', 'Ein Päckli hat eine andere Farbe. Es lohnt sich, es zu fangen.']],
    ],
    quiz: { q: ['Who brings the presents in many Swiss families?', 'Wer bringt in vielen Schweizer Familien die Geschenke?'], options: [['The Christ Child', 'Das Christkind'], ['The Easter Bunny', 'Der Osterhase'], ['Frau Fasnacht', 'Die Frau Fasnacht']], right: 0, why: ['In German-speaking Switzerland it is the Christkind on 24 December. The Samichlaus already comes on 6 December.', 'In der Deutschschweiz kommt am 24. Dezember das Christkind. Der Samichlaus war schon am 6. Dezember da.'] },
    next: ['/midnight', '/run', '/courier'],
  },
  '/midnight': {
    tips: [
      [['Work from top to bottom', 'Von oben nach unten'], ['A dark window is fixed by the one directly below it. Go row by row.', 'Ein dunkles Fenster schalten Sie mit dem direkt darunter ein. Gehen Sie Reihe für Reihe vor.']],
      [['Twice is nothing', 'Zweimal ist keinmal'], ['Tapping the same window twice changes nothing. The order does not matter either.', 'Wer ein Fenster zweimal antippt, ändert nichts. Auch die Reihenfolge spielt keine Rolle.']],
      [['Use the hint', 'Tipp nutzen'], ['It shows a window from the shortest solution.', 'Er zeigt ein Fenster aus der kürzesten Lösung.']],
    ],
    quiz: { q: ['Which country celebrates the new year before Switzerland?', 'Welches Land feiert Neujahr vor der Schweiz?'], options: [['Portugal', 'Portugal'], ['Brazil', 'Brasilien'], ['Japan', 'Japan']], right: 2, why: ['Japan is eight hours ahead in winter. When it strikes midnight there, it is 4 pm in Basel.', 'Japan ist im Winter acht Stunden voraus. Wenn es dort Mitternacht schlägt, ist es in Basel 16 Uhr.'] },
    next: ['/gifts', '/tictactoe', '/snake'],
  },
  '/tictactoe': {
    tips: [
      [['Take the corner', 'Ecke nehmen'], ['An opening in the corner gives your opponent the most chances to make a mistake.', 'Ein Start in der Ecke gibt dem Gegner am meisten Gelegenheit für Fehler.']],
      [['Build a fork', 'Gabel bauen'], ['Two lines at the same time cannot be blocked with one move.', 'Zwei Reihen gleichzeitig lassen sich nicht mit einem Zug blockieren.']],
      [['Answer with the centre', 'Mit der Mitte antworten'], ['If the other side starts in a corner, the centre is the only safe reply.', 'Beginnt die andere Seite in der Ecke, ist die Mitte die einzige sichere Antwort.']],
    ],
    quiz: { q: ['What happens if both sides play perfectly?', 'Was passiert, wenn beide perfekt spielen?'], options: [['X wins', 'X gewinnt'], ['O wins', 'O gewinnt'], ['Always a draw', 'Immer unentschieden']], right: 2, why: ['That is why "Unbeatable" cannot be beaten. Holding a draw against it is a real achievement.', 'Darum lässt sich «Unschlagbar» nicht schlagen. Ein Unentschieden gegen ihn ist eine echte Leistung.'] },
    next: ['/snake', '/run', '/courier'],
  },
  '/snake': {
    tips: [
      [['Stay near the edge', 'Am Rand bleiben'], ['Keep the middle free, then you always have a way out.', 'Halten Sie die Mitte frei, dann bleibt Ihnen immer ein Ausweg.']],
      [['Drive in lanes', 'In Bahnen fahren'], ['A long snake fits best when you fold it up in neat rows.', 'Eine lange Schlange hat am besten Platz, wenn Sie sie in Reihen falten.']],
      [['Do not rush', 'Nicht hetzen'], ['The food does not run away. Take the safe route.', 'Das Futter läuft nicht weg. Nehmen Sie den sicheren Weg.']],
    ],
    quiz: { q: ['Which phone made Snake famous?', 'Welches Handy machte Snake berühmt?'], options: [same('Nokia 6110'), same('iPhone'), same('BlackBerry')], right: 0, why: ['Snake came preinstalled on it in the late 1990s. The idea goes back to arcade machines of 1976.', 'Dort war Snake Ende der 1990er vorinstalliert. Die Idee stammt von Spielautomaten aus dem Jahr 1976.'] },
    next: ['/run', '/courier', '/tictactoe'],
  },
  '/run': {
    tips: [
      [['Tap or hold', 'Tippen oder halten'], ['A short tap is enough for paper. Hold for the binders.', 'Für Papier genügt kurzes Tippen. Bei den Ordnern halten.']],
      [['Look ahead', 'Nach vorne schauen'], ['Watch the right edge and not the &. Then Friday feels slower.', 'Achten Sie auf den rechten Rand statt auf das &. Dann wirkt der Freitag langsamer.']],
      [['Keep your eyes open from Wednesday', 'Ab Mittwoch Augen auf'], ['Not everything that comes along is an obstacle.', 'Nicht alles, was entgegenkommt, ist ein Hindernis.']],
    ],
    quiz: { q: ['Where does the & come from?', 'Woher kommt das &?'], options: [['From a music note', 'Von einer Musiknote'], ['From the Latin "et"', 'Vom lateinischen «et»'], ['From the number 8', 'Von der Zahl 8']], right: 1, why: ['E and t written as one character, Latin for "and". In some fonts you can still see both letters.', 'E und t in einem Zeichen, lateinisch für «und». In manchen Schriften sieht man beide Buchstaben noch.'] },
    next: ['/courier', '/snake', '/tictactoe'],
  },
  '/courier': {
    tips: [
      [['Parcels show the way', 'Pakete zeigen den Weg'], ['The lane with the parcel is always free. Follow it and you are safe.', 'Die Spur mit dem Paket ist immer frei. Wer ihr folgt, fährt sicher.']],
      [['Change early', 'Früh wechseln'], ['From tour 3 the traffic is dense. Move over as soon as you see the next row.', 'Ab Tour 3 wird der Verkehr dicht. Wechseln Sie, sobald Sie die nächste Reihe sehen.']],
      [['Use the pause after a crash', 'Schonzeit nutzen'], ['While the van blinks, nothing can happen to you.', 'Solange der Lieferwagen blinkt, kann Ihnen nichts passieren.']],
    ],
    quiz: { q: ['How many countries meet in Basel?', 'Wie viele Länder treffen sich in Basel?'], options: [['Two', 'Zwei'], ['Three', 'Drei'], ['Four', 'Vier']], right: 1, why: ['Switzerland, Germany and France. Trams run from Basel into both neighbouring countries.', 'Die Schweiz, Deutschland und Frankreich. Trams fahren von Basel in beide Nachbarländer.'] },
    next: ['/run', '/tictactoe', '/snake'],
  },
};

export const say = (x: Text, lang: Lang) => x[lang === 'de' ? 1 : 0];
/** Every day another question. Counts in days, so everybody sees the same one. */
export const quizOfTheDay = (now = new Date()) => { const all = Object.keys(guides); return all[Math.floor(now.getTime() / 864e5) % all.length]; };

/** Goals shown next to the games. `key` is where the game saves its record. */
export const goals: Record<string, { key: string; steps: [number, Text][] }> = {
  '/snake': { key: 'snake-best', steps: [[50, ['50 points', '50 Punkte']], [100, ['100 points', '100 Punkte']], [200, ['200 points', '200 Punkte']]] },
  '/run': { key: 'run-best', steps: [[400, ['Reach Tuesday', 'Dienstag erreichen']], [800, ['Reach Wednesday', 'Mittwoch erreichen']], [1600, ['Reach Friday', 'Freitag erreichen']]] },
  '/gifts': { key: 'gifts-best', steps: [[80, ['Finish week 1', 'Woche 1 schaffen']], [300, ['Finish week 2', 'Woche 2 schaffen']], [1400, ['1400 points', '1400 Punkte']]] },
  '/midnight': { key: 'midnight-level', steps: [[2, ['Light house 1', 'Haus 1 beleuchten']], [5, ['Light house 4', 'Haus 4 beleuchten']], [8, ['Reach house 8', 'Haus 8 erreichen']]] },
  '/courier': { key: 'courier-tour', steps: [[2, ['Unlock tour 2', 'Tour 2 freischalten']], [3, ['Unlock tour 3', 'Tour 3 freischalten']], [5, ['Unlock tour 5', 'Tour 5 freischalten']]] },
};
