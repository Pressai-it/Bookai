import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

function App() {
  const [idea, setIdea] = useState("");
  const [profile, setProfile] = useState(null);
  const [marketAnalysis, setMarketAnalysis] = useState(null);
  const [validation, setValidation] = useState(null);
  const [validationLoading, setValidationLoading] = useState(false);
  const [validationError, setValidationError] = useState("");

  const analyzeIdea = (event) => {
    event.preventDefault();

    if (!idea.trim()) return;

    setProfile({
      idea: idea.trim(),
      status: "Profilo iniziale creato",
    });

    setMarketAnalysis(null);
    setValidation(null);
    setValidationError("");
  };

  const analyzeMarket = async () => {
    if (!profile) return;

    try {
      const response = await fetch(
        "/.netlify/functions/market-intelligence",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            idea: profile.idea,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Errore durante l'analisi del mercato."
        );
      }

      setMarketAnalysis(data);
      setValidation(null);
      setValidationError("");
    } catch (error) {
      console.error(error);

      setMarketAnalysis({
        error: error.message || "Errore nell'analisi del mercato.",
      });
    }
  };

  const validateIdea = async () => {
    if (!profile) return;

    setValidationLoading(true);
    setValidationError("");

    try {
      const response = await fetch(
        "/.netlify/functions/validation",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            idea: profile.idea,
            marketData: marketAnalysis || {},
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Errore durante la validazione."
        );
      }

      setValidation(data);
    } catch (error) {
      console.error(error);
      setValidationError(
        error.message || "Errore nella validazione dell'idea."
      );
    } finally {
      setValidationLoading(false);
    }
  };

  const scoreClass =
    validation?.score >= 75
      ? "score-green"
      : validation?.score >= 60
      ? "score-yellow"
      : "score-red";

  return (
    <div className="app">

      <header className="header">
        <div className="logo">
          Book<span>AI</span>
        </div>

        <div className="header-user">
          Metodo BookAI
        </div>
      </header>

      <main className="main">

        <section className="hero">

          <div className="eyebrow">
            DISCOVERY ENGINE
          </div>

          <h1>
            Diamo forma alla tua idea.
          </h1>

          <p>
            Parti da un'idea, anche molto semplice.
            BookAI la trasformerà in un progetto editoriale
            strutturato.
          </p>

        </section>


        {/* PUNTO 1 */}

        <section className="discovery-card">

          <div className="section-label">
            01 — IDEA
          </div>

          <h2>
            Qual è l'idea del tuo libro?
          </h2>

          <p className="helper-text">
            Non serve avere già un titolo o un progetto completo.
            Raccontaci semplicemente cosa vorresti scrivere.
          </p>

          <form onSubmit={analyzeIdea}>

            <textarea
              value={idea}
              onChange={(event) => setIdea(event.target.value)}
              placeholder="Es. Vorrei scrivere un libro sul marketing per piccoli negozi..."
              rows="7"
            />

            <button
              type="submit"
              disabled={!idea.trim()}
            >
              Analizza la mia idea
            </button>

          </form>

        </section>


        {/* IDEA PROFILE */}

        {profile && (

          <section className="profile-card">

            <div className="profile-header">

              <div>

                <div className="section-label">
                  IDEA PROFILE™
                </div>

                <h2>
                  Profilo iniziale del progetto
                </h2>

              </div>

              <div className="profile-status">
                {profile.status}
              </div>

            </div>


            <div className="profile-grid">

              <div className="profile-item">
                <span>IDEA</span>
                <p>{profile.idea}</p>
              </div>

              <div className="profile-item">
                <span>ARGOMENTO</span>
                <p>
                  {marketAnalysis?.argomento || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>GENERE</span>
                <p>
                  {marketAnalysis?.genere || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>TARGET</span>
                <p>
                  {marketAnalysis?.target || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>PROBLEMA / BISOGNO</span>
                <p>
                  {marketAnalysis?.problema_bisogno || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>PUBBLICO POSSIBILE</span>
                <p>
                  {marketAnalysis?.pubblico_possibile || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>MERCATO</span>
                <p>
                  {marketAnalysis?.mercato || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>ALTERNATIVE ESISTENTI</span>
                <p>
                  {marketAnalysis?.alternative_esistenti || "Da analizzare"}
                </p>
              </div>

            </div>

          </section>

        )}


        {/* PUNTO 2 */}

        {profile && (

          <section className="market-card">

            <div className="section-label">
              02 — MARKET INTELLIGENCE™
            </div>

            <h2>
              Prima di scrivere, conosciamo il mercato.
            </h2>

            <p className="helper-text">
              BookAI analizza domanda, concorrenza, pubblico,
              bisogni e opportunità per capire come trasformare
              l'idea in un progetto editoriale competitivo.
            </p>


            {marketAnalysis?.error ? (

              <div className="market-result">
                <h3>Errore nell'analisi</h3>
                <p>{marketAnalysis.error}</p>
              </div>

            ) : (

              <>
                <div className="market-grid">

                  <div className="market-item">
                    <span>DOMANDA POTENZIALE</span>
                    <p>
                      {marketAnalysis
                        ? marketAnalysis.domanda_potenziale
                        : "Da analizzare"}
                    </p>
                  </div>

                  <div className="market-item">
                    <span>CONCORRENZA EDITORIALE</span>
                    <p>
                      {marketAnalysis
                        ? marketAnalysis.concorrenza_editoriale
                        : "Da analizzare"}
                    </p>
                  </div>

                  <div className="market-item">
                    <span>PUBBLICO</span>
                    <p>
                      {marketAnalysis
                        ? marketAnalysis.pubblico_possibile
                        : "Da analizzare"}
                    </p>
                  </div>

                  <div className="market-item">
                    <span>BISOGNI DEL PUBBLICO</span>
                    <p>
                      {marketAnalysis
                        ? marketAnalysis.bisogni_pubblico
                        : "Da analizzare"}
                    </p>
                  </div>

                  <div className="market-item">
                    <span>OPPORTUNITÀ EDITORIALI</span>
                    <p>
                      {marketAnalysis
                        ? marketAnalysis.opportunita_editoriali
                        : "Da analizzare"}
                    </p>
                  </div>

                </div>


                {!marketAnalysis && (

                  <button
                    type="button"
                    onClick={analyzeMarket}
                  >
                    Analizza il mercato
                  </button>

                )}


                {marketAnalysis && !marketAnalysis.error && (

                  <div className="market-result">

                    <div className="profile-status">
                      Analisi del mercato completata
                    </div>

                    <h3>
                      MARKET OPPORTUNITY™
                    </h3>

                    <p>
                      {marketAnalysis.market_opportunity}
                    </p>

                    {marketAnalysis.valutazione && (
                      <>
                        <h3>
                          VALUTAZIONE
                        </h3>

                        <p>
                          {marketAnalysis.valutazione}
                        </p>
                      </>
                    )}

                  </div>

                )}

              </>
            )}

          </section>

        )}


        {/* PUNTO 3 */}

        {profile && marketAnalysis && !marketAnalysis.error && (

          <section className="validation-card">

            <div className="section-label">
              03 — VALIDATION™
            </div>

            <h2>
              Quanto è forte questa idea?
            </h2>

            <p className="helper-text">
              BookAI valuta la potenzialità editoriale e commerciale
              dell'idea prima di procedere alla progettazione del libro.
            </p>


            {!validation && (

              <button
                type="button"
                onClick={validateIdea}
                disabled={validationLoading}
              >
                {validationLoading
                  ? "Validazione in corso..."
                  : "Valida questa idea"}
              </button>

            )}


            {validationError && (

              <div className="market-result">
                <h3>
                  Errore nella validazione
                </h3>

                <p>
                  {validationError}
                </p>
              </div>

            )}


            {validation && (

              <div className="validation-result">

                <div className={`score-box ${scoreClass}`}>

                  <div className="score-label">
                    BOOKAI SCORE™
                  </div>

                  <div className="score-number">
                    {validation.score}
                  </div>

                  <div className="score-max">
                    / 100
                  </div>

                  <div className="traffic-light">
                    {validation.semaforo}
                  </div>

                </div>


                <div className="validation-summary">

                  <h3>
                    {validation.giudizio}
                  </h3>

                  <p>
                    {validation.spiegazione_score}
                  </p>

                  <div className="recommendation">
                    RACCOMANDAZIONE:{" "}
                    <strong>
                      {validation.raccomandazione}
                    </strong>
                  </div>

                </div>


                <div className="validation-grid">

                  <div className="validation-item">
                    <span>DOMANDA</span>
                    <p>{validation.domanda}</p>
                  </div>

                  <div className="validation-item">
                    <span>CONCORRENZA</span>
                    <p>{validation.concorrenza}</p>
                  </div>

                  <div className="validation-item">
                    <span>NICCHIA</span>
                    <p>{validation.nicchia}</p>
                  </div>

                  <div className="validation-item">
                    <span>TARGET</span>
                    <p>{validation.target}</p>
                  </div>

                  <div className="validation-item">
                    <span>BISOGNO</span>
                    <p>{validation.bisogno}</p>
                  </div>

                  <div className="validation-item">
                    <span>DIFFERENZIAZIONE</span>
                    <p>{validation.differenziazione}</p>
                  </div>

                  <div className="validation-item">
                    <span>INTENZIONE D'ACQUISTO</span>
                    <p>{validation.intenzione_acquisto}</p>
                  </div>

                  <div className="validation-item">
                    <span>OPPORTUNITÀ</span>
                    <p>{validation.opportunita}</p>
                  </div>

                  <div className="validation-item">
                    <span>RISCHIO</span>
                    <p>{validation.rischio}</p>
                  </div>

                  <div className="validation-item">
                    <span>POTENZIALE COMMERCIALE</span>
                    <p>{validation.potenziale_commerciale}</p>
                  </div>

                </div>


                <div className="validation-columns">

                  <div>
                    <h3>
                      PUNTI DI FORZA
                    </h3>

                    <ul>
                      {validation.punti_forti?.map(
                        (item, index) => (
                          <li key={index}>
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  </div>


                  <div>
                    <h3>
                      CRITICITÀ
                    </h3>

                    <ul>
                      {validation.criticita?.map(
                        (item, index) => (
                          <li key={index}>
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                </div>

              </div>

            )}

          </section>

        )}

      </main>

    </div>
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
