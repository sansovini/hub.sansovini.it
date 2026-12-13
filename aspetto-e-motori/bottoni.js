/* COME SI USA

   Pagine normali
        <div class="btns" data-bottoni></div>
        <script src="https://hub.sansovini.it/ascii/aspetto-e-motori/bottoni.js" defer></script>
      Il file riempie da solo ogni elemento con l'attributo data-bottoni.

   Pagine del blog
        <div class="btns"></div>      (data-bottoni e' facoltativo)
        <script src=".../bottoni.js" defer></script>   (prima o dopo blog.js, indifferente)
      Qui sono le cornici di blog.js a riempire il primo .btns, leggendo
      window.BLOG_BOTTONI_HTML, che questo file definisce.
*/

(function () {
  'use strict';

  const CARTELLA_HUB = 'https://hub.sansovini.it/media/bottoni/';

  const LARGHEZZA = 88;
  const ALTEZZA = 31;
  const ANTICIPO = 400;

  const hub = (file, alt, href, dim) => ({ src: CARTELLA_HUB + file, alt, href, ...dim });
  const ext = (src, alt, href, dim) => ({ src, alt, href, ...dim });
  const raw = (html) => ({ html });



  const BOTTONI = [
    ext('https://44nifty.com/img/buttons/misc-iuse3.gif', ':3', 'https://44nifty.com/home'),
    ext('https://hub.sansovini.it/button.gif?dest=visite-al-mio-sito', 'I love ascii button', 'https://hub.sansovini.it/'),
    raw(`<span class="inc"><iframe src="https://incr.easrng.net/badge?key=hub-sansovini-it" style="background:url(https://incr.easrng.net/bg.gif)" title="increment badge" width="88" height="31" frameborder="0" scrolling="no" loading="lazy"></iframe></span>`),
    ext('https://44nifty.com/img/buttons/bi2.png', '44nifty', 'https://www.treccani.it/enciclopedia/lgbt/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/brands/scp.png', 'scp', 'https://scp-wiki.wikidot.com/'),
    hub('nyan-cat.gif', 'Nyan Cat', 'https://espy.world/'),
    hub('archive.png', 'Archive', 'https://archive.org/'),
    hub('kawaii.png', 'Kawaii', 'https://stupied.net/'),
    hub('no-omofobia.png', 'No omofobia', 'https://www.ordinepsicologier.it/it/omofobia-terapie-riparative'),
    ext('https://tamanotchi.world/includes/img/tamanotchi.gif', 'tamaNOTchi', 'https://tamanotchi.world/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/page-info/truecolour-solaris.png', 'truecolour solaris', 'https://zeusofthecrows.github.io/stadt/'),
    hub('google-is-evil.gif', 'Google is Evil', 'https://www.eff.org/'),
    hub('antinazi.gif', 'Anti-Nazi', 'https://petrichoran.wtf/'),
    hub('built_with_microsoft_notepad.gif', 'Built with Microsoft Notepad', 'https://clubpeguinfan.neocities.org/'),
    hub('do-piracy-now.gif', 'Do Piracy Now', 'https://petrichoran.wtf/'),
    hub('linux_powered.gif', 'Linux Powered', 'https://clubpeguinfan.neocities.org/'),
    hub('button2-88x31.gif', 'Hub Sansovini GIF', 'https://hub.sansovini.it/'),
    hub('internet-explorer.gif', 'Internet Explorer 5', 'https://clubpeguinfan.neocities.org/'),
    hub('msdos-page.gif', 'MS-DOS Page', 'https://cobradile.neocities.org/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/page-info/dark-mode.png', 'dark mode', 'https://zeusofthecrows.github.io/stadt/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/page-info/cookies.png', 'cookies', 'https://zeusofthecrows.github.io/stadt/'),
    ext('https://yesterweb.org/no-to-web3/img/roly-saynotoweb3.gif', 'say no to web3', 'https://yesterweb.org/no-to-web3/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/taskbar/colemak.png', 'i use colemak', 'https://colemak.org/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/taskbar/seed.png', 'seed your torrents', 'https://www.bittorrent.com/'),
    ext('https://tilde.town/~lucidiot/img/logos/tildetown_anim2.gif', 'tilde.town', 'https://tilde.town/'),
    ext('https://zeusofthecrows.github.io/stadt/assets/images/buttons/taskbar/best-viewed-with.png', 'best viewed with', 'https://torquuato.github.io/torquato/home'),
    hub('best-viewed-on-desktop.gif', 'Best viewed on desktop'),
    hub('cowsyspace.gif', 'Cowsy Space', 'https://melonland.net/surf-navigator?site=624'),
    hub('glitchwolf4.gif', 'Glitchwolf', 'https://glitchwolf47.nekoweb.org/'),
    hub('hate-win11-bl.gif', 'I hate Windows 11', 'https://www.linux.org/pages/download/'),
    hub('html5.png', 'HTML5', 'https://html5up.net/'),
    hub('internet-archive.png', 'Internet Archive', 'https://archive.org/'),
    hub('No-Cookie.gif', 'No Cookie', 'https://www.i-dont-care-about-cookies.eu/it/'),
    hub('numeratore.gif', 'Numeratore', 'https://hub.sansovini.it/'),
    hub('Rick-Roll.gif', 'Rick Roll', 'https://www.youtube.com/watch?v=xvFZjo5PgG0'),
    hub('spamtonshop.gif', 'Spamton Shop', 'https://ne0nbandit.art/cable'),
    hub('star.gif', 'Star', 'https://thematildenet.nekoweb.org/webringz.html'),
    hub('stars.gif', 'Stars'),
    hub('thefallenangel.png', 'The Fallen Angel', 'https://melonking.net/melon?z=/hidden/loading'),
    hub('Warning.png', 'Warning'),
    hub('webmasterUTlove.gif', 'Webmaster UT love', 'https://store.steampowered.com/app/391540/Undertale/'),
    hub('wikipedia.gif', 'Wikipedia', 'https://it.wikipedia.org/'),
    hub('www.png', 'WWW', 'https://melonking.net/'),

    // ---- Aggiungi i nuovi bottoni qui sotto ----
    // hub('nuovo-bottone.gif', 'Nome del bottone', 'https://link.it'),
  ];



  const esc = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function htmlBottone(b) {
    if (b.html) return b.html.trim();            // caso speciale: HTML a mano
    const img =
      '<img src="' + esc(b.src) + '" alt="' + esc(b.alt) + '" title="' + esc(b.alt) + '"' +
      ' width="' + (b.w || LARGHEZZA) + '" height="' + (b.h || ALTEZZA) + '"' +
      ' loading="lazy" decoding="async" fetchpriority="low" referrerpolicy="no-referrer">';
    return b.href
      ? '<a href="' + esc(b.href) + '" target="_blank" rel="noopener">' + img + '</a>'
      : img;
  }

  const HTML_COMPLETO = '\n' + BOTTONI.map(htmlBottone).join('\n') + '\n';


  window.BOTTONI_HTML = HTML_COMPLETO;
  window.BLOG_BOTTONI_HTML = HTML_COMPLETO;



  function riempi(contenitore) {
    if (contenitore.firstElementChild) return;
    contenitore.innerHTML = HTML_COMPLETO;
  }

  const osservati = new WeakSet();
  const osservatore = 'IntersectionObserver' in window
    ? new IntersectionObserver((voci) => {
        voci.forEach((v) => {
          if (v.isIntersecting) {
            riempi(v.target);
            osservatore.unobserve(v.target);
          }
        });
      }, { rootMargin: ANTICIPO + 'px 0px' })
    : null;

  function prepara(c) {
    if (osservati.has(c) || c.firstElementChild) return;
    osservati.add(c);
    if (osservatore) osservatore.observe(c); else riempi(c);
  }

  function scansiona() {
    document.querySelectorAll('[data-bottoni]').forEach(prepara);
  }


  let inAttesa = false;
  function scansionaPresto() {
    if (inAttesa) return;
    inAttesa = true;
    requestAnimationFrame(() => { inAttesa = false; scansiona(); });
  }

  function avvia() {
    scansiona();

    new MutationObserver((mutazioni) => {
      for (const m of mutazioni) {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && (n.hasAttribute('data-bottoni') || n.querySelector('[data-bottoni]'))) {
            scansionaPresto();
            return;
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('load', scansiona);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', avvia);
  } else {
    avvia();
  }

  window.Bottoni = { lista: BOTTONI, riempi, scansiona };
})();
