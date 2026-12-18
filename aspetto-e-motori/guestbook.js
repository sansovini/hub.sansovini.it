(() => {
    const API_URL = "https://hub.sansovini.it/api/guestbook/signatures";
    const LIMIT = 15;


    const target = Array.from(document.querySelectorAll(".win")).find((win) => {
        const h2 = win.querySelector("h2");
        const link = h2?.querySelector('a[href*="/guestbook"]');
        return link || (h2 && h2.textContent.trim().toLowerCase() === "guestbook");
    })?.querySelector(".vuoto");

    if (!target) return;


    const style = document.createElement("style");
    style.textContent = `
    .gb-chat {
        display: flex;
        flex-direction: column;
        height: 330px;
        color: var(--testo, #dfe8ff);
        font-size: 12.5px;
        line-height: 1.45;
    }
    .gb-feed {
        flex: 1;
        overflow-y: auto;
        padding: 4px 6px 6px 2px;
        display: flex;
        flex-direction: column;
        gap: 7px;
        scrollbar-width: thin;
        scrollbar-color: var(--muto, #8590c8) transparent;
    }
    .gb-feed::-webkit-scrollbar { width: 5px; }
    .gb-feed::-webkit-scrollbar-thumb { background: var(--muto, #8590c8); border-radius: 2px; }
    .gb-more-btn {
        align-self: center;
        background: transparent;
        border: 1px dashed var(--linea, rgba(140,160,255,.55));
        color: var(--luce, #9fe8ff);
        font: inherit;
        font-size: 11px;
        padding: 2px 8px;
        cursor: pointer;
        margin-bottom: 4px;
    }
    .gb-more-btn:hover { color: var(--ambra, #ffc247); border-color: var(--ambra, #ffc247); }
    .gb-msg {
        background: var(--vetro, rgba(5,7,26,.74));
        border-left: 2px solid var(--linea, rgba(140,160,255,.55));
        padding: 4px 7px;
        border-radius: 0 3px 3px 0;
        word-break: break-word;
    }
    .gb-msg-head {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 6px;
        font-size: 11px;
        margin-bottom: 2px;
    }
    .gb-author {
        color: var(--ambra, #ffc247);
        font-weight: bold;
    }
    .gb-author a {
        color: var(--luce, #9fe8ff);
        text-decoration: underline dotted;
    }
    .gb-author a:hover { color: var(--ambra, #ffc247); }
    .gb-time {
        color: var(--muto, #8590c8);
        font-size: 10px;
        flex-shrink: 0;
    }
    .gb-text {
        margin: 0;
        white-space: pre-wrap;
        color: var(--testo, #dfe8ff);
    }
    .gb-info {
        text-align: center;
        color: var(--muto, #8590c8);
        font-size: 11.5px;
        margin: auto 0;
    }
    .gb-form {
        border-top: 1px solid var(--linea, rgba(140,160,255,.55));
        padding-top: 8px;
        margin-top: 6px;
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
    .gb-meta-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 5px;
    }
    .gb-input-row {
        display: flex;
        gap: 5px;
        align-items: stretch;
    }
    .gb-in {
        width: 100%;
        min-width: 0;
        background: rgba(0, 0, 0, 0.65);
        border: 1px solid var(--linea, rgba(140,160,255,.55));
        border-radius: 2px;
        color: var(--testo, #dfe8ff);
        font: inherit;
        font-size: 12px;
        padding: 4px 6px;
        outline: none;
    }
    .gb-in::placeholder { color: var(--muto, #8590c8); opacity: 0.8; }
    .gb-in:focus {
        border-color: var(--luce, #9fe8ff);
        box-shadow: 0 0 6px rgba(159, 232, 255, 0.25);
    }
    textarea.gb-in {
        resize: none;
        height: 30px;
        max-height: 72px;
        line-height: 1.35;
    }
    .gb-send {
        background: rgba(159, 232, 255, 0.12);
        border: 1px solid var(--luce, #9fe8ff);
        border-radius: 2px;
        color: var(--luce, #9fe8ff);
        font: inherit;
        font-size: 13px;
        padding: 0 10px;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.15s, color 0.15s, box-shadow 0.15s;
    }
    .gb-send:hover:not(:disabled),
 .gb-send:focus-visible:not(:disabled) {
     background: var(--luce, #9fe8ff);
     color: #05071a;
     box-shadow: 0 0 8px var(--luce, #9fe8ff);
     outline: none;
 }
 .gb-send:disabled { opacity: 0.45; cursor: wait; }
 .gb-foot {
     display: flex;
     justify-content: space-between;
     font-size: 10.5px;
     color: var(--muto, #8590c8);
 }
 .gb-err { color: var(--ambra, #ffc247); }
 .gb-hp {
     position: absolute !important;
     left: -9999px !important;
     width: 1px !important;
     height: 1px !important;
     opacity: 0 !important;
     pointer-events: none !important;
 }
 `;
 document.head.appendChild(style);


 target.classList.remove("vuoto");
 target.innerHTML = `
 <div class="gb-chat">
 <div class="gb-feed" id="gb-feed" aria-live="polite">
 <div class="gb-info" id="gb-loading">connessione al canale...</div>
 </div>

 <form class="gb-form" id="gb-form" autocomplete="off" novalidate>
 <div class="gb-meta-row">
 <input class="gb-in" type="text" name="name" autocomplete="off" maxlength="24" placeholder="NAME *" aria-label="Nome (Requires)" required>
 <input class="gb-in" type="text" name="site" autocomplete="url" maxlength="150" placeholder="website (opz.)" aria-label="website (optional)" inputmode="url" autocapitalize="off" spellcheck="false">
 </div>

 <input class="gb-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">

 <div class="gb-input-row">
 <textarea class="gb-in" name="msg" autocomplete="off" maxlength="280" rows="1" placeholder="write your message" aria-label="Message" required></textarea>
 <button class="gb-send" type="submit" id="gb-send" title="Send Message" aria-label="Send Message">&#10148;</button>
 </div>

 <div class="gb-foot">
 <span id="gb-status">Comments are completely anonymous.</span>
 <span id="gb-count">0/280</span>
 </div>
 </form>
 </div>
 `;

 const feed = target.querySelector("#gb-feed");
 const form = target.querySelector("#gb-form");
 const nameIn = form.elements.name;
 const siteIn = form.elements.site;
 const msgIn = form.elements.msg;
 const hpIn = form.elements.website;
 const sendBtn = target.querySelector("#gb-send");
 const statusEl = target.querySelector("#gb-status");
 const countEl = target.querySelector("#gb-count");

 let oldestId = null;
 let hasMore = false;
 let isLoading = false;


 try {
     nameIn.value = localStorage.getItem("gb_chat_name") || "";
     siteIn.value = localStorage.getItem("gb_chat_site") || "";
 } catch (_) {}

 function setStatus(text, isError = false) {
     statusEl.textContent = text;
     statusEl.classList.toggle("gb-err", isError);
 }

 function formatTime(ts) {
     if (!ts) return "";
     const d = new Date(ts * 1000);
     const pad = (n) => String(n).padStart(2, "0");
     return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
 }

 function renderMessage(item) {
     const row = document.createElement("div");
     row.className = "gb-msg";
     row.dataset.id = item.id;

     const head = document.createElement("div");
     head.className = "gb-msg-head";

     const author = document.createElement("span");
     author.className = "gb-author";

     if (item.site && /^https?:\/\//i.test(item.site)) {
         const a = document.createElement("a");
         a.href = item.site;
         a.target = "_blank";
         a.rel = "noopener noreferrer nofollow";
         a.textContent = item.name;
         a.title = item.site;
         author.appendChild(a);
     } else {
         author.textContent = item.name;
     }

     const time = document.createElement("span");
     time.className = "gb-time";
     time.textContent = formatTime(item.ts);

     head.append(author, time);

     const text = document.createElement("p");
     text.className = "gb-text";
     text.textContent = item.msg;

     row.append(head, text);
     return row;
 }

 function updateLoadMoreButton() {
     let btn = feed.querySelector(".gb-more-btn");
     if (hasMore) {
         if (!btn) {
             btn = document.createElement("button");
             btn.type = "button";
             btn.className = "gb-more-btn";
             btn.textContent = "^ messaggi precedenti ^";
             btn.addEventListener("click", () => loadMessages(true));
             feed.prepend(btn);
         }
     } else if (btn) {
         btn.remove();
     }
 }

 async function loadMessages(older = false) {
     if (isLoading) return;
     isLoading = true;

     try {
         const url = new URL(API_URL, window.location.origin);
         url.searchParams.set("limit", String(LIMIT));
         if (older && oldestId) url.searchParams.set("before", oldestId);

         const res = await fetch(url.toString());
         if (!res.ok) throw new Error(`HTTP ${res.status}`);
         const data = await res.json();

         target.querySelector("#gb-loading")?.remove();

         const items = Array.isArray(data.items) ? data.items : [];
         hasMore = Boolean(data.more);

         if (!older && items.length === 0) {
             feed.innerHTML = `<div class="gb-info">nessun messaggio ancora.<br>scrivi tu il primo!</div>`;
             return;
         }

         if (items.length > 0) {
             oldestId = items[items.length - 1].id;
             const chronological = items.slice().reverse();

             if (older) {
                 const prevHeight = feed.scrollHeight;
                 const moreBtn = feed.querySelector(".gb-more-btn");
                 const frag = document.createDocumentFragment();
                 chronological.forEach((it) => frag.appendChild(renderMessage(it)));
                 if (moreBtn) {
                     moreBtn.after(frag);
                 } else {
                     feed.prepend(frag);
                 }
                 updateLoadMoreButton();
                 feed.scrollTop = feed.scrollHeight - prevHeight;
             } else {
                 feed.innerHTML = "";
                 chronological.forEach((it) => feed.appendChild(renderMessage(it)));
                 updateLoadMoreButton();
                 feed.scrollTop = feed.scrollHeight;
             }
         }
     } catch (err) {
         if (!older) {
             feed.innerHTML = `<div class="gb-info gb-err">errore caricamento chat</div>`;
         }
         setStatus("offline", true);
     } finally {
         isLoading = false;
     }
 }


 msgIn.addEventListener("input", () => {
     countEl.textContent = `${msgIn.value.length}/280`;
     msgIn.style.height = "30px";
     msgIn.style.height = Math.min(msgIn.scrollHeight, 72) + "px";
 });


 msgIn.addEventListener("keydown", (e) => {
     if (e.key === "Enter" && !e.shiftKey) {
         e.preventDefault();
         form.requestSubmit();
     }
 });


 form.addEventListener("submit", async (e) => {
     e.preventDefault();

     const name = nameIn.value.trim();
     const site = siteIn.value.trim();
     const msg = msgIn.value.trim();

     if (!name) {
         setStatus("write a name!", true);
         nameIn.focus();
         return;
     }
     if (!msg) {
         setStatus("Write a message!", true);
         msgIn.focus();
         return;
     }

     sendBtn.disabled = true;
     setStatus("sending...");

     try {
         const res = await fetch(API_URL, {
             method: "POST",
             headers: { "Content-Type": "application/json" },
             body: JSON.stringify({
                 name,
                 site,
                 msg,
                 website: hpIn.value
             })
         });

         const data = await res.json().catch(() => ({}));
         if (!res.ok) {
             throw new Error(data.error || `Errore ${res.status}`);
         }

         try {
             localStorage.setItem("gb_chat_name", name);
             localStorage.setItem("gb_chat_site", site);
         } catch (_) {}


         feed.querySelector(".gb-info")?.remove();
         if (data.item) {
             feed.appendChild(renderMessage(data.item));
             feed.scrollTop = feed.scrollHeight;
         }

         msgIn.value = "";
         msgIn.style.height = "30px";
         countEl.textContent = "0/280";
         setStatus("Sent!");
         setTimeout(() => setStatus("write yr msg"), 2000);
     } catch (err) {
         setStatus(err.message || "Error...", true);
     } finally {
         sendBtn.disabled = false;
         msgIn.focus();
     }
 });


 loadMessages(false);
})();
