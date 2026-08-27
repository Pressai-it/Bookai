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
Sei il motore di Market Intelligence™ della piattaforma BookAI.

Il tuo compito è analizzare un'idea editoriale prima che venga trasformata in un libro.

IDEA DELL'AUTORE:
${idea}

Analizza questa idea dal punto di vista editoriale e commerciale.

Devi produrre una valutazione concreta, professionale e comprensibile.

Restituisci ESCLUSIVAMENTE un JSON valido con questa struttura:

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

REGOLE:

1. Non usare risposte generiche come "da verificare", "da analizzare" o "dipende".
2. Formula una prima ipotesi concreta sulla base dell'idea ricevuta.
3. Distingui chiaramente tra ciò che può essere dedotto dall'idea e ciò che richiederebbe dati esterni.
4. Non inventare dati di vendita, numeri di mercato, classifiche Amazon o statistiche.
5. Se un dato richiede una fonte esterna, dichiaralo chiaramente senza inventare il dato.
6. Individua il possibile lettore reale del libro.
7. Individua il problema concreto che il libro potrebbe risolvere.
8. Individua opportunità editoriali realistiche.
9. La valutazione finale deve spiegare se l'idea appare interessante, debole o migliorabile e perché.
10. Scrivi in italiano professionale.
11. Non usare Markdown.
12. Restituisci soltanto JSON valido.
`;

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
          max_tokens: 2500,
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

    if (!response.ok) {
      const errorText = await response.text();

      console.error("Anthropic API error:", errorText);

      return new Response(
        JSON.stringify({
          error: "Errore nella comunicazione con il motore AI.",
          details: errorText
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    const data = await response.json();

    const text = data.content?.[0]?.text || "";

    let result;

    try {
      result = JSON.parse(text);
    } catch {
      console.error("Risposta non JSON:", text);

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
    console.error("Function error:", error);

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
