export default async (request, context) => {
  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({
        error: "Metodo non consentito. Usa POST."
      }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }

  try {
    const body = await request.json();

    const idea = body.idea?.trim();
    const action = body.action || "idea-profile";
    const profile = body.profile || null;

    if (!idea) {
      return new Response(
        JSON.stringify({
          error: "Inserisci un'idea per il libro."
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    let prompt = "";

    /*
     * ============================================================
     * IDEA PROFILE
     * ============================================================
     */

    if (action === "idea-profile") {

      prompt = `
Sei BookAI, un sistema professionale di sviluppo editoriale.

Devi analizzare l'idea di un autore e trasformarla in un IDEA PROFILE™ concreto.

IDEA DELL'AUTORE:
${idea}

Analizza l'idea dal punto di vista editoriale.

Devi identificare:

1. L'argomento centrale del libro.
2. Il genere editoriale più adatto.
3. Il target principale.
4. Il problema o bisogno concreto che il libro può risolvere.
5. Il pubblico possibile.
6. Il mercato editoriale di riferimento.
7. Le principali alternative editoriali già esistenti.

IMPORTANTE:

- Non essere generico.
- Non utilizzare formule come "da analizzare", "da verificare" o "dipende".
- Fai una prima valutazione concreta sulla base dell'idea.
- Non inventare statistiche.
- Non inventare dati Amazon.
- Non inventare dati di vendita.
- Se non puoi conoscere un dato senza una fonte esterna, formula una valutazione qualitativa.
- Scrivi in italiano professionale.
- Il risultato deve essere utile per decidere come sviluppare il libro.

Restituisci ESCLUSIVAMENTE JSON valido.

Struttura obbligatoria:

{
  "idea": "${idea.replace(/"/g, '\\"')}",
  "topic": "",
  "genre": "",
  "target": "",
  "problem": "",
  "audience": "",
  "market": "",
  "existingAlternatives": ""
}

Non aggiungere testo fuori dal JSON.
`;
    }

    /*
     * ============================================================
     * MARKET ANALYSIS
     * ============================================================
     */

    else if (action === "market-analysis") {

      prompt = `
Sei il Market Intelligence Engine™ di BookAI.

Devi effettuare una prima analisi strategica del mercato editoriale
relativa all'idea di libro indicata dall'autore.

IDEA:
${idea}

PROFILO EDITORIALE:
${JSON.stringify(profile || {}, null, 2)}

Analizza:

1. DOMANDA POTENZIALE
Valuta qualitativamente quanto il problema affrontato possa avere
una domanda reale presso il pubblico.

2. CONCORRENZA EDITORIALE
Valuta il livello presumibile di concorrenza nel settore.

3. PUBBLICO
Identifica il pubblico più interessante dal punto di vista editoriale
e commerciale.

4. BISOGNI DEL PUBBLICO
Individua i bisogni concreti che il libro dovrebbe soddisfare.

5. OPPORTUNITÀ EDITORIALI
Individua angoli, posizionamenti o elementi differenzianti che
potrebbero rendere il libro più interessante rispetto alle alternative.

6. MARKET OPPORTUNITY
Formula una valutazione sintetica dell'opportunità complessiva.

7. SUMMARY
Spiega in modo chiaro se l'idea appare interessante, debole,
troppo competitiva oppure migliorabile.

REGOLE IMPORTANTI:

- Non inventare numeri.
- Non inventare vendite Amazon.
- Non inventare classifiche.
- Non inventare volumi di ricerca.
- Non dichiarare dati quantitativi che non possiedi.
- Distingui sempre le valutazioni qualitative dai dati che richiederebbero fonti esterne.
- Devi comunque fornire una valutazione concreta.
- Non usare "da verificare" come unica risposta.
- Non usare "da analizzare".
- Scrivi in italiano professionale.
- Non usare Markdown.
- Restituisci esclusivamente JSON valido.

Struttura obbligatoria:

{
  "demand": "",
  "competition": "",
  "audience": "",
  "needs": "",
  "opportunities": "",
  "marketOpportunity": "",
  "summary": ""
}

Non aggiungere testo fuori dal JSON.
`;
    }

    else {
      return new Response(
        JSON.stringify({
          error: "Azione non riconosciuta."
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    /*
     * ============================================================
     * CHIAMATA AD ANTHROPIC
     * ============================================================
     */

    if (!process.env.ANTHROPIC_API_KEY) {
      console.error("ANTHROPIC_API_KEY non configurata.");

      return new Response(
        JSON.stringify({
          error: "La chiave API Anthropic non è configurata su Netlify."
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    const response = await fetch(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01"
        },

        body: JSON.stringify({
          model: "claude-sonnet-4-5",
          max_tokens: 3000,
          temperature: 0.2,

          messages: [
            {
              role: "user",
              content: prompt
            }
          ]
        })
      }
    );

    /*
     * ============================================================
     * GESTIONE ERRORI ANTHROPIC
     * ============================================================
     */

    if (!response.ok) {

      const errorText = await response.text();

      console.error(
        "Errore Anthropic:",
        response.status,
        errorText
      );

      return new Response(
        JSON.stringify({
          error: "Errore nella comunicazione con il motore AI."
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    /*
     * ============================================================
     * LETTURA RISPOSTA
     * ============================================================
     */

    const data = await response.json();

    const text = data.content?.[0]?.text || "";

    if (!text) {

      console.error("Anthropic non ha restituito testo.");

      return new Response(
        JSON.stringify({
          error: "Il motore AI non ha restituito una risposta."
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    /*
     * ============================================================
     * CONVERSIONE JSON
     * ============================================================
     */

    let result;

    try {

      result = JSON.parse(text);

    } catch (parseError) {

      console.error(
        "Risposta Anthropic non valida:",
        text
      );

      return new Response(
        JSON.stringify({
          error: "Il motore AI ha restituito una risposta non valida."
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    /*
     * ============================================================
     * RISPOSTA A BOOKAI
     * ============================================================
     */

    return new Response(
      JSON.stringify(result),
      {
        status: 200,

        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {

    console.error(
      "Errore interno Market Intelligence:",
      error
    );

    return new Response(
      JSON.stringify({
        error: "Errore interno del Market Intelligence Engine."
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
