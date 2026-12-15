// Data e Visitatore
const d = new Date();
const dataString =
d.getDate().toString().padStart(2, "0") +
"/" +
(d.getMonth() + 1).toString().padStart(2, "0") +
"/" +
d.getFullYear();

const elData = document.getElementById("current-date");
if (elData) {
  elData.innerText = dataString;
}

// Funzione di supporto per aggiornare tutti gli elementi con classe o id visitor-id
function impostaContatore(valore) {
  document.querySelectorAll(".visitor-id, #visitor-id").forEach((el) => {
    el.innerText = valore;
  });
}

// Chiamata al Worker di Cloudflare
async function aggiornaContatore() {
  try {
    const response = await fetch("https://contatore-visite.ubisanso.workers.dev/");
    const data = await response.json();
    impostaContatore(data.count.toString().padStart(4, "0"));
  } catch (error) {
    impostaContatore("ERR!");
  }
}

aggiornaContatore();
