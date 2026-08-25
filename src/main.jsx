import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  return (
    <div>
      <h1>BookAI</h1>
      <p>La piattaforma intelligente per creare, validare e pubblicare libri.</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
