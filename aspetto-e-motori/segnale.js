// Avvisa il worker del bottone solo dopo un'interazione reale,
// indicando anche su quale pagina è avvenuta (?p=)
(() => {
  const eventi = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"];

  function segnala(e) {
    if (!e.isTrusted) return; // evento finto creato da uno script
    const img = document.querySelector('img[src*="button.gif"]');
    if (!img) return; // bottone non ancora inserito: riprova al prossimo evento
    eventi.forEach((n) => removeEventListener(n, segnala));
    const u = new URL(img.src, location.href);
    u.searchParams.set("p", location.pathname);
    navigator.sendBeacon(u.toString(), navigator.webdriver ? "webdriver" : "ok");
  }

  eventi.forEach((n) => addEventListener(n, segnala, { passive: true }));
})();
