import React from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

function App() {
  const modules = [
    {
      number: "01",
      title: "Idea",
      description:
        "Trasforma la tua idea iniziale in un progetto editoriale strutturato.",
    },
    {
      number: "02",
      title: "Market Intelligence",
      description:
        "Analizza mercato, domanda, concorrenza e opportunità.",
    },
    {
      number: "03",
      title: "Validation",
      description:
        "Valuta la solidità commerciale del progetto.",
    },
    {
      number: "04",
      title: "Positioning",
      description:
        "Definisci target, promessa e differenziazione.",
    },
    {
      number: "05",
      title: "Book Architecture",
      description:
        "Costruisci la struttura completa del libro.",
    },
    {
      number: "06",
      title: "Book Bible",
      description:
        "Crea la memoria strategica e narrativa del libro.",
    },
  ];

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
            BOOKAI PLATFORM
          </div>

          <h1>
            Dall'idea al libro.
            <br />
            Con metodo.
          </h1>

          <p>
            BookAI accompagna l'autore dalla scoperta dell'idea
            alla validazione commerciale, dalla progettazione
            alla scrittura e al controllo finale.
          </p>
        </section>

        <section className="dashboard-grid">
          {modules.map((module) => (
            <article className="card" key={module.number}>
              <div className="card-number">
                {module.number}
              </div>

              <h2>{module.title}</h2>

              <p>{module.description}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
