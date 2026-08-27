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

  const analyzeMarket = () => {
    if (!profile) return;

    setMarketAnalysis({
      status: "Analisi preliminare completata",
      topic: profile.idea,
      demand: "Da verificare con dati di mercato reali",
      competition: "Da verificare",
      audience: "Da definire attraverso l'analisi del mercato",
      needs: "Da individuare",
      opportunities: "Da individuare attraverso l'analisi competitiva",
    });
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
                <p>Da analizzare</p>
              </div>

              <div className="profile-item">
                <span>GENERE</span>
                <p>Da analizzare</p>
              </div>

              <div className="profile-item">
                <span>TARGET</span>
                <p>Da analizzare</p>
              </div>

              <div className="profile-item">
                <span>PROBLEMA / BISOGNO</span>
                <p>Da analizzare</p>
              </div>

              <div className="profile-item">
                <span>PUBBLICO POSSIBILE</span>
                <p>Da analizzare</p>
              </div>

              <div className="profile-item">
                <span>MERCATO</span>
                <p>Da analizzare</p>
              </div>

              <div className="profile-item">
                <span>ALTERNATIVE ESISTENTI</span>
                <p>Da analizzare</p>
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
                <span>DOMANDA POTENZIALE</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.demand
                    : "Da analizzare"}
                </p>
              </div>


              <div className="market-item">
                <span>CONCORRENZA EDITORIALE</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.competition
                    : "Da analizzare"}
                </p>
              </div>


              <div className="market-item">
                <span>PUBBLICO</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.audience
                    : "Da analizzare"}
                </p>
              </div>


              <div className="market-item">
                <span>BISOGNI DEL PUBBLICO</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.needs
                    : "Da analizzare"}
                </p>
              </div>


              <div className="market-item">
                <span>OPPORTUNITÀ EDITORIALI</span>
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
                  Questa è la prima lettura del mercato relativa
                  all'idea inserita. Nella versione completa di
                  BookAI questa fase verrà alimentata da dati
                  reali e fonti esterne per valutare domanda,
                  concorrenza e opportunità.
                </p>

              </div>

            )}

          </section>

        )}

      </main>

    </div>
  );
}


ReactDOM.createRoot(document.getElementById("root")).render(

  <React.StrictMode>
    <App />
  </React.StrictMode>

);
