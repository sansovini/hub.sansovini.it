(() => {
  const API = "https://hub.sansovini.it/api/guestbook/signatures";
  const $ = (id) => document.getElementById(id);
  const form = $("firma"), lista = $("firme"), altre = $("altre");
  const stato = $("stato"), conta = $("conta"), totaleEl = $("totale");
  const { name: nome, site: sito, msg, website: trappola } = form.elements;
  const invia = form.querySelector("button");
  let totale = 0, numero = 0, ultimoId = null;

  // stesse chiavi del guestbook in homepage: il nome resta compilato
  try {
    nome.value = localStorage.getItem("gb_chat_name") || "";
    sito.value = localStorage.getItem("gb_chat_site") || "";
  } catch (_) {}

  function el(tag, classe, testo) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (testo !== undefined) e.textContent = testo;
    return e;
  }

  function mostraRisposta(box, testo) {
    box.querySelector(".risposta")?.remove();
    if (!testo) return;
    const r = el("div", "risposta");
    r.append(el("b", "", "Suroky replies:"), el("p", "", testo));
    box.querySelector("p").after(r);
  }

  function scheda(item, n) {
    const box = el("article", "firma"), testa = el("header");
    let autore = el("span", "nome", item.name);
    if (/^https?:\/\//i.test(item.site || "")) {
      autore = el("a", "nome", item.name);
      autore.href = item.site;
      autore.target = "_blank";
      autore.rel = "noopener noreferrer nofollow";
    }
    const quando = el("time", "", new Date(item.ts * 1000).toLocaleString("en-GB",
      { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }));
    testa.append(el("span", "numero", "#" + n), autore, quando);
    box.append(testa, el("p", "", item.msg));
    mostraRisposta(box, item.reply);
    return box;
  }

  const mostraTotale = () => totaleEl.textContent = String(totale).padStart(4, "0");

  async function carica() {
    altre.disabled = true;
    try {
      const url = new URL(API);
      url.searchParams.set("limit", "15");
      if (ultimoId) url.searchParams.set("before", ultimoId);
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();

      if (!ultimoId) {
        totale = numero = data.total;
        mostraTotale();
        lista.textContent = "";
        if (!data.items.length) lista.append(el("p", "vuota", "No signatures yet: be the first!"));
      }
      data.items.forEach((it) => lista.append(scheda(it, numero--)));
      if (data.items.length) ultimoId = data.items[data.items.length - 1].id;
      altre.hidden = !data.more;
      altre.textContent = "older signatures";
    } catch (_) {
      if (!ultimoId) lista.textContent = "Couldn't load the signatures. Reload the page to try again.";
      else altre.textContent = "loading failed, try again";
    } finally {
      altre.disabled = false;
    }
  }

  msg.addEventListener("input", () => conta.textContent = msg.value.length + "/280");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const dati = { name: nome.value.trim(), site: sito.value.trim(), msg: msg.value.trim(), website: trappola.value };
    if (!dati.name) { stato.textContent = "Write your name!"; nome.focus(); return; }
    if (!dati.msg) { stato.textContent = "Write a message!"; msg.focus(); return; }

    invia.disabled = true;
    stato.textContent = "signing...";
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dati)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.item) throw new Error(data.error || "Error " + res.status);

      try {
        localStorage.setItem("gb_chat_name", dati.name);
        localStorage.setItem("gb_chat_site", dati.site);
      } catch (_) {}

      lista.querySelector(".vuota")?.remove();
      // se la lista non è ancora caricata, ci penserà carica()
      if (lista.querySelector(".firma") || totaleEl.textContent === "0000") {
        lista.prepend(scheda(data.item, ++totale));
        mostraTotale();
      }
      msg.value = "";
      conta.textContent = "0/280";
      stato.textContent = "Signed, thank you!";
    } catch (err) {
      stato.textContent = err.message;
    } finally {
      invia.disabled = false;
    }
  });

  altre.addEventListener("click", carica);
  carica();
})();
