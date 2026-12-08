
// DATI DI COLLEGAMENTO A SUPABASE
const SUPABASE_URL = "https://xzhmgzavsojrakesmfxk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_33k-yqudRYER201d68PnlQ_LlnWiWjk";

// Crea il collegamento a Supabase
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const grigliaEventi = document.querySelector("#event-grid");

function mostraMessaggio(testo) {
  if (!grigliaEventi) return;

  const messaggio = document.createElement("p");
  messaggio.setAttribute("role", "status");
  messaggio.setAttribute("aria-live", "polite");
  messaggio.textContent = testo;

  grigliaEventi.replaceChildren(messaggio);
}

async function caricaEventi() {
  try {
    if (!grigliaEventi) {
      throw new Error("Non trovo l'elemento #event-grid nell'HTML.");
    }

    if (!window.supabase) {
      throw new Error("La libreria Supabase non è stata caricata.");
    }

    // Carica contemporaneamente eventi e sedi da Supabase
    const [risultatoEventi, risultatoSedi] = await Promise.all([
      supabaseClient
        .from("eventi")
        .select("*")
        .order("data", { ascending: true })
        .order("ora", { ascending: true }),

      supabaseClient
        .from("sedi")
        .select("*")
    ]);

    // Controlla eventuali errori restituiti da Supabase
    if (risultatoEventi.error) {
      throw risultatoEventi.error;
    }

    if (risultatoSedi.error) {
      throw risultatoSedi.error;
    }

    const eventi = risultatoEventi.data || [];
    const sedi = risultatoSedi.data || [];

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
