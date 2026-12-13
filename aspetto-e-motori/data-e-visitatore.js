// Data e Visitatore
const d = new Date();
const dataString =
d.getDate().toString().padStart(2, "0") +
"/" +
(d.getMonth() + 1).toString().padStart(2, "0") +
"/" +
d.getFullYear();
document.getElementById("current-date").innerText = dataString;

// Chiamata al Worker di Cloudflare
async function aggiornaContatore() {
  try {
    // Sostituisci questo URL con quello del tuo Worker appena creato
    const response = await fetch('https://contatore-visite.ubisanso.workers.dev/');
    const data = await response.json();

    document.getElementById("visitor-id").innerText = data.count.toString().padStart(4, "0");
  } catch (error) {
    document.getElementById("visitor-id").innerText = "ERR!";
  }
}

aggiornaContatore();
