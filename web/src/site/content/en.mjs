/* Markwell site — English. The reference locale: every other language file
   has the same pages and keys, but is written for its own readers, not
   translated line by line. */

import { typo } from "../../app/locales/en.js";
import { mapStrings } from "../strings.mjs";

export default mapStrings({
  locale: "en",
  order: ["kindle", "kobo"],          // which e-readers lead in this market
  share: ["x", "facebook", "whatsapp", "email"],

  ui: {
    tagline: "Mark well what you read.",
    navLabel: "Site",
    skip: "Skip to content",
    nav: { kindle: "Kindle", kobo: "Kobo", cards: "Quote cards", notes: "Commonplace book", app: "Open the app" },
    foot: {
      tools: "Tools", guides: "Guides", about: "About", languages: "Languages",
      app: "Highlights app", desktop: "Desktop app for Kobo", kindle: "Export Kindle highlights", kobo: "Export Kobo highlights",
      readwise: "Readwise alternative", aboutLink: "About Markwell", privacy: "Privacy",
      source: "Source code", support: "Buy me a coffee", made: "Made by {name}", rights: "The app is free and open source (MIT).",
    },
    updated: "Updated", minutes: "{n} min read", toc: "On this page", related: "Keep reading", ad: "Advertisement",
    faq: "Questions readers ask",
    consent: "Privacy and cookie settings",
    needsJs: "The card maker runs in your browser and needs JavaScript.",
    cta: {
      title: "Have the file already?",
      body: "Drop it here and see every highlight in a few seconds.",
      bodyOpen: "Open the app and drop it in. Every highlight appears in a few seconds.",
      drop: "Drop your highlights file here", choose: "Choose a file", sample: "See a sample library",
      open: "Open the app", returning: "Open my library",
      privacy: "Read in your browser. Never uploaded. No account.",
    },
    share: { label: "Share this page", native: "Share", copy: "Copy link", copied: "Link copied", email: "E-mail" },
    langHint: "Read this page in English",
    download: { mac: "Download for macOS", windows: "Download for Windows", all: "All downloads" },
    feedback: {
      nav: "Feedback & wishes",
      ask: "Help make Markwell better: what is missing, or unclear?", askLink: "Tell the maker",
      direct: "Or write to", copy: "Copy address", copied: "Address copied",
      wish: { button: "Wish for a feature", subject: "Feature wish", body: "What I'd like to be able to do:\n\n\nHow I manage it today:\n\n\nMy e-reader or app:\n" },
      report: { button: "Send feedback", subject: "Feedback", body: "What happened, or what I think:\n\n\nThe page or step I was on:\n\n\nMy e-reader, and my phone or computer and browser:\n" },
    },
    notFound: { title: "This page has wandered off", body: "The address may have changed, or the page never existed. Your highlights are fine; they never left your device.", home: "Back to the start" },
  },

  pages: {
    home: {
      title: "Markwell: Kindle, Kobo & tolino highlights, finally useful",
      description: "Drop your Kindle, Kobo or tolino highlights file and see every passage in seconds. Search, review, make quote cards, export to Obsidian, Notion and Anki. Free.",
      eyebrow: "For people who read with a highlighter",
      h1: "Every line you've highlighted, in one place",
      lede: "Drop the highlights file from your Kindle, Kobo or tolino. In seconds you see every passage you ever marked, ready to search, to meet again, to share as a quote card, or to send to Obsidian, Notion and Anki.",
      demo: { eyebrow: "A line you marked", when: "3 years ago today" },
      featuresTitle: "What happens after you drop the file",
      features: [
        { title: "You see all of it", body: "Years of highlights from every book, in the order you read them, with your notes beside them. One search box covers every line, note, title and author." },
        { title: "You meet your lines again", body: "Each day Markwell hands back one line you marked, and shows what you highlighted on this day in earlier years. Five a day is enough to make reading stay." },
        { title: "You share the good ones", body: "Any line becomes a quote card: square, portrait, story or wide, in type that suits its language. [Try the card maker](page:cards)." },
        { title: "You take them anywhere", body: "Export to [Obsidian](page:obsidian), [Notion](page:notion), [Anki](page:anki), Markdown, CSV or Readwise. Your highlights were never meant to be stuck on one device." },
      ],
      sources: {
        title: "Works with the e-reader you have",
        lede: "No plug-in and no login to your Amazon or Kobo account. Markwell reads the file your device already keeps.",
        items: {
          kindle: { title: "Kindle", body: "`My Clippings.txt` over USB, the notebook your Kindle e-mails you, or the Kindle app's export. Any menu language, with duplicates merged.", link: "How to export Kindle highlights" },
          kobo: { title: "Kobo", body: "`KoboReader.sqlite`, read safely in your browser. Includes the sideloaded books that Kobo's own export leaves out.", link: "How to export Kobo highlights" },
          other: { title: "Anything else", body: "A CSV from Readwise or your own spreadsheet. Or type in a line from a paper book by hand.", link: "" },
        },
      },
      personasTitle: "Made for the way you read",
      personas: [
        { title: "If you read to remember", body: "A daily handful of your own lines, “on this day” memories, and Anki flashcards for what you really want to keep." },
        { title: "If you think in notes", body: "One clean Markdown note per book for Obsidian or Logseq, or a table for Notion. Chapters, dates and your own notes included." },
        { title: "If you collect lines", body: "Favorites, instant search, and room for quotes typed in by hand from paper books. A [commonplace book](page:notes) that fills itself." },
        { title: "If you share what you read", body: "Quote cards with proper credit to author and book, sized for feeds, stories and slides. Copy any line with its source in one tap." },
      ],
      privacy: {
        title: "Your reading is nobody's business",
        body: `Markwell runs entirely in your browser. The file you drop is read on your own device: it is not uploaded, there is no account, and the app page loads no third-party code at all, not even analytics.

You don't have to take that on trust. The app is [open source](repo:), and your browser's network panel will show you that nothing leaves. More in the [privacy notes](page:privacy).`,
      },
      faq: [
        ["Is Markwell free?", "Yes. The app is free and open source, with no account and no paid tier. Guide pages on this site may carry advertising to pay for hosting; the app itself never does."],
        ["Where are my highlights stored?", "In your browser's own storage on your device. Nothing is sent to a server. Because browsers can clear site data, Markwell reminds you to download a backup file, which you can restore here or in any other browser."],
        ["Which devices does it work with?", "Kindle e-readers and Kindle apps, Kobo e-readers and tolino e-readers. It also reads CSV files (including a Readwise export) and lets you add quotes by hand."],
        ["Does it include books I didn't buy from Amazon or Kobo?", "Yes. `My Clippings.txt` and `KoboReader.sqlite` record highlights from every book on the device, including EPUBs and documents you loaded yourself."],
        ["Is it safe to drop KoboReader.sqlite into a website?", "The file is opened in your browser's memory and only read. It is never changed and never uploaded, and the copy on your Kobo is not touched."],
        ["Can I use it on a phone?", "Yes. Quote cards and review work well on a phone. To import, you need the highlights file on the phone: the notebook e-mail from a Kindle is the easiest way."],
      ],
      closing: {
        title: "Try it with your own highlights",
        body: "It takes less time than reading this sentence twice.",
        desktop: "Prefer an offline app for scheduled Kobo backups? There is [Markwell for desktop](page:desktop).",
      },
    },

    kindle: {
      title: "Export Kindle Highlights & Notes: Every Method That Works",
      description: "Get your Kindle highlights out: My Clippings.txt, the e-mail export and the Kindle app, step by step, plus a free tool that reads them all.",
      crumb: "Export Kindle highlights",
      h1: "How to export your Kindle highlights and notes",
      lede: "Amazon gives you three ways to get highlights off a Kindle, and none of them is obvious. Here is each one, what it includes, and where it falls short.",
      related: ["kobo", "obsidian", "notion", "anki", "readwise"],
      body: `{{cta}}

## The short version

- **Everything, from every book:** copy \`My Clippings.txt\` from the Kindle over USB. It includes books you didn't buy from Amazon.
- **No cable:** have the Kindle e-mail a book's notebook to you. One book at a time.
- **No Kindle device:** export the notebook from the Kindle app on a phone, tablet or computer.

Whichever file you end up with, drop it into [Markwell](app:) to read, search and export it.

## Method 1: My Clippings.txt, over USB

Every Kindle e-reader keeps one plain text file with everything you highlight, note or bookmark, in every book, including documents you put on the device yourself.

1. Connect the Kindle to your computer with a USB cable that carries data (some charging cables don't).
2. Open the Kindle in File Explorer or Finder and go to the \`documents\` folder.
3. Copy \`My Clippings.txt\` to your computer. Copy it rather than move it: the Kindle keeps adding to that file.
4. Drop the copy into [Markwell](app:).

!! **On a Mac with a recent Kindle.** Models released from 2024 on (Kindle, Paperwhite, Colorsoft, Scribe) connect as media devices and don't appear in Finder. Install Amazon's free Send to Kindle app and open **Tools → USB File Manager**, or use the open-source OpenMTP. On Windows they show up in File Explorer as usual.

### What the file gets wrong, and what Markwell does about it

- **It only ever grows.** Lengthen a highlight and both versions stay in the file; delete one and it is still there. Markwell merges overlapping versions and keeps the latest.
- **Notes are stored apart from their passage.** Markwell puts each note back under the line it belongs to.
- **Its wording follows the Kindle's menu language**, so many tools only read the English form. Markwell reads them all.
- **Publishers cap how much can be exported.** Past the cap, Kindle writes a placeholder instead of your text. Markwell flags these, so you know why a passage is missing.

## Method 2: let the Kindle e-mail you

1. Open the book on your Kindle and tap near the top of the screen.
2. Open the book's notebook (the page icon).
3. Tap **Share**, then **Send**.
4. Amazon e-mails the address on your account, with the notes attached as a PDF and a CSV file.
5. Drop the \`.csv\` attachment into [Markwell](app:).

It needs no cable and no computer, which makes it the easy route on a phone. The cost is that you repeat it for each book.

## Method 3: the Kindle app

1. Open the book in the Kindle app (iPhone, iPad, Android, Mac or PC) and open its notebook.
2. Tap the share icon and choose to export the notebook. If the app asks for a citation style, pick **None**.
3. Send or save the \`.html\` file it creates.
4. Drop that file into [Markwell](app:).

{{ad}}

## What about read.amazon.com/notebook?

Amazon's web notebook shows the highlights from books you bought from Amazon. It has no export button, and it leaves out documents you added yourself. It is handy for checking that syncing works; for getting your highlights out, use one of the three methods above.

## The clipping limit, explained

Publishers decide how much of a book may be copied out, often around a tenth of the text. Up to that point everything exports normally. Beyond it, the highlight still shows on your Kindle, but the exported file carries a placeholder or a shortened passage. Neither Amazon nor any tool can restore that text; what you can do is highlight the sentence that matters instead of the whole page.

## Words you looked up

If you read in a second language, your Kindle also remembers every word you looked up and the sentence it appeared in. The file is \`vocab.db\`, in the \`system/vocabulary\` folder. Drop it into Markwell to turn those words into [Anki flashcards](page:anki), each with its sentence.

## Where to take them next

- [Obsidian](page:obsidian): one Markdown note per book.
- [Notion](page:notion): a database with one row per highlight.
- [Anki](page:anki): flashcards for the passages worth remembering.
- [Quote cards](page:cards): an image for the lines worth sharing.`,
      faq: [
        ["Where is My Clippings.txt on a Kindle?", "In the `documents` folder at the top level of the Kindle's storage. It appears after you make your first highlight."],
        ["Does it include books I didn't buy from Amazon?", "Yes. `My Clippings.txt` records highlights from everything on the device, including EPUBs, PDFs and documents sent with Send to Kindle. Amazon's cloud notebook does not."],
        ["Why are some highlights missing or cut short?", "That is the publisher's clipping limit. Once you have highlighted more of a book than the publisher allows to be exported, Kindle stops writing the full text to the file."],
        ["Can I export Kindle highlights without a computer?", "Yes. Have the Kindle e-mail the notebook (Method 2), open markwell.page on your phone and choose the attached CSV file."],
        ["Do highlights from library or Kindle Unlimited books survive the return?", "In `My Clippings.txt`, yes. The file is never trimmed, so highlights stay in it after a borrowed book has gone back."],
        ["Is my file uploaded anywhere?", "No. Markwell reads the file inside your browser. Nothing is sent to a server and there is no account."],
      ],
    },

    kobo: {
      title: "Export Kobo Highlights & Annotations: 3 Ways That Work",
      description: "Export highlights and notes from a Kobo e-reader, sideloaded books included: KoboReader.sqlite, Kobo's own export, and a hidden on-device option.",
      crumb: "Export Kobo highlights",
      h1: "How to export your Kobo highlights and notes",
      lede: "A Kobo keeps every highlight in one database on the e-reader. You can read it in seconds, including the books you didn't buy from Kobo, which Kobo's own export leaves out.",
      related: ["kindle", "obsidian", "notion", "anki", "desktop"],
      body: `{{cta}}

## The short version

- **All books, sideloaded ones too:** copy \`KoboReader.sqlite\` from the e-reader and drop it into [Markwell](app:).
- **Kobo-store books only:** use "Export annotations" on kobo.com.
- **One book, on the device itself:** switch on a hidden option and get a text file.

## Method 1: KoboReader.sqlite (recommended)

1. Connect the Kobo to your computer by USB and tap **Connect** on its screen.
2. Open the \`KOBOeReader\` drive.
3. Show hidden files. On a Mac, press **⌘ + Shift + .** in Finder. On Windows, choose **View → Show → Hidden items**.
4. Open the \`.kobo\` folder and find \`KoboReader.sqlite\`.
5. Drop it into [Markwell](app:).

You get every highlight and note from every book on the device, in reading order, grouped by chapter, with dates.

!! The file is opened in your browser's memory and only read. It is never changed and never uploaded. Don't edit or delete it on the device, though: it is the Kobo's whole library database.

## Method 2: Kobo's own export

1. Sign in at kobo.com and open **My Books**.
2. Open the **Actions** menu next to a book and choose **Export annotations**.
3. Pick a format and download the file.

This works without a cable, but it has limits: only books bought from Kobo or read with Kobo Plus, one book at a time, not for every publisher, and without handwritten markups. The exported file is kept for 30 days.

## Method 3: the hidden "Export highlights" option

1. Connect the Kobo and open \`.kobo/Kobo/Kobo eReader.conf\` in a plain text editor.
2. Find the line \`[FeatureSettings]\`, or add it at the end if it isn't there. Under it, add the line \`ExportHighlights=true\`.
3. Save, eject the Kobo, then long-press a book in your library and choose **Export highlights**.

The Kobo writes a text file for that one book. It is an unofficial setting, so it may disappear with a software update, and the file has no dates or chapters.

{{ad}}

## Which one should you use?

| | KoboReader.sqlite + Markwell | kobo.com export | Hidden option |
|---|---|---|---|
| Sideloaded books | Yes | No | Yes |
| All books at once | Yes | No | No |
| Notes, dates, chapters | Yes | Partly | Text and notes |
| Needs a cable | Yes | No | Once, to switch it on |

## Where to take them next

- [Obsidian](page:obsidian): one Markdown note per book, with chapters as headings.
- [Notion](page:notion): a database with one row per highlight.
- [Anki](page:anki): flashcards for the passages worth remembering.
- [Quote cards](page:cards): an image for the lines worth sharing.

Want backups that keep themselves? [Markwell for desktop](page:desktop) snapshots your Kobo's highlights every time you plug it in.`,
      faq: [
        ["Where is KoboReader.sqlite?", "In the hidden `.kobo` folder at the top level of the Kobo's storage. If you can't see the folder, turn on hidden files first."],
        ["Is it safe to open KoboReader.sqlite in a website?", "Markwell opens a copy of the file in your browser's memory, using SQLite compiled to WebAssembly. It only reads. Nothing is uploaded and the file on your Kobo is not touched."],
        ["Does it work for sideloaded EPUBs and library books?", "Yes. The database holds highlights from every EPUB and KEPUB on the device, wherever it came from. Handwriting and stylus markups are stored as drawings, not text, and are not included."],
        ["What about highlights made in the Kobo app?", "Highlights in books bought from Kobo sync to your e-reader. Once they are there, Method 1 includes them."],
        ["Will this change anything on my Kobo?", "No. Markwell never writes to the device or to the file."],
      ],
    },

    cards: {
      kind: "cards",
      title: "Quote Card Maker: Turn a Book Quote into an Image, Free",
      description: "Make a clean quote image from any line: square, portrait, story or wide. Real typography, including vertical Chinese and Japanese. No sign-up.",
      crumb: "Quote card maker",
      h1: "Quote card maker",
      lede: "Type or paste a line, choose a look, and download an image sized for wherever you share. It is drawn on your device; nothing is uploaded.",
      related: ["kindle", "kobo", "notes"],
      body: `## What makes a quote card worth sharing

- **Keep it short.** A line under about forty words can be read at a glance. Longer passages are shrunk to fit, and lose their force.
- **Credit the source.** Add the author and the book. Markwell sets the credit the way that language's publishers do.
- **Choose the size for the place.** Square and 4:5 for feeds, 9:16 for stories, 16:9 for slides and link previews.
- **Let the words lead.** A quiet background keeps the eye on the sentence.

## Type that follows the language

Most quote generators break lines wherever they happen to run out of room. Markwell balances English lines so no word is left stranded, sets short Chinese and Japanese quotes one clause to a line, keeps Korean words whole, and can set Chinese and Japanese vertically, with punctuation where a book designer would put it.

## Straight from your e-reader

If the line is one you highlighted, you don't need to retype it. Import your [Kindle](page:kindle) or [Kobo](page:kobo) highlights into [the app](app:) and make a card from any of them in one tap.

## Is it all right to share a quote from a book?

Short quotations with a clear credit are widely accepted, and many countries' laws make room for them. That is not legal advice, and a whole page is not a short quotation. The sample lines offered here come from works in the public domain.`,
      faq: [
        ["Is there a watermark?", "A small markwell.page credit is on by default, and one tick removes it. The maker is free either way."],
        ["Which size should I use for Instagram?", "Portrait 4:5 (1080 × 1350) for the feed, and Story 9:16 (1080 × 1920) for stories and reels."],
        ["Can I use my own photo as the background?", "Yes. The photo is drawn on your device and is not uploaded."],
        ["Why does the card look slightly different on another device?", "Cards are drawn with the fonts already on your device, so nothing has to be downloaded. A phone and a laptop may choose different typefaces."],
      ],
    },

    notion: {
      title: "Kindle Highlights to Notion: Free, No Subscription",
      description: "Put your Kindle or Kobo highlights into a Notion database without a paid sync service: export a CSV with Markwell and import it in a minute.",
      crumb: "Highlights to Notion",
      h1: "How to get Kindle and Kobo highlights into Notion",
      lede: "You don't need a paid sync service to keep your highlights in Notion. Export them as a table, import the file, and you have a database you can filter by book.",
      related: ["kindle", "kobo", "obsidian", "readwise"],
      body: `{{cta}}

## What you end up with

A Notion database with one row per highlight: the passage, the book, the author, your note, the date, the page or location, and whether you marked it as a favorite.

## Steps

1. Get your highlights file from your [Kindle](page:kindle) or [Kobo](page:kobo).
2. Drop it into [Markwell](app:) and open **Export**.
3. Choose **Notion** and download the CSV file.
4. In Notion, choose **Import** in the sidebar, then **CSV**, and select the file.
5. Notion creates a database. Change the **Book** column to the *Select* type and **Date** to *Date*, and you can group, sort and filter.

## Views worth setting up

- **By book:** a list or board grouped by the Book column.
- **Best lines:** a filter where Favorite is "Yes".
- **This year:** a filter on Date, sorted newest first.

{{ad}}

## Adding new highlights later

Open the database's menu and choose **Merge with CSV** to add rows from a newer export. Notion doesn't remove duplicates when it merges, so export only the new books (pick them under **Chosen books** in Markwell), or replace the database with a fresh import.

## Free, or automatic?

Services such as Readwise sync to Notion on their own, for a monthly fee. The route above is free and takes about two minutes per import. If you import a few times a year, that is an easy trade. Here is [an honest comparison](page:readwise).`,
      faq: [
        ["Does this work with Kobo and tolino highlights?", "Yes. The steps are the same whichever e-reader the highlights came from."],
        ["Do I need a paid Notion plan?", "No. CSV import is part of the free plan."],
        ["Why is the highlight the first column?", "Notion turns the first column into each row's title, and the passage itself makes the most useful title."],
        ["Can Markwell sync to Notion automatically?", "No. Markwell has no server and never connects to your accounts. That is what keeps it private and free."],
      ],
    },

    obsidian: {
      title: "Kindle Highlights to Obsidian: One Note per Book, Free",
      description: "Turn Kindle or Kobo highlights into clean Markdown notes for Obsidian: one note per book with properties, chapters and your own notes. No plug-in.",
      crumb: "Highlights to Obsidian",
      h1: "How to get Kindle and Kobo highlights into Obsidian",
      lede: "One Markdown note per book, with properties Obsidian understands, and no plug-in or account in between.",
      related: ["kindle", "kobo", "notion", "notes"],
      body: `{{cta}}

## What you end up with

A folder of plain Markdown files. Each book is one note: properties at the top (title, author, number of highlights, source, export date and a \`highlights\` tag), then every passage as a block quote with your note beneath it and its page and date. Kobo chapters become headings. An \`index.md\` links to every book.

## Steps

1. Get your highlights file from your [Kindle](page:kindle) or [Kobo](page:kobo).
2. Drop it into [Markwell](app:) and open **Export**.
3. Choose **Obsidian**. Decide whether you want properties, page and date, and block quotes or bullets.
4. Download the \`.zip\` file and unzip it.
5. Move the folder into your vault, for example as \`Highlights\`. Obsidian picks the notes up at once.

## Make it yours

- **Write wherever you think.** Put your thoughts right under a passage, or in notes of your own that link to the book with \`[[Book title]]\`. Updating later leaves both alone.
- **List your books with Dataview.** \`TABLE author, highlights FROM #highlights SORT highlights DESC\` gives you a reading list ordered by how much you marked.
- **Using Logseq?** Choose the bulleted style when you export.

{{ad}}

## Updating later

Marked more since? You don't have to start over, and you don't lose what you wrote.

1. Add your new highlights file to [Markwell](app:), open **Export** and choose **Obsidian**.
2. Under **Already have these notes in Obsidian?**, choose the notes in your vault folder. Selecting all of them at once is fine.
3. Download the updated notes and let them replace the old files.

Only highlights that are not in a note yet are added, at the end, under a heading with the date. Your own lines stay where they are, and a passage you deleted does not come back. Markwell remembers what it has written in a comment at the bottom of each note, which reading view does not show; leave it there. Your notes are read in your browser and never uploaded.`,
      faq: [
        ["Do I need a community plug-in?", "No. The export is plain Markdown with standard properties, which Obsidian reads as it is."],
        ["Will exporting again overwrite what I wrote?", "A fresh export makes fresh files, so don't put those over notes you have written in. Choose your existing notes on the export page instead: Markwell adds only the new highlights and leaves your own lines alone."],
        ["Does it work with Logseq, Bear or iA Writer?", "Yes. It is ordinary Markdown. For outliners such as Logseq, choose the bulleted style."],
        ["Are sideloaded books included?", "Yes. Both `My Clippings.txt` and `KoboReader.sqlite` contain highlights from every book on the device."],
      ],
    },

    anki: {
      title: "Kindle Highlights to Anki Flashcards: Free & Fast",
      description: "Turn Kindle or Kobo highlights into Anki flashcards, and Kindle's looked-up words into vocabulary cards. Free, in your browser, two clicks to import.",
      crumb: "Highlights to Anki",
      h1: "How to turn Kindle and Kobo highlights into Anki flashcards",
      lede: "Highlighting feels like learning. Recalling is learning. Put the passages worth keeping into Anki and let spaced repetition do the rest.",
      related: ["kindle", "kobo", "notes", "obsidian"],
      body: `{{cta}}

## What you end up with

A text file that Anki imports as it is. The front of each card is the passage; the back is your own note, with the book and author beneath. Cards are tagged with the book's title, so you can study one book at a time.

## Steps

1. Get your highlights file from your [Kindle](page:kindle) or [Kobo](page:kobo) and drop it into [Markwell](app:).
2. Go through your books and tap the heart on the passages you want to remember. Be strict: a card you don't care about is a card you will come to resent.
3. Open **Export**, choose **Favorites only**, then **Anki**.
4. In Anki on your computer, choose **File → Import** and pick the file. Recent versions of Anki (2.1.55 and later) read the settings from the file itself.
5. Check the deck and click **Import**.

## Cards that work

- **One idea per card.** Split long passages.
- **Make it a question where you can.** Edit the card in Anki and put a prompt on the front: "What did Bacon say reading, conference and writing each make?"
- **Your own note is often the better answer.** What you thought when you read the line is what you want back.
- **Few and good beats many.**

{{ad}}

## Vocabulary from a Kindle

If you read in a foreign language, your Kindle has been keeping a list of every word you looked up, with the sentence around it. Copy \`vocab.db\` from the Kindle's \`system/vocabulary\` folder, drop it into Markwell, and open **Vocabulary**. The Anki export shows each sentence with the word blanked out, and the word, its dictionary form and the book on the back.`,
      faq: [
        ["Which version of Anki do I need?", "Any recent desktop version. From 2.1.55 on, Anki reads the separator, the HTML setting and the tag column from the file, so the import takes two clicks."],
        ["Can I import on my phone?", "Import on a computer, then sync. The cards appear in AnkiMobile and AnkiDroid."],
        ["Does it work with Kobo and tolino highlights?", "Yes. The export is the same whichever e-reader the highlights came from."],
        ["Does Markwell have its own review?", "Yes: five of your lines a day, in the app. For real spaced repetition with scheduling, Anki is the better tool, which is why the export exists."],
      ],
    },

    notes: {
      title: "How to Keep a Commonplace Book (with an E-Reader)",
      description: "The commonplace book has helped readers keep what they read for 500 years. How the method works, and how a Kindle or Kobo makes it nearly effortless.",
      crumb: "The commonplace book",
      h1: "The commonplace book: how readers have kept what they read for 500 years",
      lede: "Long before highlights synced to anything, readers copied the best lines into a book of their own. The method still works, and an e-reader makes the hard part almost free.",
      related: ["kindle", "kobo", "obsidian", "anki", "cards"],
      body: `## What a commonplace book is

A commonplace book is a personal collection of passages worth keeping: sentences from books, lines of verse, arguments, definitions, a remark you overheard. It is not a diary. It records what struck you, not what happened to you.

The practice is old. Seneca told his friend Lucilius to read the way bees gather: visit many flowers, then turn what you have collected into honey of your own. Renaissance schoolboys were taught to do exactly that with a notebook ruled into headings. In the 1680s the philosopher John Locke published his own indexing method for such books, and blank notebooks ruled to his plan were still being sold a century later. Thomas Jefferson kept one for literature and another for law.

> Reading maketh a full man; conference a ready man; and writing an exact man.
> — Francis Bacon, *Of Studies*

## Why copying out a line works

Three things happen when you move a sentence from someone's book into your own.

- **You choose.** Deciding what is worth keeping is already a way of understanding it.
- **You meet it again.** A line read once is forgotten in weeks. A line you return to becomes part of how you think.
- **Lines from different books begin to talk.** Put under one heading, an economist and a novelist turn out to be arguing about the same thing. Most of what feels like an original idea starts this way.

## The method, in four steps

1. **Mark while you read.** Don't stop to copy. Mark the line and keep going.
2. **Gather.** When the book is finished, bring its marked lines into one place.
3. **Sort.** Give each line a heading: the subject it speaks to, not the book it came from. This was Locke's contribution, and it is what turns a pile of quotations into something you can use.
4. **Return.** Read a few pages of your collection regularly. This is the step most people skip, and the one that does the work.

{{ad}}

## Doing it with a Kindle or a Kobo

An e-reader has already done the first step for you: every highlight is a marked line. What it doesn't do is the rest.

- **Gather:** [export your Kindle highlights](page:kindle) or [your Kobo highlights](page:kobo), and drop the file into [Markwell](app:). Every book appears at once, in reading order, with your notes.
- **Sort:** heart the lines that still seem true on a second reading, then send them to [Obsidian](page:obsidian) or [Notion](page:notion), where headings and links are easy.
- **Return:** Markwell shows you five of your own lines a day, and what you marked on this day in earlier years. If you want a real schedule, send the keepers to [Anki](page:anki).

## Five habits that keep it alive

- **Highlight less.** If everything is marked, nothing is.
- **Write down why.** A five-word note on what the line made you think will be worth more than the line in ten years.
- **Little and often.** Two minutes a day beats an afternoon a year.
- **Put lines to use.** Quote them in what you write. [Share one](page:cards). A commonplace book is a tool, not a museum.
- **Keep it in a form you own.** Plain files outlive apps. Whatever you use, make sure you can get everything out.

## Paper or screen?

Both work, and many people use both: the screen to gather, because it is effortless, and paper for the few lines they want to copy by hand, because copying slowly is its own kind of reading. The best commonplace book is the one you go back to.`,
      faq: [
        ["How is a commonplace book different from a journal?", "A journal records your days. A commonplace book records what you read and heard that was worth keeping, usually arranged by subject rather than by date."],
        ["How is it different from a Zettelkasten?", "A commonplace book collects other people's words under headings. A Zettelkasten is built from notes in your own words, linked to one another. Many readers keep the first as raw material for the second."],
        ["How many highlights are too many?", "A useful test: if you can't say why you marked a line, you marked too much. A dozen lines from a good book is plenty."],
        ["Do I need special software?", "No. A paper notebook works. Software helps with the two tedious parts: gathering highlights from an e-reader, and bringing old lines back in front of you."],
      ],
    },

    readwise: {
      title: "A Free Readwise Alternative for Kindle & Kobo Highlights",
      description: "Readwise is excellent and costs a subscription. If you want your e-reader highlights searchable, reviewable and exportable for free, try Markwell.",
      crumb: "Readwise alternative",
      h1: "A free alternative to Readwise, if you just want your highlights",
      lede: "Readwise is very good at what it does, and it is a subscription. If what you need is to get highlights off your e-reader, see them again and send them to your notes, Markwell does that for free, without an account.",
      related: ["kindle", "kobo", "notion", "obsidian"],
      body: `{{cta}}

## The honest comparison

| | Markwell | Readwise |
|---|---|---|
| Price | Free | A subscription, roughly US$6 to US$10 a month billed yearly (December 2026) |
| Account | None | Required |
| Where your highlights live | In your browser, on your device | On Readwise's servers |
| Getting highlights in | You drop a file from your e-reader | Automatic sync from many services |
| Sources | Kindle, Kobo, tolino, CSV, typed by hand | Those and many more, including web articles, PDFs and podcasts |
| Daily review | In the app, five lines a day | By e-mail and app, with spaced repetition |
| Getting highlights out | Files for Obsidian, Notion, Anki, Markdown, CSV | Automatic sync to Obsidian, Notion and others |
| Quote cards | Yes, with vertical Chinese and Japanese | Yes |
| Open source | Yes | No |

Prices change; check [readwise.io/pricing](https://readwise.io/pricing) for the current ones.

## Choose Readwise if

- you want everything to sync by itself, every day;
- you save highlights from articles, PDFs, podcasts and many apps, not only e-readers;
- a review e-mail in your inbox is what will make you actually do it.

## Choose Markwell if

- your highlights come from a Kindle, Kobo or tolino;
- you would rather not pay monthly for something you use a few times a year;
- you don't want your reading history on someone else's server;
- you want plain files you own at the end.

{{ad}}

## You are not locked in either way

Markwell reads the CSV file that Readwise exports, so you can bring a Readwise library in. It also writes a CSV in the layout Readwise imports, so you can go the other way. Try both and keep the one you actually open.`,
      faq: [
        ["Is Markwell really free?", "Yes. There is no paid tier and no account. Guide pages on this site may carry advertising; the app never does."],
        ["Can I import my Readwise highlights?", "Yes. In Readwise, export your highlights as CSV, then drop the file into Markwell."],
        ["Does Markwell have spaced repetition?", "It shows five of your lines a day and “on this day” memories. For scheduled spaced repetition, export your favorites to Anki."],
        ["Does Markwell sync automatically?", "No. You import a file when you want to update. That is the price of having no server and no account."],
      ],
    },

    desktop: {
      title: "Markwell for Desktop: Back Up Kobo Highlights, Offline",
      description: "A free, open-source app for macOS and Windows that backs up your Kobo highlights into a readable library, Markdown, CSV and Anki. No cloud, no account.",
      crumb: "Desktop app",
      h1: "Markwell for desktop",
      lede: "A small app for macOS and Windows that backs up the highlights on your Kobo and turns them into a library you can read, search and keep. It runs entirely on your own computer.",
      shotAlt: "Markwell for desktop: a line to revisit at the top, then a search box and your books as cards",
      related: ["kobo", "obsidian", "anki"],
      body: `{{downloads}}

On macOS, open the disk image and drag Markwell into Applications. On Windows, unzip and open it. Markwell opens in your web browser. Prefer the command line? \`pipx install markwell\` is the same app.

{{screenshot}}

## What it does

- **Backs up safely.** Every backup is a timestamped copy that is never overwritten. Markwell only reads your Kobo; nothing is written to the device.
- **Gives you a library.** One page per book, in reading order, with your notes beneath, and every line searchable.
- **Brings lines back.** Each day shows one line from your reading, and any highlight can become a quote card.
- **Exports five formats.** Markdown, JSON, CSV, Anki flashcards and a printable HTML library.
- **Uses your own folder.** Everything lives in one ordinary folder. Put it in iCloud Drive, Google Drive, Dropbox or OneDrive if you want it synced; Markwell itself never uploads anything.

## Desktop app or web app?

Use the [web app](app:) when you want to look at your highlights now, when they come from a Kindle or a tolino, or when you are on a phone. Use the desktop app when you want dated backups of a Kobo that you can keep for years, and a printable library.

## If your computer hesitates at first launch

Markwell is free software and its downloads carry no code-signing certificate, so your operating system asks for one extra confirmation the first time.

- **macOS:** right-click Markwell, choose **Open**, then **Open** again. On macOS Sequoia and later, open Markwell once, then go to **System Settings → Privacy & Security** and click **Open Anyway**.
- **Windows:** when the SmartScreen window appears, click **More info**, then **Run anyway**.

## Remove it any time

Markwell installs nothing in the background: no service, no account, no network connection. Move it to the Trash or the Recycle Bin and nothing is left behind. Your library lives in its own folder (\`~/Markwell\` by default) and is not touched.`,
      faq: [
        ["Does the desktop app support Kindle?", "Not yet. For Kindle and tolino highlights, use the web app, which reads their files directly."],
        ["Does it connect to the internet?", "No. It serves pages only to your own computer and makes no network connections."],
        ["Is it really free?", "Yes, and open source under the MIT license."],
      ],
    },

    about: {
      kind: "plain",
      title: "About Markwell",
      description: "Markwell is a free, open-source tool for people who highlight what they read. Who makes it, why it exists, and how it stays free.",
      crumb: "About",
      h1: "About Markwell",
      lede: "A small, careful tool for people who read with a highlighter in hand.",
      body: `## Why it exists

Readers mark thousands of lines and then never see them again. The highlights sit inside a device, in a file with an odd name, in a format no one was meant to read. Markwell exists to hand them back: all of them, searchable, a few each day, in any form you want to keep them.

It is built on one stubborn idea: what you read is your own business. So the app works without an account, and the file you give it never leaves your device.

## Who makes it

Markwell is built and maintained by Eric Tu, in the open: the source code is on [GitHub](repo:).

{{operator}}

## How it stays free

The app is free and [open source](repo:) under the MIT license. Guide pages on this site may carry advertising, which pays for hosting and time. The app itself has no ads and loads nothing from third parties. If Markwell is useful to you, you can also [buy the maker a coffee](https://ko-fi.com/erictu).

## Get in touch

Found a bug, have an e-reader whose highlights Markwell can't read yet, or wish for a feature? [Send feedback or a wish](page:feedback), [open an issue on GitHub](https://github.com/ceparadise168/markwell/issues), or write to hi@markwell.page.`,
    },

    feedback: {
      kind: "plain",
      title: "Send feedback or wish for a feature | Markwell",
      description: "Tell the maker of Markwell what is broken, what is confusing, or which feature you wish it had. One e-mail is enough, with no form and no account.",
      crumb: "Feedback",
      h1: "Help make Markwell better",
      lede: "Markwell is made by one person, Eric Tu, and readers notice what one person misses. A bug, a confusing sentence, a feature you keep wishing for: one short e-mail helps.",
      body: `{{contact}}

The buttons open your mail program with a few questions already filled in. Answer the ones that help and delete the rest.

## If you have a wish

Say what you are trying to do, not only which button is missing. “I want my book club to see my highlights” leaves room for a better answer than “add a share menu”. If another tool already does it well, name it.

## If something went wrong

Three things make a problem much easier to find:

- which e-reader or app the file came from, and the file's name;
- what you expected, and what you saw instead;
- the exact words of any error message, or a screenshot.

!! **Please don't attach your whole highlights file.** It holds your reading and your notes. If an example is needed, two or three entries you don't mind sharing are enough.

## If you use GitHub

Bugs and ideas are also welcome as [issues on GitHub](https://github.com/ceparadise168/markwell/issues), where everyone can read them and add to them.`,
    },

    privacy: {
      kind: "plain",
      title: "Privacy: what Markwell does and doesn't know about you",
      description: "Your highlights are read in your browser and never uploaded. What is stored on your device, what the site counts, and how advertising is handled.",
      crumb: "Privacy",
      h1: "Privacy",
      lede: "The short version: your highlights never leave your device, and we don't know who you are.",
      body: `## The app

- The app at markwell.page/app/ reads your files **inside your browser**. They are not uploaded. There is no account and no server-side copy of anything you import.
- The app page loads **no third-party code**: no analytics, no advertising, no fonts from other sites.
- Your library is kept in your browser's own storage (IndexedDB) on your device, and your preferences (language, theme, card and export settings, the date of your last backup) in local storage. **Settings → Delete everything** removes all of it, as does clearing the site's data in your browser.

## The website

- The website's pages, though not the app, count visits with Cloudflare Web Analytics. It sets no cookies and does not follow you from site to site. We see totals: how many visits a page had, from which countries and which kinds of browser.
- The site is served by Cloudflare. Like any web host, it processes your IP address and browser details in order to deliver pages and keep the service secure. To tell visitors from automated traffic, Cloudflare may also store a security cookie named cf_clearance in your browser, for up to a year. It is set for this site only, it is not used for advertising, and we never read it.

{{ads}}

## Links to other sites

Pages here link to Amazon, Kobo, GitHub, Ko-fi and others. Their own privacy policies apply once you follow a link.

## If you write to us

An e-mail reaches us with your address and whatever you put in it. We use it to answer you and to improve Markwell, never for a mailing list. Want your e-mail deleted? Just write and say so.

## Your rights

Because Markwell keeps your library on your device and holds no account for you, there is no personal profile for us to show, correct or delete. If you have a question about your data anyway, write to us.

## Who is responsible

{{operator}}

This page was last updated in December 2026.`,
      adsOff: `## Advertising

Markwell currently shows no advertising. If guide pages carry ads in the future, this page will say so first, and the app will stay free of them.`,
      adsOn: `## Advertising

Some guide pages (never the app) show advertisements served by Google AdSense. Google and its partners use cookies or similar identifiers to show and measure ads and, where you agree, to personalise them. If you are in the European Economic Area, the United Kingdom or Switzerland, you are asked for your choice before that happens, and you can change it at any time under "Privacy and cookie settings" at the foot of those pages. Google explains [how it uses information from sites that use its services](https://policies.google.com/technologies/partner-sites), and you can adjust ad personalisation in [Google's ad settings](https://adssettings.google.com/).

Pages that show ads never open your highlights file. You choose the file on the home page or in the app, where no advertising code runs.`,
    },
  },
}, typo);
