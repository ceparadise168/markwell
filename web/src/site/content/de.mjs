/* Markwell site — Deutsch.
   Für Leserinnen und Leser im deutschsprachigen Raum geschrieben, nicht aus dem
   Englischen übertragen: Der tolino steht gleich hinter dem Kindle, es gibt
   eine eigene tolino-Anleitung, die Lesenotizen-Seite geht von Lichtenbergs
   Sudelbüchern und Luhmanns Zettelkasten aus, die Seite zu Zitatkarten sagt
   ehrlich, wie eng das deutsche Zitatrecht ist, und „Über uns“ trägt das
   Impressum. Du-Form, sachlich. */

export default {
  locale: "de",
  order: ["kindle", "tolino", "kobo"],
  share: ["whatsapp", "facebook", "x", "email"],

  ui: {
    tagline: "Behalte, was du liest.",
    navLabel: "Website",
    skip: "Zum Inhalt springen",
    nav: { kindle: "Kindle", kobo: "Kobo", tolino: "tolino", cards: "Zitatkarten", notes: "Lesenotizen", app: "App öffnen" },
    foot: {
      tools: "Werkzeuge", guides: "Anleitungen", about: "Über Markwell", languages: "Sprachen",
      app: "App für Markierungen", desktop: "Desktop-App für Kobo", kindle: "Kindle-Markierungen exportieren", kobo: "Kobo-Markierungen exportieren",
      tolino: "tolino-Notizen exportieren", readwise: "Readwise-Alternative", aboutLink: "Impressum & Über uns", privacy: "Datenschutz",
      source: "Quellcode", support: "Einen Kaffee spendieren", made: "Gemacht von", rights: "Die App ist kostenlos und Open Source (MIT).",
    },
    updated: "Aktualisiert", minutes: "{n} Min. Lesezeit", toc: "Auf dieser Seite", related: "Weiterlesen", ad: "Anzeige",
    faq: "Häufige Fragen",
    consent: "Datenschutz- und Cookie-Einstellungen",
    needsJs: "Der Editor für Zitatkarten läuft in deinem Browser und braucht JavaScript.",
    cta: {
      title: "Hast du die Datei schon?",
      body: "Zieh sie hierher und sieh in wenigen Sekunden jede Markierung.",
      bodyOpen: "Öffne die App, zieh die Datei hinein und sieh in wenigen Sekunden jede Markierung.",
      drop: "Datei mit deinen Markierungen hier ablegen", choose: "Datei auswählen", sample: "Beispielbibliothek ansehen",
      open: "App öffnen", returning: "Meine Bibliothek öffnen",
      privacy: "Wird in deinem Browser gelesen. Kein Upload. Kein Konto.",
    },
    share: { label: "Diese Seite teilen", native: "Teilen", copy: "Link kopieren", copied: "Link kopiert", email: "E-Mail" },
    langHint: "Diese Seite auf Deutsch lesen",
    madeby: {
      kicker: "Wer Markwell macht",
      body: "Markwell ist ein Projekt von WiseMeld Technologies. WiseMeld untersucht, wie Arbeit tatsächlich abläuft, und macht aus diesem Verständnis präzise Werkzeuge mit klarem Zweck.",
      cta: "WiseMeld besuchen",
    },
    download: { mac: "Für macOS herunterladen", windows: "Für Windows herunterladen", all: "Alle Downloads" },
    notFound: { title: "Diese Seite hat sich verlaufen", body: "Vielleicht hat sich die Adresse geändert, vielleicht gab es die Seite nie. Deinen Markierungen geht es gut; sie haben dein Gerät nie verlassen.", home: "Zurück zum Anfang" },
  },

  pages: {
    home: {
      title: "Markwell: Kindle-, tolino- und Kobo-Markierungen endlich nutzen",
      description: "Markierungsdatei von Kindle, tolino oder Kobo ablegen und in Sekunden jede markierte Stelle sehen: durchsuchen, wiederlesen, teilen, nach Obsidian, Notion und Anki exportieren. Kostenlos.",
      eyebrow: "Für alle, die beim Lesen markieren",
      h1: "Alles, was du je markiert hast, an einem Ort",
      lede: "Zieh die Datei mit den Markierungen von deinem Kindle, tolino oder Kobo hierher. In Sekunden siehst du jede Stelle, die du je markiert hast: zum Durchsuchen, zum Wiederlesen, zum Teilen als Zitatkarte oder zum Export nach Obsidian, Notion und Anki.",
      demo: { eyebrow: "Eine Stelle, die du markiert hast", when: "Heute vor 3 Jahren" },
      featuresTitle: "Was passiert, wenn du die Datei ablegst",
      features: [
        { title: "Du siehst alles", body: "Die Markierungen aus Jahren und aus allen Büchern, in der Reihenfolge, in der du gelesen hast, deine Notizen gleich daneben. Ein Suchfeld durchsucht jede Stelle, jede Notiz, jeden Titel und jeden Namen." },
        { title: "Du begegnest deinen Stellen wieder", body: "Jeden Tag gibt dir Markwell eine deiner Markierungen zurück und zeigt, was du an diesem Tag in früheren Jahren markiert hast. Fünf am Tag genügen, damit Gelesenes bleibt." },
        { title: "Du teilst die guten", body: "Aus jeder Stelle wird eine Zitatkarte: quadratisch, im Hochformat, als Story oder im Querformat, mit ausgeglichenen Zeilen und sauberer Quellenangabe. [Zitatkarte ausprobieren](page:cards)." },
        { title: "Du nimmst sie überallhin mit", body: "Export nach [Obsidian](page:obsidian), [Notion](page:notion), [Anki](page:anki), als Markdown, CSV oder für Readwise. Deine Markierungen waren nie dafür gedacht, auf einem Gerät festzusitzen." },
      ],
      sources: {
        title: "Funktioniert mit dem E-Reader, den du hast",
        lede: "Kein Plug-in, keine Anmeldung bei Amazon, Thalia oder Kobo. Markwell liest die Datei, die dein Gerät ohnehin führt.",
        items: {
          kindle: { title: "Kindle", body: "`My Clippings.txt` per USB, das Notizbuch, das dir dein Kindle per E-Mail schickt, oder der Export aus der Kindle-App. In jeder Menüsprache; Dubletten werden zusammengeführt.", link: "Kindle-Markierungen exportieren" },
          kobo: { title: "Kobo", body: "`KoboReader.sqlite`, sicher im Browser gelesen. Auch die selbst aufgespielten Bücher sind dabei, die Kobos eigener Export auslässt.", link: "Kobo-Markierungen exportieren" },
          tolino: { title: "tolino", body: "`notes.txt` vom Gerät, mit Notizen und Seitenzahlen. Egal, ob dein tolino von Thalia, Hugendubel, Weltbild oder aus der Buchhandlung um die Ecke kommt.", link: "tolino-Notizen exportieren" },
          other: { title: "Alles andere", body: "Eine CSV-Datei aus Readwise oder aus deiner eigenen Tabelle. Oder du tippst eine Stelle aus einem gedruckten Buch von Hand ein.", link: "" },
        },
      },
      personasTitle: "Gemacht für die Art, wie du liest",
      personas: [
        { title: "Wenn du liest, um zu behalten", body: "Jeden Tag eine Handvoll eigener Stellen, Erinnerungen „an diesem Tag“ und Anki-Karteikarten für das, was wirklich sitzen soll." },
        { title: "Wenn du einen Zettelkasten führst", body: "Eine saubere Markdown-Notiz pro Buch für Obsidian oder Logseq, oder eine Tabelle für Notion. Mit Kapiteln, Datum und deinen Notizen: der Rohstoff für deine [Lesenotizen](page:notes)." },
        { title: "Wenn du Sätze sammelst", body: "Favoriten, sofortige Suche und Platz für Zitate, die du aus gedruckten Büchern abtippst. Ein Zitatenschatz, der sich von selbst füllt." },
        { title: "Wenn du teilst, was du liest", body: "Zitatkarten mit sauberer Quellenangabe, passend für Feed, Story und Folien. Jede Stelle lässt sich mit einem Tipp samt Quelle kopieren." },
      ],
      privacy: {
        title: "Was du liest, geht niemanden etwas an",
        body: `Markwell läuft vollständig in deinem Browser. Die Datei, die du ablegst, wird auf deinem eigenen Gerät gelesen: kein Upload, kein Konto, und die App-Seite lädt keinerlei Code von Dritten, nicht einmal eine Besucherstatistik.

Das musst du nicht einfach glauben. Die App ist [Open Source](repo:), und im Netzwerk-Tab deines Browsers siehst du selbst, dass nichts dein Gerät verlässt. Mehr dazu unter [Datenschutz](page:privacy).`,
      },
      faq: [
        ["Ist Markwell kostenlos?", "Ja. Die App ist kostenlos und Open Source, ohne Konto und ohne Bezahlversion. Auf den Anleitungsseiten dieser Website kann Werbung stehen, um den Betrieb zu bezahlen; in der App selbst nie."],
        ["Wo werden meine Markierungen gespeichert?", "Im Speicher deines Browsers, auf deinem Gerät. An einen Server geht nichts. Weil Browser Websitedaten löschen können, erinnert Markwell dich daran, eine Backup-Datei herunterzuladen. Die kannst du hier oder in jedem anderen Browser wiederherstellen."],
        ["Mit welchen Geräten funktioniert es?", "Mit Kindle-E-Readern und den Kindle-Apps, mit tolino- und mit Kobo-E-Readern. Außerdem liest Markwell CSV-Dateien (auch einen Readwise-Export), und du kannst Zitate von Hand eintragen."],
        ["Sind auch Bücher dabei, die ich nicht im Shop des Geräts gekauft habe?", "Ja. `My Clippings.txt`, `notes.txt` und `KoboReader.sqlite` enthalten die Markierungen aus allen Büchern auf dem Gerät, auch aus EPUBs und Dokumenten, die du selbst aufgespielt hast."],
        ["Was ist mit Büchern aus der Onleihe?", "Auch darin kannst du auf dem E-Reader markieren. Zieh die Datei am besten in Markwell, solange die Ausleihe läuft: In deiner Markwell-Bibliothek bleiben die Stellen erhalten, auch wenn das Buch längst zurückgegeben ist."],
        ["Ist es sicher, KoboReader.sqlite auf einer Website abzulegen?", "Die Datei wird im Arbeitsspeicher deines Browsers geöffnet und nur gelesen. Sie wird nie verändert und nie hochgeladen, und das Original auf deinem Kobo bleibt unberührt."],
        ["Geht das auch am Handy?", "Ja. Zitatkarten und das Wiederlesen funktionieren am Handy gut. Zum Importieren muss die Datei mit den Markierungen auf dem Handy liegen; am einfachsten geht das mit der Notizbuch-E-Mail vom Kindle."],
      ],
      closing: {
        title: "Probier es mit deinen eigenen Markierungen",
        body: "Es dauert kürzer, als diesen Satz zweimal zu lesen.",
        desktop: "Lieber eine Offline-App für regelmäßige Kobo-Backups? Dafür gibt es [Markwell für den Desktop](page:desktop).",
      },
    },

    kindle: {
      title: "Kindle-Markierungen exportieren: alle Wege, die funktionieren",
      description: "Kindle-Markierungen und Notizen exportieren: My Clippings.txt, der E-Mail-Export und die Kindle-App, Schritt für Schritt. Dazu ein kostenloses Werkzeug, das alle drei Dateien liest.",
      crumb: "Kindle-Markierungen exportieren",
      h1: "Kindle-Markierungen und Notizen exportieren",
      lede: "Amazon bietet drei Wege, Markierungen vom Kindle herunterzubekommen, und keiner davon liegt auf der Hand. Hier steht jeder einzeln: was er liefert und wo er zu kurz greift.",
      related: ["tolino", "kobo", "obsidian", "notion", "anki"],
      body: `{{cta}}

## Kurzfassung

- **Alles, aus jedem Buch:** Kopiere \`My Clippings.txt\` per USB vom Kindle. Darin stehen auch Bücher, die du nicht bei Amazon gekauft hast.
- **Ohne Kabel:** Lass dir das Notizbuch eines Buches vom Kindle per E-Mail schicken. Immer ein Buch auf einmal.
- **Ohne Kindle-Gerät:** Exportiere das Notizbuch aus der Kindle-App auf Handy, Tablet oder Computer.

Egal, welche Datei am Ende dabei herauskommt: Zieh sie in [Markwell](app:), um sie zu lesen, zu durchsuchen und zu exportieren.

## Weg 1: My Clippings.txt per USB

Jeder Kindle-E-Reader führt eine einfache Textdatei mit allem, was du markierst, notierst oder mit einem Lesezeichen versiehst. Das gilt für jedes Buch, auch für Dokumente, die du selbst aufs Gerät geladen hast.

1. Verbinde den Kindle per USB-Kabel mit dem Computer. Das Kabel muss Daten übertragen können; reine Ladekabel tun das nicht.
2. Öffne den Kindle im Explorer oder im Finder und geh in den Ordner \`documents\`.
3. Kopiere \`My Clippings.txt\` auf den Computer. Kopieren, nicht verschieben: Der Kindle schreibt weiter in diese Datei. Auf manchen deutsch eingestellten Geräten heißt sie \`Meine Clippings.txt\`.
4. Zieh die Kopie in [Markwell](app:).

!! **Am Mac mit einem neueren Kindle.** Modelle ab 2024 (Kindle, Paperwhite, Colorsoft, Scribe) melden sich als Mediengerät an und erscheinen nicht im Finder. Installiere Amazons kostenlose App „Send to Kindle“ und öffne dort **Tools → USB File Manager**, oder nimm das quelloffene OpenMTP. Unter Windows tauchen sie wie gewohnt im Explorer auf.

### Was an der Datei hakt und was Markwell daraus macht

- **Sie wächst nur.** Verlängerst du eine Markierung, stehen beide Fassungen drin; löschst du eine, bleibt sie trotzdem stehen. Markwell führt überlappende Fassungen zusammen und behält die neueste.
- **Notizen stehen getrennt von ihrer Stelle.** Markwell setzt jede Notiz wieder unter die Zeile, zu der sie gehört.
- **Ihr Wortlaut folgt der Menüsprache des Kindle.** Viele Werkzeuge verstehen deshalb nur die englische Form. Markwell liest die deutsche genauso wie alle anderen.
- **Verlage begrenzen, wie viel exportiert werden darf.** Ist die Grenze überschritten, schreibt der Kindle einen Platzhalter statt deines Textes. Markwell kennzeichnet solche Einträge, damit du weißt, warum eine Stelle fehlt.

## Weg 2: Der Kindle schickt dir eine E-Mail

1. Öffne das Buch auf dem Kindle und tippe oben auf den Bildschirm.
2. Öffne das Notizbuch des Buches (das Seitensymbol).
3. Tippe auf das Teilen-Symbol und bestätige das Senden.
4. Amazon schickt eine E-Mail an die Adresse deines Kontos, mit den Notizen als PDF und als CSV-Datei im Anhang.
5. Zieh den \`.csv\`-Anhang in [Markwell](app:).

Das braucht weder Kabel noch Computer und ist deshalb der bequeme Weg am Handy. Der Preis: Du wiederholst es für jedes Buch.

## Weg 3: Die Kindle-App

1. Öffne das Buch in der Kindle-App (iPhone, iPad, Android, Mac oder PC) und dann sein Notizbuch.
2. Tippe auf das Teilen-Symbol und wähle den Export des Notizbuchs. Fragt die App nach einem Zitierstil, wähle keinen.
3. Sende oder sichere die \`.html\`-Datei, die dabei entsteht.
4. Zieh diese Datei in [Markwell](app:).

{{ad}}

## Und lesen.amazon.de/notebook?

Amazons Notizbuch im Web zeigt die Markierungen aus Büchern, die du bei Amazon gekauft hast. Einen Knopf zum Exportieren gibt es dort nicht, und selbst geladene Dokumente fehlen. Das ist praktisch, um zu prüfen, ob die Synchronisierung läuft. Um die Markierungen herauszubekommen, nimm einen der drei Wege oben.

## Das Exportlimit, erklärt

Verlage legen fest, wie viel eines Buches herauskopiert werden darf, oft etwa ein Zehntel des Textes. Bis dahin wird alles normal exportiert. Danach ist die Markierung auf dem Kindle weiterhin zu sehen, in der exportierten Datei steht aber nur ein Platzhalter oder eine gekürzte Stelle. Diesen Text kann weder Amazon noch irgendein Werkzeug zurückholen. Was hilft: den einen Satz markieren, auf den es ankommt, statt der ganzen Seite.

## Wörter, die du nachgeschlagen hast

Wenn du in einer Fremdsprache liest, merkt sich dein Kindle im Vokabeltrainer außerdem jedes Wort, das du nachschlägst, samt dem Satz, in dem es stand. Die Datei heißt \`vocab.db\` und liegt im Ordner \`system/vocabulary\`. Zieh sie in Markwell, und aus den Wörtern werden [Anki-Karteikarten](page:anki), jede mit ihrem Satz.

## Wohin damit?

- [Obsidian](page:obsidian): eine Markdown-Notiz pro Buch.
- [Notion](page:notion): eine Datenbank mit einer Zeile pro Markierung.
- [Anki](page:anki): Karteikarten für die Stellen, die bleiben sollen.
- [Zitatkarten](page:cards): ein Bild für die Sätze, die du teilen willst.`,
      faq: [
        ["Wo liegt My Clippings.txt auf dem Kindle?", "Im Ordner `documents` auf der obersten Ebene des Kindle-Speichers. Die Datei entsteht mit deiner ersten Markierung. Auf manchen deutsch eingestellten Geräten heißt sie `Meine Clippings.txt`."],
        ["Sind auch Bücher dabei, die ich nicht bei Amazon gekauft habe?", "Ja. Die Datei hält die Markierungen aus allem fest, was auf dem Gerät liegt, auch aus EPUBs, PDFs und Dokumenten, die du mit „Send to Kindle“ geschickt hast. Amazons Notizbuch in der Cloud tut das nicht."],
        ["Warum fehlen manche Markierungen oder sind abgeschnitten?", "Das ist das Exportlimit des Verlags. Sobald du mehr von einem Buch markiert hast, als der Verlag zum Export freigibt, schreibt der Kindle nicht mehr den vollen Text in die Datei."],
        ["Kann ich Kindle-Markierungen ohne Computer exportieren?", "Ja. Lass dir das Notizbuch vom Kindle per E-Mail schicken (Weg 2), öffne markwell.page auf dem Handy und wähle die angehängte CSV-Datei aus."],
        ["Bleiben Markierungen aus Kindle-Unlimited-Büchern nach der Rückgabe erhalten?", "In `My Clippings.txt` ja. Die Datei wird nie gekürzt; die Markierungen stehen also auch dann noch drin, wenn das geliehene Buch zurückgegeben ist."],
        ["Wird meine Datei irgendwohin hochgeladen?", "Nein. Markwell liest die Datei in deinem Browser. An einen Server geht nichts, und es gibt kein Konto."],
      ],
    },

    tolino: {
      title: "tolino-Notizen exportieren: Markierungen aus notes.txt lesen und nutzen",
      description: "So bekommst du Markierungen und Notizen vom tolino: die Datei notes.txt per USB kopieren und mit einem kostenlosen Werkzeug lesen, durchsuchen und nach Obsidian, Notion oder Anki exportieren.",
      crumb: "tolino-Notizen exportieren",
      h1: "tolino-Markierungen und Notizen exportieren",
      lede: "Der tolino schreibt jede Markierung und jede Notiz in eine schlichte Textdatei. Sie liegt offen auf dem Gerät, nur sagt einem das keiner. So kommst du an sie heran, und das lässt sich daraus machen.",
      related: ["kindle", "kobo", "obsidian", "notes", "anki"],
      body: `{{cta}}

## Kurzfassung

- Der tolino führt die Datei \`notes.txt\` im obersten Ordner seines Speichers.
- Darin stehen deine Markierungen und Notizen, aus gekauften Büchern ebenso wie aus selbst aufgespielten.
- Kopiere sie per USB auf den Computer und zieh sie in [Markwell](app:). Dort siehst du alles nach Büchern geordnet, durchsuchbar und exportierbar.

## Schritt für Schritt

1. Verbinde den tolino per USB-Kabel mit dem Computer. Fragt das Gerät nach, bestätige die Verbindung.
2. Öffne das Laufwerk des tolino im Explorer oder im Finder.
3. Im obersten Ordner liegt \`notes.txt\`. Kopiere die Datei auf den Computer. Kopieren, nicht verschieben: Der tolino schreibt weiter hinein.
4. Zieh die Kopie in [Markwell](app:).

## Was in notes.txt steht

Für jede Markierung legt der tolino einen Eintrag an: das Buch, die Seite, die markierte Stelle, deine Notiz und das Datum. Lesbar ist das, aber es ist eine einzige lange Liste in der Reihenfolge, in der du markiert hast, quer durch alle Bücher.

Markwell macht daraus:

- **Eine Bibliothek nach Büchern.** Jedes Buch bekommt seine eigene Seite.
- **Notizen bei ihrer Stelle.** Deine Anmerkung steht direkt unter dem Satz, zu dem sie gehört.
- **Keine Dubletten.** Ziehst du später eine neuere \`notes.txt\` hinein, kommt nur Neues dazu; deine Favoriten bleiben.
- **Eine Suche über alles.** Jede Stelle, jede Notiz, jeder Titel.

{{ad}}

## Neuere tolinos (ab 2024)

Die 2024 erschienene Generation (tolino shine, shine color und vision color) wird von Kobo gebaut und läuft mit neuer Software. Ob diese Geräte \`notes.txt\` noch auf dieselbe Weise führen, konnten wir bisher nicht an einem eigenen Gerät prüfen. Deshalb ehrlich:

- Liegt auf deinem Gerät eine \`notes.txt\`, funktioniert alles wie oben beschrieben.
- Findest du keine, lohnt ein Versuch mit dem [Kobo-Weg](page:kobo): Blende versteckte Dateien ein und sieh nach, ob es einen Ordner \`.kobo\` mit der Datei \`KoboReader.sqlite\` gibt. Markwell liest sie nur und verändert nichts.
- Klappt beides nicht, [schreib uns kurz](https://github.com/ceparadise168/markwell/issues), welches Modell du hast. Dann wissen wir, was fehlt.

## Onleihe und geliehene Bücher

Auch in Büchern aus der Onleihe kannst du auf dem tolino markieren. Zieh die \`notes.txt\` am besten in Markwell, solange die Ausleihe läuft: In deiner Markwell-Bibliothek bleiben die Stellen erhalten, auch wenn das Buch längst zurückgegeben ist.

## Wohin damit?

- [Obsidian](page:obsidian): eine Markdown-Notiz pro Buch, der Rohstoff für den Zettelkasten.
- [Notion](page:notion): eine Datenbank mit einer Zeile pro Markierung.
- [Anki](page:anki): Karteikarten für die Stellen, die bleiben sollen.
- [Zitatkarten](page:cards): ein Bild für die Sätze, die du teilen willst.

Und wenn du wissen willst, wie aus Markierungen Notizen werden, mit denen sich arbeiten lässt: [Lesenotizen, die bleiben](page:notes).`,
      faq: [
        ["Wo finde ich notes.txt auf dem tolino?", "Im obersten Ordner des tolino-Laufwerks, also dort, wo auch der Ordner mit deinen Büchern liegt. Die Datei entsteht mit deiner ersten Markierung oder Notiz."],
        ["Sind selbst aufgespielte Bücher dabei?", "Ja. Der tolino schreibt Markierungen aus allen Büchern in dieselbe Datei, egal, ob du sie bei Thalia, Hugendubel oder Weltbild gekauft oder selbst aufgespielt hast."],
        ["Was ist mit den tolino-Apps?", "Die Apps für Handy und Tablet legen keine `notes.txt` an, und soweit wir wissen, bieten sie keinen Export der Markierungen als Datei. Stellen, die dir wichtig sind, kannst du in Markwell von Hand eintragen."],
        ["Verändert Markwell etwas auf meinem tolino?", "Nein. Markwell liest nur die Kopie der Datei, die du hineinziehst, und schreibt nie auf das Gerät."],
        ["Wird meine Datei irgendwohin hochgeladen?", "Nein. Die Datei wird in deinem Browser gelesen. An einen Server geht nichts, und es gibt kein Konto."],
      ],
    },

    kobo: {
      title: "Kobo-Markierungen exportieren: 3 Wege, die funktionieren",
      description: "Markierungen und Notizen vom Kobo exportieren, auch aus selbst aufgespielten Büchern: KoboReader.sqlite, Kobos eigener Export und eine versteckte Option auf dem Gerät.",
      crumb: "Kobo-Markierungen exportieren",
      h1: "Kobo-Markierungen und Notizen exportieren",
      lede: "Ein Kobo hält jede Markierung in einer Datenbank auf dem Gerät fest. Die lässt sich in Sekunden lesen, einschließlich der Bücher, die du nicht bei Kobo gekauft hast und die Kobos eigener Export auslässt.",
      related: ["kindle", "tolino", "obsidian", "notion", "desktop"],
      body: `{{cta}}

## Kurzfassung

- **Alle Bücher, auch selbst aufgespielte:** Kopiere \`KoboReader.sqlite\` vom Gerät und zieh die Datei in [Markwell](app:).
- **Nur Bücher aus dem Kobo-Shop:** Nutze den Export der Anmerkungen auf kobo.com.
- **Ein Buch, direkt auf dem Gerät:** Schalte eine versteckte Option frei und lass dir eine Textdatei schreiben.

## Weg 1: KoboReader.sqlite (empfohlen)

1. Schließ den Kobo per USB an den Computer an und tippe auf dem Bildschirm auf **Verbinden**.
2. Öffne das Laufwerk \`KOBOeReader\`.
3. Blende versteckte Dateien ein. Am Mac drückst du im Finder **⌘ + Umschalt + .** Unter Windows wählst du **Ansicht → Einblenden → Ausgeblendete Elemente**.
4. Öffne den Ordner \`.kobo\` und such die Datei \`KoboReader.sqlite\`.
5. Zieh sie in [Markwell](app:).

Du bekommst jede Markierung und jede Notiz aus jedem Buch auf dem Gerät, in Lesereihenfolge, nach Kapiteln gegliedert und mit Datum.

!! Die Datei wird im Arbeitsspeicher deines Browsers geöffnet und nur gelesen. Sie wird nie verändert und nie hochgeladen. Bearbeite oder lösche sie aber nicht auf dem Gerät: Sie ist die gesamte Bibliotheksdatenbank deines Kobo.

## Weg 2: Kobos eigener Export

1. Melde dich auf kobo.com an und öffne **Meine Bücher**.
2. Öffne neben dem Buch das Menü mit den Aktionen und wähle den Export der Anmerkungen (englisch „Export annotations“).
3. Wähle ein Format und lade die Datei herunter.

Das geht ohne Kabel, hat aber Grenzen: nur Bücher, die du bei Kobo gekauft oder mit Kobo Plus gelesen hast, immer nur ein Buch, nicht bei jedem Verlag und ohne handschriftliche Anmerkungen. Die exportierte Datei wird 30 Tage lang bereitgehalten.

## Weg 3: Die versteckte Export-Option

1. Schließ den Kobo an und öffne \`.kobo/Kobo/Kobo eReader.conf\` in einem einfachen Texteditor.
2. Such die Zeile \`[FeatureSettings]\`. Fehlt sie, füg sie am Ende an. Schreib darunter die Zeile \`ExportHighlights=true\`.
3. Speichere, wirf den Kobo aus, halte dann in deiner Bibliothek den Finger lange auf ein Buch und wähle den neuen Menüpunkt zum Exportieren der Markierungen (englisch „Export highlights“).

Der Kobo schreibt eine Textdatei für dieses eine Buch. Die Einstellung ist inoffiziell und kann mit einem Software-Update verschwinden; Datum und Kapitel enthält die Datei nicht.

{{ad}}

## Welchen Weg nehmen?

| | KoboReader.sqlite + Markwell | Export auf kobo.com | Versteckte Option |
|---|---|---|---|
| Selbst aufgespielte Bücher | Ja | Nein | Ja |
| Alle Bücher auf einmal | Ja | Nein | Nein |
| Notizen, Datum, Kapitel | Ja | Teilweise | Text und Notizen |
| Kabel nötig | Ja | Nein | Einmal, zum Freischalten |

## Wohin damit?

- [Obsidian](page:obsidian): eine Markdown-Notiz pro Buch, Kapitel als Überschriften.
- [Notion](page:notion): eine Datenbank mit einer Zeile pro Markierung.
- [Anki](page:anki): Karteikarten für die Stellen, die bleiben sollen.
- [Zitatkarten](page:cards): ein Bild für die Sätze, die du teilen willst.

Sollen sich die Backups von selbst ansammeln? [Markwell für den Desktop](page:desktop) legt jedes Mal eine Sicherung deiner Markierungen an, wenn du den Kobo ansteckst.`,
      faq: [
        ["Wo liegt KoboReader.sqlite?", "Im versteckten Ordner `.kobo` auf der obersten Ebene des Kobo-Speichers. Siehst du den Ordner nicht, blende zuerst versteckte Dateien ein."],
        ["Ist es sicher, KoboReader.sqlite auf einer Website zu öffnen?", "Markwell öffnet eine Kopie der Datei im Arbeitsspeicher deines Browsers, mit SQLite als WebAssembly. Es wird nur gelesen. Nichts wird hochgeladen, und die Datei auf deinem Kobo bleibt unberührt."],
        ["Funktioniert das mit selbst aufgespielten EPUBs und Büchern aus der Onleihe?", "Ja. Die Datenbank enthält die Markierungen aus jedem EPUB und KEPUB auf dem Gerät, egal, woher es stammt. Handschrift und Stiftmarkierungen sind als Zeichnung gespeichert, nicht als Text, und fehlen deshalb."],
        ["Und Markierungen aus der Kobo-App?", "Markierungen in Büchern, die du bei Kobo gekauft hast, werden mit dem E-Reader synchronisiert. Sind sie dort angekommen, erfasst Weg 1 sie mit."],
        ["Ändert sich dadurch etwas auf meinem Kobo?", "Nein. Markwell schreibt nie auf das Gerät und nie in die Datei."],
      ],
    },

    cards: {
      kind: "cards",
      title: "Zitat-Bild erstellen: Buchzitate schön gestalten, kostenlos",
      description: "Mach aus jedem Satz ein sauberes Zitat-Bild: quadratisch, im Hochformat, als Story oder im Querformat. Mit ordentlichem Zeilenfall und Quellenangabe. Ohne Anmeldung.",
      crumb: "Zitat-Bild erstellen",
      h1: "Zitat-Bild erstellen",
      lede: "Zitat eintippen oder einfügen, Stil wählen und ein Bild herunterladen, das dorthin passt, wo du es teilen willst. Es entsteht auf deinem Gerät; nichts wird hochgeladen.",
      related: ["kindle", "tolino", "notes"],
      body: `## Was ein Zitat-Bild teilenswert macht

- **Kurz halten.** Ein Satz mit weniger als etwa vierzig Wörtern ist auf einen Blick gelesen. Längere Stellen werden kleiner gesetzt und verlieren an Kraft.
- **Quelle nennen.** Gib an, von wem der Satz stammt und aus welchem Buch. Markwell setzt die Quellenangabe unter das Zitat, den Titel kursiv.
- **Das Format nach dem Ort wählen.** Quadrat und 4:5 für den Feed, 9:16 für Storys, 16:9 für Folien und Link-Vorschauen.
- **Den Worten den Vortritt lassen.** Ein ruhiger Hintergrund hält den Blick beim Satz.

## Satz, der zur Sprache passt

Die meisten Zitat-Generatoren brechen Zeilen dort um, wo zufällig der Platz ausgeht. Markwell gleicht die Zeilen aus, damit kein Wort allein in der letzten Zeile steht, und setzt als Schmuckzeichen das deutsche Anführungszeichen „ statt des englischen. Chinesische und japanische Zitate lassen sich auch senkrecht setzen, mit den Satzzeichen dort, wo sie im Buch stünden.

## Direkt vom E-Reader

Wenn du den Satz selbst markiert hast, musst du ihn nicht abtippen. Importiere deine Markierungen von [Kindle](page:kindle), [tolino](page:tolino) oder [Kobo](page:kobo) in [die App](app:) und mach aus jeder davon mit einem Tipp eine Karte.

## Darf man Buchzitate überhaupt teilen?

Kurze Zitate mit klarer Quellenangabe sind im Netz üblich. Rechtlich ist das Zitatrecht in Deutschland (§ 51 UrhG) allerdings enger, als viele annehmen: Es deckt Zitate, die einen eigenen Gedanken belegen oder erläutern, nicht das bloße Weiterverbreiten fremder Sätze. Auf der sicheren Seite bist du mit Werken, deren Schutzfrist abgelaufen ist (in der Regel 70 Jahre nach dem Tod der Autorin oder des Autors), und mit ein paar eigenen Worten zu dem, was du zitierst. Das ist keine Rechtsberatung. Die Beispielzitate hier stammen aus gemeinfreien Werken.`,
      faq: [
        ["Gibt es ein Wasserzeichen?", "Ein kleiner Hinweis auf markwell.page ist voreingestellt und mit einem Häkchen entfernt. Kostenlos ist es so oder so."],
        ["Welches Format passt für Instagram?", "Hochformat 4:5 (1080 × 1350) für den Feed, Story 9:16 (1080 × 1920) für Storys und Reels."],
        ["Kann ich ein eigenes Foto als Hintergrund nehmen?", "Ja. Das Foto wird auf deinem Gerät verarbeitet und nicht hochgeladen."],
        ["Warum sieht die Karte auf einem anderen Gerät etwas anders aus?", "Die Karten werden mit den Schriften gesetzt, die auf deinem Gerät schon vorhanden sind; so muss nichts nachgeladen werden. Handy und Laptop wählen deshalb manchmal unterschiedliche Schriften."],
      ],
    },

    notion: {
      title: "Kindle-Markierungen in Notion importieren: kostenlos, ohne Abo",
      description: "Kindle-, tolino- oder Kobo-Markierungen ohne kostenpflichtigen Sync-Dienst in eine Notion-Datenbank bringen: mit Markwell als CSV exportieren und in einer Minute importieren.",
      crumb: "Markierungen in Notion",
      h1: "Kindle-, tolino- und Kobo-Markierungen in Notion importieren",
      lede: "Um deine Markierungen in Notion zu haben, brauchst du keinen kostenpflichtigen Sync-Dienst. Exportiere sie als Tabelle, importiere die Datei, und du hast eine Datenbank, die du nach Büchern filtern kannst.",
      related: ["kindle", "tolino", "obsidian", "readwise"],
      body: `{{cta}}

## Was am Ende dasteht

Eine Notion-Datenbank mit einer Zeile pro Markierung: die Stelle, das Buch, Autorin oder Autor, deine Notiz, das Datum, die Seite oder Position und ob du sie als Favorit markiert hast.

## Schritte

1. Hol die Datei mit den Markierungen von deinem [Kindle](page:kindle), [tolino](page:tolino) oder [Kobo](page:kobo).
2. Zieh sie in [Markwell](app:) und öffne **Exportieren**.
3. Wähle **Notion** und lade die CSV-Datei herunter.
4. Wähle in Notion in der Seitenleiste **Importieren**, dann **CSV**, und such die Datei aus.
5. Notion legt eine Datenbank an. Stell die Spalte **Book** auf den Typ „Auswahl“ und **Date** auf „Datum“, dann kannst du gruppieren, sortieren und filtern.

## Ansichten, die sich lohnen

- **Nach Buch:** eine Liste oder ein Board, gruppiert nach der Spalte Book.
- **Beste Stellen:** ein Filter, bei dem Favorite „Yes“ ist.
- **Dieses Jahr:** ein Filter auf Date, das Neueste zuerst.

{{ad}}

## Später neue Markierungen ergänzen

Öffne das Menü der Datenbank und wähle **Mit CSV zusammenführen** (englisch „Merge with CSV“), um Zeilen aus einem neueren Export anzuhängen. Notion entfernt dabei keine Dubletten. Exportiere deshalb nur die neuen Bücher (in Markwell unter **Ausgewählte Bücher**) oder ersetze die Datenbank durch einen frischen Import.

## Kostenlos oder automatisch?

Dienste wie Readwise synchronisieren von selbst nach Notion, gegen eine monatliche Gebühr. Der Weg oben kostet nichts und dauert pro Import etwa zwei Minuten. Wer ein paar Mal im Jahr importiert, macht damit ein gutes Geschäft. Hier steht [ein ehrlicher Vergleich](page:readwise).`,
      faq: [
        ["Funktioniert das mit Markierungen von tolino und Kobo?", "Ja. Die Schritte sind dieselben, egal, von welchem E-Reader die Markierungen stammen."],
        ["Brauche ich einen bezahlten Notion-Tarif?", "Nein. Der CSV-Import gehört zum kostenlosen Tarif."],
        ["Warum steht die Stelle in der ersten Spalte?", "Notion macht aus der ersten Spalte den Titel jeder Zeile, und die Stelle selbst ist der nützlichste Titel."],
        ["Kann Markwell automatisch mit Notion synchronisieren?", "Nein. Markwell hat keinen Server und verbindet sich nie mit deinen Konten. Genau deshalb bleibt es privat und kostenlos."],
      ],
    },

    obsidian: {
      title: "Kindle-Markierungen in Obsidian importieren: eine Notiz pro Buch, kostenlos",
      description: "Mach aus Kindle-, tolino- oder Kobo-Markierungen saubere Markdown-Notizen für Obsidian: eine Notiz pro Buch, mit Eigenschaften, Kapiteln und deinen eigenen Notizen. Ohne Plug-in.",
      crumb: "Markierungen in Obsidian",
      h1: "Kindle-, tolino- und Kobo-Markierungen in Obsidian importieren",
      lede: "Eine Markdown-Notiz pro Buch, mit Eigenschaften, die Obsidian versteht, und ohne Plug-in oder Konto dazwischen.",
      related: ["kindle", "tolino", "notes", "notion"],
      body: `{{cta}}

## Was am Ende dasteht

Ein Ordner mit gewöhnlichen Markdown-Dateien. Jedes Buch wird eine Notiz: oben die Eigenschaften (Titel, Autorin oder Autor, Zahl der Markierungen, Quelle, Exportdatum und das Tag \`highlights\`), darunter jede Stelle als Zitatblock, mit deiner Notiz, der Seite und dem Datum. Kapitel vom Kobo werden zu Überschriften. Eine \`index.md\` verlinkt jedes Buch.

## Schritte

1. Hol die Datei mit den Markierungen von deinem [Kindle](page:kindle), [tolino](page:tolino) oder [Kobo](page:kobo).
2. Zieh sie in [Markwell](app:) und öffne **Exportieren**.
3. Wähle **Obsidian**. Entscheide, ob du Eigenschaften, Seite und Datum sowie Zitatblöcke oder eine Aufzählung willst.
4. Lade die \`.zip\`-Datei herunter und entpacke sie.
5. Verschiebe den Ordner in deinen Vault, zum Beispiel als \`Highlights\`. Obsidian erkennt die Notizen sofort.

## Damit sie zu deinen werden

- **Schreib deine Gedanken in eigene Notizen** und verlinke das Buch mit \`[[Buchtitel]]\`, statt in die Buchnotiz hineinzuschreiben. Dann kannst du später neu exportieren und die Buchnotizen ersetzen, ohne etwas Eigenes zu verlieren.
- **Dataview für eine Bücherliste:** \`TABLE author, highlights FROM #highlights SORT highlights DESC\` ergibt eine Leseliste, sortiert danach, wie viel du markiert hast.
- **Für Logseq** wählst du beim Export die Aufzählung.

## Für den Zettelkasten

Die Buchnotiz ist die Literaturnotiz, also der Rohstoff. Zum Zettel wird eine Stelle erst, wenn du den Gedanken in eigenen Worten festhältst, ihm eine eigene Notiz gibst und sie mit anderen verknüpfst. Weil jede Stelle mit Seite und Datum exportiert wird, stimmt der Verweis auf die Quelle von Anfang an. Mehr dazu unter [Lesenotizen, die bleiben](page:notes).

{{ad}}

## Später aktualisieren

Exportiere noch einmal und ersetze den Ordner. Die Dateinamen ergeben sich aus den Buchtiteln, deine Links bleiben also gültig.`,
      faq: [
        ["Brauche ich ein Community-Plug-in?", "Nein. Der Export ist gewöhnliches Markdown mit Standard-Eigenschaften, das Obsidian ohne Weiteres liest."],
        ["Entstehen beim erneuten Export doppelte Notizen?", "Nein. Jedes Buch bekommt immer denselben Dateinamen, die neue Datei ersetzt also die alte."],
        ["Geht das auch mit Logseq, Bear oder iA Writer?", "Ja, es ist gewöhnliches Markdown. Für Gliederungsprogramme wie Logseq wählst du die Aufzählung."],
        ["Sind selbst aufgespielte Bücher dabei?", "Ja. `My Clippings.txt`, `notes.txt` und `KoboReader.sqlite` enthalten die Markierungen aus allen Büchern auf dem Gerät."],
      ],
    },

    anki: {
      title: "Kindle-Markierungen in Anki-Karteikarten verwandeln (kostenlos)",
      description: "Mach aus Kindle-, tolino- oder Kobo-Markierungen Anki-Karteikarten und aus den Wörtern im Kindle-Vokabeltrainer Vokabelkarten. Kostenlos, im Browser, Import mit zwei Klicks.",
      crumb: "Markierungen in Anki",
      h1: "Kindle-, tolino- und Kobo-Markierungen in Anki-Karteikarten verwandeln",
      lede: "Markieren fühlt sich nach Lernen an. Hängen bleibt aber, was man aus dem Gedächtnis hervorholen muss. Schick die Stellen, die bleiben sollen, nach Anki und überlass den Rest der verteilten Wiederholung.",
      related: ["kindle", "tolino", "notes", "obsidian"],
      body: `{{cta}}

## Was am Ende dasteht

Eine Textdatei, die Anki direkt importiert. Auf der Vorderseite jeder Karte steht die Stelle, auf der Rückseite deine Notiz, darunter Buch und Autorin oder Autor. Jede Karte trägt den Buchtitel als Schlagwort, du kannst also auch ein einzelnes Buch lernen.

## Schritte

1. Hol die Datei mit den Markierungen von deinem [Kindle](page:kindle), [tolino](page:tolino) oder [Kobo](page:kobo) und zieh sie in [Markwell](app:).
2. Geh deine Bücher durch und tippe bei den Stellen auf das Herz, die du behalten willst. Sei streng: Mittelmäßige Karten werden zur Last.
3. Öffne **Exportieren**, wähle **Nur Favoriten** und dann **Anki**.
4. Wähle in Anki am Computer **Datei → Importieren** und such die Datei aus. Aktuelle Versionen (ab 2.1.55) lesen die Einstellungen aus der Datei.
5. Prüf den Stapel und klick auf **Importieren**.

## Karten, die etwas taugen

- **Ein Gedanke pro Karte.** Teile lange Stellen auf.
- **Lieber eine Frage.** Bearbeite die Karte in Anki und mach aus der Vorderseite eine Frage, etwa: „Was macht nach Bacon das Lesen, das Gespräch und das Schreiben jeweils aus einem Menschen?“
- **Deine eigene Notiz ist oft die bessere Antwort.** Zurückholen willst du ja das, was du dir bei der Stelle gedacht hast.
- **Wenige gute schlagen viele mittelmäßige.**

{{ad}}

## Vokabeln aus dem Kindle

Wenn du englische Bücher im Original liest, führt dein Kindle im Vokabeltrainer längst Buch über jedes Wort, das du nachgeschlagen hast, samt dem Satz, in dem es stand. Kopiere \`vocab.db\` aus dem Ordner \`system/vocabulary\` des Kindle, zieh die Datei in Markwell und öffne **Vokabeln**. Im Anki-Export steht vorne der Satz mit einer Lücke an der Stelle des Wortes, hinten das Wort, seine Grundform und das Buch. Ein Vokabelheft nur aus Wörtern, die dir beim Lesen wirklich begegnet sind.`,
      faq: [
        ["Welche Anki-Version brauche ich?", "Jede aktuelle Desktop-Version. Ab 2.1.55 liest Anki Trennzeichen, HTML-Einstellung und Schlagwortspalte aus der Datei, der Import braucht dann zwei Klicks."],
        ["Kann ich am Handy importieren?", "Importiere am Computer und synchronisiere dann. Die Karten erscheinen in AnkiMobile und AnkiDroid."],
        ["Funktioniert das mit Markierungen von tolino und Kobo?", "Ja. Der Export ist derselbe, egal, von welchem E-Reader die Markierungen stammen. Die Vokabelkarten gibt es nur für den Kindle."],
        ["Kann Markwell auch selbst wiederholen?", "Ja. Die App zeigt dir täglich fünf deiner eigenen Stellen. Für verteilte Wiederholung nach Plan ist Anki das bessere Werkzeug, deshalb gibt es diesen Export."],
      ],
    },

    notes: {
      title: "Lesenotizen, die bleiben: Exzerpt, Zettelkasten und E-Reader-Markierungen",
      description: "Warum man Gelesenes vergisst und was dagegen hilft: exzerpieren. Von Lichtenbergs Sudelbüchern über Luhmanns Zettelkasten bis zu Kindle- und tolino-Markierungen, in vier Schritten.",
      crumb: "Lesenotizen",
      h1: "Lesenotizen, die bleiben: vom Exzerpt zum Zettelkasten",
      lede: "Ein paar Monate nach der letzten Seite bleibt von den meisten Büchern nur der Eindruck, dass sie gut waren. Die alte Antwort darauf heißt Exzerpieren: herausschreiben, was einen getroffen hat, und es gelegentlich wieder lesen. Ein E-Reader nimmt einem davon den mühsamsten Teil ab.",
      related: ["kindle", "tolino", "obsidian", "anki", "cards"],
      body: `## Was Lesenotizen sind

Gemeint ist hier weder die Rezension noch die Inhaltsangabe, sondern die Sammlung herausgeschriebener Stellen: ein Satz aus einem Buch, eine Gedichtzeile, ein Argument, das sitzt, eine Definition. Ein Tagebuch hält fest, was einem zugestoßen ist. Lesenotizen halten fest, woran man hängen geblieben ist.

> Was du ererbt von deinen Vätern hast, / Erwirb es, um es zu besitzen.
> — Johann Wolfgang von Goethe, Faust I

Die Tradition ist alt. Georg Christoph Lichtenberg füllte im 18. Jahrhundert seine „Sudelbücher“ mit Einfällen, Beobachtungen und Lesefrüchten. Den Namen hatte er sich bei den Kaufleuten geborgt, die in ein Sudelbuch erst einmal alles durcheinander eintragen, bevor es ins ordentliche Journal kommt. Der Soziologe Niklas Luhmann schrieb zweihundert Jahre später rund 90.000 Zettel und verknüpfte sie zu seinem Zettelkasten, den er einen Kommunikationspartner nannte. Sein Verfahren ist kein Geheimnis: beim Lesen notieren, was für das eigene Denken taugt, es in eigenen Worten festhalten und mit dem verbinden, was schon da ist.

## Warum Herausschreiben wirkt

Wer einen Satz aus einem fremden Buch in die eigenen Notizen holt, tut dreierlei.

- **Auswählen.** Die Entscheidung, was man behält, ist schon ein halbes Verstehen.
- **Wiederbegegnen.** Eine Stelle, die man einmal gelesen hat, ist nach Wochen vergessen. Eine Stelle, die man wieder liest, wird Teil des eigenen Denkens.
- **Verbinden.** Stehen Stellen aus verschiedenen Büchern unter einer gemeinsamen Überschrift, beginnen sie ein Gespräch: Die Ökonomin und der Romancier sagen plötzlich dasselbe. Das meiste, was nach einem originellen Gedanken aussieht, entsteht so.

## Vier Schritte

1. **Beim Lesen markieren.** Nicht anhalten, um abzuschreiben. Anstreichen und weiterlesen.
2. **Sammeln.** Wenn das Buch aus ist, die markierten Stellen an einem Ort zusammentragen.
3. **Ordnen.** Jeder Stelle eine Überschrift geben: nicht, aus welchem Buch sie stammt, sondern wovon sie handelt. Hier wird aus einem Haufen Zitate Material, mit dem sich arbeiten lässt.
4. **Wiederlesen.** Regelmäßig ein paar Seiten in den eigenen Notizen lesen. Das ist der Schritt, der am häufigsten ausfällt und am meisten bringt.

{{ad}}

## Mit Kindle, tolino oder Kobo

Der E-Reader hat den ersten Schritt schon erledigt: Jede Markierung ist eine angestrichene Stelle. Es fehlt der Rest.

- **Sammeln:** Exportiere deine [Kindle-Markierungen](page:kindle), [tolino-Notizen](page:tolino) oder [Kobo-Markierungen](page:kobo) und zieh die Datei in [Markwell](app:). Alle Bücher stehen in Lesereihenfolge da, mit deinen Notizen.
- **Ordnen:** Gib den Stellen ein Herz, die auch beim zweiten Lesen noch gut sind, und schick sie nach [Obsidian](page:obsidian) oder [Notion](page:notion). Überschriften und Verknüpfungen sind dort besser aufgehoben.
- **Wiederlesen:** Markwell zeigt dir jeden Tag fünf deiner eigenen Stellen und dazu, was du an diesem Tag in früheren Jahren markiert hast. Für Wiederholung nach Plan schickst du die Stellen, die sitzen sollen, nach [Anki](page:anki).

## Vom Exzerpt zum Zettel

Wer einen Zettelkasten führt, kennt den Unterschied: Eine Markierung ist noch kein Zettel. Die markierte Stelle ist die Literaturnotiz, der Rohstoff. Zum Zettel wird sie, wenn du den Gedanken in eigenen Worten aufschreibst, ihm eine eigene Notiz gibst und sie mit anderen verknüpfst. Markwell liefert den Rohstoff geordnet an: eine Notiz pro Buch, jede Stelle mit Seite und Datum, sodass der Verweis auf die Quelle stimmt. Das Denken bleibt bei dir.

## Fünf Gewohnheiten, die halten

- **Sparsam markieren.** Wer alles anstreicht, hat nichts angestrichen.
- **Das Warum notieren.** Ein Satz dazu, was du dir bei der Stelle gedacht hast, ist in zehn Jahren mehr wert als die Stelle selbst.
- **Wenig und oft.** Zwei Minuten am Tag schlagen einen Nachmittag im Jahr.
- **Benutzen.** Zitiere in deinen eigenen Texten. [Teile eine Stelle](page:cards). Lesenotizen sind ein Werkzeug, keine Vitrine.
- **So aufbewahren, dass du gehen kannst.** Reine Textdateien überleben jede App. Was immer du benutzt: Achte darauf, dass du alles wieder herausbekommst.

## Papier oder Bildschirm?

Beides. Viele sammeln am Bildschirm, weil es dort keine Mühe macht, und schreiben die wenigen Zeilen, die ihnen wirklich etwas bedeuten, mit der Hand ab. Langsames Abschreiben ist selbst eine Art zu lesen. Die besten Lesenotizen sind die, in denen du wieder liest.`,
      faq: [
        ["Was ist der Unterschied zwischen einem Exzerpt und einer Zusammenfassung?", "Ein Exzerpt hält einzelne Stellen fest, wörtlich oder in eigenen Worten und immer mit Quelle. Eine Zusammenfassung gibt den Gang des ganzen Buches wieder. Wer einzelne Gedanken wiederfinden will, ist mit dem Exzerpt besser bedient."],
        ["Brauche ich für einen Zettelkasten besondere Software?", "Nein. Luhmann kam mit Papier und Holzkästen aus. Software hilft bei den zwei lästigen Arbeiten: die Markierungen vom Gerät zu holen und alte Stellen wieder vor die Augen zu bringen."],
        ["Wie viel Markieren ist zu viel?", "Als Faustregel: Wenn du nicht sagen kannst, warum du eine Stelle markiert hast, war es zu viel. Ein Dutzend Stellen aus einem guten Buch reicht."],
        ["Sind Markierungen schon Lesenotizen?", "Noch nicht ganz. Markierungen sind der Rohstoff. Lesenotizen werden daraus, wenn du auswählst, ordnest und gelegentlich wiederliest."],
      ],
    },

    readwise: {
      title: "Readwise-Alternative: kostenlos, ohne Konto, ohne Cloud",
      description: "Readwise ist ausgezeichnet, kostet aber monatlich. Wenn du die Markierungen deines E-Readers nur durchsuchen, wiederlesen und exportieren willst, ist Markwell kostenlos und braucht kein Konto.",
      crumb: "Readwise-Alternative",
      h1: "Eine kostenlose Readwise-Alternative für E-Reader-Markierungen",
      lede: "Readwise macht seine Sache sehr gut und kostet monatlich Geld. Wenn du vor allem die Markierungen von deinem E-Reader herunterholen, sie wiederlesen und in deine Notizen schicken willst, erledigt Markwell das kostenlos und ohne Konto.",
      related: ["kindle", "tolino", "notion", "obsidian"],
      body: `{{cta}}

## Ein ehrlicher Vergleich

| | Markwell | Readwise |
|---|---|---|
| Preis | Kostenlos | Abo, etwa 6 bis 10 US-Dollar im Monat bei jährlicher Zahlung (Stand Dezember 2026) |
| Konto | Keines | Nötig |
| Wo deine Markierungen liegen | In deinem Browser, auf deinem Gerät | Auf den Servern von Readwise |
| Wie sie hineinkommen | Du legst die Datei deines E-Readers ab | Automatische Synchronisierung aus vielen Diensten |
| Quellen | Kindle, tolino, Kobo, CSV, von Hand | Dieselben und viele mehr: Webartikel, PDFs, Podcasts |
| Tägliches Wiederlesen | Fünf Stellen am Tag in der App | E-Mail und App, mit verteilter Wiederholung |
| Export | Dateien für Obsidian, Notion, Anki, dazu Markdown und CSV | Automatische Synchronisierung nach Obsidian, Notion und anderen |
| Zitatkarten | Ja | Ja |
| Open Source | Ja | Nein |

Preise ändern sich. Den aktuellen Stand findest du auf [readwise.io/pricing](https://readwise.io/pricing).

## Wann Readwise die bessere Wahl ist

- Du willst, dass jeden Tag alles ohne dein Zutun synchronisiert wird.
- Du markierst auch in Artikeln, PDFs, Podcasts und vielen Apps, nicht nur im E-Reader.
- Erst eine Wiederholungs-E-Mail im Posteingang bringt dich wirklich zum Wiederlesen.

## Wann Markwell die bessere Wahl ist

- Deine Markierungen stammen von einem Kindle, tolino oder Kobo.
- Du willst für etwas, das du ein paar Mal im Jahr benutzt, nicht jeden Monat zahlen.
- Dein Leseverlauf soll nicht auf fremden Servern liegen.
- Am Ende willst du gewöhnliche Dateien in der Hand haben, die dir gehören.

{{ad}}

## Du legst dich mit keinem fest

Markwell liest die CSV-Datei, die Readwise exportiert; deine Readwise-Bibliothek kannst du also mitbringen. Und Markwell schreibt eine CSV-Datei, die Readwise importiert; es geht also auch in die andere Richtung. Probier beide aus und behalte das, was du tatsächlich öffnest.`,
      faq: [
        ["Ist Markwell wirklich kostenlos?", "Ja. Es gibt keine Bezahlversion und kein Konto. Auf den Anleitungsseiten dieser Website kann Werbung stehen; in der App nie."],
        ["Kann ich meine Readwise-Markierungen importieren?", "Ja. Exportiere deine Markierungen in Readwise als CSV und zieh die Datei in Markwell."],
        ["Bietet Markwell verteilte Wiederholung?", "Es zeigt dir täglich eine Handvoll Stellen und Erinnerungen „an diesem Tag“. Für Wiederholung nach Plan exportierst du deine Favoriten nach Anki."],
        ["Synchronisiert Markwell automatisch?", "Nein. Du importierst eine Datei, wenn du aktualisieren willst. Das ist der Preis dafür, dass es keinen Server und kein Konto gibt."],
      ],
    },

    desktop: {
      title: "Markwell für den Desktop: Kobo-Markierungen offline sichern",
      description: "Eine kostenlose Open-Source-App für macOS und Windows, die deine Kobo-Markierungen sichert und daraus eine lesbare Bibliothek, Markdown, CSV und Anki-Karten macht. Ohne Cloud, ohne Konto.",
      crumb: "Desktop-App",
      h1: "Markwell für den Desktop",
      lede: "Eine kleine App für macOS und Windows, die die Markierungen deines Kobo sichert und daraus eine Bibliothek macht, die du lesen, durchsuchen und behalten kannst. Alles läuft auf deinem eigenen Computer.",
      shotAlt: "Die Bibliothek der Desktop-App: oben eine Zeile zum Wiederlesen, darunter die Suche und deine Bücher als Karten",
      related: ["kobo", "obsidian", "anki"],
      body: `{{downloads}}

Unter macOS öffnest du das Disk-Image und ziehst Markwell in den Ordner „Programme“. Unter Windows entpackst du die Datei und startest Markwell. Die App öffnet sich im Browser. Wer lieber die Kommandozeile nimmt: \`pipx install markwell\` installiert dieselbe App.

{{screenshot}}

## Was sie kann

- **Sichere Backups.** Jedes Backup ist eine Kopie mit Zeitstempel und wird nie überschrieben. Markwell liest deinen Kobo nur und schreibt nichts auf das Gerät.
- **Eine lesbare Bibliothek.** Eine Seite pro Buch, in Lesereihenfolge, die Notizen direkt darunter. Jede Zeile ist durchsuchbar.
- **Stellen kommen zurück.** Jeden Tag kehrt eine Stelle aus deiner Lektüre zurück, und aus jeder Markierung wird auf Wunsch eine Zitatkarte.
- **Fünf Exportformate.** Markdown, JSON, CSV, Anki-Karteikarten und eine druckbare HTML-Bibliothek.
- **Dein Ordner.** Alles liegt in einem gewöhnlichen Ordner. Zum Synchronisieren legst du ihn in iCloud Drive, Google Drive, Dropbox oder OneDrive. Markwell selbst lädt nichts hoch.

## Desktop oder Web?

Nimm die [Web-App](app:), wenn du deine Markierungen sofort sehen willst, wenn sie von einem Kindle oder tolino stammen oder wenn du am Handy bist. Nimm die Desktop-App, wenn du über Jahre datierte Backups deines Kobo behalten oder eine druckbare Bibliothek haben willst.

## Wenn dein Computer beim ersten Start zögert

Markwell ist freie Software, und die Downloads tragen kein Code-Signing-Zertifikat. Deshalb fragt das Betriebssystem beim ersten Start einmal nach.

- **macOS:** Klick mit der rechten Maustaste auf Markwell, wähle **Öffnen** und dann noch einmal **Öffnen**. Ab macOS Sequoia öffnest du Markwell einmal und klickst dann unter **Systemeinstellungen → Datenschutz & Sicherheit** auf **Dennoch öffnen**.
- **Windows:** Erscheint SmartScreen, klick auf **Weitere Informationen** und dann auf **Trotzdem ausführen**.

## Jederzeit wieder weg

Markwell installiert nichts im Hintergrund: keinen Dienst, kein Konto, keine Netzwerkverbindung. Zieh die App in den Papierkorb, und es bleibt nichts zurück. Deine Bibliothek liegt in ihrem eigenen Ordner (voreingestellt \`~/Markwell\`) und bleibt, wo sie ist.`,
      faq: [
        ["Unterstützt die Desktop-App Kindle oder tolino?", "Noch nicht. Für Markierungen von Kindle und tolino nimmst du die Web-App; sie liest deren Dateien direkt."],
        ["Verbindet sie sich mit dem Internet?", "Nein. Sie liefert ihre Seiten nur an deinen eigenen Computer aus und baut keine Verbindungen nach außen auf."],
        ["Ist sie wirklich kostenlos?", "Ja, und Open Source unter der MIT-Lizenz."],
      ],
    },

    about: {
      kind: "plain",
      title: "Über Markwell und Impressum",
      description: "Markwell ist ein kostenloses Open-Source-Werkzeug für alle, die beim Lesen markieren. Wer es macht, warum es das gibt, wie es kostenlos bleibt, und das Impressum.",
      crumb: "Impressum & Über uns",
      h1: "Über Markwell",
      lede: "Ein kleines, sorgfältig gemachtes Werkzeug für alle, die mit dem Stift in der Hand lesen.",
      body: `## Warum es Markwell gibt

Leserinnen und Leser markieren Tausende von Stellen und sehen sie dann nie wieder. Die Markierungen liegen in einem Gerät, in einer Datei mit seltsamem Namen, in einem Format, das niemand lesen sollte. Markwell gibt sie zurück: alle, durchsuchbar, jeden Tag ein paar, in jeder Form, in der du sie behalten willst.

Dahinter steht eine sture Überzeugung: Was du liest, geht nur dich etwas an. Deshalb arbeitet die App ohne Konto, und die Datei, die du ihr gibst, verlässt dein Gerät nicht.

## Wer dahintersteckt

Markwell wird von Eric Tu entwickelt und gepflegt. Es ist ein Projekt von [WiseMeld Technologies](wisemeld:), einem Studio, das untersucht, wie Arbeit tatsächlich abläuft, und aus diesem Verständnis präzise Systeme mit klarem Zweck baut. Sein Leitsatz lautet *Driven by Human. AI in the Loop.* Markwell wendet diese Haltung auf etwas Kleines und Persönliches an: das Lesen.

## Wie es kostenlos bleibt

Die App ist kostenlos und [Open Source](repo:) unter der MIT-Lizenz. Auf den Anleitungsseiten dieser Website kann Werbung stehen; sie bezahlt Betrieb und Arbeitszeit. Die App selbst zeigt keine Werbung und lädt nichts von Dritten. Wenn Markwell dir nützt, kannst du dem Entwickler auch [einen Kaffee spendieren](https://ko-fi.com/erictu).

## Kontakt

Einen Fehler gefunden, oder einen E-Reader, dessen Markierungen Markwell noch nicht lesen kann? [Eröffne ein Issue auf GitHub](https://github.com/ceparadise168/markwell/issues) oder schreib an hi@markwell.page.

## Impressum

Anbieter dieser Website und verantwortlich für ihren Inhalt:

{{operator}}`,
    },

    privacy: {
      kind: "plain",
      title: "Datenschutz: was Markwell über dich weiß und was nicht",
      description: "Deine Markierungen werden in deinem Browser gelesen und nie hochgeladen. Was auf deinem Gerät gespeichert wird, was die Website zählt und wie mit Werbung umgegangen wird.",
      crumb: "Datenschutz",
      h1: "Datenschutz",
      lede: "Die Kurzfassung: Deine Markierungen verlassen dein Gerät nicht, und wir wissen nicht, wer du bist.",
      body: `## Verantwortlich

{{operator}}

## Die App

- Die App unter markwell.page/app/ liest deine Dateien **in deinem Browser**. Sie werden nicht hochgeladen. Es gibt kein Konto und keine Kopie deiner Importe auf einem Server.
- Die App-Seite lädt **keinen Code von Dritten**: keine Statistik, keine Werbung, keine Schriften von fremden Servern.
- Deine Bibliothek liegt im Speicher deines Browsers (IndexedDB) auf deinem Gerät, deine Einstellungen (Sprache, Erscheinungsbild, Karten- und Exporteinstellungen, Datum des letzten Backups) im Local Storage. **Einstellungen → Alles löschen** entfernt das alles, ebenso das Löschen der Websitedaten in deinem Browser.

## Die Website

- **Hosting.** Die Website wird über Cloudflare ausgeliefert. Wie bei jedem Webhoster werden dabei deine IP-Adresse und Angaben zu deinem Browser verarbeitet, um die Seiten auszuliefern und den Dienst vor Missbrauch zu schützen. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren, erreichbaren Website (Art. 6 Abs. 1 Buchst. f DSGVO).
- **Besucherzählung.** Die Anleitungsseiten zählen Aufrufe mit Cloudflare Web Analytics. Der Dienst setzt keine Cookies und verfolgt dich nicht von Website zu Website. Wir sehen Summen: wie oft eine Seite aufgerufen wurde, aus welchen Ländern und mit welcher Art von Browser. Rechtsgrundlage ist unser berechtigtes Interesse, zu verstehen, welche Anleitungen gebraucht werden (Art. 6 Abs. 1 Buchst. f DSGVO).
- **Übermittlung in Drittländer.** Cloudflare ist ein Unternehmen mit Sitz in den USA und kann Daten auch dort verarbeiten. Nach eigenen Angaben stützt es solche Übermittlungen auf das EU-US Data Privacy Framework und auf Standardvertragsklauseln.

{{ads}}

## Links zu anderen Websites

Seiten hier verlinken auf Amazon, Kobo, GitHub, Ko-fi, WiseMeld und andere. Sobald du einem Link folgst, gelten die Datenschutzbestimmungen der jeweiligen Seite.

## Deine Rechte

Nach der DSGVO hast du das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch, außerdem das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Weil Markwell deine Bibliothek auf deinem Gerät lässt und kein Konto für dich führt, liegt bei uns allerdings kein Profil, das wir dir zeigen, berichtigen oder löschen könnten. Wenn du trotzdem eine Frage zu deinen Daten hast, schreib uns.

Diese Seite wurde zuletzt im Dezember 2026 aktualisiert.`,
      adsOff: `## Werbung

Markwell zeigt derzeit keine Werbung. Sollten Anleitungsseiten künftig Anzeigen tragen, steht das zuerst hier, und die App bleibt frei davon.`,
      adsOn: `## Werbung

Auf einigen Anleitungsseiten (nie in der App) erscheinen Anzeigen, die Google AdSense ausliefert. Google und seine Partner verwenden Cookies oder ähnliche Kennungen, um Anzeigen auszuspielen und zu messen und, wenn du zustimmst, um sie zu personalisieren. Im Europäischen Wirtschaftsraum, im Vereinigten Königreich und in der Schweiz wirst du vorher nach deiner Entscheidung gefragt (Art. 6 Abs. 1 Buchst. a DSGVO, § 25 TDDDG). Du kannst sie jederzeit unter „Datenschutz- und Cookie-Einstellungen“ am Fuß dieser Seiten ändern. Google erklärt, [wie es Daten von Websites verwendet, die seine Dienste nutzen](https://policies.google.com/technologies/partner-sites). Die Personalisierung von Anzeigen stellst du in den [Anzeigeneinstellungen von Google](https://adssettings.google.com/) ein.

Seiten mit Anzeigen öffnen deine Datei nie. Du wählst sie auf der Startseite oder in der App aus, und dort läuft kein Werbecode.`,
    },
  },
};
