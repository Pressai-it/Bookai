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

    const prompt = `
Sei il motore Market Intelligence™ della piattaforma BookAI.

Analizza professionalmente questa idea editoriale:

"${idea}"

Devi produrre esclusivamente un oggetto JSON valido.

La struttura obbligatoria è:

{
  "argomento": "",
  "genere": "",
  "target": "",
  "problema_bisogno": "",
  "pubblico_possibile": "",
  "mercato": "",
  "alternative_esistenti": "",
  "domanda_potenziale": "",
  "concorrenza_editoriale": "",
  "bisogni_pubblico": "",
  "opportunita_editoriali": "",
  "market_opportunity": "",
  "valutazione": ""
}

REGOLE IMPORTANTI:

- Rispondi esclusivamente con JSON.
- Non utilizzare Markdown.
- Non utilizzare blocchi di codice.
- Non scrivere spiegazioni prima o dopo il JSON.
- Non inventare dati, statistiche, vendite, ranking Amazon o numeri di mercato.
- Formula invece ipotesi editoriali concrete sulla base dell'idea.
- Identifica il lettore più probabile.
- Identifica il problema o bisogno concreto.
- Indica il possibile mercato editoriale.
- Indica la concorrenza in termini qualitativi se non sono disponibili dati esterni.
- Indica le opportunità editoriali.
- La valutazione deve spiegare chiaramente se l'idea è interessante, debole oppure migliorabile e perché.
- Scrivi in italiano professionale.
`;

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "ANTHROPIC_API_KEY non configurata in Netlify."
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
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-5",
          max_tokens: 2500,
          temperature: 0,
          messages: [
            {
              role: "user",
              content: prompt
            }
          ]
        })
      }
    );

    const responseText = await response.text();

    if (!response.ok) {
      console.error("Anthropic API error:", responseText);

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

    let data;

    try {
      data = JSON.parse(responseText);
    } catch (error) {
      console.error("Risposta API Anthropic non valida:", responseText);

      return new Response(
        JSON.stringify({
          error: "Risposta non valida ricevuta dal motore AI."
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    let text = "";

    if (Array.isArray(data.content)) {
      text = data.content
        .filter((item) => item.type === "text")
        .map((item) => item.text)
        .join("\n")
        .trim();
    }

    if (!text) {
      console.error("Nessun testo ricevuto da Anthropic:", data);

      return new Response(
        JSON.stringify({
          error: "Il motore AI non ha restituito contenuto."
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
     * Claude dovrebbe restituire direttamente JSON.
     * Questa parte rende comunque il sistema più robusto
     * nel caso in cui venga restituito un blocco ```json ... ```
     * oppure del testo aggiuntivo.
     */

    let jsonText = text.trim();

    jsonText = jsonText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const firstBrace = jsonText.indexOf("{");
    const lastBrace = jsonText.lastIndexOf("}");

    if (firstBrace !== -1 && lastBrace !== -1) {
      jsonText = jsonText.slice(firstBrace, lastBrace + 1);
    }

    let result;

    try {
      result = JSON.parse(jsonText);
    } catch (error) {
      console.error("JSON Anthropic non interpretabile:", text);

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
     * Normalizzazione dei campi.
     * Se Claude omette accidentalmente un campo,
     * BookAI restituisce comunque una struttura completa.
     */

    const finalResult = {
      argomento: result.argomento || "",
      genere: result.genere || "",
      target: result.target || "",
      problema_bisogno: result.problema_bisogno || "",
      pubblico_possibile: result.pubblico_possibile || "",
      mercato: result.mercato || "",
      alternative_esistenti: result.alternative_esistenti || "",
      domanda_potenziale: result.domanda_potenziale || "",
      concorrenza_editoriale: result.concorrenza_editoriale || "",
      bisogni_pubblico: result.bisogni_pubblico || "",
      opportunita_editoriali: result.opportunita_editoriali || "",
      market_opportunity: result.market_opportunity || "",
      valutazione: result.valutazione || ""
    };

    return new Response(
      JSON.stringify(finalResult),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      }
    );

  } catch (error) {
    console.error("Market Intelligence Function error:", error);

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
