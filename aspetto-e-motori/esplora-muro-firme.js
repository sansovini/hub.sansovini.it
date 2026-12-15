/* praticamente questo script mi firma il guestbook, prima di mandarlo al database elimina eventuali codici */
const API = "https://hub.sansovini.it/api/guestbook";
const W = 76, PER = 15, MAXMSG = 280;

const clean = s => String(s || "").replace(/\r/g, "").replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, "");

// Larghezza in colonne di un "grafema" (CJK, emoji = 2 colonne, il resto = 1)
const seg = (typeof Intl !== "undefined" && Intl.Segmenter) ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const graphemes = str => seg ? Array.from(seg.segment(str), x => x.segment) : Array.from(str);

function gw(g) {
  const code = g.codePointAt(0);
  if (code < 0x300) return 1;
  if (g.includes("\uFE0F")) return 2;                 // emoji con selettore di variante
  if (
    (code >= 0x1100 && code <= 0x115F) ||
    (code >= 0x2E80 && code <= 0xA4CF) ||
    (code >= 0xAC00 && code <= 0xD7A3) ||
    (code >= 0xF900 && code <= 0xFAFF) ||
    (code >= 0xFE10 && code <= 0xFE19) ||
    (code >= 0xFE30 && code <= 0xFE6F) ||
    (code >= 0xFF01 && code <= 0xFF60) ||
    (code >= 0xFFE0 && code <= 0xFFE6) ||
    (code >= 0x1F1E6 && code <= 0x1F1FF) ||           // bandiere
    (code >= 0x1F300 && code <= 0x1F64F) ||           // emoji
    (code >= 0x1F680 && code <= 0x1F6FF) ||
    (code >= 0x1F900 && code <= 0x1FAFF) ||
    (code >= 0x20000 && code <= 0x3FFFD)
  ) return 2;
  return 1;
}

function visualWidth(str) {
  let len = 0;
  for (const g of graphemes(str)) len += gw(g);
  return len;
}

// Wrap automatico: va a capo tra le parole ASCII e tra un carattere largo e l'altro;
// le parole piu' lunghe di una riga vengono spezzate (il bordo non si sposta mai)
function wrapText(text, maxW) {
  const lines = [];
  text.split("\n").forEach(paragraph => {
    let cur = [], cw = 0;
    const flush = () => {
      while (cur.length && cur[cur.length - 1] === " ") { cur.pop(); cw -= 1; }
      if (cur.length) lines.push({ text: cur.join(""), width: cw });
      cur = []; cw = 0;
    };
    const tokens = []; let word = [];
    const endWord = () => { if (word.length) { tokens.push(word); word = []; } };
    for (const g of graphemes(paragraph)) {
      if (/^\s+$/.test(g)) { endWord(); tokens.push([" "]); }
      else if (gw(g) === 2) { endWord(); tokens.push([g]); }
      else word.push(g);
    }
    endWord();
    for (const tk of tokens) {
      if (tk[0] === " ") {
        if (cur.length && cur[cur.length - 1] !== " " && cw + 1 <= maxW) { cur.push(" "); cw += 1; }
        continue;
      }
      const tw = tk.reduce((s, g) => s + gw(g), 0);
      if (cw + tw > maxW && cur.length) flush();
      if (tw > maxW) {
        for (const g of tk) { const x = gw(g); if (cw + x > maxW) flush(); cur.push(g); cw += x; }
      } else { cur.push(...tk); cw += tw; }
    }
    flush();
  });
  return lines;
}

// Scrive il testo nel <pre>: ogni carattere largo sta in una cella da esattamente 2ch,
// cosi' il font di ripiego del browser non puo' spostare il bordo destro
function renderInto(el, str) {
  let buf = "";
  const flushBuf = () => { if (buf) { el.appendChild(document.createTextNode(buf)); buf = ""; } };
  for (const g of graphemes(str)) {
    if (gw(g) === 2) {
      flushBuf();
      const s = document.createElement("span");
      s.className = "w"; s.textContent = g;
      el.appendChild(s);
    } else buf += g;
  }
  flushBuf();
}

const MAXSITE = 150;

// Normalizza l'URL del sito: aggiunge https:// se manca e accetta solo http/https.
// Ritorna "" se vuoto, null se non valido, altrimenti l'URL completo.
function normSite(raw) {
  const s0 = clean(raw).trim();
  if (!s0) return "";
  if (s0.length > MAXSITE || /\s/.test(s0)) return null;
  const s = /^[a-z][a-z0-9+.-]*:\/\//i.test(s0) ? s0 : "https://" + s0;
  let u;
  try { u = new URL(s); } catch (e) { return null; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.username || u.password || !u.hostname.includes(".")) return null;
  return u.href.length <= 200 ? u.href : null;
}

// Testo mostrato per il link: senza protocollo, accorciato con "..." se non entra nella riga
function siteLabel(href) {
  const u = new URL(href);
  let t = u.host + (u.pathname === "/" ? "" : u.pathname) + u.search + u.hash;
  const max = W - 4 - 6;                                 // 6 = lunghezza di "SITE: "
  if (visualWidth(t) > max) {
    let cut = "";
    for (const g of graphemes(t)) { if (visualWidth(cut + g + "...") > max) break; cut += g; }
    t = cut + "...";
  }
  return t;
}

