import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

function App() {
  const [idea, setIdea] = useState("");
  const [profile, setProfile] = useState(null);
  const [marketAnalysis, setMarketAnalysis] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [error, setError] = useState("");

  const analyzeIdea = async (event) => {
    event.preventDefault();

    if (!idea.trim()) return;

    setLoadingProfile(true);
    setError("");
    setProfile(null);
    setMarketAnalysis(null);

    try {
      const response = await fetch("/.netlify/functions/market-intelligence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "idea-profile",
          idea: idea.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Errore durante l'analisi.");
      }

      setProfile(data);
    } catch (err) {
      setError(err.message || "Si è verificato un errore.");
    } finally {
      setLoadingProfile(false);
    }
  };

  const analyzeMarket = async () => {
    if (!profile) return;

    setLoadingMarket(true);
    setError("");
    setMarketAnalysis(null);

    try {
      const response = await fetch("/.netlify/functions/market-intelligence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "market-analysis",
          idea: profile.idea,
          profile,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Errore durante l'analisi del mercato.");
      }

      setMarketAnalysis(data);
    } catch (err) {
      setError(err.message || "Si è verificato un errore.");
    } finally {
      setLoadingMarket(false);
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
              placeholder="Es. Vorrei scrivere un libro sul visual merchandising per piccoli negozi..."
              rows="7"
              disabled={loadingProfile}
            />

            <button
              type="submit"
              disabled={!idea.trim() || loadingProfile}
            >
              {loadingProfile
                ? "BookAI sta analizzando l'idea..."
                : "Analizza la mia idea"}
            </button>

          </form>

        </section>

        {/* ERROR */}

        {error && (
          <section className="profile-card">
            <div className="market-result">
              <h3>Si è verificato un problema</h3>
              <p>{error}</p>
            </div>
          </section>
        )}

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
                Profilo generato da BookAI
              </div>

            </div>

            <div className="profile-grid">

              <div className="profile-item">
                <span>IDEA</span>
                <p>{profile.idea}</p>
              </div>

              <div className="profile-item">
                <span>ARGOMENTO</span>
                <p>{profile.topic}</p>
              </div>

              <div className="profile-item">
                <span>GENERE</span>
                <p>{profile.genre}</p>
              </div>

              <div className="profile-item">
                <span>TARGET</span>
                <p>{profile.target}</p>
              </div>

              <div className="profile-item">
                <span>PROBLEMA / BISOGNO</span>
                <p>{profile.problem}</p>
              </div>

              <div className="profile-item">
                <span>PUBBLICO POSSIBILE</span>
                <p>{profile.audience}</p>
              </div>

              <div className="profile-item">
                <span>MERCATO</span>
                <p>{profile.market}</p>
              </div>

              <div className="profile-item">
                <span>ALTERNATIVE ESISTENTI</span>
                <p>{profile.existingAlternatives}</p>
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
                    : "Pronta per l'analisi"}
                </p>
              </div>

              <div className="market-item">
                <span>CONCORRENZA EDITORIALE</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.competition
                    : "Pronta per l'analisi"}
                </p>
              </div>

              <div className="market-item">
                <span>PUBBLICO</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.audience
                    : "Pronto per l'analisi"}
                </p>
              </div>

              <div className="market-item">
                <span>BISOGNI DEL PUBBLICO</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.needs
                    : "Pronti per l'analisi"}
                </p>
              </div>

              <div className="market-item">
                <span>OPPORTUNITÀ EDITORIALI</span>
                <p>
                  {marketAnalysis
                    ? marketAnalysis.opportunities
                    : "Pronte per l'analisi"}
                </p>
              </div>

            </div>

            {!marketAnalysis && (

              <button
                type="button"
                onClick={analyzeMarket}
                disabled={loadingMarket}
              >
                {loadingMarket
                  ? "BookAI sta analizzando il mercato..."
                  : "Analizza il mercato"}
              </button>

            )}

            {marketAnalysis && (

              <div className="market-result">

                <div className="profile-status">
                  Analisi completata
                </div>

                <h3>
                  MARKET OPPORTUNITY™
                </h3>

                <p>
                  {marketAnalysis.summary}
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
