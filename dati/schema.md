
# Schema dei dati — Segnale

## Scheda dati

I dati del festival sono gestiti attraverso un documento Google Sheets denominato "Segnale — dati", composto da due schede: `eventi` e `sedi`.

Entrambe le schede vengono pubblicate singolarmente sul web in formato CSV. La pagina Programma recupera i dati direttamente dagli URL pubblicati tramite la libreria JavaScript Papa Parse.

### Entità: Evento

| Campo | Tipo | Esempio | Descrizione |
|---|---|---|---|
| `id` | numero intero | `1` | Identificativo univoco e stabile dell'evento. |
| `titolo` | testo | `"Lettere in movimento"` | Titolo dell'evento. |
| `data` | testo | `"2026-06-12"` | Data dell'evento nel formato anno-mese-giorno. |
| `ora` | testo | `"10:00"` | Ora di inizio. |
| `tipo` | testo | `"Incontro"` | Tipologia dell'appuntamento. |
| `descrizione` | testo | `"Come cambia un messaggio..."` | Breve descrizione dell'evento. |
| `immagine` | testo | `"assets/lettere-in-movimento.svg"` | Percorso dell'immagine associata. |
| `testo_alt` | testo | `"Lettere geometriche disposte su una griglia"` | Testo alternativo dell'immagine. |
| `sede_id` | numero intero | `1` | Identificativo della sede in cui si svolge l'evento. |

### Entità: Sede

| Campo | Tipo | Esempio | Descrizione |
|---|---|---|---|
| `id` | numero intero | `1` | Identificativo univoco e stabile della sede. |
| `nome` | testo | `"Officina di prova"` | Nome della sede nel festival. |
| `indirizzo` | testo | `"Corso Duca degli Abruzzi 24, Torino"` | Indirizzo della sede. |

### Chiavi e relazione

La chiave primaria di entrambe le entità è `id`: è numerica, univoca all'interno della rispettiva entità e stabile nel tempo.

Una sede può ospitare più eventi; ogni evento fa riferimento a una sede attraverso il campo `sede_id`, collegato a `Sede.id`.

Se l'identificativo della sede associata a un evento non corrisponde a nessuna sede presente nel foglio `sedi`, la pagina mostra la dicitura «Sede da definire».

### Quantità

I dati iniziali comprendono sei eventi e tre sedi.

### Gestione e aggiornamento dei dati

I dati sono gestiti tramite il documento Google Sheets "Segnale — dati", organizzato in due schede:

- `eventi`: contiene le informazioni relative agli appuntamenti.
- `sedi`: contiene i nomi e gli indirizzi delle sedi.

Le due schede vengono pubblicate singolarmente sul web in formato CSV.

Per aggiornare i contenuti è sufficiente modificare le celle del documento Google Sheets, senza intervenire direttamente sui file JavaScript o effettuare un nuovo commit sulla repository.

La pagina recupera i dati dagli URL CSV pubblicati attraverso Papa Parse. Per visualizzare le modifiche è necessario aggiornare la pagina.

### Che cosa mostra la pagina

La pagina Programma legge i dati delle schede `eventi` e `sedi` e mostra per ogni appuntamento:

- titolo;
- data e ora;
- tipologia;
- descrizione;
- immagine e relativo testo alternativo;
- nome della sede associata.

Se l'identificativo della sede non corrisponde a nessuna sede presente nel foglio, viene mostrato il messaggio «Sede da definire».

La pagina gestisce inoltre diverse condizioni:

- durante il caricamento mostra «Caricamento degli appuntamenti…»;
- se non sono presenti eventi mostra «Al momento non ci sono appuntamenti.»;
- se si verifica un errore nel caricamento dei CSV mostra un messaggio di errore.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        int id PK
        string nome
        string indirizzo
    }
    EVENTO {
        int id PK
        string titolo
        string data
        string ora
        string tipo
        string descrizione
        string immagine
        string testo_alt
        int sede_id FK
    }
```
