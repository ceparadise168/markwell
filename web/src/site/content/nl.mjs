/* Markwell site — Nederlands.
   Geschreven voor lezers in Nederland en Vlaanderen, niet regel voor regel
   vertaald: Kobo staat vooraan (hier de e-reader die de meeste mensen hebben,
   vaak via bol en met Kobo Plus), er is een eigen tolino-handleiding, de
   online Bibliotheek komt aan bod, de pagina over quotekaarten legt het
   citaatrecht uit, en de leesnotities beginnen bij Erasmus. Je-vorm, nuchter. */

export default {
  locale: "nl",
  order: ["kobo", "kindle", "tolino"],
  share: ["whatsapp", "facebook", "linkedin", "x"],

  ui: {
    tagline: "Onthoud wat je leest.",
    navLabel: "Website",
    skip: "Naar de inhoud",
    nav: { kindle: "Kindle", kobo: "Kobo", tolino: "tolino", cards: "Quotekaarten", notes: "Leesnotities", app: "Open de app" },
    foot: {
      tools: "Tools", guides: "Handleidingen", about: "Over Markwell", languages: "Talen",
      app: "De app", desktop: "Desktop-app voor Kobo", kindle: "Kindle-markeringen exporteren", kobo: "Kobo-aantekeningen exporteren",
      tolino: "tolino-notities exporteren", readwise: "Alternatief voor Readwise", aboutLink: "Over Markwell en colofon", privacy: "Privacy",
      source: "Broncode", support: "Trakteer op een koffie", made: "Gemaakt door", rights: "De app is gratis en open source (MIT).",
    },
    updated: "Bijgewerkt op", minutes: "{n} min leestijd", toc: "Op deze pagina", related: "Lees verder", ad: "Advertentie",
    faq: "Veelgestelde vragen",
    consent: "Privacy- en cookie-instellingen",
    needsJs: "De quotekaartmaker draait in je browser en heeft JavaScript nodig.",
    cta: {
      title: "Heb je het bestand al?",
      body: "Sleep het hierheen en zie binnen een paar seconden al je markeringen.",
      bodyOpen: "Open de app, sleep het bestand erin en zie binnen een paar seconden al je markeringen.",
      drop: "Sleep het bestand met je markeringen hierheen", choose: "Bestand kiezen", sample: "Voorbeeldbibliotheek bekijken",
      open: "Open de app", returning: "Mijn bibliotheek openen",
      privacy: "Wordt in je browser gelezen. Geen upload. Geen account.",
    },
    share: { label: "Deel deze pagina", native: "Delen", copy: "Link kopiëren", copied: "Link gekopieerd", email: "E-mail" },
    langHint: "Lees deze pagina in het Nederlands",
    madeby: {
      kicker: "Wie Markwell maakt",
      body: "Markwell is een project van WiseMeld Technologies. WiseMeld onderzoekt hoe werk in de praktijk echt verloopt en maakt van dat inzicht precieze tools met een duidelijk doel.",
      cta: "Naar WiseMeld",
    },
    download: { mac: "Downloaden voor macOS", windows: "Downloaden voor Windows", all: "Alle downloads" },
    notFound: { title: "Deze pagina is zoekgeraakt", body: "Misschien is het adres veranderd, of heeft de pagina nooit bestaan. Met je markeringen is niets aan de hand; die hebben je apparaat nooit verlaten.", home: "Terug naar het begin" },
  },

  pages: {
    home: {
      title: "Markwell: je Kobo-, Kindle- en tolino-markeringen, eindelijk bruikbaar",
      description: "Sleep het bestand met markeringen van je Kobo, Kindle of tolino naar Markwell en zie binnen seconden elke passage. Doorzoeken, herlezen, quotekaarten maken, exporteren naar Obsidian, Notion en Anki. Gratis.",
      eyebrow: "Voor wie leest met een markeerstift",
      h1: "Alles wat je ooit hebt gemarkeerd, op één plek",
      lede: "Sleep het bestand met markeringen van je Kobo, Kindle of tolino hierheen. Binnen een paar seconden zie je elke passage die je ooit hebt gemarkeerd: om te doorzoeken, opnieuw tegen te komen, te delen als quotekaart of door te sturen naar Obsidian, Notion en Anki.",
      demo: { eyebrow: "Een zin die je hebt gemarkeerd", when: "Vandaag 3 jaar geleden" },
      featuresTitle: "Wat er gebeurt als je het bestand loslaat",
      features: [
        { title: "Je ziet alles", body: "Jaren aan markeringen uit al je boeken, in de volgorde waarin je las, met je notities ernaast. Eén zoekveld doorzoekt elke passage, elke notitie, elke titel en elke auteur." },
        { title: "Je komt je zinnen weer tegen", body: "Elke dag geeft Markwell je een zin terug die je ooit hebt gemarkeerd, en zie je wat je op deze dag in eerdere jaren markeerde. Vijf per dag is genoeg om te onthouden wat je leest." },
        { title: "Je deelt de mooiste", body: "Van elke zin maak je een quotekaart: vierkant, staand, als story of liggend, met evenwichtige regels en een nette bronvermelding. [Probeer de quotekaartmaker](page:cards)." },
        { title: "Je neemt ze overal mee naartoe", body: "Exporteer naar [Obsidian](page:obsidian), [Notion](page:notion), [Anki](page:anki), Markdown, CSV of Readwise. Je markeringen waren nooit bedoeld om op één apparaat vast te zitten." },
      ],
      sources: {
        title: "Werkt met de e-reader die je al hebt",
        lede: "Geen plug-in, en je hoeft niet in te loggen bij Kobo, bol of Amazon. Markwell leest het bestand dat je e-reader toch al bijhoudt.",
        items: {
          kobo: { title: "Kobo", body: "`KoboReader.sqlite`, veilig gelezen in je browser. Met alles erbij: boeken van bol en uit Kobo Plus, maar ook de boeken die je er zelf op hebt gezet en die Kobo’s eigen export overslaat.", link: "Kobo-aantekeningen exporteren" },
          kindle: { title: "Kindle", body: "`My Clippings.txt` via USB, het notitieboek dat je Kindle je mailt, of de export uit de Kindle-app. In elke menutaal, en dubbele markeringen worden samengevoegd.", link: "Kindle-markeringen exporteren" },
          tolino: { title: "tolino", body: "`notes.txt` van het apparaat, met notities en paginanummers.", link: "tolino-notities exporteren" },
          other: { title: "Al het andere", body: "Een CSV-bestand uit Readwise of uit je eigen spreadsheet. Of typ zelf een zin over uit een papieren boek.", link: "" },
        },
      },
      personasTitle: "Gemaakt voor de manier waarop jij leest",
      personas: [
        { title: "Als je leest om te onthouden", body: "Elke dag een handvol van je eigen zinnen, herinneringen aan ‘deze dag’ en Anki-flashcards voor wat je echt wilt vasthouden." },
        { title: "Als je in notities denkt", body: "Eén nette Markdown-notitie per boek voor Obsidian of Logseq, of een tabel voor Notion. Met hoofdstukken, data en je eigen notities." },
        { title: "Als je zinnen verzamelt", body: "Favorieten, direct zoeken en ruimte voor citaten die je overtypt uit papieren boeken. [Leesnotities](page:notes) die zichzelf aanvullen." },
        { title: "Als je deelt wat je leest", body: "Quotekaarten met een nette vermelding van auteur en boek, op maat voor feed, story en dia. Elke zin kopieer je met één tik, bron inbegrepen." },
      ],
      privacy: {
        title: "Wat jij leest, gaat niemand iets aan",
        body: `Markwell draait volledig in je browser. Het bestand dat je hierheen sleept, wordt op je eigen apparaat gelezen: er wordt niets geüpload, er is geen account, en de pagina van de app laadt geen enkele code van derden, zelfs geen bezoekersstatistieken.

Dat hoef je niet op ons woord te geloven. De app is [open source](repo:), en op het tabblad Netwerk van je browser zie je zelf dat er niets je apparaat verlaat. Meer daarover lees je op de pagina over [privacy](page:privacy).`,
      },
      faq: [
        ["Is Markwell gratis?", "Ja. De app is gratis en open source, zonder account en zonder betaalde versie. Op de handleidingen van deze site kan reclame staan om de kosten te dekken; in de app zelf nooit."],
        ["Waar worden mijn markeringen bewaard?", "In de opslag van je browser, op je eigen apparaat. Er gaat niets naar een server. Omdat browsers de gegevens van een site kunnen wissen, herinnert Markwell je eraan een back-upbestand te downloaden. Dat zet je hier terug, of in een andere browser."],
        ["Met welke apparaten werkt het?", "Met e-readers van Kobo, Kindle en tolino, en met de Kindle-apps. Markwell leest ook CSV-bestanden (waaronder een export uit Readwise), en je kunt zelf citaten toevoegen."],
        ["Zijn boeken van bol en uit Kobo Plus er ook bij?", "Ja. In `KoboReader.sqlite` staan de markeringen uit alle boeken op je Kobo: gekocht bij Kobo of bol, gelezen via Kobo Plus, of er zelf op gezet. Een tip: importeer het bestand terwijl het boek nog op je e-reader staat. In je Markwell-bibliotheek blijven de passages daarna bewaard."],
        ["En e-books van de online Bibliotheek?", "Lees je die op je Kobo of tolino, dan kun je er gewoon in markeren en komen die markeringen in hetzelfde bestand terecht. Importeer het bestand voordat de leentermijn afloopt: in je Markwell-bibliotheek blijven de passages bewaard, ook als het boek allang terug is."],
        ["Is het veilig om KoboReader.sqlite naar een website te slepen?", "Het bestand wordt geopend in het geheugen van je browser en alleen gelezen. Het wordt nooit gewijzigd en nooit geüpload, en het origineel op je Kobo blijft onaangeroerd."],
        ["Kan het ook op mijn telefoon?", "Ja. Quotekaarten maken en herlezen gaan prima op een telefoon. Om te importeren moet het bestand met markeringen op je telefoon staan; met de e-mail die een Kindle van je notitieboek verstuurt, gaat dat het makkelijkst."],
      ],
      closing: {
        title: "Probeer het met je eigen markeringen",
        body: "Het kost minder tijd dan deze zin twee keer lezen.",
        desktop: "Liever een offline app die geregeld een back-up van je Kobo maakt? Daarvoor is er [Markwell voor de desktop](page:desktop).",
      },
    },

    kobo: {
      title: "Kobo-aantekeningen exporteren: 3 manieren die werken",
      description: "Exporteer markeringen en notities van je Kobo, ook uit boeken die je er zelf op hebt gezet: KoboReader.sqlite, Kobo’s eigen export en een verborgen optie op de e-reader.",
      crumb: "Kobo-aantekeningen exporteren",
      h1: "Zo exporteer je de markeringen en notities van je Kobo",
      lede: "Een Kobo bewaart elke markering in één database op de e-reader. Die lees je in een paar seconden uit, inclusief de boeken die je niet bij Kobo of bol hebt gekocht en die Kobo’s eigen export overslaat.",
      related: ["kindle", "tolino", "obsidian", "notion", "desktop"],
      body: `{{cta}}

## In het kort

- **Alle boeken, ook die je er zelf op hebt gezet:** kopieer \`KoboReader.sqlite\` van de e-reader en sleep het bestand naar [Markwell](app:).
- **Alleen boeken uit de Kobo-winkel en Kobo Plus:** gebruik **Aantekeningen exporteren** op kobo.com.
- **Eén boek, op de e-reader zelf:** zet een verborgen optie aan en je krijgt een tekstbestand.

## Manier 1: KoboReader.sqlite (aanbevolen)

1. Sluit de Kobo met een USB-kabel aan op je computer en tik op het scherm op **Verbinden**.
2. Open de schijf \`KOBOeReader\`.
3. Maak verborgen bestanden zichtbaar. Op een Mac druk je in de Finder op **⌘ + Shift + .** In Windows kies je **Beeld → Weergeven → Verborgen items**.
4. Open de map \`.kobo\` en zoek \`KoboReader.sqlite\`.
5. Sleep het bestand naar [Markwell](app:).

Je krijgt elke markering en elke notitie uit elk boek op het apparaat, in leesvolgorde, per hoofdstuk gegroepeerd en met datum.

!! Het bestand wordt geopend in het geheugen van je browser en alleen gelezen. Het wordt nooit gewijzigd en nooit geüpload. Bewerk of verwijder het niet op de e-reader zelf: het is de complete bibliotheekdatabase van je Kobo.

## Manier 2: Kobo’s eigen export

1. Log in op kobo.com en open **Mijn boeken**.
2. Klik bij een boek op het pictogram **Acties** en kies **Aantekeningen exporteren**.
3. Kies een bestandsformaat, klik op **Bestand aanmaken** en download het bestand.

Daar heb je geen kabel voor nodig, maar er zijn beperkingen: alleen boeken die je bij Kobo hebt gekocht of via Kobo Plus leest, één boek per keer, niet bij elke uitgever, en zonder wat je met de stylus hebt getekend of geschreven. Het geëxporteerde bestand blijft 30 dagen beschikbaar. Of het ook werkt voor e-books die je bij bol hebt gekocht, hebben we niet kunnen nagaan; bij manier 1 maakt het niet uit waar een boek vandaan komt.

## Manier 3: de verborgen exportoptie

1. Sluit de Kobo aan en open \`.kobo/Kobo/Kobo eReader.conf\` in een editor voor platte tekst.
2. Zoek de regel \`[FeatureSettings]\`, of voeg die onderaan toe als hij ontbreekt. Zet daaronder de regel \`ExportHighlights=true\`.
3. Sla op, werp de Kobo uit, houd in je bibliotheek een boek lang ingedrukt en kies de nieuwe optie om markeringen te exporteren (‘Export highlights’ in het Engels).

De Kobo schrijft dan een tekstbestand voor dat ene boek. Het is een onofficiële instelling, die bij een software-update kan verdwijnen, en in het bestand staan geen data of hoofdstukken.

{{ad}}

## Welke kies je?

| | KoboReader.sqlite + Markwell | Export op kobo.com | Verborgen optie |
|---|---|---|---|
| Zelf toegevoegde boeken | Ja | Nee | Ja |
| Alle boeken in één keer | Ja | Nee | Nee |
| Notities, data, hoofdstukken | Ja | Deels | Tekst en notities |
| Kabel nodig | Ja | Nee | Eén keer, om het aan te zetten |

## Kobo Plus en de online Bibliotheek

Voor \`KoboReader.sqlite\` maakt het niet uit waar een boek vandaan komt. Markeringen in boeken uit Kobo Plus staan erin, en ook die in e-books van de online Bibliotheek die je op je Kobo hebt gezet. Importeer het bestand wel terwijl het boek nog op je e-reader staat. In je Markwell-bibliotheek blijven de passages daarna bewaard, ook als het abonnement is gestopt of het boek allang terug is.

## Waar wil je ze hebben?

- [Obsidian](page:obsidian): één Markdown-notitie per boek, met de hoofdstukken als koppen.
- [Notion](page:notion): een database met één rij per markering.
- [Anki](page:anki): flashcards voor de passages die je wilt onthouden.
- [Quotekaarten](page:cards): een afbeelding voor de zinnen die je wilt delen.

Wil je back-ups die zichzelf bijhouden? [Markwell voor de desktop](page:desktop) legt de markeringen van je Kobo vast, telkens als je hem aansluit.`,
      faq: [
        ["Waar staat KoboReader.sqlite?", "In de verborgen map `.kobo`, in de bovenste map van de opslag van je Kobo. Zie je die map niet, maak dan eerst verborgen bestanden zichtbaar."],
        ["Is het veilig om KoboReader.sqlite op een website te openen?", "Markwell opent een kopie van het bestand in het geheugen van je browser, met SQLite dat naar WebAssembly is gecompileerd. Er wordt alleen gelezen. Er wordt niets geüpload en het bestand op je Kobo blijft onaangeroerd."],
        ["Werkt het ook voor EPUB’s die ik er zelf op heb gezet en voor bibliotheekboeken?", "Ja. In de database staan de markeringen uit alle EPUB- en KEPUB-boeken op het apparaat, waar ze ook vandaan komen. Handschrift en tekeningen met de stylus worden als tekening opgeslagen, niet als tekst, en zitten er niet bij."],
        ["En markeringen die ik in de Kobo-app heb gemaakt?", "Markeringen in boeken die je bij Kobo hebt gekocht, worden gesynchroniseerd met je e-reader. Zodra ze daar staan, neemt manier 1 ze mee."],
        ["Verandert er iets op mijn Kobo?", "Nee. Markwell schrijft nooit naar het apparaat of naar het bestand."],
      ],
    },

    kindle: {
      title: "Kindle-markeringen exporteren: alle manieren die werken",
      description: "Haal je markeringen en notities van je Kindle: My Clippings.txt, de export per e-mail en de Kindle-app, stap voor stap. Met een gratis tool die ze alle drie leest.",
      crumb: "Kindle-markeringen exporteren",
      h1: "Zo exporteer je de markeringen en notities van je Kindle",
      lede: "Amazon biedt drie manieren om markeringen van een Kindle te halen, en geen ervan ligt voor de hand. Hier staan ze alle drie, met wat je ermee krijgt en waar ze tekortschieten.",
      related: ["kobo", "obsidian", "notion", "anki", "readwise"],
      body: `{{cta}}

## In het kort

- **Alles, uit elk boek:** kopieer \`My Clippings.txt\` via USB van de Kindle. Ook boeken die je niet bij Amazon hebt gekocht zitten erin.
- **Zonder kabel:** laat de Kindle het notitieboek van een boek naar je mailen. Eén boek per keer.
- **Zonder Kindle-apparaat:** exporteer het notitieboek uit de Kindle-app op je telefoon, tablet of computer.

Welk bestand je ook krijgt: sleep het naar [Markwell](app:) om het te lezen, te doorzoeken en te exporteren.

## Manier 1: My Clippings.txt, via USB

Elke Kindle-e-reader houdt één gewoon tekstbestand bij met alles wat je markeert, noteert of van een bladwijzer voorziet, in elk boek, ook in documenten die je er zelf op hebt gezet.

1. Sluit de Kindle op je computer aan met een USB-kabel die ook data doorgeeft (sommige kabels laden alleen op).
2. Open de Kindle in de Verkenner of de Finder en ga naar de map \`documents\`.
3. Kopieer \`My Clippings.txt\` naar je computer. Kopieer het bestand en verplaats het niet: de Kindle blijft erin schrijven. Afhankelijk van de taal van het apparaat kan de naam vertaald zijn.
4. Sleep de kopie naar [Markwell](app:).

!! **Op een Mac met een recente Kindle.** Modellen vanaf 2024 (Kindle, Paperwhite, Colorsoft, Scribe) melden zich aan als media-apparaat en verschijnen niet in de Finder. Installeer de gratis app Send to Kindle van Amazon en open **Tools → USB File Manager**, of gebruik OpenMTP, dat gratis en open source is. In Windows staan ze gewoon in de Verkenner.

### Wat er mis is met het bestand, en wat Markwell eraan doet

- **Het wordt alleen maar langer.** Maak je een markering langer, dan blijven beide versies staan; verwijder je er een, dan staat die er nog steeds in. Markwell voegt overlappende versies samen en bewaart de nieuwste.
- **Notities staan los van hun passage.** Markwell zet elke notitie terug onder de zin waar die bij hoort.
- **De bewoording volgt de menutaal van de Kindle.** Veel tools begrijpen daardoor alleen de Engelse vorm. Markwell leest ze allemaal, ook de Nederlandse.
- **Uitgevers begrenzen wat je kunt exporteren.** Voorbij die grens schrijft de Kindle een melding in plaats van je tekst. Markwell geeft zulke regels aan, zodat je weet waarom een passage ontbreekt.

## Manier 2: laat de Kindle je mailen

1. Open het boek op je Kindle en tik boven in het scherm.
2. Open het notitieboek van het boek (het pagina-icoon).
3. Tik op het deelpictogram en bevestig dat je de notities wilt versturen.
4. Amazon stuurt een e-mail naar het adres van je account, met de notities als bijlage: een PDF en een CSV-bestand.
5. Sleep de \`.csv\`-bijlage naar [Markwell](app:).

Je hebt er geen kabel en geen computer voor nodig, dus op een telefoon is dit de makkelijkste weg. Het nadeel: je moet het voor elk boek opnieuw doen.

## Manier 3: de Kindle-app

1. Open het boek in de Kindle-app (iPhone, iPad, Android, Mac of pc) en open het notitieboek.
2. Tik op het deelpictogram en kies ervoor het notitieboek te exporteren. Vraagt de app om een citeerstijl, kies er dan geen.
3. Verstuur of bewaar het \`.html\`-bestand dat de app maakt.
4. Sleep dat bestand naar [Markwell](app:).

{{ad}}

## En het online notitieboek van Amazon?

Het online notitieboek van Amazon (read.amazon.com/notebook, of de versie van jouw Amazon-winkel) toont de markeringen uit boeken die je bij Amazon hebt gekocht. Het heeft geen exportknop en slaat documenten over die je er zelf op hebt gezet. Het is handig om te controleren of de synchronisatie werkt; om je markeringen eruit te krijgen gebruik je een van de drie manieren hierboven.

## De exportlimiet, uitgelegd

Uitgevers bepalen hoeveel van een boek mag worden gekopieerd, vaak rond een tiende van de tekst. Tot die grens wordt alles gewoon geëxporteerd. Daarna blijft de markering op je Kindle zichtbaar, maar staat er in het geëxporteerde bestand alleen een melding of een ingekorte passage. Amazon kan die tekst niet teruggeven, en geen enkele tool kan dat. Wat je wel kunt doen: markeer de zin waar het om gaat in plaats van de hele pagina.

## Woorden die je hebt opgezocht

Lees je in een andere taal, bijvoorbeeld in het Engels, dan onthoudt je Kindle ook elk woord dat je hebt opgezocht, met de zin waarin het stond. Het bestand heet \`vocab.db\` en staat in de map \`system/vocabulary\`. Sleep het naar Markwell om van die woorden [Anki-flashcards](page:anki) te maken, elk met de eigen zin erbij.

## Waar wil je ze hebben?

- [Obsidian](page:obsidian): één Markdown-notitie per boek.
- [Notion](page:notion): een database met één rij per markering.
- [Anki](page:anki): flashcards voor de passages die je wilt onthouden.
- [Quotekaarten](page:cards): een afbeelding voor de zinnen die je wilt delen.`,
      faq: [
        ["Waar staat My Clippings.txt op een Kindle?", "In de map `documents`, in de bovenste map van de opslag van de Kindle. Het bestand verschijnt na je eerste markering. Afhankelijk van de taal van het apparaat kan de naam vertaald zijn."],
        ["Zitten boeken die ik niet bij Amazon heb gekocht er ook in?", "Ja. Het bestand legt de markeringen vast uit alles wat op het apparaat staat, ook uit EPUB’s, PDF’s en documenten die je met Send to Kindle hebt verstuurd. Het online notitieboek van Amazon laat die niet zien."],
        ["Waarom ontbreken sommige markeringen, of zijn ze afgekapt?", "Dat is de exportlimiet van de uitgever. Heb je meer van een boek gemarkeerd dan de uitgever laat exporteren, dan schrijft de Kindle de volledige tekst niet meer naar het bestand."],
        ["Kan ik Kindle-markeringen exporteren zonder computer?", "Ja. Laat de Kindle het notitieboek mailen (manier 2), open markwell.page op je telefoon en kies het meegestuurde CSV-bestand."],
        ["Blijven markeringen bewaard als een boek van mijn Kindle verdwijnt?", "In `My Clippings.txt` wel. Het bestand wordt nooit ingekort, dus je markeringen blijven erin staan, ook als het boek zelf niet meer op het apparaat staat."],
        ["Wordt mijn bestand ergens naartoe geüpload?", "Nee. Markwell leest het bestand in je browser. Er gaat niets naar een server en er is geen account."],
      ],
    },

    tolino: {
      title: "tolino-notities exporteren: je markeringen uit notes.txt halen en gebruiken",
      description: "Zo haal je markeringen en notities van je tolino: kopieer het bestand notes.txt via USB en lees, doorzoek en exporteer het met een gratis tool naar Obsidian, Notion of Anki.",
      crumb: "tolino-notities exporteren",
      h1: "Zo exporteer je de markeringen en notities van je tolino",
      lede: "Een tolino schrijft elke markering en elke notitie naar een eenvoudig tekstbestand. Het staat gewoon op het apparaat, alleen vertelt niemand je dat. Zo kom je erbij, en dit kun je ermee.",
      related: ["kobo", "kindle", "obsidian", "notes", "anki"],
      body: `{{cta}}

## In het kort

- De tolino houdt in de bovenste map van zijn opslag het bestand \`notes.txt\` bij.
- Daarin staan je markeringen en notities, uit gekochte boeken en uit boeken die je er zelf op hebt gezet.
- Kopieer het via USB naar je computer en sleep het naar [Markwell](app:). Daar zie je alles per boek geordend, doorzoekbaar en klaar om te exporteren.

## Stap voor stap

1. Sluit de tolino met een USB-kabel aan op je computer. Vraagt het apparaat om bevestiging, sta de verbinding dan toe.
2. Open de schijf van de tolino in de Verkenner of de Finder.
3. In de bovenste map staat \`notes.txt\`. Kopieer het bestand naar je computer. Kopiëren, niet verplaatsen: de tolino blijft erin schrijven.
4. Sleep de kopie naar [Markwell](app:).

## Wat er in notes.txt staat

Voor elke markering maakt de tolino een regel aan: het boek, de pagina, de gemarkeerde passage, je notitie en de datum. Leesbaar is het wel, maar het is één lange lijst in de volgorde waarin je markeerde, dwars door al je boeken heen.

Markwell maakt daarvan:

- **Een bibliotheek per boek.** Elk boek krijgt een eigen pagina.
- **Notities bij hun passage.** Je opmerking staat direct onder de zin waar die bij hoort.
- **Geen dubbelen.** Sleep je later een nieuwere \`notes.txt\` naar Markwell, dan komt alleen het nieuwe erbij; je favorieten blijven staan.
- **Eén zoekveld voor alles.** Elke passage, elke notitie, elke titel.

{{ad}}

## Nieuwere tolino’s (vanaf 2024)

De generatie die in 2024 verscheen (tolino shine, shine color en vision color) wordt door Kobo gebouwd en draait op nieuwe software. Of die apparaten \`notes.txt\` nog op dezelfde manier bijhouden, hebben we nog niet op een eigen apparaat kunnen controleren. Daarom eerlijk:

- Staat er op jouw apparaat een \`notes.txt\`, dan werkt alles zoals hierboven.
- Vind je er geen, probeer dan de [Kobo-route](page:kobo): maak verborgen bestanden zichtbaar en kijk of er een map \`.kobo\` is met daarin \`KoboReader.sqlite\`. Markwell leest dat bestand alleen en verandert niets.
- Lukt geen van beide, [laat ons dan even weten](https://github.com/ceparadise168/markwell/issues) welk model je hebt. Dan weten we wat er nog ontbreekt.

## E-books van de online Bibliotheek

Ook in e-books die je bij de online Bibliotheek leent en op je tolino zet, kun je markeren. Sleep \`notes.txt\` het liefst naar Markwell terwijl de lening nog loopt: in je Markwell-bibliotheek blijven de passages bewaard, ook als het boek allang terug is.

## Waar wil je ze hebben?

- [Obsidian](page:obsidian): één Markdown-notitie per boek.
- [Notion](page:notion): een database met één rij per markering.
- [Anki](page:anki): flashcards voor de passages die je wilt onthouden.
- [Quotekaarten](page:cards): een afbeelding voor de zinnen die je wilt delen.

En wil je weten hoe je van markeringen notities maakt waar je iets aan hebt? Lees dan [leesnotities die blijven](page:notes).`,
      faq: [
        ["Waar vind ik notes.txt op mijn tolino?", "In de bovenste map van de tolino-schijf, dus op dezelfde plek als de map met je boeken. Het bestand ontstaat bij je eerste markering of notitie."],
        ["Zitten boeken die ik er zelf op heb gezet er ook bij?", "Ja. De tolino schrijft de markeringen uit al je boeken naar hetzelfde bestand, of je ze nu in de winkel van je tolino hebt gekocht of er zelf op hebt gezet."],
        ["En de tolino-apps?", "De apps voor telefoon en tablet maken geen `notes.txt` aan, en voor zover wij weten kun je er je markeringen niet als bestand uit exporteren. Passages die je belangrijk vindt, kun je in Markwell met de hand toevoegen."],
        ["Verandert Markwell iets op mijn tolino?", "Nee. Markwell leest alleen de kopie van het bestand die je ernaartoe sleept, en schrijft nooit naar het apparaat."],
        ["Wordt mijn bestand ergens naartoe geüpload?", "Nee. Het bestand wordt in je browser gelezen. Er gaat niets naar een server en er is geen account."],
      ],
    },

    cards: {
      kind: "cards",
      title: "Quote-afbeelding maken: zet een zin uit een boek op een mooie kaart, gratis",
      description: "Maak van elke zin een strakke quote-afbeelding: vierkant, staand, story of liggend. Met echte typografie en een nette bronvermelding. Zonder account.",
      crumb: "Quote-afbeelding maken",
      h1: "Quote-afbeelding maken",
      lede: "Typ of plak een zin, kies een stijl en download een afbeelding op maat van de plek waar je die wilt delen. De kaart wordt op je eigen apparaat getekend; er wordt niets geüpload.",
      related: ["kobo", "kindle", "notes"],
      body: `## Wat een quotekaart het delen waard maakt

- **Houd het kort.** Een zin van minder dan een woord of veertig lees je in één oogopslag. Langere passages worden verkleind tot ze passen, en verliezen hun kracht.
- **Noem de bron.** Zet de auteur en het boek erbij. Markwell zet de vermelding onder het citaat, met de titel cursief.
- **Kies het formaat bij de plek.** Vierkant en 4:5 voor je feed, 9:16 voor stories, 16:9 voor dia’s en linkvoorbeelden.
- **Laat de woorden het werk doen.** Een rustige achtergrond houdt de aandacht bij de zin.

## Typografie die bij de taal past

De meeste quotemakers breken een regel af waar de ruimte op is. Markwell verdeelt de regels zo dat er geen woord alleen op de laatste regel achterblijft. Chinese en Japanse citaten kunnen ook verticaal worden gezet, met de leestekens op de plek waar een boek ze zou zetten.

## Rechtstreeks van je e-reader

Is de zin een van je eigen markeringen, dan hoef je hem niet over te typen. Importeer de markeringen van je [Kobo](page:kobo) of [Kindle](page:kindle) in [de app](app:) en maak met één tik een kaart van elke zin.

## Mag je een citaat uit een boek zomaar delen?

Korte citaten met bronvermelding zijn online heel gewoon. Het Nederlandse citaatrecht (artikel 15a van de Auteurswet) stelt wel voorwaarden: je noemt de bron en de maker, je citeert niet meer dan nodig is, en het citaat staat in dienst van iets van jezelf, zoals een bespreking, een aankondiging of een betoog. België kent een vergelijkbare regeling. Je zit goed met werk uit het publieke domein (in de regel 70 jaar na de dood van de auteur) en als je er in eigen woorden iets bij vertelt. Dit is geen juridisch advies. De voorbeelden hier komen uit werk in het publieke domein.`,
      faq: [
        ["Zit er een watermerk op?", "Er staat standaard een kleine vermelding van markwell.page op; met een vinkje zet je die uit. De tool is hoe dan ook gratis."],
        ["Welk formaat kies ik voor Instagram?", "Staand 4:5 (1080 × 1350) voor je feed, Story 9:16 (1080 × 1920) voor stories en reels."],
        ["Kan ik een eigen foto als achtergrond gebruiken?", "Ja. De foto wordt op je eigen apparaat verwerkt en niet geüpload."],
        ["Waarom ziet de kaart er op een ander apparaat iets anders uit?", "Kaarten worden getekend met de lettertypen die al op je apparaat staan, zodat er niets gedownload hoeft te worden. Een telefoon en een computer kunnen daardoor een ander lettertype kiezen."],
      ],
    },

    notion: {
      title: "Kindle- en Kobo-markeringen naar Notion: gratis, zonder abonnement",
      description: "Zet je markeringen van Kindle of Kobo in een Notion-database zonder betaalde synchronisatiedienst: exporteer een CSV-bestand met Markwell en importeer het in een minuut.",
      crumb: "Markeringen naar Notion",
      h1: "Zo zet je je Kindle- en Kobo-markeringen in Notion",
      lede: "Je hebt geen betaalde synchronisatiedienst nodig om je markeringen in Notion te bewaren. Exporteer ze als tabel, importeer het bestand, en je hebt een database die je per boek kunt filteren.",
      related: ["kobo", "kindle", "obsidian", "readwise"],
      body: `{{cta}}

## Wat je krijgt

Een Notion-database met één rij per markering: de passage, het boek, de auteur, je notitie, de datum, de pagina of locatie, en of het een favoriet is.

## Stappen

1. Haal het bestand met markeringen van je [Kobo](page:kobo) of [Kindle](page:kindle).
2. Sleep het naar [Markwell](app:) en open **Exporteren**.
3. Kies **Notion** en download het CSV-bestand.
4. Kies in Notion in de zijbalk **Import** (importeren), dan **CSV**, en selecteer het bestand.
5. Notion maakt er een database van. Zet de kolom **Book** op het type ‘Select’ en **Date** op het type ‘Date’: dan kun je groeperen, sorteren en filteren.

## Weergaven die de moeite waard zijn

- **Per boek:** een lijst of bord, gegroepeerd op de kolom Book.
- **De beste passages:** een filter waarbij Favorite gelijk is aan ‘Yes’.
- **Dit jaar:** een filter op Date, nieuwste bovenaan.

{{ad}}

## Later nieuwe markeringen toevoegen

Open het menu van de database en kies **Merge with CSV** (samenvoegen met CSV) om de rijen uit een nieuwere export toe te voegen. Notion haalt bij het samenvoegen geen dubbele rijen weg. Exporteer dus alleen de nieuwe boeken (die kies je in Markwell onder **Gekozen boeken**), of vervang de database door een verse import.

## Gratis, of automatisch?

Diensten als Readwise synchroniseren vanzelf met Notion, tegen een maandelijks bedrag. De manier hierboven is gratis en kost je per import een minuut of twee. Importeer je een paar keer per jaar, dan is de rekensom snel gemaakt. Hier staat [een eerlijke vergelijking](page:readwise).`,
      faq: [
        ["Werkt dit ook met markeringen van een tolino?", "Ja. De stappen zijn hetzelfde, van welke e-reader de markeringen ook komen."],
        ["Heb ik een betaald Notion-abonnement nodig?", "Nee. Importeren uit CSV zit in het gratis abonnement."],
        ["Waarom staat de passage in de eerste kolom?", "Notion maakt van de eerste kolom de titel van elke rij, en de passage zelf is de bruikbaarste titel."],
        ["Kan Markwell automatisch synchroniseren met Notion?", "Nee. Markwell heeft geen server en logt nooit in op je accounts. Daardoor kan het privé en gratis blijven."],
      ],
    },

    obsidian: {
      title: "Kindle- en Kobo-markeringen naar Obsidian: één notitie per boek, gratis",
      description: "Maak van je Kindle- of Kobo-markeringen nette Markdown-notities voor Obsidian: één notitie per boek, met eigenschappen, hoofdstukken en je eigen notities. Zonder plug-in.",
      crumb: "Markeringen naar Obsidian",
      h1: "Zo zet je je Kindle- en Kobo-markeringen in Obsidian",
      lede: "Eén Markdown-notitie per boek, met eigenschappen die Obsidian begrijpt, zonder plug-in of account ertussen.",
      related: ["kobo", "kindle", "notion", "notes"],
      body: `{{cta}}

## Wat je krijgt

Een map met gewone Markdown-bestanden. Elk boek wordt een notitie: bovenaan de eigenschappen (titel, auteur, aantal markeringen, bron, exportdatum en de tag \`highlights\`), daaronder elke passage als citaatblok, met je notitie, de pagina en de datum. Hoofdstukken van een Kobo worden koppen. Een bestand \`index.md\` verwijst naar elk boek.

## Stappen

1. Haal het bestand met markeringen van je [Kobo](page:kobo) of [Kindle](page:kindle).
2. Sleep het naar [Markwell](app:) en open **Exporteren**.
3. Kies **Obsidian**. Bepaal of je eigenschappen wilt, de pagina en de datum, en citaatblokken of een opsomming.
4. Download het \`.zip\`-bestand en pak het uit.
5. Zet de map in je vault (kluis), bijvoorbeeld onder de naam \`Highlights\`. Obsidian ziet de notities meteen.

## Maak ze van jezelf

- **Schrijf je eigen gedachten in je eigen notities** en verwijs naar het boek met \`[[Titel van het boek]]\`, in plaats van in de boeknotitie zelf te schrijven. Dan kun je later opnieuw exporteren en de boeknotities vervangen zonder iets van jezelf kwijt te raken.
- **Dataview voor een boekenlijst:** \`TABLE author, highlights FROM #highlights SORT highlights DESC\` geeft een leeslijst, gesorteerd op wat je het meest hebt gemarkeerd.
- **Voor Logseq** kies je bij het exporteren de opsomming.

{{ad}}

## Later bijwerken

Exporteer opnieuw en vervang de map. De bestandsnamen komen van de boektitels, dus je links blijven kloppen.`,
      faq: [
        ["Heb ik een community-plug-in nodig?", "Nee. De export is gewone Markdown met standaardeigenschappen, die Obsidian zo leest."],
        ["Krijg ik dubbele notities als ik opnieuw exporteer?", "Nee. Elk boek krijgt telkens dezelfde bestandsnaam, dus het nieuwe bestand vervangt het oude."],
        ["Werkt het ook met Logseq, Bear of iA Writer?", "Ja, het is gewone Markdown. Kies voor outliners als Logseq de opsomming."],
        ["Zitten boeken die ik er zelf op heb gezet er ook bij?", "Ja. In `KoboReader.sqlite` en `My Clippings.txt` staan de markeringen uit alle boeken op het apparaat."],
      ],
    },

    anki: {
      title: "Van Kindle- en Kobo-markeringen Anki-flashcards maken (gratis)",
      description: "Maak Anki-flashcards van je Kindle- of Kobo-markeringen, en woordkaarten van de woorden die je op je Kindle hebt opgezocht. Gratis, in je browser, importeren in twee klikken.",
      crumb: "Markeringen naar Anki",
      h1: "Zo maak je Anki-flashcards van je Kindle- en Kobo-markeringen",
      lede: "Markeren voelt als leren. Maar je onthoudt wat je moeite doet om terug te halen. Stuur de passages die moeten blijven hangen naar Anki, en laat gespreide herhaling de rest doen.",
      related: ["kobo", "kindle", "notes", "obsidian"],
      body: `{{cta}}

## Wat je krijgt

Een tekstbestand dat Anki rechtstreeks importeert. Op de voorkant van elke kaart staat de passage; op de achterkant je notitie, en daaronder het boek en de auteur. Elke kaart krijgt de boektitel als tag, zodat je ook één boek kunt herhalen.

## Stappen

1. Haal het bestand met markeringen van je [Kobo](page:kobo) of [Kindle](page:kindle) en sleep het naar [Markwell](app:).
2. Loop je boeken door en tik op het hartje bij de passages die je wilt onthouden. Wees streng: van middelmatige kaarten wordt herhalen een corvee.
3. Open **Exporteren**, kies **Alleen favorieten** en dan **Anki**.
4. Kies in Anki op je computer **Bestand → Importeren** en selecteer het bestand. Recente versies (vanaf 2.1.55) lezen de instellingen uit het bestand zelf.
5. Controleer de stapel en klik op **Importeren**.

## Kaarten waar je iets aan hebt

- **Eén idee per kaart.** Knip lange passages op.
- **Liever een vraag.** Pas de kaart in Anki aan zodat de voorkant een vraag stelt, bijvoorbeeld: ‘Wat maken lezen, praten en schrijven volgens Bacon van een mens?’
- **Je eigen notitie is vaak het beste antwoord.** Wat de passage je deed denken, dat wil je terugvinden.
- **Liever weinig goede kaarten dan veel matige.**

{{ad}}

## Woordjes van je Kindle

Lees je in het Engels of in een andere taal, dan houdt je Kindle in Vocabulary Builder al elk woord bij dat je hebt opgezocht, met de zin waarin het stond. Kopieer \`vocab.db\` uit de map \`system/vocabulary\` van de Kindle, sleep het naar Markwell en open **Woordenschat**. In de Anki-export staat op de voorkant de zin met het woord weggelaten; op de achterkant het woord, de woordenboekvorm en het boek. Zo krijg je een woordenlijst met alleen woorden die je echt bent tegengekomen.`,
      faq: [
        ["Welke versie van Anki heb ik nodig?", "Elke recente desktopversie. Vanaf 2.1.55 leest Anki het scheidingsteken, de HTML-instelling en de kolom met tags uit het bestand, dus importeren kost twee klikken."],
        ["Kan ik op mijn telefoon importeren?", "Importeer op je computer en synchroniseer daarna. De kaarten verschijnen dan in AnkiMobile en AnkiDroid."],
        ["Werkt het ook met markeringen van een tolino?", "Ja. De export is hetzelfde, van welke e-reader ze ook komen. De woordkaarten bestaan alleen voor de Kindle."],
        ["Kan ik ook in Markwell zelf herhalen?", "Ja. De app laat je elke dag vijf van je passages zien. Voor gespreide herhaling volgens een schema is Anki beter geschikt: vandaar deze export."],
      ],
    },

    notes: {
      title: "Leesnotities maken: onthoud wat je leest, van Erasmus tot e-reader",
      description: "Waarom je vergeet wat je leest, en wat eraan te doen is: schrijf de passages over die ertoe doen en lees ze terug. Een methode in vier stappen, van Erasmus tot je Kobo of Kindle.",
      crumb: "Leesnotities",
      h1: "Leesnotities: zo onthoud je wat je leest",
      lede: "Een paar maanden na de laatste bladzijde blijft van de meeste boeken alleen het gevoel over dat ze goed waren. Het antwoord daarop is eeuwenoud: schrijf over wat je trof, en lees het af en toe terug. Een e-reader neemt je het saaiste deel uit handen.",
      related: ["kobo", "kindle", "obsidian", "anki", "cards"],
      body: `## Wat leesnotities zijn

Geen boekverslag met een samenvatting en een oordeel, maar een verzameling van de passages zelf: een zin uit een roman, een dichtregel, een argument dat hout snijdt, een definitie. Een dagboek houdt bij wat je meemaakt; leesnotities houden bij wat je trof.

> Wie schrijft, die blijft.
> — Nederlands spreekwoord

De gewoonte is oud. Erasmus van Rotterdam raadde zijn leerlingen in *De copia* (1512) aan om met een schrift naast het boek te lezen, ingedeeld in rubrieken, en daarin over te schrijven wat de moeite waard was. Zelf deed hij niet anders. Zijn *Adagia* begon in 1500 als een verzameling van ruim achthonderd spreekwoorden uit de klassieken en groeide uit tot meer dan vierduizend. Het gebaar is hetzelfde gebleven: aanstrepen, ordenen, teruglezen.

## Waarom overschrijven helpt onthouden

Een zin uit andermans boek naar je eigen notities halen, is drie dingen tegelijk doen.

- **Kiezen.** Beslissen wat je bewaart, is al half begrijpen.
- **Terugvinden.** Een zin die je één keer leest, ben je na een paar weken kwijt. Een zin die je terugleest, wordt deel van hoe je denkt.
- **Verbinden.** Onder één rubriek gaan passages uit verschillende boeken met elkaar in gesprek: de econoom en de romanschrijfster blijken ineens hetzelfde te zeggen. Zo ontstaan de meeste ideeën die origineel lijken.

## Vier stappen

1. **Markeer onder het lezen.** Stop niet om over te schrijven. Markeer en lees door.
2. **Verzamel.** Is het boek uit, breng dan de gemarkeerde passages bij elkaar.
3. **Orden.** Geef elke passage een rubriek: niet het boek waar ze uit komt, maar het onderwerp waar ze over gaat. Hier wordt een stapel citaten materiaal waar je mee kunt werken.
4. **Lees terug.** Lees geregeld een paar bladzijden uit je eigen notities. Dit is de stap die het vaakst wordt overgeslagen, en de stap die het meest oplevert.

{{ad}}

## Met een Kobo of Kindle

Je e-reader heeft de eerste stap al gedaan: elke markering is een aangestreepte passage. Wat ontbreekt, is de rest.

- **Verzamelen:** exporteer je [Kobo-aantekeningen](page:kobo) of [Kindle-markeringen](page:kindle) en sleep het bestand naar [Markwell](app:). Al je boeken verschijnen in leesvolgorde, met je notities erbij.
- **Ordenen:** geef een hartje aan de passages die bij herlezing overeind blijven en stuur ze naar [Obsidian](page:obsidian) of [Notion](page:notion), waar rubrieken en links thuishoren.
- **Teruglezen:** Markwell laat je elke dag vijf van je passages zien, en wat je op deze dag in eerdere jaren markeerde. Voor herhaling volgens een schema stuur je de passages die je wilt onthouden naar [Anki](page:anki).

## Vijf gewoontes die standhouden

- **Markeer zuinig.** Wie alles markeert, markeert niets.
- **Schrijf erbij waarom.** Eén regel over wat de passage je deed denken, is over tien jaar meer waard dan de passage zelf.
- **Weinig en vaak.** Twee minuten per dag is beter dan één middag per jaar.
- **Gebruik ze.** Citeer in wat je zelf schrijft. [Deel een zin](page:cards). Leesnotities zijn gereedschap, geen etalage.
- **Bewaar ze in een vorm die je kunt meenemen.** Tekstbestanden overleven apps. Welk hulpmiddel je ook gebruikt: zorg dat je alles er weer uit kunt halen.

## Papier of scherm?

Allebei. Veel lezers verzamelen op het scherm, omdat dat geen moeite kost, en schrijven de paar regels die er echt toe doen met de hand over: langzaam overschrijven is zelf een manier van lezen. De beste leesnotities zijn de notities die je terugleest.`,
      faq: [
        ["Wat is het verschil met een boekverslag?", "Een boekverslag, zoals je dat voor school schreef, vat één boek samen en geeft er een oordeel over. Leesnotities verzamelen de passages zelf, uit al je boeken door elkaar, meestal geordend op onderwerp. Het een sluit het ander niet uit."],
        ["Hoeveel markeringen is te veel?", "Een vuistregel: weet je niet meer waarom je een passage hebt gemarkeerd, dan was het te veel. Een stuk of tien passages uit een goed boek is ruim voldoende."],
        ["Heb ik er speciale software voor nodig?", "Nee. Een schrift is genoeg. Software helpt bij de twee vervelende klussen: de markeringen van je e-reader halen en oude passages weer onder je ogen brengen."],
        ["Is een markering al een leesnotitie?", "Nog niet helemaal. Markeringen zijn de grondstof. Het worden leesnotities als je kiest, ordent en terugleest."],
      ],
    },

    readwise: {
      title: "Alternatief voor Readwise: gratis, zonder account, zonder cloud",
      description: "Readwise is uitstekend, maar het is een abonnement. Wil je vooral de markeringen van je e-reader doorzoeken, herlezen en exporteren, dan is Markwell gratis en heb je geen account nodig.",
      crumb: "Alternatief voor Readwise",
      h1: "Een gratis alternatief voor Readwise voor de markeringen van je e-reader",
      lede: "Readwise doet heel goed wat het doet, tegen een maandelijks bedrag. Wil je vooral je markeringen van je e-reader halen, ze herlezen en ze naar je notities sturen, dan doet Markwell dat gratis en zonder account.",
      related: ["kobo", "kindle", "notion", "obsidian"],
      body: `{{cta}}

## Een eerlijke vergelijking

| | Markwell | Readwise |
|---|---|---|
| Prijs | Gratis | Abonnement, ongeveer 6 tot 10 Amerikaanse dollar per maand bij jaarbetaling (december 2026) |
| Account | Niet nodig | Verplicht |
| Waar je markeringen staan | In je browser, op je eigen apparaat | Op de servers van Readwise |
| Hoe ze erin komen | Je sleept het bestand van je e-reader erheen | Automatische synchronisatie met veel diensten |
| Bronnen | Kobo, Kindle, tolino, CSV, zelf intypen | Dezelfde en veel meer: webartikelen, PDF’s, podcasts |
| Dagelijks herlezen | Vijf passages per dag in de app | E-mail en app, met gespreide herhaling |
| Export | Bestanden voor Obsidian, Notion en Anki, plus Markdown en CSV | Automatische synchronisatie met Obsidian, Notion en andere |
| Quotekaarten | Ja | Ja |
| Open source | Ja | Nee |

Prijzen veranderen. Kijk voor het actuele tarief op [readwise.io/pricing](https://readwise.io/pricing).

## Wanneer Readwise de betere keuze is

- Je wilt dat alles elke dag vanzelf synchroniseert, zonder dat je eraan hoeft te denken.
- Je markeert ook artikelen, PDF’s, podcasts en allerlei apps, niet alleen e-books.
- Een herhaalmail in je inbox is wat je echt aan het herlezen krijgt.

## Wanneer Markwell de betere keuze is

- Je markeringen komen van een Kobo, Kindle of tolino.
- Je wilt niet elke maand betalen voor een tool die je een paar keer per jaar gebruikt.
- Je wilt niet dat je leesgeschiedenis op andermans servers staat.
- Je wilt eindigen met gewone bestanden die van jou zijn.

{{ad}}

## Geen van beide houdt je vast

Markwell leest het CSV-bestand dat Readwise exporteert, dus je kunt je Readwise-bibliotheek meenemen. En Markwell schrijft een CSV-bestand dat Readwise kan importeren, dus de andere kant op kan ook. Probeer ze allebei, en houd de tool die je echt opent.`,
      faq: [
        ["Is Markwell echt gratis?", "Ja. Er is geen betaalde versie en geen account. Op de handleidingen van deze site kan reclame staan; in de app nooit."],
        ["Kan ik mijn markeringen uit Readwise importeren?", "Ja. Exporteer je markeringen in Readwise als CSV en sleep het bestand naar Markwell."],
        ["Heeft Markwell gespreide herhaling?", "Het laat je elke dag een handvol passages zien, plus de herinneringen van ‘op deze dag’. Voor gespreide herhaling volgens een schema exporteer je je favorieten naar Anki."],
        ["Synchroniseert Markwell automatisch?", "Nee. Je importeert een bestand wanneer je wilt bijwerken. Dat is de keerzijde van geen server en geen account."],
      ],
    },

    desktop: {
      title: "Markwell voor de desktop: maak offline een back-up van je Kobo-markeringen",
      description: "Een gratis opensource-app voor macOS en Windows die een back-up maakt van de markeringen op je Kobo en er een leesbare bibliotheek, Markdown, CSV en Anki-kaarten van maakt. Zonder cloud, zonder account.",
      crumb: "Desktop-app",
      h1: "Markwell voor de desktop",
      lede: "Een kleine app voor macOS en Windows die een back-up maakt van de markeringen op je Kobo en er een bibliotheek van maakt om te lezen, door te bladeren en te bewaren. Alles gebeurt op je eigen computer.",
      shotAlt: "De bibliotheek van de desktop-app: bovenaan een zin om te herlezen, daaronder het zoekveld en je boeken als kaarten",
      related: ["kobo", "obsidian", "anki"],
      body: `{{downloads}}

Open op macOS de schijfkopie en sleep Markwell naar de map Apps (in oudere versies: Programma’s). Pak in Windows het bestand uit en start Markwell. De app opent in je browser. Werk je liever met de opdrachtregel? \`pipx install markwell\` installeert dezelfde app.

{{screenshot}}

## Wat de app doet

- **Veilige back-ups.** Elke back-up is een kopie met datum en tijd, die nooit wordt overschreven. Markwell leest je Kobo alleen en schrijft niets naar het apparaat.
- **Een leesbare bibliotheek.** Eén pagina per boek, in leesvolgorde, met je notities er direct onder. Elke regel is doorzoekbaar.
- **Passages die terugkomen.** Elke dag komt er een passage uit je boeken voorbij, en van elke markering maak je een quotekaart.
- **Vijf exportformaten.** Markdown, JSON, CSV, Anki-kaarten en een afdrukbare bibliotheek in HTML.
- **Je eigen map.** Alles staat in één gewone map. Wil je synchroniseren, zet die map dan in iCloud Drive, Google Drive, Dropbox of OneDrive; Markwell zelf uploadt niets.

## Desktop of web?

Gebruik de [webapp](app:) om je markeringen nu meteen te zien, als ze van een Kindle of tolino komen, of als je op je telefoon zit. Gebruik de desktop-app om door de jaren heen gedateerde back-ups van je Kobo te bewaren, of voor een bibliotheek die je kunt afdrukken.

## Als je computer bij de eerste start aarzelt

Markwell is vrije software, en de downloads zijn niet ondertekend met een betaald certificaat. Je computer vraagt je daarom de eerste keer om bevestiging.

- **macOS:** klik met de rechtermuisknop op Markwell, kies **Open** en daarna nog eens **Open**. Vanaf macOS Sequoia open je Markwell één keer en klik je daarna op **Open toch** in **Systeeminstellingen → Privacy en beveiliging**.
- **Windows:** verschijnt SmartScreen, klik dan op **Meer informatie** en daarna op **Toch uitvoeren**.

## Je kunt de app altijd weer verwijderen

Markwell installeert niets op de achtergrond: geen service, geen account, geen netwerkverbinding. Gooi de app in de prullenmand en er blijft niets van achter. Je bibliotheek staat in een eigen map (standaard \`~/Markwell\`) en blijft gewoon staan.`,
      faq: [
        ["Ondersteunt de desktop-app ook Kindle?", "Nog niet. Gebruik voor markeringen van Kindle en tolino de webapp, die hun bestanden rechtstreeks leest."],
        ["Maakt de app verbinding met internet?", "Nee. De app toont zijn pagina’s alleen aan je eigen computer en maakt geen verbindingen naar buiten."],
        ["Is de app echt gratis?", "Ja, en open source onder de MIT-licentie."],
      ],
    },

    about: {
      kind: "plain",
      title: "Over Markwell",
      description: "Markwell is een gratis opensourcetool voor mensen die markeren onder het lezen. Wie het maakt, waarom het bestaat, hoe het gratis blijft, en het colofon.",
      crumb: "Over Markwell",
      h1: "Over Markwell",
      lede: "Een klein, zorgvuldig gemaakt hulpmiddel voor mensen die lezen met een potlood in de hand.",
      body: `## Waarom Markwell bestaat

Je markeert duizenden passages en ziet ze daarna nooit meer terug. Ze liggen te slapen op een apparaat, in een bestand met een vreemde naam, in een formaat dat nooit bedoeld was om te lezen. Markwell is er om ze je terug te geven: allemaal, doorzoekbaar, elke dag een paar, in de vorm waarin jij ze wilt bewaren.

Daaronder ligt één koppig idee: wat jij leest, gaat alleen jou aan. Daarom werkt de app zonder account, en verlaat het bestand dat je erheen sleept je apparaat nooit.

## Wie het maakt

Markwell wordt ontwikkeld en onderhouden door Eric Tu. Het is een project van [WiseMeld Technologies](wisemeld:), een studio die onderzoekt hoe werk in de praktijk echt verloopt en daar precieze systemen van maakt, met een duidelijk doel. Het motto: *Driven by Human. AI in the Loop.* Markwell past die aanpak toe op iets kleins en persoonlijks: lezen.

## Hoe het gratis blijft

De app is gratis en [open source](repo:), onder de MIT-licentie. Op de handleidingen van deze site kan reclame staan, waarmee de hosting en de tijd worden betaald. De app zelf toont geen reclame en laadt niets van derden. Heb je iets aan Markwell, dan kun je de maker ook [op een koffie trakteren](https://ko-fi.com/erictu).

## Contact

Een bug gevonden, of heb je een e-reader waarvan Markwell de markeringen nog niet kan lezen? [Maak een issue aan op GitHub](https://github.com/ceparadise168/markwell/issues) of mail naar hi@markwell.page.

## Colofon

{{operator}}`,
    },

    privacy: {
      kind: "plain",
      title: "Privacy: wat Markwell van je weet, en wat niet",
      description: "Je markeringen worden in je browser gelezen en nooit geüpload. Wat er op je apparaat wordt bewaard, wat de site telt, en hoe het met reclame zit.",
      crumb: "Privacy",
      h1: "Privacy",
      lede: "Kort gezegd: je markeringen verlaten je apparaat nooit, en wij weten niet wie je bent.",
      body: `## Verwerkingsverantwoordelijke

{{operator}}

## De app

- De app op markwell.page/app/ leest je bestanden **in je browser**. Ze worden niet geüpload. Er is geen account, en er staat geen kopie van je imports op een server.
- De pagina van de app laadt **geen code van derden**: geen bezoekersstatistieken, geen reclame, geen lettertypen van andere sites.
- Je bibliotheek wordt bewaard in de opslag van je browser (IndexedDB), op je eigen apparaat, en je voorkeuren (taal, weergave, instellingen voor kaarten en export, datum van de laatste back-up) in de lokale opslag. Met **Instellingen → Alles verwijderen** wis je alles, net als wanneer je in je browser de gegevens van de site wist.

## De website

- **Hosting.** De site wordt geleverd door Cloudflare. Zoals elke hostingpartij verwerkt Cloudflare je IP-adres en gegevens over je browser om de pagina’s af te leveren en de dienst te beveiligen. Dat gebeurt op grond van ons gerechtvaardigd belang bij een veilige, bereikbare site (artikel 6, lid 1, onder f, AVG).
- **Bezoekersstatistieken.** De handleidingen tellen bezoeken met Cloudflare Web Analytics. Die dienst plaatst geen cookies en volgt je niet van site naar site. Wij zien totalen: hoe vaak een pagina is bezocht, uit welke landen en met welk soort browser. Dat gebeurt op grond van ons gerechtvaardigd belang om te weten welke handleidingen nuttig zijn (artikel 6, lid 1, onder f, AVG).
- **Doorgifte buiten de Europese Unie.** Cloudflare is een Amerikaans bedrijf en kan gegevens in de Verenigde Staten verwerken. Het geeft aan zich daarvoor te baseren op het EU-VS-kader voor gegevensbescherming (Data Privacy Framework) en op modelcontractbepalingen.

{{ads}}

## Links naar andere sites

De pagina’s op deze site verwijzen naar Kobo, Amazon, GitHub, Ko-fi, WiseMeld en andere. Zodra je een link volgt, geldt het privacybeleid van die site.

## Je rechten

De AVG geeft je recht op inzage, rectificatie, wissing, beperking, bezwaar en overdraagbaarheid, en het recht om een klacht in te dienen bij een toezichthouder: in Nederland de Autoriteit Persoonsgegevens, in België de Gegevensbeschermingsautoriteit. Omdat Markwell je bibliotheek op je eigen apparaat laat en geen accounts bijhoudt, hebben wij alleen geen profiel van je dat we kunnen tonen, corrigeren of verwijderen. Heb je toch een vraag over je gegevens, mail ons dan.

Deze pagina is bijgewerkt in december 2026.`,
      adsOff: `## Reclame

Markwell toont op dit moment geen reclame. Als er ooit advertenties op de handleidingen komen, staat dat eerst op deze pagina, en de app blijft er vrij van.`,
      adsOn: `## Reclame

Op sommige handleidingen (nooit in de app) staan advertenties van Google AdSense. Google en zijn partners gebruiken cookies of vergelijkbare kenmerken om advertenties te tonen en te meten en, als je daarmee instemt, om ze te personaliseren. In de Europese Economische Ruimte, het Verenigd Koninkrijk en Zwitserland wordt eerst om je keuze gevraagd (artikel 6, lid 1, onder a, AVG); die kun je altijd aanpassen via ‘Privacy- en cookie-instellingen’ onderaan deze pagina’s. Google legt uit [hoe het gegevens gebruikt van sites die zijn diensten gebruiken](https://policies.google.com/technologies/partner-sites), en het personaliseren van advertenties regel je in de [advertentie-instellingen van Google](https://adssettings.google.com/).

Pagina’s met advertenties openen je bestand nooit. Je kiest het op de startpagina of in de app, en daar draait geen advertentiecode.`,
    },
  },
};
