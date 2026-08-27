import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

function App() {
  const [idea, setIdea] = useState("");
  const [profile, setProfile] = useState(null);
  const [marketAnalysis, setMarketAnalysis] = useState(null);

  const analyzeIdea = (event) => {
    event.preventDefault();

    if (!idea.trim()) return;

    setProfile({
      idea: idea.trim(),
      status: "Profilo iniziale creato",
    });

    setMarketAnalysis(null);
  };

  const analyzeMarket = async () => {
    if (!profile) return;

    setMarketAnalysis({
      status: "Analisi del mercato in corso...",
      demand: "Analisi in corso...",
      competition: "Analisi in corso...",
      audience: "Analisi in corso...",
      needs: "Analisi in corso...",
      opportunities: "Analisi in corso...",
    });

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

      setMarketAnalysis({
        status: "Analisi del mercato completata",

        topic: profile.idea,

        demand:
          data.domanda_potenziale ||
          "Informazione non disponibile.",

        competition:
          data.concorrenza_editoriale ||
          "Informazione non disponibile.",

        audience:
          data.pubblico_possibile ||
          "Informazione non disponibile.",

        needs:
          data.bisogni_pubblico ||
          "Informazione non disponibile.",

        opportunities:
          data.opportunita_editoriali ||
          "Informazione non disponibile.",

        argomento:
          data.argomento ||
          "Informazione non disponibile.",

        genere:
          data.genere ||
          "Informazione non disponibile.",

        target:
          data.target ||
          "Informazione non disponibile.",

        problema:
          data.problema_bisogno ||
          "Informazione non disponibile.",

        mercato:
          data.mercato ||
          "Informazione non disponibile.",

        alternative:
          data.alternative_esistenti ||
          "Informazione non disponibile.",

        marketOpportunity:
          data.market_opportunity ||
          "Informazione non disponibile.",

        valutazione:
          data.valutazione ||
          "Informazione non disponibile.",
      });
    } catch (error) {
      console.error("Market Intelligence error:", error);

      setMarketAnalysis({
        status: "Errore nell'analisi",

        demand:
          "Impossibile completare l'analisi.",

        competition:
          error.message ||
          "Errore di comunicazione con il motore AI.",

        audience: "—",

        needs: "—",

        opportunities: "—",
      });
    }
  };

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
                  {marketAnalysis?.problema || "Da analizzare"}
                </p>
              </div>

              <div className="profile-item">
                <span>PUBBLICO POSSIBILE</span>
                <p>
                  {marketAnalysis?.audience || "Da analizzare"}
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
                  {marketAnalysis?.alternative || "Da analizzare"}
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


            <div className="market-grid">

              <div className="market-item">

                <span>
                  DOMANDA POTENZIALE
                </span>

                <p>
                  {marketAnalysis
                    ? marketAnalysis.demand
                    : "Da analizzare"}
                </p>

              </div>


              <div className="market-item">

                <span>
                  CONCORRENZA EDITORIALE
                </span>

                <p>
                  {marketAnalysis
                    ? marketAnalysis.competition
                    : "Da analizzare"}
                </p>

              </div>


              <div className="market-item">

                <span>
                  PUBBLICO
                </span>

                <p>
                  {marketAnalysis
                    ? marketAnalysis.audience
                    : "Da analizzare"}
                </p>

              </div>


              <div className="market-item">

                <span>
                  BISOGNI DEL PUBBLICO
                </span>

                <p>
                  {marketAnalysis
                    ? marketAnalysis.needs
                    : "Da analizzare"}
                </p>

              </div>


              <div className="market-item">

                <span>
                  OPPORTUNITÀ EDITORIALI
                </span>

                <p>
                  {marketAnalysis
                    ? marketAnalysis.opportunities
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


            {marketAnalysis && (

              <div className="market-result">

                <div className="profile-status">
                  {marketAnalysis.status}
                </div>

                <h3>
                  MARKET OPPORTUNITY™
                </h3>

                <p>
                  {marketAnalysis.marketOpportunity ||
                    "L'analisi del mercato è stata elaborata dal motore BookAI."}
                </p>

                {marketAnalysis.valutazione && (

                  <div className="market-evaluation">

                    <h3>
                      VALUTAZIONE
                    </h3>

                    <p>
                      {marketAnalysis.valutazione}
                    </p>

                  </div>

                )}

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
