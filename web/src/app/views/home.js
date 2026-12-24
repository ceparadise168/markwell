/* Markwell web — Today. The first thing a returning reader sees: one line
   of their own, handed back; whatever they marked on this day in earlier
   years; and the shape of their reading in a few honest numbers. */

import { html, $, ICON, saveFile, toast, applyCss } from "../ui.js";
import { t, tn, num, longDate, monthName } from "../i18n.js";
import { app, rerender, saveSettingsNow } from "../state.js";
import { dailyPicks, onThisDay, reviewPool, flatten, totals, stats } from "../lib/library.js";
import { exportHighlights } from "../lib/exporters.js";
import { today } from "../lib/util.js";
import { highlightItem, wireHighlights } from "../components.js";

const DAY = 86400000;

function backupDue() {
  if (app.sample) return false;
  const last = app.settings.lastBackup;
  if (!last) return true;
  return Date.now() - new Date(last).getTime() > 30 * DAY;
}

export function downloadBackup() {
  const entries = app.library.books.map((book) => ({ book, highlights: book.highlights }));
  const file = exportHighlights("json", entries, { name: `markwell-backup-${today()}`, vocab: app.library.vocab });
  saveFile(file);
  app.settings.lastBackup = today();
  saveSettingsNow();
  toast(t("backup.saved"));
}

function yearBars(years) {
  if (years.length < 2) return "";
  const max = Math.max(...years.map(([, n]) => n));
  return html`
    <section class="panel">
      <h2 class="panel-title">${t("home.by_year")}</h2>
      <ul class="bars">
        ${years.map(([year, n]) => html`
          <li class="bar"><span class="bar-label">${year}</span>
            <span class="bar-track"><span class="bar-fill" data-css="width:${Math.max(2, Math.round((n / max) * 100))}%"></span></span>
            <span class="bar-value">${num(n)}</span></li>`)}
      </ul>
    </section>`;
}

export function homeView() {
  const lib = app.library;
  const date = today();
  const sums = totals(lib);
  const pool = reviewPool(lib);
  const any = pool.length ? pool : flatten(lib, (h) => !!h.text);

  // "Another line" swaps today's pick for a random one, until the view is left.
  let pick = null;
  if (app.view.homePick) pick = any.find((p) => p.h.id === app.view.homePick) || null;
  if (!pick) pick = dailyPicks(lib, date, 1)[0] || any[0] || null;

  const memories = onThisDay(lib, date).filter((m) => !pick || m.h.id !== pick.h.id).slice(0, 2);
  const all = stats(lib);
  const thisYear = stats(lib, date.slice(0, 4));
  const top = all.perBook.slice(0, 5);

  const tile = (n, key, href) => html`
    <a class="tile" href="${href}"><span class="tile-n">${num(n)}</span><span class="tile-l">${t(key)}</span></a>`;

  return {
    title: t("nav.today"),
    body: html`
      <section class="page">
        <header class="page-head">
          <h1>${t("home.title")}</h1>
          <p class="page-sub">${longDate(date)}</p>
        </header>

        ${pick ? html`
          <section class="today" aria-labelledby="today-h">
            <h2 id="today-h" class="eyebrow">${t("home.todays_line")}</h2>
            ${highlightItem(pick.h, pick.book, { withBook: true, big: true, removable: false })}
            <div class="btn-row">
              <button class="btn btn-quiet" type="button" data-act="another">${ICON.shuffle}<span>${t("home.another")}</span></button>
              <a class="btn btn-quiet" href="#/review">${ICON.review}<span>${t("home.review_more")}</span></a>
            </div>
          </section>` : ""}

        ${memories.length ? html`
          <section class="panel memories">
            <h2 class="panel-title">${t("home.on_this_day")}</h2>
            ${memories.map((m) => html`
              <p class="memory-when">${tn("home.years_ago", m.yearsAgo)}</p>
              ${highlightItem(m.h, m.book, { withBook: true, removable: false })}`)}
          </section>` : ""}

        <section class="tiles" aria-label="${t("home.numbers")}">
          ${tile(sums.books, "home.tile_books", "#/library/all")}
          ${tile(sums.highlights, "home.tile_highlights", "#/review")}
          ${tile(sums.notes, "home.tile_notes", "#/library/notes")}
          ${tile(sums.favs, "home.tile_favs", "#/library/favs")}
        </section>

        ${backupDue() ? html`
          <section class="panel nudge">
            <div>
              <h2 class="panel-title">${t("backup.title")}</h2>
              <p>${t("backup.body")}</p>
            </div>
            <button class="btn" type="button" data-act="backup">${ICON.down}<span>${t("backup.download")}</span></button>
          </section>` : ""}

        ${thisYear.total ? html`
          <section class="panel">
            <h2 class="panel-title">${t("home.this_year", { year: date.slice(0, 4) })}</h2>
            <p class="year-line">${t("home.year_summary", {
              highlights: tn("count.highlights", thisYear.total), books: tn("count.books", thisYear.books),
            })}${thisYear.busiestMonth >= 0 && thisYear.total > 5 ? " " + t("home.busiest", { month: monthName(thisYear.busiestMonth) }) : ""}</p>
          </section>` : ""}

        ${yearBars(all.years)}

        ${top.length > 1 ? html`
          <section class="panel">
            <h2 class="panel-title">${t("home.top_books")}</h2>
            <ol class="toplist">
              ${top.map(({ book, count }) => html`
                <li><a href="#/book/${book.id}"><span class="toplist-title">${book.title}</span>
                  <span class="toplist-n">${num(count)}</span></a></li>`)}
            </ol>
            <p><a href="#/library">${t("home.all_books")}</a></p>
          </section>` : ""}
      </section>`,
    mount(root) {
      applyCss(root);
      wireHighlights(root, { onChange: () => rerender() });
      const another = $('[data-act="another"]', root);
      if (another) another.onclick = () => {
        const others = any.filter((p) => !pick || p.h.id !== pick.h.id);
        if (!others.length) return;
        app.view.homePick = others[Math.floor(Math.random() * others.length)].h.id;
        rerender();
      };
      const backup = $('[data-act="backup"]', root);
      if (backup) backup.onclick = () => { downloadBackup(); rerender(); };
    },
  };
}
