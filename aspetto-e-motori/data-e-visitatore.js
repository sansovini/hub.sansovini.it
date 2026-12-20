// Data e Visitatore, usa un worker di cloudflare per registrare semplicemente un numero, che aumenta di uno ogni volta che qualcuno carica una pagina contenente questo script. Conta anche i bot ovviamente, e non registrando nessun IP se si apre la pagina più volte di fila lo considera ogni volta un evento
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

function impostaContatore(valore) {
  document.querySelectorAll(".visitor-id, #visitor-id").forEach((el) => {
    el.innerText = valore;
  });
}

async function aggiornaContatore() {
  try {
    const response = await fetch("https://contatore-visite.ubisanso.workers.dev/?p=" + encodeURIComponent(location.pathname));
    const data = await response.json();
    impostaContatore(data.count.toString().padStart(4, "0"));
  } catch (error) {
    impostaContatore("ERR!");
  }
}

aggiornaContatore();
