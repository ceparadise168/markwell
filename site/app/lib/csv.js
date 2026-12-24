/* Markwell web — CSV in and out (RFC 4180).

   parseCsv reads quoted fields, doubled quotes, and line breaks inside quotes;
   it sniffs the delimiter (comma, semicolon or tab) from the header line,
   because spreadsheet apps in much of Europe save "CSV" with semicolons.
   toCsv writes CRLF rows and prepends a UTF-8 BOM: Excel decodes a BOM-less
   UTF-8 file as the local legacy code page and turns 繁體中文 or Größe into
   mojibake — the single most common complaint about any CSV export. */

export const BOM = "\uFEFF";

function sniffDelimiter(firstLine) {
  let best = ",", bestCount = -1;
  for (const d of [",", ";", "\t"]) {
    let count = 0, quoted = false;
    for (const c of firstLine) {
      if (c === '"') quoted = !quoted;
      else if (c === d && !quoted) count++;
    }
    if (count > bestCount) { best = d; bestCount = count; }
  }
  return best;
}

/** @returns {string[][]} rows of fields */
export function parseCsv(text) {
  const src = String(text || "").replace(/^\uFEFF/, "");
  const firstBreak = src.search(/\r?\n/);
  const delim = sniffDelimiter(firstBreak < 0 ? src : src.slice(0, firstBreak));
  const rows = [];
  let row = [], field = "", quoted = false, i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"' && field === "") { quoted = true; i++; continue; }
    if (c === delim) { row.push(field); field = ""; i++; continue; }
    if (c === "\r" || c === "\n") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = []; i++; continue;
    }
    field += c; i++;
  }
  row.push(field);
  if (row.length > 1 || row[0] !== "") rows.push(row);
  return rows;
}

function quote(value) {
  const s = value == null ? "" : String(value);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/** rows: any[][] → CSV text with BOM and CRLF line endings. */
export function toCsv(rows) {
  return BOM + rows.map((r) => r.map(quote).join(",")).join("\r\n") + "\r\n";
}
