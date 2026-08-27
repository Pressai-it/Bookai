import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

function App() {
  const [idea, setIdea] = useState("");
  const [profile, setProfile] = useState(null);

  const analyzeIdea = (event) => {
    event.preventDefault();

    if (!idea.trim()) return;

    setProfile({
      idea: idea.trim(),
      status: "Profilo iniziale creato",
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

      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
