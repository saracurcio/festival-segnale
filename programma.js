
const grigliaEventi = document.querySelector("#event-grid");

// URL dei fogli Google pubblicati come CSV
const URL_EVENTI = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS-UVCbWxw7o6blaS7IIFYY-PgyRXwoG_2fMCahO4DUM6S6knHwgP09ydCK5A2HgGFhTXpas0kTUxBA/pub?gid=738430279&single=true&output=csv";

const URL_SEDI = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS-UVCbWxw7o6blaS7IIFYY-PgyRXwoG_2fMCahO4DUM6S6knHwgP09ydCK5A2HgGFhTXpas0kTUxBA/pub?gid=224124331&single=true&output=csv";

function mostraMessaggio(testo) {
  const messaggio = document.createElement("p");
  messaggio.setAttribute("role", "status");
  messaggio.setAttribute("aria-live", "polite");
  messaggio.textContent = testo;

  grigliaEventi.replaceChildren(messaggio);
}

// Legge un CSV pubblicato su Google Sheets tramite Papa Parse
function leggiCSV(url, colonneRichieste) {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,

      complete: function (risultato) {
        const colonne = risultato.meta.fields || [];

        const colonneMancanti = colonneRichieste.filter(
          colonna => !colonne.includes(colonna)
        );

        if (colonneMancanti.length > 0) {
          reject(
            new Error(
              "Mancano queste colonne nel CSV: " +
              colonneMancanti.join(", ")
            )
          );
          return;
        }

        if (risultato.errors.length > 0) {
          console.error("Errori nella lettura del CSV:", risultato.errors);
          reject(new Error("Errore durante la lettura del CSV."));
          return;
        }

        resolve(risultato.data);
      },

      error: function (errore) {
        reject(errore);
      }
    });
  });
}

async function caricaEventi() {
  try {
    if (!grigliaEventi) {
      throw new Error("Non trovo l'elemento #event-grid nell'HTML.");
    }

    if (typeof Papa === "undefined") {
      throw new Error("Papa Parse non è stato caricato.");
    }

    // Carica contemporaneamente eventi e sedi
    const [eventi, sedi] = await Promise.all([
      leggiCSV(URL_EVENTI, [
        "id",
        "titolo",
        "data",
        "ora",
        "tipo",
        "descrizione",
        "immagine",
        "testo_alt",
        "sede_id"
      ]),

      leggiCSV(URL_SEDI, [
        "id",
        "nome",
        "indirizzo"
      ])
    ]);

    console.log("Eventi caricati:", eventi.length);
    console.log("Sedi caricate:", sedi.length);

    // Se non ci sono eventi, mostra il messaggio
    if (eventi.length === 0) {
      mostraMessaggio("Al momento non ci sono appuntamenti.");
      return;
    }

    // Crea una mappa per collegare ogni evento alla sua sede
    const sediPerId = new Map(
      sedi.map(sede => [Number(sede.id), sede])
    );

    const schede = document.createDocumentFragment();

    eventi.forEach(evento => {
      const scheda = document.createElement("article");
      scheda.className = "event-card";

      const immagine = document.createElement("img");
      immagine.src = evento.immagine || "";
      immagine.alt = evento.testo_alt || "";
      immagine.width = 900;
      immagine.height = 600;
      immagine.loading = "lazy";

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";

      meta.textContent = [
        evento.data,
        evento.ora,
        evento.tipo
      ].filter(Boolean).join(" · ");

      const titolo = document.createElement("h3");
      titolo.textContent = evento.titolo || "Evento senza titolo";

      const descrizione = document.createElement("p");
      descrizione.textContent = evento.descrizione || "";

      const luogo = document.createElement("p");
      luogo.className = "event-place";

      const etichetta = document.createElement("strong");
      etichetta.textContent = "Sede: ";

      const sede = sediPerId.get(Number(evento.sede_id));

      luogo.append(
        etichetta,
        sede ? sede.nome : "Sede da definire"
      );

      corpo.append(meta, titolo, descrizione, luogo);
      scheda.append(immagine, corpo);

      schede.append(scheda);
    });

    grigliaEventi.replaceChildren(schede);

  } catch (errore) {
    console.error("Errore nel caricamento degli eventi:", errore);

    if (grigliaEventi) {
      mostraMessaggio(
        "Non è stato possibile caricare gli appuntamenti. Riprova più tardi."
      );
    }
  }
}

caricaEventi();
