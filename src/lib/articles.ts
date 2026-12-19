/** Guides at /guides/<slug>. Every text is [English, German]. Facts with a date or a third party carry a source. */
type Text = [en: string, de: string];
export interface Section { h: Text; p?: Text[]; list?: Text[]; steps?: Text[]; code?: string; image?: never }
export interface Article {
  slug: string; title: Text; description: Text; lead: Text; updated: string; tool?: { href: string; label: Text };
  sections: Section[]; faq: [q: Text, a: Text][]; sources: [name: string, url: string][]; docs?: boolean; /** Legal page at /<slug>, not listed among the guides. */ legal?: boolean;
}
const MCP = 'https://tools.miraka.ch/mcp';

export const articles: Article[] = [
  {
    slug: 'swiss-qr-bill', updated: '2026-12-19',
    title: ['Create a Swiss QR-bill: what has to be on it', 'QR-Rechnung erstellen: Was drauf muss und was schiefgeht'],
    description: ['IBAN or QR-IBAN, reference, structured address and paper: the rules for the Swiss QR-bill in plain words, with a free generator.', 'IBAN oder QR-IBAN, Referenz, strukturierte Adresse und Papier: die Regeln der QR-Rechnung einfach erklärt, mit kostenlosem Generator.'],
    lead: ['For a Swiss QR-bill you need your IBAN, your full address in separate fields, the currency and usually an amount. Since 21 November 2025 only structured addresses are allowed in the code. Below you will find every field and the mistakes that cost the most time.', 'Für eine QR-Rechnung brauchen Sie Ihre IBAN, Ihre vollständige Adresse in getrennten Feldern, die Währung und meistens einen Betrag. Seit dem 21. November 2025 sind im Code nur noch strukturierte Adressen zugelassen. Hier finden Sie jedes Feld und die Fehler, die am meisten Zeit kosten.'],
    tool: { href: '/qr-bill', label: ['Create a QR-bill for free', 'QR-Rechnung kostenlos erstellen'] },
    sections: [
      { h: ['What the payment part contains', 'Was im Zahlteil steht'], list: [
        ['Account: a Swiss or Liechtenstein IBAN, or a QR-IBAN.', 'Konto: eine IBAN aus der Schweiz oder Liechtenstein, oder eine QR-IBAN.'],
        ['Payable to: name, postcode, town and country. Street and number belong in their own fields.', 'Zahlbar an: Name, PLZ, Ort und Land. Strasse und Hausnummer gehören in eigene Felder.'],
        ['Currency: Swiss francs or euros.', 'Währung: Schweizer Franken oder Euro.'],
        ['Amount: may stay empty, for example for donations.', 'Betrag: darf leer bleiben, zum Beispiel bei Spenden.'],
        ['Reference: required with a QR-IBAN, optional with a normal IBAN.', 'Referenz: bei einer QR-IBAN Pflicht, bei einer normalen IBAN freiwillig.'],
        ['Message: up to 140 characters, for example the invoice number and what it is for.', 'Mitteilung: bis zu 140 Zeichen, zum Beispiel Rechnungsnummer und Zweck.'],
      ] },
      { h: ['IBAN or QR-IBAN?', 'IBAN oder QR-IBAN?'], p: [
        ['The normal IBAN is on your bank statement and is enough for most small businesses. You can add a creditor reference that starts with RF, or leave the reference out.', 'Die normale IBAN steht auf Ihrem Kontoauszug und genügt den meisten kleinen Betrieben. Sie können eine Referenz ergänzen, die mit RF beginnt, oder sie weglassen.'],
        ['You get the QR-IBAN separately from your bank. It only works together with the 27-digit QR reference. It pays off if your accounting software matches incoming payments automatically.', 'Die QR-IBAN erhalten Sie separat von Ihrer Bank. Sie funktioniert nur zusammen mit der 27-stelligen QR-Referenz. Das lohnt sich, wenn Ihre Buchhaltung Zahlungseingänge automatisch zuordnet.'],
      ] },
      { h: ['Structured addresses are mandatory', 'Strukturierte Adressen sind Pflicht'], p: [
        ['In the past the code could contain an address as two free lines. Since 21 November 2025 every part needs its own field. Banks warn that codes in the old form can no longer be scanned reliably, so your customers would have to type in the payment.', 'Früher durfte der Code eine Adresse als zwei freie Zeilen enthalten. Seit dem 21. November 2025 braucht jeder Teil sein eigenes Feld. Banken weisen darauf hin, dass sich Codes in der alten Form nicht mehr zuverlässig scannen lassen. Ihre Kundschaft müsste die Zahlung dann abtippen.'],
        ['Old templates in Word, Excel or older invoicing programs are the usual cause. If your template has a line such as "Musterstrasse 1" in a single field, create the code again.', 'Meistens liegt es an alten Vorlagen in Word, Excel oder älteren Rechnungsprogrammen. Steht in Ihrer Vorlage «Musterstrasse 1» in einem einzigen Feld, erstellen Sie den Code neu.'],
      ] },
      { h: ['How to create the bill', 'So erstellen Sie die Rechnung'], steps: [
        ['Open the generator and enter your IBAN and address. Our brand kit remembers them in your browser.', 'Öffnen Sie den Generator und geben Sie IBAN und Adresse ein. Unser Marken-Profil merkt sie sich in Ihrem Browser.'],
        ['Enter the amount and invoice number. The reference with its check digit is created automatically.', 'Geben Sie Betrag und Rechnungsnummer ein. Die Referenz mit Prüfziffer entsteht automatisch.'],
        ['Choose German, French, Italian or English for the slip.', 'Wählen Sie Deutsch, Französisch, Italienisch oder Englisch für den Zahlteil.'],
        ['Print at 100 percent or save it as a PDF.', 'Drucken Sie mit 100 Prozent oder speichern Sie als PDF.'],
        ['Scan the first bill with your own banking app and compare account, amount and reference.', 'Scannen Sie die erste Rechnung mit Ihrer eigenen Banking-App und vergleichen Sie Konto, Betrag und Referenz.'],
      ] },
      { h: ['Common mistakes', 'Häufige Fehler'], list: [
        ['The print is scaled to fit the page. The code and the cutting lines are then too small.', 'Der Ausdruck wird an die Seite angepasst. Code und Trennlinien werden dadurch zu klein.'],
        ['A QR-IBAN without a reference, or a QR reference with a normal IBAN.', 'Eine QR-IBAN ohne Referenz, oder eine QR-Referenz mit normaler IBAN.'],
        ['A logo or color in the Swiss code. The cross in the middle must stay as it is.', 'Ein Logo oder Farbe im Swiss QR Code. Das Kreuz in der Mitte muss bleiben, wie es ist.'],
        ['Bills on paper without a perforated line.', 'Rechnungen auf Papier ohne Perforation.'],
      ] },
    ],
    faq: [
      [['Is the generator free?', 'Ist der Generator kostenlos?'], ['Yes, without an account. Your entries stay in your browser.', 'Ja, ohne Konto. Ihre Angaben bleiben in Ihrem Browser.']],
      [['Can my AI assistant create a QR-bill?', 'Kann mein KI-Assistent eine QR-Rechnung erstellen?'], ['Yes. Connect it to Miraka Tools and name the IBAN, address and amount. Then the details go to our server to create the slip, but we do not store them. Scan the result before you send it.', 'Ja. Verbinden Sie ihn mit Miraka Tools und nennen Sie IBAN, Adresse und Betrag. Die Angaben gehen dann zur Erstellung an unseren Server, wir speichern sie aber nicht. Scannen Sie das Ergebnis, bevor Sie es verschicken.']],
      [['Do the old red and orange slips still work?', 'Gelten die alten roten und orangen Einzahlungsscheine noch?'], ['No. They were withdrawn on 30 September 2022.', 'Nein. Sie wurden per 30. September 2022 abgeschafft.']],
    ],
    sources: [['SIX: QR-Rechnung, Übergangsfrist', 'https://www.six-group.com/dam/download/banking-services/standardization/qr-bill/factsheet-qr-bill-transition-period-sme-de.pdf'], ['Luzerner Kantonalbank: Strukturierte Adressen', 'https://www.lukb.ch/unternehmen/zahlen/zahlungsverkehr/strukturierte-adressen'], ['KMU-Portal des Bundes: Ablösung Einzahlungsscheine', 'https://www.kmu.admin.ch/de/abloesung-einzahlungsscheine-am-30092022-jetzt-umstellen-auf-qr-rechnung-oder-ebill']],
  },
  {
    slug: 'website-check', updated: '2026-12-19',
    title: ['Check your website: what matters and in which order', 'Website prüfen: Was zählt und womit Sie anfangen'],
    description: ['How to check a company website yourself: search, sharing, accessibility and technology, with a free check and a clear order.', 'So prüfen Sie eine Firmenwebsite selbst: Suche, Teilen, Barrierefreiheit und Technik, mit kostenlosem Check und klarer Reihenfolge.'],
    lead: ['Start with what keeps people away completely: pages that are blocked for Google, broken links and a missing contact. Titles and headings come next. Fine-tuning of speed and code comes last. Our free check measures more than 20 points per page and, if you like, up to eight pages at once.', 'Beginnen Sie mit dem, was Leute ganz fernhält: für Google gesperrte Seiten, defekte Links und fehlender Kontakt. Danach kommen Titel und Überschriften, zuletzt die Feinarbeit an Tempo und Code. Unser kostenloser Check misst über 20 Punkte pro Seite und auf Wunsch bis zu acht Seiten auf einmal.'],
    tool: { href: '/analysis', label: ['Check a website for free', 'Website kostenlos prüfen'] },
    sections: [
      { h: ['The right order', 'Die richtige Reihenfolge'], steps: [
        ['Can the page be found? Look for "noindex" and for pages that answer with error 404.', 'Ist die Seite auffindbar? Achten Sie auf «noindex» und auf Seiten mit Fehler 404.'],
        ['Does everyone understand within seconds what you offer? The main heading should name the service and, for local businesses, the place.', 'Versteht man in wenigen Sekunden, was Sie anbieten? Die Hauptüberschrift nennt die Leistung und bei lokalen Betrieben den Ort.'],
        ['Can people reach you from every page, by phone, email or form?', 'Kann man Sie von jeder Seite aus erreichen, per Telefon, E-Mail oder Formular?'],
        ['Do title and description make people want to click? Every page needs its own.', 'Machen Titel und Beschreibung Lust auf einen Klick? Jede Seite braucht eigene.'],
        ['Does it work on a phone and with a screen reader?', 'Funktioniert die Seite auf dem Handy und mit einem Screenreader?'],
        ['Only then: image sizes, code and the last tenths of a second.', 'Erst dann: Bildgrössen, Code und die letzten Zehntelsekunden.'],
      ] },
      { h: ['What the three scores mean', 'Was die drei Noten bedeuten'], list: [
        ['Search and sharing: title, description, heading, structured data, sitemap, contact and the preview when a link is shared.', 'Suche und Teilen: Titel, Beschreibung, Überschrift, strukturierte Daten, Sitemap, Kontakt und die Vorschau beim Teilen eines Links.'],
        ['Accessibility: image descriptions, language, order of headings, labels in forms and names of links.', 'Barrierefreiheit: Bildbeschreibungen, Sprache, Reihenfolge der Überschriften, Beschriftungen in Formularen und Namen der Links.'],
        ['Technology: encryption, first answer of the server, size of the page and icon.', 'Technik: Verschlüsselung, erste Antwort des Servers, Grösse der Seite und Icon.'],
      ], p: [['A passed check counts fully, "improve" counts half and "fix" not at all. 100 means that nothing on our list is missing. It does not mean that the page is persuasive or ranks first on Google.', 'Ein bestandener Punkt zählt ganz, «Verbessern» halb und «Beheben» gar nicht. 100 heisst, dass auf unserer Liste nichts fehlt. Es heisst nicht, dass die Seite überzeugt oder bei Google zuoberst steht.']] },
      { h: ['What no automatic check can tell you', 'Was kein automatischer Check sagen kann'], p: [
        ['Software sees whether a heading exists, but not whether customers care. Ask three people who do not know your company: What do they offer? For whom? What would you do next? If the answers differ, the problem is in the text and not in the technology.', 'Software sieht, ob eine Überschrift da ist, aber nicht, ob sie Kundschaft interessiert. Fragen Sie drei Personen, die Ihre Firma nicht kennen: Was bieten die an? Für wen? Was würdest du als Nächstes tun? Gehen die Antworten auseinander, liegt es am Text und nicht an der Technik.'],
      ] },
      { h: ['Typical for Switzerland', 'Typisch für die Schweiz'], list: [
        ['Several languages: every version needs its own address, its own title and a reference to the others (hreflang).', 'Mehrere Sprachen: Jede Version braucht eine eigene Adresse, einen eigenen Titel und den Verweis auf die anderen (hreflang).'],
        ['Region: name the towns and cantons you really serve. A list of 50 villages without content helps nobody.', 'Region: Nennen Sie die Orte und Kantone, die Sie wirklich bedienen. Eine Liste mit 50 Dörfern ohne Inhalt hilft niemandem.'],
        ['One website with and without www. One address should lead permanently to the other.', 'Eine Website mit und ohne www. Eine Adresse leitet dauerhaft auf die andere.'],
      ] },
    ],
    faq: [
      [['Does the check cost anything?', 'Kostet der Check etwas?'], ['No, and you do not need an account.', 'Nein, und ein Konto brauchen Sie auch nicht.']],
      [['Does it check my whole website?', 'Wird meine ganze Website geprüft?'], ['Up to eight pages, chosen from your sitemap and links. It is a sample that shows what repeats.', 'Bis zu acht Seiten, ausgewählt aus Sitemap und Links. Das ist eine Stichprobe, die zeigt, was sich wiederholt.']],
      [['May I check websites of others?', 'Darf ich auch fremde Websites prüfen?'], ['The check only opens public pages, like a visitor. It changes nothing.', 'Der Check öffnet nur öffentliche Seiten, wie ein Besucher. Er verändert nichts.']],
    ], sources: [],
  },
  {
    slug: 'ai-visibility', updated: '2026-12-19',
    title: ['Getting found by ChatGPT, Claude and Gemini (GEO)', 'In ChatGPT, Claude und Gemini gefunden werden (GEO)'],
    description: ['Generative engine optimization without myths: what is documented, what is only an assumption, and a list for small businesses in Switzerland.', 'Generative Engine Optimization ohne Mythen: was belegt ist, was nur vermutet wird, und eine Liste für kleine Betriebe in der Schweiz.'],
    lead: ['AI assistants can only name your company if they can open your website and understand who you are, what you do and where. Nobody can guarantee a mention. You can make sure that nothing stands in the way.', 'KI-Assistenten können Ihre Firma nur nennen, wenn sie Ihre Website öffnen dürfen und verstehen, wer Sie sind, was Sie tun und wo. Eine Nennung kann niemand garantieren. Sie können aber dafür sorgen, dass nichts im Weg steht.'],
    tool: { href: '/seo-setup', label: ['Create a plan with your own AI', 'Plan mit Ihrer eigenen KI erstellen'] },
    sections: [
      { h: ['What is documented', 'Was belegt ist'], list: [
        ['OpenAI uses the crawler OAI-SearchBot for search in ChatGPT. If you block it in robots.txt, your website does not appear in its search answers. It can still show up as a plain link.', 'OpenAI nutzt für die Suche in ChatGPT den Crawler OAI-SearchBot. Wer ihn in der robots.txt sperrt, erscheint nicht in den Suchantworten. Als einfacher Link kann die Website trotzdem auftauchen.'],
        ['A second crawler, GPTBot, is for training. You can block it without disappearing from the search.', 'Ein zweiter Crawler, GPTBot, ist fürs Training da. Sie können ihn sperren, ohne aus der Suche zu verschwinden.'],
      ] },
      { h: ['What is plausible, but not proven', 'Was plausibel, aber nicht bewiesen ist'], list: [
        ['Clear facts at the top of the page are easier to quote than long introductions.', 'Klare Fakten am Anfang der Seite lassen sich leichter zitieren als lange Einleitungen.'],
        ['Matching details on your website, Google profile and directories reduce mix-ups.', 'Gleiche Angaben auf Website, Google-Profil und in Verzeichnissen verringern Verwechslungen.'],
        ['The file llms.txt is a proposal. Many assistants do not read it. It does no harm, but it replaces nothing.', 'Die Datei llms.txt ist ein Vorschlag. Viele Assistenten lesen sie nicht. Sie schadet nicht, ersetzt aber auch nichts.'],
      ] },
      { h: ['Your list for this week', 'Ihre Liste für diese Woche'], steps: [
        ['Open yourcompany.ch/robots.txt and check that OAI-SearchBot and Googlebot are not blocked.', 'Öffnen Sie ihrefirma.ch/robots.txt und prüfen Sie, dass OAI-SearchBot und Googlebot nicht gesperrt sind.'],
        ['Write one sentence at the top of the home page: who you are, what you offer, for whom and where.', 'Schreiben Sie oben auf die Startseite einen Satz: wer Sie sind, was Sie anbieten, für wen und wo.'],
        ['Answer the five questions customers ask most, each with a direct first sentence.', 'Beantworten Sie die fünf häufigsten Kundenfragen, jede mit einem direkten ersten Satz.'],
        ['Add structured data with name, address, phone and official profiles.', 'Ergänzen Sie strukturierte Daten mit Name, Adresse, Telefon und offiziellen Profilen.'],
        ['Show real work with place and year instead of claims.', 'Zeigen Sie echte Arbeiten mit Ort und Jahr statt Behauptungen.'],
        ['Ask several assistants about your service in your town and note what they say. Repeat this every month.', 'Fragen Sie mehrere Assistenten nach Ihrer Leistung in Ihrem Ort und notieren Sie die Antworten. Wiederholen Sie das jeden Monat.'],
      ] },
      { h: ['One step further: let the AI work with you', 'Ein Schritt weiter: die KI mit Ihnen arbeiten lassen'], p: [
        ['An assistant can do more than name you. With an MCP server it can use your service directly, for example calculate a price or check an appointment. Miraka Tools works this way: assistants create QR-bills and check websites here.', 'Ein Assistent kann mehr, als Sie nennen. Über einen MCP-Server kann er Ihr Angebot direkt nutzen, zum Beispiel einen Preis berechnen oder einen Termin prüfen. Miraka Tools funktioniert so: Assistenten erstellen hier QR-Rechnungen und prüfen Websites.'],
      ] },
    ],
    faq: [
      [['Is GEO something other than SEO?', 'Ist GEO etwas anderes als SEO?'], ['The basis is the same: accessible pages, clear content, trustworthy details. What is new is that an answer often names only a few companies.', 'Die Grundlage ist dieselbe: erreichbare Seiten, klare Inhalte, verlässliche Angaben. Neu ist, dass eine Antwort oft nur wenige Firmen nennt.']],
      [['Can I buy a place in the answers?', 'Kann ich mir einen Platz in den Antworten kaufen?'], ['Be careful with offers that guarantee mentions. Nobody outside the providers controls the answers.', 'Seien Sie vorsichtig bei Angeboten, die Nennungen garantieren. Ausserhalb der Anbieter steuert niemand die Antworten.']],
    ], sources: [['OpenAI: Overview of crawlers', 'https://developers.openai.com/docs/bots']],
  },
  {
    slug: 'connect-your-ai', updated: '2026-12-19',
    title: ['Connect Claude, ChatGPT, Gemini or Grok to Miraka Tools', 'Claude, ChatGPT, Gemini oder Grok mit Miraka Tools verbinden'],
    description: ['Step by step: add the Miraka Tools MCP address to your AI assistant, without a login. Including what does not work in Switzerland yet.', 'Schritt für Schritt: die MCP-Adresse von Miraka Tools im KI-Assistenten eintragen, ohne Login. Mit Hinweis, was in der Schweiz noch nicht geht.'],
    lead: [`The address is the same for every assistant: ${MCP}. Paste it once as a custom connection. A login is not needed. After that your AI can check websites, create QR-bills and QR codes, and play our games.`, `Die Adresse ist für jeden Assistenten dieselbe: ${MCP}. Fügen Sie sie einmal als eigene Verbindung ein. Ein Login braucht es nicht. Danach kann Ihre KI Websites prüfen, QR-Rechnungen und QR-Codes erstellen und unsere Spiele spielen.`],
    tool: { href: '/agents', label: ['See what your AI can do here', 'Ansehen, was Ihre KI hier kann'] },
    sections: [
      { h: ['Claude', 'Claude'], steps: [
        ['Open Customize, then Connectors.', 'Öffnen Sie «Customize», dann «Connectors».'], ['Choose Add and then the custom connector.', 'Wählen Sie «Add» und dann den eigenen Connector («Custom»).'],
        [`Enter the name "Miraka Tools" and the address ${MCP}.`, `Geben Sie den Namen «Miraka Tools» und die Adresse ${MCP} ein.`], ['Leave the settings on "no sign-in" and confirm.', 'Lassen Sie die Einstellung auf «No sign-in» und bestätigen Sie.'],
      ], p: [['This also works on the free plan, where one custom connector is possible. In Team and Enterprise, an owner adds it for everyone.', 'Das geht auch im Gratis-Abo, dort ist ein eigener Connector möglich. Bei Team und Enterprise fügt ihn ein Owner für alle hinzu.']] },
      { h: ['Claude Code', 'Claude Code'], p: [['One line in the terminal is enough:', 'Eine Zeile im Terminal genügt:']], code: `claude mcp add --transport http miraka ${MCP}` },
      { h: ['ChatGPT', 'ChatGPT'], steps: [
        ['Open chatgpt.com/plugins.', 'Öffnen Sie chatgpt.com/plugins.'], ['Choose the plus and then "Add custom MCP server".', 'Wählen Sie das Plus und dann «Add custom MCP server».'],
        [`Enter a name, a short description and the address ${MCP}.`, `Geben Sie einen Namen, eine kurze Beschreibung und die Adresse ${MCP} ein.`], ['Choose no authentication, read the notice and confirm.', 'Wählen Sie keine Authentifizierung, lesen Sie den Hinweis und bestätigen Sie.'],
      ], p: [['Whether you see this option depends on your plan and on the rules of your workspace.', 'Ob Sie diese Möglichkeit sehen, hängt von Ihrem Abo und den Regeln Ihres Workspace ab.']] },
      { h: ['Grok', 'Grok'], steps: [['Open grok.com/connectors.', 'Öffnen Sie grok.com/connectors.'], ['Choose "New Connector" and then "Custom".', 'Wählen Sie «New Connector» und dann «Custom».'], [`Enter the address ${MCP}.`, `Geben Sie die Adresse ${MCP} ein.`]] },
      { h: ['Gemini', 'Gemini'], p: [
        ['Google also allows custom apps with an MCP address, under Settings, Connected Apps. According to Google this is currently only available in the United States and in English (as of December 2026). From Switzerland you can use one of the other assistants for now.', 'Auch Google erlaubt eigene Apps mit einer MCP-Adresse, unter Einstellungen, «Connected Apps». Laut Google geht das im Moment nur in den USA und auf Englisch (Stand Dezember 2026). In der Schweiz nutzen Sie vorerst einen der anderen Assistenten.'],
      ] },
      { h: ['Try these first', 'Das können Sie als Erstes fragen'], list: [
        ['"Check the whole website yourcompany.ch with Miraka Tools and tell me the three most important things to fix."', '«Prüfe die ganze Website ihrefirma.ch mit Miraka Tools und nenne mir die drei wichtigsten Punkte.»'],
        ['"Create a QR-bill for 150 francs with Miraka Tools." The assistant then asks for your IBAN and address.', '«Erstelle mit Miraka Tools eine QR-Rechnung über 150 Franken.» Der Assistent fragt dann nach IBAN und Adresse.'],
        ['"Take a break and play Gift Catch on Miraka Tools."', '«Mach eine Pause und spiel Päcklifang auf Miraka Tools.»'],
      ] },
    ],
    faq: [
      [['Can Miraka read my chats?', 'Kann Miraka meine Chats lesen?'], ['No. We only receive what your assistant sends to a tool, for example the address of a website. We do not store it.', 'Nein. Wir erhalten nur, was Ihr Assistent an ein Tool schickt, zum Beispiel die Adresse einer Website. Wir speichern es nicht.']],
      [['Does it cost anything?', 'Kostet das etwas?'], ['Our tools are free. Your AI provider may require a paid plan for custom connections.', 'Unsere Tools sind kostenlos. Ihr KI-Anbieter verlangt für eigene Verbindungen vielleicht ein bezahltes Abo.']],
      [['How do I remove the connection?', 'Wie entferne ich die Verbindung wieder?'], ['In the same place where you added it. Nothing remains with us.', 'Am gleichen Ort, wo Sie sie hinzugefügt haben. Bei uns bleibt nichts zurück.']],
    ],
    sources: [['Claude: Add a custom connector', 'https://claude.com/docs/connectors/custom/remote-mcp'], ['OpenAI: Connect an MCP server', 'https://developers.openai.com/plugins/deploy/connect-chatgpt'], ['Google: Custom apps in Gemini', 'https://support.google.com/gemini/answer/17209137?hl=en'], ['xAI: Grok connectors', 'https://docs.x.ai/grok/connectors']],
  },
  {
    slug: 'mcp-server', updated: '2026-12-19', docs: true,
    title: ['Miraka Tools MCP server: documentation', 'MCP-Server von Miraka Tools: Dokumentation'],
    description: ['Address, tools, arguments, limits and data handling of the free MCP server by Miraka & Co. in Basel.', 'Adresse, Tools, Angaben, Grenzen und Umgang mit Daten beim kostenlosen MCP-Server von Miraka & Co. in Basel.'],
    lead: [`The server runs at ${MCP} (Streamable HTTP, no login, no sessions). It supports the protocol version 2026-07-28 and the earlier ones from 2025-03-26. All tools only read or calculate. None changes anything elsewhere.`, `Der Server läuft unter ${MCP} (Streamable HTTP, ohne Login, ohne Sitzungen). Er unterstützt die Protokollversion 2026-07-28 und die früheren ab 2025-03-26. Alle Tools lesen oder rechnen nur. Keines verändert etwas an anderer Stelle.`],
    tool: { href: '/agents', label: ['Connect an assistant', 'Assistenten verbinden'] },
    sections: [
      { h: ['Three examples', 'Drei Beispiele'], list: [
        ['"Check the whole website miraka.ch." The assistant calls check_whole_website and returns scores, repeated problems, broken links and a link to a report.', '«Prüfe die ganze Website miraka.ch.» Der Assistent ruft check_whole_website auf und liefert Noten, wiederkehrende Probleme, defekte Links und einen Link zum Bericht.'],
        ['"Create a QR-bill over CHF 150 for invoice 2027-014." The assistant asks for missing details and calls create_swiss_qr_bill.', '«Erstelle eine QR-Rechnung über CHF 150 zur Rechnung 2027-014.» Der Assistent fragt fehlende Angaben nach und ruft create_swiss_qr_bill auf.'],
        ['"Build campaign links for our summer sale on LinkedIn and flyers." The assistant calls create_campaign_links.', '«Erstelle Kampagnenlinks für unsere Sommeraktion auf LinkedIn und Flyern.» Der Assistent ruft create_campaign_links auf.'],
      ] },
      { h: ['Limits', 'Grenzen'], list: [
        ['240 calls per minute and address, 30 for the check of one page and 8 for a whole website.', '240 Aufrufe pro Minute und Adresse, 30 für den Check einer Seite und 8 für eine ganze Website.'],
        ['A whole website means up to eight pages and 16 further links.', 'Eine ganze Website heisst: bis zu acht Seiten und 16 weitere Links.'],
        ['Only public addresses on standard ports are opened. Pages behind a login and internal networks are not.', 'Geöffnet werden nur öffentliche Adressen auf Standard-Ports. Seiten hinter einem Login und interne Netze nicht.'],
      ] },
      { h: ['Data', 'Daten'], list: [
        ['We do not store the content of calls. To limit the number of calls, the server counts them per IP address for one minute.', 'Den Inhalt der Aufrufe speichern wir nicht. Um die Zahl der Aufrufe zu begrenzen, zählt der Server sie pro IP-Adresse während einer Minute.'],
        ['The website runs on Cloudflare, which processes technical connection data.', 'Die Website läuft bei Cloudflare. Dort werden technische Verbindungsdaten verarbeitet.'],
        ['The AI assessment on the website is not part of the MCP server. No content of calls goes to OpenAI from us.', 'Die KI-Einschätzung auf der Website gehört nicht zum MCP-Server. Von uns gehen keine Inhalte der Aufrufe an OpenAI.'],
        ['Tools with personal data such as QR-bills and signatures only work over this connection and not as a web address.', 'Tools mit persönlichen Angaben wie QR-Rechnung und Signatur funktionieren nur über diese Verbindung und nicht als Webadresse.'],
      ] },
      { h: ['Support', 'Hilfe'], p: [['Write to office@miraka.ch. Please name the tool, the time and the message you received, but no bank details.', 'Schreiben Sie an office@miraka.ch. Nennen Sie bitte Tool, Zeitpunkt und die Meldung, aber keine Bankdaten.']] },
    ],
    faq: [], sources: [['Model Context Protocol', 'https://modelcontextprotocol.io/specification/2026-07-28']],
  },
  {
    slug: 'privacy', updated: '2026-12-19', legal: true,
    title: ['Privacy at Miraka Tools', 'Datenschutz bei Miraka Tools'],
    description: ['What happens to your data in the tools on tools.miraka.ch and when an AI assistant uses them.', 'Was mit Ihren Daten in den Tools auf tools.miraka.ch geschieht, und was gilt, wenn ein KI-Assistent sie nutzt.'],
    lead: ['This page covers tools.miraka.ch and the connection for AI assistants. Responsible: Miraka & Co. GmbH, Elisabethenstrasse 41, 4051 Basel, Switzerland, office@miraka.ch.', 'Diese Seite gilt für tools.miraka.ch und die Verbindung für KI-Assistenten. Verantwortlich: Miraka & Co. GmbH, Elisabethenstrasse 41, 4051 Basel, office@miraka.ch.'],
    sections: [
      { h: ['AI assistants (MCP)', 'KI-Assistenten (MCP)'], list: [
        ['What we receive: only what the assistant passes to a tool, for example a web address or the details for a QR-bill. We do not see the rest of the chat.', 'Was wir erhalten: nur, was der Assistent an ein Tool übergibt, zum Beispiel eine Webadresse oder die Angaben für eine QR-Rechnung. Den übrigen Chat sehen wir nicht.'],
        ['What for: only to create the answer. We do not store the content, do not use it for advertising or training and do not sell it.', 'Wozu: nur, um die Antwort zu erstellen. Wir speichern den Inhalt nicht, nutzen ihn nicht für Werbung oder Training und verkaufen ihn nicht.'],
        ['For website checks our server opens the public address that was named.', 'Beim Website-Check öffnet unser Server die genannte öffentliche Adresse.'],
        ['The terms of the respective provider apply to the assistant itself.', 'Für den Assistenten selbst gelten die Bestimmungen des jeweiligen Anbieters.'],
      ] },
      { h: ['Tools in the browser', 'Tools im Browser'], p: [
        ['Images, QR-bills, QR codes, signatures and the brand kit are processed in your browser. Entries, records and results are stored only there. Results for a request are removed after 30 days. You can delete everything at any time by clearing the website data in your browser.', 'Bilder, QR-Rechnungen, QR-Codes, Signaturen und das Marken-Profil werden in Ihrem Browser verarbeitet. Eingaben, Rekorde und Resultate sind nur dort gespeichert. Resultate für eine Anfrage werden nach 30 Tagen entfernt. Sie können alles jederzeit löschen, indem Sie die Websitedaten im Browser entfernen.'],
      ] },
      { h: ['Website check with AI assessment', 'Website-Check mit KI-Einschätzung'], p: [
        ['If you check a single page on our website, its address and text go to OpenAI for the written assessment. This does not happen for a whole website or for calls by AI assistants.', 'Prüfen Sie auf unserer Website eine einzelne Seite, gehen deren Adresse und Text für die Einschätzung an OpenAI. Beim Check der ganzen Website und bei Aufrufen durch KI-Assistenten geschieht das nicht.'],
      ] },
      { h: ['Requests, codes and appointments', 'Anfragen, Codes und Termine'], p: [
        ['If you send a form, we receive your details and the results you selected, in order to answer you. An email service (Resend) delivers the message. Appointments run through Calendly, which loads only when you open the calendar after a request or a bonus.', 'Senden Sie ein Formular ab, erhalten wir Ihre Angaben und die ausgewählten Resultate, um Ihnen zu antworten. Die Nachricht stellt ein E-Mail-Dienst zu (Resend). Termine laufen über Calendly. Der Kalender wird erst nach einer Anfrage oder beim Bonus geladen.'],
      ] },
      { h: ['Hosting, protection and statistics', 'Hosting, Schutz und Statistik'], list: [
        ['Cloudflare hosts the website and processes technical connection data such as the IP address.', 'Cloudflare betreibt die Website technisch und verarbeitet dabei Verbindungsdaten wie die IP-Adresse.'],
        ['To prevent abuse we count calls per IP address for one minute.', 'Um Missbrauch zu verhindern, zählen wir Aufrufe pro IP-Adresse während einer Minute.'],
        ['The web pages use Google Analytics to measure visits. The connection for AI assistants does not.', 'Die Webseiten nutzen Google Analytics, um Besuche zu messen. Die Verbindung für KI-Assistenten nutzt es nicht.'],
        ['These providers can also process data outside Switzerland, in particular in the USA.', 'Diese Anbieter können Daten auch ausserhalb der Schweiz verarbeiten, insbesondere in den USA.'],
      ] },
      { h: ['Your rights', 'Ihre Rechte'], p: [
        ['Write to office@miraka.ch if you want information about your data or want it corrected or deleted. The general privacy policy of Miraka & Co. at miraka.ch/legal/datenschutz applies in addition.', 'Schreiben Sie an office@miraka.ch, wenn Sie Auskunft über Ihre Daten möchten oder sie berichtigen oder löschen lassen wollen. Ergänzend gilt die allgemeine Datenschutzerklärung von Miraka & Co. unter miraka.ch/legal/datenschutz.'],
      ] },
    ], faq: [], sources: [],
  },
  {
    slug: 'terms', updated: '2026-12-19', legal: true,
    title: ['Terms of use for Miraka Tools', 'Nutzungsbedingungen für Miraka Tools'],
    description: ['Short rules for the free tools, the games and the connection for AI assistants on tools.miraka.ch.', 'Kurze Regeln für die kostenlosen Tools, die Spiele und die Verbindung für KI-Assistenten auf tools.miraka.ch.'],
    lead: ['Miraka & Co. GmbH in Basel offers the tools on tools.miraka.ch free of charge. By using them, directly or through an AI assistant, you accept these rules.', 'Die Miraka & Co. GmbH in Basel stellt die Tools auf tools.miraka.ch kostenlos zur Verfügung. Mit der Nutzung, direkt oder über einen KI-Assistenten, akzeptieren Sie diese Regeln.'],
    sections: [
      { h: ['What you may do', 'Was Sie dürfen'], p: [['You may use the tools and the results privately and for your business. What you create with them belongs to you, as far as we are concerned.', 'Sie dürfen die Tools und die Ergebnisse privat und geschäftlich nutzen. Was Sie damit erstellen, gehört aus unserer Sicht Ihnen.']] },
      { h: ['What is not allowed', 'Was nicht erlaubt ist'], list: [
        ['Illegal or deceptive content, for example forged invoices.', 'Rechtswidrige oder täuschende Inhalte, zum Beispiel gefälschte Rechnungen.'],
        ['Overloading or attacking our service or checked websites, or getting around the limits.', 'Unseren Dienst oder geprüfte Websites überlasten oder angreifen, oder die Grenzen umgehen.'],
        ['Entering data of other people without being allowed to.', 'Daten anderer Personen eingeben, ohne dazu berechtigt zu sein.'],
      ] },
      { h: ['Please check the results', 'Bitte prüfen Sie die Ergebnisse'], p: [
        ['Results can contain mistakes, especially if an AI assistant enters the details. Scan a QR-bill with your banking app before you send it. Miraka Tools does not make payments. A website check is no legal advice and no guarantee for rankings.', 'Ergebnisse können Fehler enthalten, besonders wenn ein KI-Assistent die Angaben einträgt. Scannen Sie eine QR-Rechnung mit Ihrer Banking-App, bevor Sie sie verschicken. Miraka Tools führt keine Zahlungen aus. Ein Website-Check ist keine Rechtsberatung und keine Garantie für Platzierungen.'],
      ] },
      { h: ['Availability and liability', 'Verfügbarkeit und Haftung'], p: [
        ['The service is provided as it is. We may change, limit or stop it. As far as the law allows, we are not liable for damage resulting from its use.', 'Wir stellen den Dienst so zur Verfügung, wie er ist. Wir dürfen ihn ändern, einschränken oder einstellen. Soweit das Gesetz es zulässt, haften wir nicht für Schäden aus der Nutzung.'],
      ] },
      { h: ['Law and contact', 'Recht und Kontakt'], p: [['Swiss law applies. Questions: office@miraka.ch.', 'Es gilt Schweizer Recht. Fragen: office@miraka.ch.']] },
    ], faq: [], sources: [],
  },
];
/** Guides shown in lists. */
export const listed = articles.filter((a) => !a.legal);
export const articlePath = (a: Article) => (a.legal ? `/${a.slug}` : `/guides/${a.slug}`);
export const articleFor: Record<string, string> = { '/qr-bill': 'swiss-qr-bill', '/analysis': 'website-check', '/seo-setup': 'ai-visibility' };
