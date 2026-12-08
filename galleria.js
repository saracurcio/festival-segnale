
// DATI DI COLLEGAMENTO A SUPABASE
// Utilizza gli stessi valori inseriti in programma.js

const SUPABASE_URL = "https://xzhmgzavsojrakesmfxk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_33k-yqudRYER201d68PnlQ_LlnWiWjk";

// Crea il collegamento a Supabase
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// Elementi HTML
const galleriaLuoghi = document.querySelector("#galleria-luoghi");
const contenitoreGalleria = document.querySelector(".luoghi-swiper");
const messaggioGalleria = document.querySelector("#messaggio-galleria");
const controlliGalleria = document.querySelector("#controlli-galleria");

const elencoSedi = document.querySelector("#elenco-sedi");
const messaggioSedi = document.querySelector("#messaggio-sedi");

// Mostra un messaggio nella galleria
function mostraMessaggioGalleria(testo) {
  messaggioGalleria.textContent = testo;
}

// Mostra un messaggio nell'elenco delle sedi
function mostraMessaggioSedi(testo) {
  messaggioSedi.textContent = testo;
}

// Inizializza Swiper dopo aver creato le fotografie
function inizializzaGalleria() {
  new Swiper(".luoghi-swiper", {
    slidesPerView: 1,
    spaceBetween: 24,
    rewind: true,

    keyboard: {
      enabled: true,
      onlyInViewport: true
    },

    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev"
    },

    a11y: {
      prevSlideMessage: "Fotografia precedente",
      nextSlideMessage: "Fotografia successiva"
    }
  });
}

// Crea la galleria fotografica
function creaGalleria(sedi) {
  if (sedi.length === 0) {
    mostraMessaggioGalleria(
      "Al momento non sono disponibili fotografie delle sedi."
    );
    return;
  }

  const fotografie = document.createDocumentFragment();

  sedi.forEach(sede => {
    const figura = document.createElement("figure");
    figura.className = "swiper-slide venue-slide";

    const immagine = document.createElement("img");
    immagine.src = sede.immagine || "";
    immagine.alt = sede.immagine_alt || sede.nome || "Fotografia della sede";
    immagine.loading = "lazy";

    const didascalia = document.createElement("figcaption");

    const informazioni = [
      sede.nome,
      sede.luogo,
      sede.indirizzo
    ].filter(Boolean);

    didascalia.textContent = informazioni.join(" — ");

    figura.append(immagine, didascalia);
    fotografie.append(figura);
  });

  galleriaLuoghi.replaceChildren(fotografie);

  mostraMessaggioGalleria("");

  contenitoreGalleria.hidden = false;
  controlliGalleria.hidden = false;

  inizializzaGalleria();
}

// Crea le schede delle sedi
function creaElencoSedi(sedi, eventi) {
  if (sedi.length === 0) {
    mostraMessaggioSedi(
      "Al momento non sono disponibili sedi del festival."
    );
    return;
  }

  const schede = document.createDocumentFragment();

  sedi.forEach(sede => {
    const elemento = document.createElement("li");

    // Nome della sede
    const nome = document.createElement("strong");
    nome.textContent = sede.nome || "Sede senza nome";

    elemento.append(nome);

    // Luogo
    if (sede.luogo) {
      const luogo = document.createElement("p");
      luogo.textContent = sede.luogo;
      elemento.append(luogo);
    }

    // Indirizzo
    if (sede.indirizzo) {
      const indirizzo = document.createElement("p");
      indirizzo.textContent = sede.indirizzo;
      elemento.append(indirizzo);
    }

    // Collegamento a Google Maps
    if (sede.indirizzo || sede.nome) {
      const collegamento = document.createElement("a");

      const destinazione = sede.indirizzo || sede.nome;

      collegamento.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(destinazione);

      collegamento.textContent = "Apri su Google Maps";
      collegamento.target = "_blank";
      collegamento.rel = "noopener noreferrer";

      elemento.append(collegamento);
    }

    // Eventi associati alla sede
    const titoloEventi = document.createElement("h3");
    titoloEventi.textContent = "Appuntamenti";
    elemento.append(titoloEventi);

    const eventiSede = eventi.filter(
      evento => Number(evento.sede_id) === Number(sede.id)
    );

    if (eventiSede.length > 0) {
      const listaEventi = document.createElement("ul");

      eventiSede.forEach(evento => {
        const voceEvento = document.createElement("li");

        const titoloEvento = document.createElement("strong");
        titoloEvento.textContent =
          evento.titolo || "Evento senza titolo";

        const dettagliEvento = document.createElement("p");

        dettagliEvento.textContent = [
          evento.data,
          evento.ora,
          evento.tipo
        ].filter(Boolean).join(" · ");

        voceEvento.append(titoloEvento, dettagliEvento);
        listaEventi.append(voceEvento);
      });

      elemento.append(listaEventi);

    } else {
      const nessunEvento = document.createElement("p");
      nessunEvento.textContent =
        "Al momento non sono previsti appuntamenti in questa sede.";

      elemento.append(nessunEvento);
    }

    schede.append(elemento);
  });

  elencoSedi.replaceChildren(schede);

  mostraMessaggioSedi("");
  elencoSedi.hidden = false;
}

// Carica sedi ed eventi da Supabase
async function caricaLuoghi() {
  try {
    if (!window.supabase) {
      throw new Error("La libreria Supabase non è stata caricata.");
    }

    // Recupera contemporaneamente sedi ed eventi
    const [risultatoSedi, risultatoEventi] = await Promise.all([
      supabaseClient
        .from("sedi")
        .select("*")
        .order("id", { ascending: true }),

      supabaseClient
        .from("eventi")
        .select("*")
        .order("data", { ascending: true })
        .order("ora", { ascending: true })
    ]);

    // Controlla gli errori
    if (risultatoSedi.error) {
      throw risultatoSedi.error;
    }

    if (risultatoEventi.error) {
      throw risultatoEventi.error;
    }

    const sedi = risultatoSedi.data || [];
    const eventi = risultatoEventi.data || [];

    console.log("Sedi caricate:", sedi.length);
    console.log("Eventi caricati:", eventi.length);

    // Genera la galleria e le schede
    creaGalleria(sedi);
    creaElencoSedi(sedi, eventi);

  } catch (errore) {
    console.error("Errore nel caricamento dei luoghi:", errore);

    mostraMessaggioGalleria(
      "Non è stato possibile caricare le fotografie delle sedi."
    );

    mostraMessaggioSedi(
      "Non è stato possibile caricare le informazioni delle sedi. Riprova più tardi."
    );
  }
}

// Avvia il caricamento
caricaLuoghi();
