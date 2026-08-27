export default async (request, context) => {
  const jsonResponse = (data, status = 200) => {
    return new Response(JSON.stringify(data), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  };

  if (request.method !== "POST") {
    return jsonResponse(
      {
        error: "Metodo non consentito. Usa POST."
      },
      405
    );
  }

  try {
    const body = await request.json();

    const idea =
      typeof body.idea === "string"
        ? body.idea.trim()
        : "";

    const marketData =
      body.marketData && typeof body.marketData === "object"
        ? body.marketData
        : {};

    if (!idea) {
      return jsonResponse(
        {
          error: "Manca l'idea del libro."
        },
        400
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      console.error("ANTHROPIC_API_KEY non configurata.");

      return jsonResponse(
        {
          error: "ANTHROPIC_API_KEY non configurata su Netlify."
        },
        500
      );
    }

    const prompt = `
Sei il motore VALIDATION™ della piattaforma BookAI.

Devi valutare la potenzialità editoriale e commerciale di un'idea di libro.

IDEA DELL'AUTORE:
${idea}

DATI DELLA MARKET INTELLIGENCE™:
${JSON.stringify(marketData, null, 2)}

VALUTA:

1. Domanda potenziale
2. Intensità della concorrenza
3. Specificità della nicchia
4. Chiarezza del pubblico
5. Problema o bisogno risolto
6. Differenziazione possibile
7. Intenzione d'acquisto potenziale
8. Opportunità editoriale
9. Rischio editoriale
10. Potenziale commerciale

CALCOLA UN BOOKAI SCORE DA 0 A 100.

INTERPRETAZIONE:

0-59 = ROSSO
60-74 = GIALLO
75-100 = VERDE

IMPORTANTE:

Il punteggio è una valutazione ragionata dell'idea.
NON è un dato statistico reale.

NON INVENTARE:

- vendite Amazon
- fatturati
- volumi di ricerca
- numero di concorrenti
- classifiche
- statistiche
- dati economici

Se servirebbero dati esterni, dichiaralo chiaramente.

BookAI deve poter dire anche che un'idea è debole o poco conveniente.

RESTITUISCI ESCLUSIVAMENTE JSON VALIDO.

STRUTTURA:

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

REGOLE:

- score deve essere un numero intero da 0 a 100.
- semaforo deve essere esclusivamente ROSSO, GIALLO oppure VERDE.
- giudizio breve e professionale.
- punti_forti: da 2 a 5 elementi.
- criticita: da 2 a 5 elementi.
- raccomandazione esclusivamente:
  PROSEGUIRE
  MIGLIORARE L'IDEA
  NON PROCEDERE

Scrivi tutto in italiano.

NON usare Markdown.

NON aggiungere testo prima o dopo il JSON.
`;

    const anthropicResponse = await fetch(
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

    const rawText = await anthropicResponse.text();

    if (!anthropicResponse.ok) {
      console.error(
        "Errore Anthropic:",
        anthropicResponse.status,
        rawText
      );

      return jsonResponse(
        {
          error:
            "Il motore AI ha restituito un errore.",
          status: anthropicResponse.status
        },
        500
      );
    }

    let anthropicData;

    try {
      anthropicData = JSON.parse(rawText);
    } catch (error) {
      console.error(
        "Risposta Anthropic non JSON:",
        rawText
      );

      return jsonResponse(
        {
          error: "Risposta non valida dal motore AI."
        },
        500
      );
    }

    let text = "";

    if (Array.isArray(anthropicData.content)) {
      text = anthropicData.content
        .filter(
          (item) =>
            item &&
            item.type === "text" &&
            typeof item.text === "string"
        )
        .map((item) => item.text)
        .join("\n")
        .trim();
    }

    if (!text) {
      console.error(
        "Anthropic non ha restituito testo:",
        anthropicData
      );

      return jsonResponse(
        {
          error:
            "Il motore AI non ha restituito contenuto."
        },
        500
      );
    }

    let jsonText = text.trim();

    if (jsonText.startsWith("```")) {
      jsonText = jsonText
        .replace(/^```json/i, "")
        .replace(/^```/i, "")
        .replace(/```$/i, "")
        .trim();
    }

    const firstBrace = jsonText.indexOf("{");
    const lastBrace = jsonText.lastIndexOf("}");

    if (
      firstBrace !== -1 &&
      lastBrace !== -1 &&
      lastBrace > firstBrace
    ) {
      jsonText = jsonText.slice(
        firstBrace,
        lastBrace + 1
      );
    }

    let result;

    try {
      result = JSON.parse(jsonText);
    } catch (error) {
      console.error(
        "JSON Validation non valido:",
        jsonText
      );

      return jsonResponse(
        {
          error:
            "Il motore AI ha restituito una risposta non valida."
        },
        500
      );
    }

    let score = Number(result.score);

    if (!Number.isFinite(score)) {
      score = 0;
    }

    score = Math.max(
      0,
      Math.min(100, Math.round(score))
    );

    let semaforo;

    if (score < 60) {
      semaforo = "ROSSO";
    } else if (score < 75) {
      semaforo = "GIALLO";
    } else {
      semaforo = "VERDE";
    }

    const raccomandazioni = [
      "PROCEDERE",
      "MIGLIORARE L'IDEA",
      "NON PROCEDERE"
    ];

    const raccomandazione =
      raccomandazioni.includes(
        result.raccomandazione
      )
        ? result.raccomandazione
        : "MIGLIORARE L'IDEA";

    const finalResult = {
      score,
      semaforo,

      giudizio:
        typeof result.giudizio === "string"
          ? result.giudizio
          : "",

      domanda:
        typeof result.domanda === "string"
          ? result.domanda
          : "",

      concorrenza:
        typeof result.concorrenza === "string"
          ? result.concorrenza
          : "",

      nicchia:
        typeof result.nicchia === "string"
          ? result.nicchia
          : "",

      target:
        typeof result.target === "string"
          ? result.target
          : "",

      bisogno:
        typeof result.bisogno === "string"
          ? result.bisogno
          : "",

      differenziazione:
        typeof result.differenziazione === "string"
          ? result.differenziazione
          : "",

      intenzione_acquisto:
        typeof result.intenzione_acquisto === "string"
          ? result.intenzione_acquisto
          : "",

      opportunita:
        typeof result.opportunita === "string"
          ? result.opportunita
          : "",

      rischio:
        typeof result.rischio === "string"
          ? result.rischio
          : "",

      potenziale_commerciale:
        typeof result.potenziale_commerciale === "string"
          ? result.potenziale_commerciale
          : "",

      punti_forti:
        Array.isArray(result.punti_forti)
          ? result.punti_forti
          : [],

      criticita:
        Array.isArray(result.criticita)
          ? result.criticita
          : [],

      raccomandazione,

      spiegazione_score:
        typeof result.spiegazione_score === "string"
          ? result.spiegazione_score
          : ""
    };

    return jsonResponse(finalResult, 200);

  } catch (error) {
    console.error(
      "Validation Function error:",
      error
    );

    return jsonResponse(
      {
        error:
          "Errore interno del Validation Engine."
      },
      500
    );
  }
};
