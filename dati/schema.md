# Schema dei dati — Segnale

## Scheda dati

I dati del festival sono gestiti attraverso **Supabase**, una piattaforma che mette a disposizione un database PostgreSQL accessibile tramite API.

Il progetto contiene due tabelle principali: `eventi` e `sedi`. Le pagine Programma e Info recuperano i dati direttamente dal database attraverso la libreria JavaScript `supabase-js`.

### Entità: Evento

| Campo | Tipo | Esempio | Descrizione |
|---|---|---|---|
| `id` | int8 (numero intero) | `1` | Identificativo univoco e stabile dell'evento, chiave primaria. |
| `titolo` | text | `"Lettere in movimento"` | Titolo dell'evento. |
| `data` | text | `"2026-06-12"` | Data dell'evento nel formato anno-mese-giorno. |
| `ora` | text | `"10:00"` | Ora di inizio. |
| `tipo` | text | `"Incontro"` | Tipologia dell'appuntamento. |
| `descrizione` | text | `"Come cambia un messaggio..."` | Breve descrizione dell'evento. |
| `immagine` | text | `"assets/lettere-in-movimento.svg"` | Percorso dell'immagine associata. |
| `testo_alt` | text | `"Lettere geometriche disposte su una griglia"` | Testo alternativo dell'immagine. |
| `sede_id` | int8 (numero intero) | `1` | Identificativo della sede in cui si svolge l'evento, chiave esterna. |

### Entità: Sede

| Campo | Tipo | Esempio | Descrizione |
|---|---|---|---|
| `id` | int8 (numero intero) | `1` | Identificativo univoco e stabile della sede, chiave primaria. |
| `nome` | text | `"Officina di prova"` | Nome della sede nel festival. |
| `indirizzo` | text | `"Corso Duca degli Abruzzi 24, Torino"` | Indirizzo della sede. |
| `luogo` | text | `"Politecnico, sede centrale"` | Indicazione della struttura o della zona in cui si trova la sede. |
| `immagine` | text | `"assets/luoghi/sede-centrale.jpg"` | Percorso dell'immagine della sede. |
| `immagine_alt` | text | `"Facciata della sede centrale del Politecnico"` | Testo alternativo dell'immagine della sede. |
| `latitudine` | float8 | `45.0619` | Coordinata geografica della sede. |
| `longitudine` | float8 | `7.6607` | Coordinata geografica della sede. |

### Chiavi e relazione

La chiave primaria di entrambe le entità è `id`: è numerica, univoca all'interno della rispettiva entità e stabile nel tempo.

Una sede può ospitare più eventi; ogni evento fa riferimento a una sede attraverso il campo `sede_id`, collegato alla chiave primaria `Sede.id` mediante una chiave esterna (foreign key).

La relazione è quindi di tipo uno-a