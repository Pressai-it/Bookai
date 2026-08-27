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
    const marketData = body.marketData || {};

    if (!idea) {
      return new Response(
        JSON.stringify({
          error: "Manca l'idea del libro."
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
Sei il motore VALIDATION™ della piattaforma BookAI.

Devi valutare la potenzialità editoriale e commerciale di un'idea di libro.

IDEA:
${idea}

DATI DELLA MARKET INTELLIGENCE™:
${JSON.stringify(marketData, null, 2)}

VALUTA L'IDEA SECONDO QUESTI CRITERI:

1. Domanda potenziale
2. Intensità della concorrenza
3. Specificità della nicchia
4. Chiarezza del pubblico
5. Problema/bisogno risolto
6. Differenziazione possibile
7. Intenzione d'acquisto potenziale
8. Opportunità editoriale
9. Rischio editoriale
10. Potenziale commerciale

CALCOLA UN BOOKAI SCORE DA 0 A 100.

INTERPRETAZIONE DEL PUNTEGGIO:

0-59 = ROSSO
60-74 = GIALLO
75-100 = VERDE

IMPORTANTE:

Il punteggio deve essere una valutazione ragionata dell'idea e NON deve essere presentato come un dato di mercato reale.

Non inventare:
- vendite Amazon
- fatturati
- volumi di ricerca
- numero di concorrenti
- classifiche
- statistiche
- dati economici

Se per una valutazione servirebbero dati esterni, dichiaralo chiaramente.

La piattaforma deve essere capace di dire anche che un'idea è debole o poco conveniente.

Restituisci ESCLUSIVAMENTE JSON valido.

STRUTTURA OBBLIGATORIA:

{
  "score": 0,
  "semaforo": "",
  "giudizio": "",
  "domanda": "",
  "concorrenza": "",
  "nicchia": "",
  "target": "",
  "bisogno": "",
  "differenziazione": "",
  "intenzione_acquisto": "",
  "opportunita": "",
  "rischio": "",
  "potenziale_commerciale": "",
  "punti_forti": [],
  "criticita": [],
  "raccomandazione": "",
  "spiegazione_score": ""
}

REGOLE FINALI:

- score deve essere un numero intero tra 0 e 100.
- semaforo deve essere esclusivamente "ROSSO", "GIALLO" oppure "VERDE".
- giudizio deve essere breve e professionale.
- punti_forti deve contenere da 2 a 5 elementi.
- criticita deve contenere da 2 a 5 elementi.
- raccomandazione deve essere una di queste tre:
  "PROCEDERE"
  "MIGLIORARE L'IDEA"
  "NON PROCEDERE"
- Scrivi tutto in italiano.
- Non usare Markdown.
- Non aggiungere testo prima o dopo il JSON.
`;

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "ANTHROPIC_API_KEY non configurata."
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
          max_tokens: 3000,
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
    } catch {
      return new Response(
        JSON.stringify({
          error: "Risposta API non valida."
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

    let jsonText = text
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
    } catch {
      console.error("JSON Validation non valido:", text);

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

    const score = Math.max(
      0,
      Math.min(
        100,
        Number.isFinite(Number(result.score))
          ? Math.round(Number(result.score))
          : 0
      )
    );

    let semaforo = result.semaforo;

    if (score < 60) {
      semaforo = "ROSSO";
    } else if (score < 75) {
      semaforo = "GIALLO";
    } else {
      semaforo = "VERDE";
    }

    const finalResult = {
      score,
      semaforo,
      giudizio: result.giudizio || "",
      domanda: result.domanda || "",
      concorrenza: result.concorrenza || "",
      nicchia: result.nicchia || "",
      target: result.target || "",
      bisogno: result.bisogno || "",
      differenziazione: result.differenziazione || "",
      intenzione_acquisto: result.intenzione_acquisto || "",
      opportunita: result.opportunita || "",
      rischio: result.rischio || "",
      potenziale_commerciale: result.potenziale_commerciale || "",
      punti_forti: Array.isArray(result.punti_forti)
        ? result.punti_forti
        : [],
      criticita: Array.isArray(result.criticita)
        ? result.criticita
        : [],
      raccomandazione: result.raccomandazione || "",
      spiegazione_score: result.spiegazione_score || ""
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
    console.error("Validation Function error:", error);

    return new Response(
      JSON.stringify({
        error: "Errore interno del Validation Engine."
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