function entryParts(it) {
  const d = new Date(it.ts * 1000), p = n => String(n).padStart(2, "0");
  const date = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());

  const rawName = clean(it.name).replace(/\n/g, " ");
  const dateStr = "DATE: " + date;

  const dateW = visualWidth(dateStr);
  const maxNameW = W - 4 - dateW - 7;

  let nameStr = "FROM: " + rawName;
  if (visualWidth(nameStr) > W - 4 - dateW - 1) {
    let truncated = "";
    for (const char of graphemes(rawName)) {
      if (visualWidth("FROM: " + truncated + "...") > maxNameW) break;
      truncated += char;
    }
    nameStr = "FROM: " + truncated + "...";
  }

  const nameW = visualWidth(nameStr);
  const padLen = Math.max(1, W - 4 - nameW - dateW);
  const headerLine = "| " + nameStr + " ".repeat(padLen) + dateStr + " |";

  const top = "+" + "-".repeat(W - 2) + "+";

  const bodyLines = wrapText(clean(it.msg), W - 4);
  const body = bodyLines.map(item => {
    const spaceRight = Math.max(0, W - 4 - item.width);
    return "| " + item.text + " ".repeat(spaceRight) + " |";
  });

  const head = [top, headerLine];
  const tail = [top, ...body, top];

  // l'URL viene sempre ricontrollato anche in lettura: se non e' valido la riga SITE non compare
  const href = normSite(it.site);
  if (!href) return { before: [...head, ...tail].join("\n") };

  const label = siteLabel(href);
  const pad = " ".repeat(Math.max(0, W - 4 - 6 - visualWidth(label))) + " |\n" + tail.join("\n");
  return { before: head.join("\n") + "\n| SITE: ", href, label, pad };
}

const wallEl = document.getElementById("gb-wall");
const moreEl = document.getElementById("gb-more");
const headEl = document.getElementById("gb-head");
const stEl = document.getElementById("gb-st");
const form = document.getElementById("gb-form");
const sendBtn = document.getElementById("gb-send");
let oldest = null, hasMore = false;

function addEntry(it, atTop) {
  const pre = document.createElement("pre");
  const part = entryParts(it);         // niente HTML dei visitatori: solo nodi di testo
  renderInto(pre, part.before);
  if (part.href) {
    const a = document.createElement("a");
    a.href = part.href; a.target = "_blank"; a.rel = "nofollow noopener noreferrer ugc";
    renderInto(a, part.label);
    pre.appendChild(a);
    renderInto(pre, part.pad);
  }
  const sp = document.createElement("pre"); sp.className = "sp"; sp.textContent = " ";
  const frag = document.createDocumentFragment(); frag.append(pre, sp);
  const m = document.getElementById("gb-msg"); if (m) m.remove();
  atTop ? wallEl.prepend(frag) : wallEl.append(frag);
}

function setHead(total) {
  const t = "+-[ GUESTBOOK ENTRIES: " + String(total).padStart(4, "0") + " ]";
  headEl.textContent = t.padEnd(W - 1, "-") + "+";
}

function setMore() {
  moreEl.textContent = "";
  if (!hasMore) return;
  const b = document.createElement("button");
  b.type = "button"; b.textContent = "[ SHOW OLDER SIGNATURES ]";
  b.style.marginLeft = "1ch"; b.onclick = () => load();
  moreEl.append(b);
}

async function load() {
  try {
    const url = API + "/signatures?limit=" + PER + (oldest ? "&before=" + oldest : "");
    const r = await fetch(url);
    if (!r.ok) throw 0;
    const j = await r.json();
    setHead(j.total);
    if (!j.items.length && !oldest) { document.getElementById("gb-msg").textContent = " the guestbook is still empty: be the first to sign!"; }
    j.items.forEach(it => { addEntry(it, false); oldest = it.id; });
    hasMore = !!j.more; setMore();
  } catch (e) {
    const m = document.getElementById("gb-msg");
    if (m) m.textContent = " guestbook temporarily offline. Please try again later.";
  }
}

function status(t) {
  const n = String(form.msg.value.length).padStart(3, "0");
  stEl.textContent = ("characters: " + n + "/" + MAXMSG + " | status: " + t).slice(0, 72);
}
form.msg.addEventListener("input", () => status("ready"));

form.addEventListener("submit", async ev => {
  ev.preventDefault();
  const name = clean(form.name.value).replace(/\n/g, " ").trim();
  const msg = clean(form.msg.value).trim();
  if (!name || !msg) { status("enter a name and a message"); return; }
  const site = normSite(form.site.value);
  if (site === null) { status("invalid site URL"); return; }
  sendBtn.disabled = true; status("sending...");
  try {
    const r = await fetch(API + "/signatures", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, msg, site, website: form.website.value })
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.item) {
      addEntry(j.item, true);
      form.msg.value = ""; status("signed, thank you!");
      const m = headEl.textContent.match(/(\d{4})/); if (m) setHead(+m[1] + 1);
    } else status((j.error || "error " + r.status).slice(0, 52));
  } catch (e) { status("guestbook unreachable"); }
  sendBtn.disabled = false;
});

load();
