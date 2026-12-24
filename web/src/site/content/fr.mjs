/* Markwell site — Français.
   Écrit pour des lectrices et lecteurs francophones, pas traduit ligne à ligne :
   vouvoiement, Kobo présenté comme la liseuse de la Fnac qu’elle est souvent
   ici, mention honnête des liseuses Vivlio et PocketBook (pas encore prises en
   charge), page sur les cartes de citation qui rappelle le droit de courte
   citation, carnet de lecture qui part de Montaigne, mentions légales sur la
   page « À propos ».

   Les textes sont saisis avec des espaces ordinaires ; `typo()` pose les
   espaces insécables de la typographie française (avant ; : ! ? et dans les
   guillemets) au chargement. */

import { typo } from "../../app/locales/fr.js";
import { mapStrings } from "../strings.mjs";

export default mapStrings({
  locale: "fr",
  order: ["kindle", "kobo"],
  share: ["whatsapp", "facebook", "x", "email"],

  ui: {
    tagline: "Pour que vos lectures restent.",
    navLabel: "Site",
    skip: "Aller au contenu",
    nav: { kindle: "Kindle", kobo: "Kobo", tolino: "tolino", cards: "Cartes de citation", notes: "Carnet de lecture", app: "Ouvrir l’appli" },
    foot: {
      tools: "Outils", guides: "Guides", about: "À propos", languages: "Langues",
      app: "L’application", desktop: "Application de bureau pour Kobo", kindle: "Exporter ses surlignements Kindle", kobo: "Exporter ses annotations Kobo",
      tolino: "Exporter ses notes tolino", readwise: "Alternative à Readwise", aboutLink: "À propos et mentions légales", privacy: "Confidentialité",
      source: "Code source", support: "Offrir un café", made: "Conçu par", rights: "L’application est gratuite et open source (MIT).",
    },
    updated: "Mis à jour le", minutes: "{n} min de lecture", toc: "Sur cette page", related: "À lire ensuite", ad: "Publicité",
    faq: "Questions fréquentes",
    consent: "Confidentialité et cookies",
    needsJs: "L’éditeur de cartes fonctionne dans votre navigateur et a besoin de JavaScript.",
    cta: {
      title: "Vous avez déjà le fichier ?",
      body: "Déposez-le ici et retrouvez chaque surlignement en quelques secondes.",
      bodyOpen: "Ouvrez l’appli, déposez-y le fichier et retrouvez chaque surlignement en quelques secondes.",
      drop: "Déposez ici votre fichier de surlignements", choose: "Choisir un fichier", sample: "Voir une bibliothèque d’exemple",
      open: "Ouvrir l’appli", returning: "Ouvrir ma bibliothèque",
      privacy: "Lu dans votre navigateur. Jamais envoyé. Sans compte.",
    },
    share: { label: "Partager cette page", native: "Partager", copy: "Copier le lien", copied: "Lien copié", email: "E-mail" },
    langHint: "Lire cette page en français",
    madeby: {
      kicker: "Qui fait Markwell",
      body: "Markwell est un projet de WiseMeld Technologies. WiseMeld étudie la façon dont le travail se fait réellement et en tire des outils précis, pensés pour un usage clair.",
      cta: "Découvrir WiseMeld",
    },
    download: { mac: "Télécharger pour macOS", windows: "Télécharger pour Windows", all: "Tous les téléchargements" },
    notFound: { title: "Cette page s’est égarée", body: "L’adresse a peut-être changé, ou la page n’a jamais existé. Vos surlignements vont bien : ils n’ont jamais quitté votre appareil.", home: "Retour à l’accueil" },
  },

  pages: {
    home: {
      title: "Markwell : vos surlignements Kindle et Kobo, enfin utiles",
      description: "Déposez le fichier de surlignements de votre Kindle ou de votre Kobo et retrouvez chaque passage en quelques secondes : recherche, relecture, cartes de citation, export vers Obsidian, Notion et Anki. Gratuit.",
      eyebrow: "Pour qui lit un crayon à la main",
      h1: "Tout ce que vous avez surligné, au même endroit",
      lede: "Déposez le fichier de surlignements de votre Kindle ou de votre Kobo. En quelques secondes, vous retrouvez chaque passage que vous avez marqué, prêt à être recherché, relu, partagé en carte de citation ou envoyé vers Obsidian, Notion et Anki.",
      demo: { eyebrow: "Un passage que vous avez surligné", when: "Il y a 3 ans, jour pour jour" },
      featuresTitle: "Ce qui se passe quand vous déposez le fichier",
      features: [
        { title: "Vous voyez tout", body: "Des années de surlignements, tous livres confondus, dans l’ordre de vos lectures, vos notes à côté. Un seul champ de recherche parcourt chaque passage, chaque note, chaque titre et chaque auteur." },
        { title: "Vous retrouvez vos passages", body: "Chaque jour, Markwell vous rend un passage que vous avez marqué et vous montre ce que vous surligniez ce même jour, les années précédentes. Cinq par jour suffisent pour que les lectures restent." },
        { title: "Vous partagez les meilleurs", body: "N’importe quel passage devient une carte de citation : carrée, portrait, story ou paysage, avec des lignes équilibrées et la source bien indiquée. [Essayer l’éditeur de cartes](page:cards)." },
        { title: "Vous les emportez partout", body: "Export vers [Obsidian](page:obsidian), [Notion](page:notion), [Anki](page:anki), en Markdown, en CSV ou pour Readwise. Vos surlignements n’ont jamais eu vocation à rester prisonniers d’un appareil." },
      ],
      sources: {
        title: "Compatible avec la liseuse que vous avez",
        lede: "Ni extension, ni connexion à votre compte Amazon, Fnac ou Kobo. Markwell lit le fichier que votre liseuse tient déjà à jour.",
        items: {
          kindle: { title: "Kindle", body: "`My Clippings.txt` en USB, le carnet de notes que votre Kindle vous envoie par e-mail, ou l’export de l’application Kindle. Dans toutes les langues de menu, doublons fusionnés.", link: "Exporter ses surlignements Kindle" },
          kobo: { title: "Kobo", body: "`KoboReader.sqlite`, lu en toute sécurité dans votre navigateur, que votre Kobo vienne de la Fnac ou d’ailleurs. Y compris les livres ajoutés par vos soins, que l’export officiel de Kobo laisse de côté.", link: "Exporter ses annotations Kobo" },
          tolino: { title: "tolino", body: "`notes.txt` depuis l’appareil, avec notes et numéros de page.", link: "Exporter ses notes tolino" },
          other: { title: "Tout le reste", body: "Un fichier CSV venu de Readwise ou de votre propre tableur. Ou une phrase d’un livre papier, saisie à la main. Les liseuses Vivlio et PocketBook ne sont pas encore prises en charge.", link: "" },
        },
      },
      personasTitle: "Conçu pour votre façon de lire",
      personas: [
        { title: "Si vous lisez pour retenir", body: "Chaque jour une poignée de vos propres passages, les souvenirs de « ce jour-là », et des cartes Anki pour ce que vous tenez vraiment à garder." },
        { title: "Si vous pensez en notes", body: "Une note Markdown propre par livre pour Obsidian ou Logseq, ou un tableau pour Notion. Chapitres, dates et notes personnelles compris." },
        { title: "Si vous collectionnez les phrases", body: "Des favoris, une recherche instantanée, et de la place pour les citations recopiées de vos livres papier. Un [carnet de lecture](page:notes) qui se remplit tout seul." },
        { title: "Si vous partagez vos lectures", body: "Des cartes de citation qui créditent l’auteur et le livre, aux formats des fils, des stories et des diapositives. Chaque passage se copie avec sa source en un geste." },
      ],
      privacy: {
        title: "Vos lectures ne regardent que vous",
        body: `Markwell fonctionne entièrement dans votre navigateur. Le fichier que vous déposez est lu sur votre propre appareil : il n’est pas envoyé, il n’y a pas de compte, et la page de l’application ne charge aucun code tiers, pas même une mesure d’audience.

Vous n’êtes pas obligé de nous croire sur parole. L’application est [open source](repo:), et l’onglet Réseau de votre navigateur vous montrera que rien ne sort. Plus de détails sur la page [Confidentialité](page:privacy).`,
      },
      faq: [
        ["Markwell est-il gratuit ?", "Oui. L’application est gratuite et open source, sans compte ni formule payante. Les pages de guides de ce site peuvent afficher de la publicité pour financer l’hébergement ; l’application, jamais."],
        ["Où mes surlignements sont-ils stockés ?", "Dans l’espace de stockage de votre navigateur, sur votre appareil. Rien n’est envoyé à un serveur. Comme un navigateur peut effacer les données des sites, Markwell vous rappelle de télécharger un fichier de sauvegarde, que vous pouvez restaurer ici ou dans un autre navigateur."],
        ["Avec quels appareils cela fonctionne-t-il ?", "Les liseuses Kindle et les applications Kindle, les liseuses Kobo et les liseuses tolino. Markwell lit aussi les fichiers CSV (dont un export Readwise) et vous laisse ajouter des citations à la main."],
        ["Et ma liseuse Vivlio ou PocketBook ?", "Elles ne sont pas encore prises en charge. En attendant, vous pouvez saisir à la main les passages auxquels vous tenez, ou importer un fichier CSV."],
        ["Les livres qui ne viennent ni d’Amazon ni de Kobo sont-ils inclus ?", "Oui. `My Clippings.txt` et `KoboReader.sqlite` enregistrent les surlignements de tous les livres présents sur l’appareil, y compris les EPUB et les documents que vous y avez copiés vous-même."],
        ["Est-ce sans risque de déposer KoboReader.sqlite sur un site web ?", "Le fichier est ouvert dans la mémoire de votre navigateur et seulement lu. Il n’est jamais modifié ni envoyé, et l’original sur votre Kobo n’est pas touché."],
        ["Puis-je l’utiliser sur un téléphone ?", "Oui. Les cartes de citation et la relecture fonctionnent bien sur téléphone. Pour importer, il faut que le fichier de surlignements soit sur le téléphone : l’e-mail du carnet de notes envoyé par un Kindle est le moyen le plus simple."],
      ],
      closing: {
        title: "Essayez avec vos propres surlignements",
        body: "Cela prend moins de temps que de relire cette phrase.",
        desktop: "Vous préférez une application hors ligne pour sauvegarder régulièrement votre Kobo ? Il existe [Markwell pour ordinateur](page:desktop).",
      },
    },

    kindle: {
      title: "Exporter ses surlignements Kindle : toutes les méthodes qui marchent",
      description: "Récupérez vos surlignements et vos notes Kindle : My Clippings.txt, l’export par e-mail et l’application Kindle, pas à pas. Avec un outil gratuit qui lit les trois.",
      crumb: "Exporter ses surlignements Kindle",
      h1: "Comment exporter vos surlignements et vos notes Kindle",
      lede: "Amazon propose trois façons de sortir ses surlignements d’un Kindle, et aucune n’est évidente. Voici chacune d’elles, ce qu’elle contient et là où elle s’arrête.",
      related: ["kobo", "obsidian", "notion", "anki", "readwise"],
      body: `{{cta}}

## En bref

- **Tout, tous livres confondus :** copiez \`My Clippings.txt\` depuis le Kindle en USB. Le fichier inclut les livres qui ne viennent pas d’Amazon.
- **Sans câble :** demandez au Kindle de vous envoyer par e-mail le carnet de notes d’un livre. Un livre à la fois.
- **Sans liseuse Kindle :** exportez le carnet de notes depuis l’application Kindle sur téléphone, tablette ou ordinateur.

Quel que soit le fichier obtenu, déposez-le dans [Markwell](app:) pour le lire, y faire des recherches et l’exporter.

## Méthode 1 : My Clippings.txt, en USB

Chaque liseuse Kindle tient à jour un simple fichier texte avec tout ce que vous surlignez, annotez ou marquez d’un signet, dans tous les livres, y compris les documents que vous avez ajoutés vous-même.

1. Branchez le Kindle à votre ordinateur avec un câble USB qui transporte les données (certains câbles ne font que charger).
2. Ouvrez le Kindle dans l’Explorateur de fichiers ou le Finder, puis le dossier \`documents\`.
3. Copiez \`My Clippings.txt\` sur votre ordinateur. Copiez-le plutôt que de le déplacer : le Kindle continue d’écrire dans ce fichier. Selon la langue de l’appareil, son nom peut être traduit.
4. Déposez la copie dans [Markwell](app:).

!! **Sur Mac avec un Kindle récent.** Les modèles sortis depuis 2024 (Kindle, Paperwhite, Colorsoft, Scribe) se connectent comme des appareils multimédias et n’apparaissent pas dans le Finder. Installez l’application gratuite Send to Kindle d’Amazon et ouvrez **Tools → USB File Manager**, ou utilisez OpenMTP, un logiciel libre. Sous Windows, ils s’affichent comme d’habitude dans l’Explorateur.

### Les défauts du fichier, et ce que Markwell en fait

- **Il ne fait que grossir.** Allongez un surlignement et les deux versions restent ; supprimez-en un et il y figure toujours. Markwell fusionne les versions qui se chevauchent et garde la plus récente.
- **Les notes sont rangées à part de leur passage.** Markwell replace chaque note sous la ligne à laquelle elle se rapporte.
- **Sa formulation suit la langue des menus du Kindle.** Beaucoup d’outils ne comprennent donc que la forme anglaise. Markwell lit la française comme toutes les autres.
- **Les éditeurs plafonnent ce qui peut être exporté.** Au-delà, le Kindle écrit une mention à la place de votre texte. Markwell signale ces entrées, pour que vous sachiez pourquoi un passage manque.

## Méthode 2 : le Kindle vous écrit

1. Ouvrez le livre sur votre Kindle et touchez le haut de l’écran.
2. Ouvrez le carnet de notes du livre (l’icône de page).
3. Touchez l’icône de partage, puis confirmez l’envoi.
4. Amazon envoie un e-mail à l’adresse de votre compte, avec les notes en pièces jointes, au format PDF et CSV.
5. Déposez la pièce jointe \`.csv\` dans [Markwell](app:).

Ni câble ni ordinateur : c’est la voie la plus simple sur téléphone. En contrepartie, il faut recommencer pour chaque livre.

## Méthode 3 : l’application Kindle

1. Ouvrez le livre dans l’application Kindle (iPhone, iPad, Android, Mac ou PC), puis son carnet de notes.
2. Touchez l’icône de partage et choisissez d’exporter le carnet. Si l’application demande un style de citation, n’en choisissez aucun.
3. Envoyez ou enregistrez le fichier \`.html\` ainsi créé.
4. Déposez ce fichier dans [Markwell](app:).

{{ad}}

## Et lire.amazon.fr/notebook ?

Le carnet en ligne d’Amazon affiche les surlignements des livres achetés chez Amazon. Il n’a pas de bouton d’export et ignore les documents que vous avez ajoutés vous-même. C’est pratique pour vérifier que la synchronisation fonctionne ; pour récupérer vos surlignements, passez par l’une des trois méthodes ci-dessus.

## La limite d’export, expliquée

Les éditeurs décident de la part d’un livre qui peut être copiée, souvent autour d’un dixième du texte. Jusque-là, tout s’exporte normalement. Au-delà, le surlignement reste visible sur votre Kindle, mais le fichier exporté ne contient qu’une mention ou un passage raccourci. Ni Amazon ni aucun outil ne peut restituer ce texte ; ce que vous pouvez faire, c’est surligner la phrase qui compte plutôt que la page entière.

## Les mots que vous avez cherchés

Si vous lisez dans une autre langue, votre Kindle retient aussi chaque mot que vous avez cherché dans le dictionnaire et la phrase où il figurait. Le fichier s’appelle \`vocab.db\`, dans le dossier \`system/vocabulary\`. Déposez-le dans Markwell pour transformer ces mots en [cartes Anki](page:anki), chacune avec sa phrase.

## Et ensuite ?

- [Obsidian](page:obsidian) : une note Markdown par livre.
- [Notion](page:notion) : une base de données, une ligne par surlignement.
- [Anki](page:anki) : des cartes mémoire pour les passages à retenir.
- [Cartes de citation](page:cards) : une image pour les phrases à partager.`,
      faq: [
        ["Où se trouve My Clippings.txt sur un Kindle ?", "Dans le dossier `documents`, à la racine du stockage du Kindle. Il apparaît dès votre premier surlignement. Selon la langue de l’appareil, son nom peut être traduit."],
        ["Les livres qui ne viennent pas d’Amazon sont-ils inclus ?", "Oui. Le fichier enregistre les surlignements de tout ce qui se trouve sur l’appareil, y compris les EPUB, les PDF et les documents envoyés avec Send to Kindle. Le carnet en ligne d’Amazon, lui, ne les montre pas."],
        ["Pourquoi certains surlignements manquent-ils ou sont-ils coupés ?", "C’est la limite d’export fixée par l’éditeur. Une fois que vous avez surligné davantage que ce que l’éditeur autorise à exporter, le Kindle n’écrit plus le texte complet dans le fichier."],
        ["Peut-on exporter ses surlignements Kindle sans ordinateur ?", "Oui. Demandez au Kindle d’envoyer le carnet par e-mail (méthode 2), ouvrez markwell.page sur votre téléphone et choisissez le fichier CSV joint."],
        ["Les surlignements des livres empruntés avec l’Abonnement Kindle survivent-ils au retour ?", "Dans `My Clippings.txt`, oui. Le fichier n’est jamais raccourci : les surlignements y restent après le retour d’un livre emprunté."],
        ["Mon fichier est-il envoyé quelque part ?", "Non. Markwell lit le fichier dans votre navigateur. Rien n’est envoyé à un serveur et il n’y a pas de compte."],
      ],
    },

    kobo: {
      title: "Exporter ses annotations Kobo : 3 méthodes qui marchent",
      description: "Exportez les surlignements et les notes d’une liseuse Kobo, livres ajoutés par vos soins compris : KoboReader.sqlite, l’export officiel de Kobo et une option cachée de la liseuse.",
      crumb: "Exporter ses annotations Kobo",
      h1: "Comment exporter vos annotations et surlignements Kobo",
      lede: "Une Kobo conserve tous vos surlignements dans une base de données, sur la liseuse. Elle se lit en quelques secondes, y compris pour les livres qui ne viennent ni de Kobo ni de la Fnac, que l’export officiel laisse de côté.",
      related: ["kindle", "obsidian", "notion", "anki", "desktop"],
      body: `{{cta}}

## En bref

- **Tous les livres, y compris ceux que vous avez ajoutés :** copiez \`KoboReader.sqlite\` depuis la liseuse et déposez-le dans [Markwell](app:).
- **Livres de la boutique Kobo uniquement :** utilisez l’export des annotations sur kobo.com.
- **Un livre, directement sur la liseuse :** activez une option cachée pour obtenir un fichier texte.

## Méthode 1 : KoboReader.sqlite (recommandée)

1. Branchez la Kobo à votre ordinateur en USB et touchez **Connecter** sur son écran.
2. Ouvrez le lecteur \`KOBOeReader\`.
3. Affichez les fichiers cachés. Sur Mac, appuyez sur **⌘ + Maj + .** dans le Finder. Sous Windows, choisissez **Affichage → Afficher → Éléments masqués**.
4. Ouvrez le dossier \`.kobo\` et repérez \`KoboReader.sqlite\`.
5. Déposez-le dans [Markwell](app:).

Vous obtenez chaque surlignement et chaque note de chaque livre présent sur la liseuse, dans l’ordre de lecture, regroupés par chapitre, avec leurs dates.

!! Le fichier est ouvert dans la mémoire de votre navigateur et seulement lu. Il n’est jamais modifié ni envoyé. En revanche, ne le modifiez pas et ne le supprimez pas sur la liseuse : c’est toute la base de données de la bibliothèque de votre Kobo.

## Méthode 2 : l’export officiel de Kobo

1. Connectez-vous sur kobo.com et ouvrez **Mes livres**.
2. Ouvrez le menu d’actions à côté d’un livre et choisissez d’exporter les annotations (« Export annotations » en anglais).
3. Choisissez un format et téléchargez le fichier.

Pas besoin de câble, mais il y a des limites : seulement les livres achetés chez Kobo ou lus avec Kobo Plus, un livre à la fois, pas chez tous les éditeurs, et sans les annotations manuscrites. Le fichier exporté est conservé 30 jours.

## Méthode 3 : l’option cachée d’export

1. Branchez la Kobo et ouvrez \`.kobo/Kobo/Kobo eReader.conf\` dans un éditeur de texte brut.
2. Repérez la ligne \`[FeatureSettings]\` ; si elle n’existe pas, ajoutez-la à la fin. En dessous, ajoutez la ligne \`ExportHighlights=true\`.
3. Enregistrez, éjectez la Kobo, puis faites un appui long sur un livre de votre bibliothèque et choisissez la nouvelle entrée d’export des surlignements (« Export highlights » en anglais).

La Kobo écrit un fichier texte pour ce seul livre. C’est un réglage non officiel, qui peut disparaître lors d’une mise à jour, et le fichier ne contient ni dates ni chapitres.

{{ad}}

## Quelle méthode choisir ?

| | KoboReader.sqlite + Markwell | Export sur kobo.com | Option cachée |
|---|---|---|---|
| Livres ajoutés par vos soins | Oui | Non | Oui |
| Tous les livres d’un coup | Oui | Non | Non |
| Notes, dates, chapitres | Oui | En partie | Texte et notes |
| Câble nécessaire | Oui | Non | Une fois, pour l’activer |

## Et ensuite ?

- [Obsidian](page:obsidian) : une note Markdown par livre, les chapitres en titres.
- [Notion](page:notion) : une base de données, une ligne par surlignement.
- [Anki](page:anki) : des cartes mémoire pour les passages à retenir.
- [Cartes de citation](page:cards) : une image pour les phrases à partager.

Envie de sauvegardes qui se font toutes seules ? [Markwell pour ordinateur](page:desktop) enregistre une copie de vos surlignements chaque fois que vous branchez votre Kobo.`,
      faq: [
        ["Où se trouve KoboReader.sqlite ?", "Dans le dossier caché `.kobo`, à la racine du stockage de la Kobo. Si vous ne voyez pas ce dossier, affichez d’abord les fichiers cachés."],
        ["Est-ce sans risque d’ouvrir KoboReader.sqlite sur un site web ?", "Markwell ouvre une copie du fichier dans la mémoire de votre navigateur, avec SQLite compilé en WebAssembly. Il se contente de lire. Rien n’est envoyé et le fichier sur votre Kobo n’est pas touché."],
        ["Cela fonctionne-t-il avec les EPUB ajoutés à la main et les livres empruntés en bibliothèque ?", "Oui. La base contient les surlignements de tous les EPUB et KEPUB présents sur la liseuse, d’où qu’ils viennent. L’écriture manuscrite et les marques au stylet sont enregistrées comme des dessins, pas comme du texte, et ne sont pas incluses."],
        ["Et les surlignements faits dans l’application Kobo ?", "Les surlignements des livres achetés chez Kobo se synchronisent avec votre liseuse. Une fois qu’ils y sont, la méthode 1 les inclut."],
        ["Cela modifie-t-il quoi que ce soit sur ma Kobo ?", "Non. Markwell n’écrit jamais sur l’appareil ni dans le fichier."],
      ],
    },

    cards: {
      kind: "cards",
      title: "Créer une image de citation : mettez une phrase de livre en valeur, gratuitement",
      description: "Transformez n’importe quelle phrase en une belle image de citation : carré, portrait, story ou paysage. Une vraie typographie, guillemets français compris. Sans inscription.",
      crumb: "Créer une image de citation",
      h1: "Créer une image de citation",
      lede: "Saisissez ou collez une phrase, choisissez un style et téléchargez une image au format de l’endroit où vous la partagerez. Elle est dessinée sur votre appareil ; rien n’est envoyé.",
      related: ["kindle", "kobo", "notes"],
      body: `## Ce qui fait une carte qu’on a envie de partager

- **Faites court.** Une phrase de moins d’une quarantaine de mots se lit d’un coup d’œil. Les passages plus longs sont réduits pour tenir, et perdent leur force.
- **Citez la source.** Indiquez l’auteur et le livre. Markwell compose la mention sous la citation, le titre en italique.
- **Choisissez le format selon le lieu.** Carré et 4:5 pour les fils, 9:16 pour les stories, 16:9 pour les diapositives et les aperçus de liens.
- **Laissez la parole aux mots.** Un fond calme garde le regard sur la phrase.

## Une typographie qui suit la langue

La plupart des générateurs de citations coupent les lignes là où la place vient à manquer. Markwell équilibre les lignes pour qu’aucun mot ne reste seul sur la dernière, et prend pour ornement le guillemet français plutôt que l’anglais. Les citations chinoises et japonaises peuvent aussi être composées à la verticale, avec la ponctuation là où un livre la placerait.

## Directement depuis votre liseuse

Si la phrase est l’une de celles que vous avez surlignées, inutile de la retaper. Importez vos surlignements [Kindle](page:kindle) ou [Kobo](page:kobo) dans [l’application](app:) et faites une carte de n’importe lequel en un geste.

## A-t-on le droit de partager une citation de livre ?

Les courtes citations accompagnées de leur source sont monnaie courante en ligne. En droit français, l’exception de courte citation (article L. 122-5 du Code de la propriété intellectuelle) suppose toutefois que la citation soit brève, que l’auteur et la source soient indiqués, et qu’elle s’insère dans un propos qui la justifie : critique, pédagogique ou d’information. Vous êtes tranquille avec les œuvres du domaine public (en règle générale, 70 ans après la mort de l’auteur) et en ajoutant quelques mots de votre cru à ce que vous citez. Ceci n’est pas un conseil juridique. Les exemples proposés ici viennent d’œuvres du domaine public.`,
      faq: [
        ["Y a-t-il un filigrane ?", "Une petite mention markwell.page est activée par défaut ; une case à décocher la retire. L’outil est gratuit dans les deux cas."],
        ["Quel format choisir pour Instagram ?", "Portrait 4:5 (1080 × 1350) pour le fil, Story 9:16 (1080 × 1920) pour les stories et les reels."],
        ["Puis-je utiliser ma propre photo en fond ?", "Oui. La photo est traitée sur votre appareil et n’est pas envoyée."],
        ["Pourquoi la carte est-elle un peu différente sur un autre appareil ?", "Les cartes sont dessinées avec les polices déjà présentes sur votre appareil, ce qui évite tout téléchargement. Un téléphone et un ordinateur peuvent choisir des caractères différents."],
      ],
    },

    notion: {
      title: "Importer ses surlignements Kindle dans Notion : gratuit, sans abonnement",
      description: "Placez vos surlignements Kindle ou Kobo dans une base de données Notion sans service de synchronisation payant : exportez un CSV avec Markwell et importez-le en une minute.",
      crumb: "Surlignements vers Notion",
      h1: "Comment importer vos surlignements Kindle et Kobo dans Notion",
      lede: "Pas besoin d’un service de synchronisation payant pour garder vos surlignements dans Notion. Exportez-les sous forme de tableau, importez le fichier, et vous voilà avec une base de données que vous pouvez filtrer par livre.",
      related: ["kindle", "kobo", "obsidian", "readwise"],
      body: `{{cta}}

## Ce que vous obtenez

Une base de données Notion avec une ligne par surlignement : le passage, le livre, l’auteur, votre note, la date, la page ou l’emplacement, et l’indication des favoris.

## Étapes

1. Récupérez le fichier de surlignements de votre [Kindle](page:kindle) ou de votre [Kobo](page:kobo).
2. Déposez-le dans [Markwell](app:) et ouvrez **Exporter**.
3. Choisissez **Notion** et téléchargez le fichier CSV.
4. Dans Notion, choisissez **Importer** dans la barre latérale, puis **CSV**, et sélectionnez le fichier.
5. Notion crée une base de données. Passez la colonne **Book** au type « Sélection » et **Date** au type « Date » : vous pouvez alors regrouper, trier et filtrer.

## Des vues qui valent la peine

- **Par livre :** une liste ou un tableau kanban regroupé selon la colonne Book.
- **Les meilleurs passages :** un filtre où Favorite vaut « Yes ».
- **Cette année :** un filtre sur Date, du plus récent au plus ancien.

{{ad}}

## Ajouter de nouveaux surlignements plus tard

Ouvrez le menu de la base de données et choisissez **Fusionner avec un CSV** (« Merge with CSV » en anglais) pour ajouter les lignes d’un export plus récent. Notion ne retire pas les doublons lors d’une fusion : n’exportez donc que les nouveaux livres (à choisir sous **Livres choisis** dans Markwell), ou remplacez la base par un import tout neuf.

## Gratuit, ou automatique ?

Des services comme Readwise synchronisent tout seuls vers Notion, moyennant un abonnement mensuel. La méthode ci-dessus est gratuite et prend environ deux minutes par import. Si vous importez quelques fois par an, le calcul est vite fait. Voici [une comparaison honnête](page:readwise).`,
      faq: [
        ["Cela fonctionne-t-il avec les surlignements Kobo et tolino ?", "Oui. Les étapes sont les mêmes, quelle que soit la liseuse d’où viennent les surlignements."],
        ["Faut-il une formule Notion payante ?", "Non. L’import CSV fait partie de la formule gratuite."],
        ["Pourquoi le passage est-il dans la première colonne ?", "Notion fait de la première colonne le titre de chaque ligne, et le passage lui-même est le titre le plus utile."],
        ["Markwell peut-il synchroniser automatiquement avec Notion ?", "Non. Markwell n’a pas de serveur et ne se connecte jamais à vos comptes. C’est ce qui lui permet de rester privé et gratuit."],
      ],
    },

    obsidian: {
      title: "Importer ses surlignements Kindle dans Obsidian : une note par livre, gratuitement",
      description: "Transformez vos surlignements Kindle ou Kobo en notes Markdown propres pour Obsidian : une note par livre, avec propriétés, chapitres et notes personnelles. Sans plugin.",
      crumb: "Surlignements vers Obsidian",
      h1: "Comment importer vos surlignements Kindle et Kobo dans Obsidian",
      lede: "Une note Markdown par livre, avec des propriétés qu’Obsidian comprend, sans plugin ni compte entre les deux.",
      related: ["kindle", "kobo", "notion", "notes"],
      body: `{{cta}}

## Ce que vous obtenez

Un dossier de fichiers Markdown ordinaires. Chaque livre devient une note : en tête, les propriétés (titre, auteur, nombre de surlignements, source, date d’export et l’étiquette \`highlights\`), puis chaque passage en bloc de citation, avec votre note, la page et la date. Les chapitres d’une Kobo deviennent des titres. Un fichier \`index.md\` renvoie vers chaque livre.

## Étapes

1. Récupérez le fichier de surlignements de votre [Kindle](page:kindle) ou de votre [Kobo](page:kobo).
2. Déposez-le dans [Markwell](app:) et ouvrez **Exporter**.
3. Choisissez **Obsidian**. Décidez si vous voulez les propriétés, la page et la date, et des blocs de citation ou une liste à puces.
4. Téléchargez le fichier \`.zip\` et décompressez-le.
5. Placez le dossier dans votre coffre, sous le nom \`Highlights\` par exemple. Obsidian reconnaît les notes aussitôt.

## Pour qu’elles deviennent les vôtres

- **Écrivez vos idées dans vos propres notes** et renvoyez au livre avec \`[[Titre du livre]]\`, plutôt que d’écrire dans la note du livre. Vous pourrez ainsi réexporter plus tard et remplacer les notes de livres sans rien perdre de ce qui est à vous.
- **Dataview pour une liste de livres :** \`TABLE author, highlights FROM #highlights SORT highlights DESC\` donne une liste de lectures triée selon ce que vous avez le plus surligné.
- **Pour Logseq,** choisissez la liste à puces au moment de l’export.

{{ad}}

## Mettre à jour plus tard

Exportez de nouveau et remplacez le dossier. Les noms de fichiers viennent des titres des livres : vos liens restent valables.`,
      faq: [
        ["Faut-il un plugin communautaire ?", "Non. L’export est du Markdown ordinaire avec des propriétés standard, qu’Obsidian lit tel quel."],
        ["Un nouvel export crée-t-il des notes en double ?", "Non. Chaque livre reçoit toujours le même nom de fichier : le nouveau fichier remplace l’ancien."],
        ["Cela fonctionne-t-il avec Logseq, Bear ou iA Writer ?", "Oui, c’est du Markdown ordinaire. Pour les outils en plan comme Logseq, choisissez la liste à puces."],
        ["Les livres ajoutés par mes soins sont-ils inclus ?", "Oui. `My Clippings.txt` et `KoboReader.sqlite` contiennent les surlignements de tous les livres présents sur l’appareil."],
      ],
    },

    anki: {
      title: "Transformer ses surlignements Kindle en cartes Anki (gratuit)",
      description: "Faites de vos surlignements Kindle ou Kobo des cartes Anki, et des mots cherchés sur votre Kindle des cartes de vocabulaire. Gratuit, dans le navigateur, import en deux clics.",
      crumb: "Surlignements vers Anki",
      h1: "Comment transformer vos surlignements Kindle et Kobo en cartes Anki",
      lede: "Surligner donne l’impression d’apprendre. Mais on retient ce qu’on s’efforce de se rappeler. Envoyez dans Anki les passages qui doivent rester, et laissez la répétition espacée faire le reste.",
      related: ["kindle", "kobo", "notes", "obsidian"],
      body: `{{cta}}

## Ce que vous obtenez

Un fichier texte qu’Anki importe directement. Au recto de chaque carte, le passage ; au verso, votre note, puis le livre et l’auteur. Chaque carte porte le titre du livre en étiquette : vous pouvez donc réviser un seul livre.

## Étapes

1. Récupérez le fichier de surlignements de votre [Kindle](page:kindle) ou de votre [Kobo](page:kobo) et déposez-le dans [Markwell](app:).
2. Parcourez vos livres et touchez le cœur des passages que vous voulez retenir. Soyez sévère : les cartes médiocres deviennent une corvée.
3. Ouvrez **Exporter**, choisissez **Favoris seulement**, puis **Anki**.
4. Dans Anki, sur ordinateur, choisissez **Fichier → Importer** et sélectionnez le fichier. Les versions récentes (à partir de la 2.1.55) lisent les réglages dans le fichier.
5. Vérifiez le paquet et cliquez sur **Importer**.

## Des cartes qui servent

- **Une idée par carte.** Découpez les longs passages.
- **Préférez une question.** Modifiez la carte dans Anki pour que le recto pose une question, par exemple : « Selon Bacon, que font de nous la lecture, la conversation et l’écriture ? »
- **Votre propre note est souvent la meilleure réponse.** C’est ce que le passage vous a fait penser que vous voulez retrouver.
- **Peu de bonnes cartes valent mieux que beaucoup de moyennes.**

{{ad}}

## Du vocabulaire depuis votre Kindle

Si vous lisez en anglais ou dans une autre langue, votre Kindle garde déjà trace, dans le Vocabulaire interactif, de chaque mot que vous avez cherché et de la phrase où il figurait. Copiez \`vocab.db\` depuis le dossier \`system/vocabulary\` du Kindle, déposez-le dans Markwell et ouvrez **Vocabulaire**. Dans l’export Anki, le recto montre la phrase avec le mot masqué ; le verso donne le mot, sa forme de dictionnaire et le livre. Un carnet de vocabulaire fait uniquement des mots que vous avez réellement rencontrés.`,
      faq: [
        ["Quelle version d’Anki faut-il ?", "N’importe quelle version récente pour ordinateur. À partir de la 2.1.55, Anki lit dans le fichier le séparateur, le réglage HTML et la colonne des étiquettes : l’import tient en deux clics."],
        ["Peut-on importer depuis un téléphone ?", "Importez sur ordinateur, puis synchronisez. Les cartes apparaîtront dans AnkiMobile et AnkiDroid."],
        ["Cela fonctionne-t-il avec les surlignements Kobo et tolino ?", "Oui. L’export est le même, quelle que soit la liseuse. Les cartes de vocabulaire, elles, n’existent que pour le Kindle."],
        ["Markwell peut-il faire réviser lui-même ?", "Oui. L’application vous montre cinq de vos passages chaque jour. Pour une répétition espacée planifiée, Anki est l’outil le plus adapté : d’où cet export."],
      ],
    },

    notes: {
      title: "Fiches de lecture : comment garder trace de ce qu’on lit, de Montaigne à la liseuse",
      description: "Pourquoi on oublie ses lectures, et comment y remédier : recopier les passages qui comptent, puis les relire. Une méthode en quatre étapes, de Montaigne aux surlignements Kindle et Kobo.",
      crumb: "Carnet de lecture",
      h1: "Fiches et carnet de lecture : garder trace de ce qu’on lit",
      lede: "Quelques mois après la dernière page, il ne reste de la plupart des livres que l’impression qu’ils étaient bons. La réponse est ancienne : recopier ce qui vous a arrêté, et y revenir de temps en temps. Une liseuse vous épargne la partie la plus fastidieuse.",
      related: ["kindle", "kobo", "obsidian", "anki", "cards"],
      body: `## Ce qu’est un carnet de lecture

Il ne s’agit pas ici de la fiche de lecture scolaire, avec son résumé et son avis, mais du recueil de passages recopiés : une phrase de roman, un vers, un argument qui porte, une définition. Un journal consigne ce qui vous arrive ; un carnet de lecture consigne ce qui vous a arrêté.

> Les abeilles pillotent deçà delà les fleurs, mais elles en font après le miel, qui est tout leur ; ce n’est plus thym ni marjolaine.
> — Montaigne, Essais, I, 26

La pratique est ancienne. Montaigne avait fait peindre des sentences grecques et latines sur les poutres de sa « librairie », et les *Essais* sont nourris des passages qu’il relevait chez les Anciens. Les écoliers de la Renaissance tenaient des cahiers de « lieux communs », où chaque extrait était rangé sous une rubrique. Le geste n’a pas changé : relever, classer, relire.

## Pourquoi recopier fait retenir

Faire passer une phrase du livre d’un autre dans votre carnet, c’est faire trois choses.

- **Choisir.** Décider de ce qu’on garde, c’est déjà comprendre à moitié.
- **Retrouver.** Une phrase lue une fois est oubliée en quelques semaines. Une phrase relue finit par faire partie de votre façon de penser.
- **Rapprocher.** Rangés sous une même rubrique, des passages de livres différents se mettent à dialoguer : l’économiste et la romancière disent soudain la même chose. La plupart des idées qui paraissent originales naissent ainsi.

## Quatre étapes

1. **Marquer en lisant.** Ne vous arrêtez pas pour recopier. Surlignez et continuez.
2. **Rassembler.** Le livre fini, réunissez les passages marqués au même endroit.
3. **Classer.** Donnez une rubrique à chaque passage : non pas le livre d’où il vient, mais ce dont il parle. C’est là qu’un tas de citations devient un matériau de travail.
4. **Relire.** Lisez régulièrement quelques pages de votre propre carnet. C’est l’étape qu’on saute le plus souvent, et celle qui rapporte le plus.

{{ad}}

## Avec un Kindle ou une Kobo

Votre liseuse a déjà fait la première étape : chaque surlignement est un passage marqué. Il manque la suite.

- **Rassembler :** exportez vos [surlignements Kindle](page:kindle) ou vos [annotations Kobo](page:kobo) et déposez le fichier dans [Markwell](app:). Tous vos livres apparaissent dans l’ordre de lecture, avec vos notes.
- **Classer :** donnez un cœur aux passages qui tiennent encore à la relecture, puis envoyez-les vers [Obsidian](page:obsidian) ou [Notion](page:notion), où rubriques et liens sont chez eux.
- **Relire :** Markwell vous montre cinq de vos passages par jour, et ce que vous surligniez ce même jour les années précédentes. Pour une révision planifiée, envoyez les passages à retenir vers [Anki](page:anki).

## Cinq habitudes qui tiennent

- **Surlignez avec parcimonie.** Tout surligner, c’est ne rien surligner.
- **Notez pourquoi.** Une ligne sur ce que le passage vous a fait penser vaudra, dans dix ans, plus que le passage lui-même.
- **Peu et souvent.** Deux minutes par jour valent mieux qu’un après-midi par an.
- **Servez-vous-en.** Citez dans vos propres textes. [Partagez une phrase](page:cards). Un carnet de lecture est un outil, pas une vitrine.
- **Gardez-le sous une forme que vous pouvez emporter.** Les fichiers texte survivent aux applications. Quel que soit votre outil, assurez-vous de pouvoir tout en ressortir.

## Papier ou écran ?

Les deux. Beaucoup rassemblent à l’écran, parce que cela ne coûte aucun effort, et recopient à la main les quelques lignes qui comptent vraiment : recopier lentement est en soi une manière de lire. Le meilleur carnet de lecture est celui que vous relisez.`,
      faq: [
        ["Quelle différence entre une fiche de lecture et un carnet de lecture ?", "La fiche de lecture, telle qu’on la pratique à l’école, résume un livre et en donne une appréciation. Le carnet de lecture rassemble les passages eux-mêmes, tous livres confondus, le plus souvent classés par thème. L’un n’empêche pas l’autre."],
        ["Combien de surlignements, c’est trop ?", "En pratique : si vous ne savez plus dire pourquoi vous avez surligné un passage, c’était trop. Une douzaine de passages dans un bon livre suffit largement."],
        ["Faut-il un logiciel particulier ?", "Non. Un cahier suffit. Un logiciel aide pour les deux tâches ingrates : sortir les surlignements de la liseuse et remettre les anciens passages sous vos yeux."],
        ["Un surlignement, est-ce déjà une note de lecture ?", "Pas tout à fait. Les surlignements sont la matière première. Ils deviennent des notes de lecture quand vous choisissez, classez et relisez."],
      ],
    },

    readwise: {
      title: "Alternative à Readwise : gratuite, sans compte, sans cloud",
      description: "Readwise est excellent, mais c’est un abonnement. Si vous voulez surtout rechercher, relire et exporter les surlignements de votre liseuse, Markwell est gratuit et ne demande aucun compte.",
      crumb: "Alternative à Readwise",
      h1: "Une alternative gratuite à Readwise pour les surlignements de liseuse",
      lede: "Readwise fait très bien ce qu’il fait, moyennant un abonnement mensuel. Si vous voulez avant tout sortir vos surlignements de votre liseuse, les relire et les envoyer dans vos notes, Markwell s’en charge gratuitement et sans compte.",
      related: ["kindle", "kobo", "notion", "obsidian"],
      body: `{{cta}}

## Une comparaison honnête

| | Markwell | Readwise |
|---|---|---|
| Prix | Gratuit | Abonnement, environ 6 à 10 dollars américains par mois en paiement annuel (décembre 2026) |
| Compte | Aucun | Obligatoire |
| Où sont vos surlignements | Dans votre navigateur, sur votre appareil | Sur les serveurs de Readwise |
| Comment ils arrivent | Vous déposez le fichier de votre liseuse | Synchronisation automatique depuis de nombreux services |
| Sources | Kindle, Kobo, tolino, CSV, saisie à la main | Les mêmes et bien d’autres : articles web, PDF, podcasts |
| Relecture quotidienne | Cinq passages par jour dans l’application | E-mail et application, avec répétition espacée |
| Export | Fichiers pour Obsidian, Notion et Anki, plus Markdown et CSV | Synchronisation automatique vers Obsidian, Notion et d’autres |
| Cartes de citation | Oui | Oui |
| Open source | Oui | Non |

Les prix changent. Vérifiez le tarif en vigueur sur [readwise.io/pricing](https://readwise.io/pricing).

## Quand Readwise est le meilleur choix

- Vous voulez que tout se synchronise chaque jour sans y penser.
- Vous surlignez aussi des articles, des PDF, des podcasts et de nombreuses applications, pas seulement des livres numériques.
- C’est un e-mail de révision dans votre boîte de réception qui vous fait réellement relire.

## Quand Markwell est le meilleur choix

- Vos surlignements viennent d’un Kindle, d’une Kobo ou d’une tolino.
- Vous n’avez pas envie de payer chaque mois pour un outil qui sert quelques fois par an.
- Vous ne voulez pas que votre historique de lecture soit sur les serveurs de quelqu’un d’autre.
- Vous voulez finir avec des fichiers ordinaires, qui vous appartiennent.

{{ad}}

## Aucun des deux ne vous enferme

Markwell lit le fichier CSV que Readwise exporte : vous pouvez donc apporter votre bibliothèque Readwise. Et Markwell écrit un CSV que Readwise sait importer : l’inverse est possible aussi. Essayez les deux, et gardez celui que vous ouvrez vraiment.`,
      faq: [
        ["Markwell est-il vraiment gratuit ?", "Oui. Il n’y a ni formule payante ni compte. Les pages de guides de ce site peuvent afficher de la publicité ; l’application, jamais."],
        ["Puis-je importer mes surlignements Readwise ?", "Oui. Exportez vos surlignements depuis Readwise au format CSV et déposez le fichier dans Markwell."],
        ["Markwell propose-t-il la répétition espacée ?", "Il vous montre chaque jour une poignée de passages et les souvenirs de « ce jour-là ». Pour une répétition espacée planifiée, exportez vos favoris vers Anki."],
        ["Markwell synchronise-t-il automatiquement ?", "Non. Vous importez un fichier quand vous voulez mettre à jour. C’est la contrepartie de l’absence de serveur et de compte."],
      ],
    },

    desktop: {
      title: "Markwell pour ordinateur : sauvegardez les surlignements de votre Kobo hors ligne",
      description: "Une application gratuite et open source pour macOS et Windows qui sauvegarde les surlignements de votre Kobo et en fait une bibliothèque lisible, du Markdown, du CSV et des cartes Anki. Sans cloud, sans compte.",
      crumb: "Application de bureau",
      h1: "Markwell pour ordinateur",
      lede: "Une petite application pour macOS et Windows qui sauvegarde les surlignements de votre Kobo et en fait une bibliothèque à lire, à parcourir et à garder. Tout se passe sur votre propre ordinateur.",
      shotAlt: "La bibliothèque de l’application de bureau : en haut, une phrase à relire, puis la recherche et vos livres sous forme de cartes",
      related: ["kobo", "obsidian", "anki"],
      body: `{{downloads}}

Sous macOS, ouvrez l’image disque et glissez Markwell dans le dossier Applications. Sous Windows, décompressez le fichier et lancez Markwell. L’application s’ouvre dans votre navigateur. Vous préférez la ligne de commande ? \`pipx install markwell\` installe la même application.

{{screenshot}}

## Ce qu’elle fait

- **Des sauvegardes sûres.** Chaque sauvegarde est une copie horodatée, jamais écrasée. Markwell se contente de lire votre Kobo et n’écrit rien sur l’appareil.
- **Une bibliothèque lisible.** Une page par livre, dans l’ordre de lecture, les notes juste en dessous. Chaque ligne se retrouve par la recherche.
- **Des passages qui reviennent.** Chaque jour, un passage de vos lectures revient, et n’importe quel surlignement devient une carte de citation.
- **Cinq formats d’export.** Markdown, JSON, CSV, cartes Anki et une bibliothèque HTML imprimable.
- **Votre dossier.** Tout tient dans un dossier ordinaire. Pour synchroniser, placez-le dans iCloud Drive, Google Drive, Dropbox ou OneDrive ; Markwell, lui, n’envoie rien.

## Ordinateur ou web ?

Utilisez l’[application web](app:) pour voir vos surlignements tout de suite, s’ils viennent d’un Kindle ou d’une tolino, ou si vous êtes sur téléphone. Utilisez l’application de bureau pour conserver des sauvegardes datées de votre Kobo au fil des années, ou pour obtenir une bibliothèque imprimable.

## Si votre ordinateur hésite au premier lancement

Markwell est un logiciel libre, et les téléchargements ne portent pas de certificat de signature de code. Le système vous demande donc une confirmation, la première fois.

- **macOS :** faites un clic droit sur Markwell, choisissez **Ouvrir**, puis de nouveau **Ouvrir**. À partir de macOS Sequoia, ouvrez Markwell une fois, puis cliquez sur **Ouvrir quand même** dans **Réglages Système → Confidentialité et sécurité**.
- **Windows :** si SmartScreen apparaît, cliquez sur **Informations complémentaires**, puis sur **Exécuter quand même**.

## Vous pouvez la supprimer quand vous voulez

Markwell n’installe rien en arrière-plan : ni service, ni compte, ni connexion réseau. Mettez l’application à la corbeille et il n’en reste rien. Votre bibliothèque se trouve dans son propre dossier (par défaut \`~/Markwell\`) et reste où elle est.`,
      faq: [
        ["L’application de bureau prend-elle en charge le Kindle ?", "Pas encore. Pour les surlignements Kindle et tolino, utilisez l’application web, qui lit directement leurs fichiers."],
        ["Se connecte-t-elle à Internet ?", "Non. Elle ne sert ses pages qu’à votre propre ordinateur et n’établit aucune connexion vers l’extérieur."],
        ["Est-elle vraiment gratuite ?", "Oui, et open source sous licence MIT."],
      ],
    },

    about: {
      kind: "plain",
      title: "À propos de Markwell et mentions légales",
      description: "Markwell est un outil gratuit et open source pour celles et ceux qui surlignent en lisant. Qui le fait, pourquoi il existe, comment il reste gratuit, et les mentions légales.",
      crumb: "À propos",
      h1: "À propos de Markwell",
      lede: "Un petit outil soigné pour celles et ceux qui lisent un crayon à la main.",
      body: `## Pourquoi Markwell existe

On surligne des milliers de passages, puis on ne les revoit jamais. Les surlignements dorment dans un appareil, dans un fichier au nom étrange, dans un format que personne n’était censé lire. Markwell existe pour vous les rendre : tous, consultables, quelques-uns chaque jour, sous la forme où vous voulez les garder.

Il repose sur une idée têtue : ce que vous lisez ne regarde que vous. L’application fonctionne donc sans compte, et le fichier que vous lui confiez ne quitte jamais votre appareil.

## Qui le fait

Markwell est développé et maintenu par Eric Tu. C’est un projet de [WiseMeld Technologies](wisemeld:), un studio qui étudie la façon dont le travail se fait réellement, puis en tire des systèmes précis, pensés pour un usage clair. Sa devise : *Driven by Human. AI in the Loop.* Markwell applique cette démarche à quelque chose de petit et de personnel : la lecture.

## Comment il reste gratuit

L’application est gratuite et [open source](repo:), sous licence MIT. Les pages de guides de ce site peuvent afficher de la publicité, qui paie l’hébergement et le temps passé. L’application elle-même n’affiche aucune publicité et ne charge rien de tiers. Si Markwell vous est utile, vous pouvez aussi [offrir un café à son auteur](https://ko-fi.com/erictu).

## Nous écrire

Un bug, ou une liseuse dont Markwell ne sait pas encore lire les surlignements ? [Ouvrez un ticket sur GitHub](https://github.com/ceparadise168/markwell/issues), ou écrivez à hi@markwell.page.

## Mentions légales

Éditeur du site :

{{operator}}

Hébergeur : Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis.`,
    },

    privacy: {
      kind: "plain",
      title: "Confidentialité : ce que Markwell sait de vous, et ce qu’il ignore",
      description: "Vos surlignements sont lus dans votre navigateur et jamais envoyés. Ce qui est stocké sur votre appareil, ce que le site compte, et la façon dont la publicité est gérée.",
      crumb: "Confidentialité",
      h1: "Confidentialité",
      lede: "En bref : vos surlignements ne quittent jamais votre appareil, et nous ne savons pas qui vous êtes.",
      body: `## Responsable du traitement

{{operator}}

## L’application

- L’application, à l’adresse markwell.page/app/, lit vos fichiers **dans votre navigateur**. Ils ne sont pas envoyés. Il n’y a pas de compte, ni de copie de vos imports sur un serveur.
- La page de l’application ne charge **aucun code tiers** : ni mesure d’audience, ni publicité, ni polices venues d’autres sites.
- Votre bibliothèque est conservée dans l’espace de stockage de votre navigateur (IndexedDB), sur votre appareil, et vos préférences (langue, apparence, réglages des cartes et de l’export, date de la dernière sauvegarde) dans le stockage local. **Paramètres → Tout supprimer** efface l’ensemble, tout comme l’effacement des données du site dans votre navigateur.

## Le site web

- **Hébergement.** Le site est servi par Cloudflare. Comme tout hébergeur, Cloudflare traite votre adresse IP et des informations sur votre navigateur pour délivrer les pages et protéger le service. Ce traitement repose sur notre intérêt légitime à proposer un site sûr et accessible (article 6, paragraphe 1, point f, du RGPD).
- **Mesure d’audience.** Les pages de guides comptent les visites avec Cloudflare Web Analytics. Ce service ne dépose aucun cookie et ne vous suit pas d’un site à l’autre. Nous voyons des totaux : combien de visites pour une page, depuis quels pays et avec quels types de navigateur. Ce traitement repose sur notre intérêt légitime à savoir quels guides sont utiles (article 6, paragraphe 1, point f, du RGPD).
- **Transferts hors de l’Union européenne.** Cloudflare est une société établie aux États-Unis et peut y traiter des données. Elle indique s’appuyer pour ces transferts sur le cadre de protection des données UE–États-Unis et sur des clauses contractuelles types.

{{ads}}

## Liens vers d’autres sites

Les pages de ce site renvoient vers Amazon, Kobo, GitHub, Ko-fi, WiseMeld et d’autres. Leurs propres politiques de confidentialité s’appliquent dès que vous suivez un lien.

## Vos droits

Le RGPD vous donne un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité, ainsi que le droit d’introduire une réclamation auprès d’une autorité de contrôle, en France la CNIL. Comme Markwell laisse votre bibliothèque sur votre appareil et ne tient aucun compte à votre nom, nous n’avons toutefois aucun profil à vous montrer, à corriger ou à supprimer. Si vous avez malgré tout une question sur vos données, écrivez-nous.

Cette page a été mise à jour en décembre 2026.`,
      adsOff: `## Publicité

Markwell n’affiche actuellement aucune publicité. Si des pages de guides en affichent un jour, cette page le dira d’abord, et l’application en restera exempte.`,
      adsOn: `## Publicité

Certaines pages de guides (jamais l’application) affichent des annonces diffusées par Google AdSense. Google et ses partenaires utilisent des cookies ou des identifiants similaires pour diffuser et mesurer les annonces et, si vous l’acceptez, pour les personnaliser. Dans l’Espace économique européen, au Royaume-Uni et en Suisse, votre choix vous est demandé au préalable (article 6, paragraphe 1, point a, du RGPD), et vous pouvez le modifier à tout moment sous « Confidentialité et cookies », au bas de ces pages. Google explique [comment il utilise les informations provenant des sites qui recourent à ses services](https://policies.google.com/technologies/partner-sites), et la personnalisation des annonces se règle dans les [paramètres des annonces de Google](https://adssettings.google.com/).

Les pages qui affichent des annonces n’ouvrent jamais votre fichier. Vous le choisissez sur la page d’accueil ou dans l’application, où aucun code publicitaire ne s’exécute.`,
    },
  },
}, typo);
