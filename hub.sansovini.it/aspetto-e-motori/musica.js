/* Questo bellissimo ed accuratissimo player audio sfrutta i wiki commons che altro non sono che una scappatoia per non violare il copright di qualche rottinculo.
   Per usarlo ti basta includere questo file nella pagina scrivendo <script src="https://hub.sansovini.it/aspetto-e-motori/musica.js"></script> e ti fa tutto da solo (sono un grande)*/
(function () {
  /* Lista canzoni */
  /* Nomi dei file su Wikimedia Commons */
  const BRANI = [
    "W._A._Mozart_-_Requiem,_K._626_(Bruno_Walter,_Wiener_Philharmoniker,_Wiener_Staatsopernchor,_1956)_-_08._Lacrimosa.ogg",
    "Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.ogg",
    "Gymnopedie_No._2_(ISRC_USUAN1100786).mp3",
    "Tchaikovsky,_Concerto_No.1_in_B-flat_minor_Op.23,_I._Allegro.ogg",
    "ICBSA_Verdi_-_Messa_da_requiem_parte_03,_Dies_irae.ogg"
  ];
  const url = (nome) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(nome);

  /* ── STILE ── */
  const style = document.createElement("style");
  style.textContent = `
    #player {
      position: fixed;
      top: 10px;
      right: 14px;
      z-index: 10;
      font-family: "Courier New", monospace;
      font-size: 18px;
      line-height: 1;
      white-space: pre;
      user-select: none;
    }
    #player button {
      background: none;
      border: none;
      padding: 4px;
      margin: 0;
      font: inherit;
      color: inherit;
      text-shadow: inherit;
      cursor: pointer;
    }
    #player button:hover { opacity: 0.6; }
    #player-info { font-size: 12px; margin-right: 4px; }
  `;
  document.head.appendChild(style);

  /* player */
  const player = document.createElement("div");
  player.id = "player";
  player.innerHTML =
    '<span id="player-info">1/' + BRANI.length + '</span>' +
    '<button id="btn-play" type="button" title="Play / Pausa" aria-label="Play / Pausa">[ &gt; ]</button>' +
    '<button id="btn-next" type="button" title="Brano successivo" aria-label="Brano successivo">[ &gt;&gt; ]</button>';
  document.body.appendChild(player);

  /* LOGICA */
  const audio = new Audio();
  audio.preload = "none";
  let i = 0;
  audio.src = url(BRANI[i]);

  const btnPlay = document.getElementById("btn-play");
  const btnNext = document.getElementById("btn-next");
  const info = document.getElementById("player-info");

  function aggiorna() {
    btnPlay.textContent = audio.paused ? "[ > ]" : "[ || ]";
    info.textContent = (i + 1) + "/" + BRANI.length;
  }

  function carica(n, riproduci) {
    i = (n + BRANI.length) % BRANI.length;
    audio.src = url(BRANI[i]);
    if (riproduci) audio.play().catch(() => {});
    aggiorna();
  }

  btnPlay.addEventListener("click", () => {
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  });
  btnNext.addEventListener("click", () => carica(i + 1, true));

  audio.addEventListener("play", aggiorna);
  audio.addEventListener("pause", aggiorna);
  audio.addEventListener("ended", () => carica(i + 1, true));  // passa al brano dopo, in loop

  let errori = 0;
  audio.addEventListener("playing", () => { errori = 0; });
  audio.addEventListener("error", () => {
    if (++errori < BRANI.length) carica(i + 1, true);  // brano non caricabile: salta al successivo
  });

  aggiorna();
})();
