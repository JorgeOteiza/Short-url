import { useState } from "react";
import URLForm from "./components/URLForm";
import ShortenedURL from "./components/ShortenedURL";
import { shortenUrl } from "./utils/apiService";
import "./styles/App.css";

function LinkIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M19.4 28.6 28.6 19.4" />
      <path d="M17 34H13a8 8 0 0 1 0-16h8" />
      <path d="M31 14h4a8 8 0 0 1 0 16h-8" />
    </svg>
  );
}

function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleShorten = async (url) => {
    setError("");
    setResult(null);
    setIsLoading(true);

    try {
      const shortUrl = await shortenUrl(url);
      setResult({ originalUrl: url, shortUrl });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="hero" aria-labelledby="page-title">
        <div className="eyebrow">
          <span className="status-dot" aria-hidden="true" />
          Sin cuentas ni pasos extra
        </div>

        <div className="brand-mark"><LinkIcon /></div>

        <h1 id="page-title">
          Enlaces más cortos.
          <span>Ideas que llegan más lejos.</span>
        </h1>

        <p className="hero-copy">
          Convierte direcciones largas en enlaces simples, limpios y fáciles de
          compartir en cuestión de segundos.
        </p>

        <div className="shortener-card">
          <URLForm onSubmit={handleShorten} isLoading={isLoading} />
          <div className="feedback" aria-live="polite">
            {error && <p className="error-message">{error}</p>}
            {result && <ShortenedURL {...result} />}
          </div>
        </div>

        <ul className="benefits" aria-label="Características principales">
          <li>Sin cuentas</li>
          <li>Redirección instantánea</li>
          <li>Interfaz accesible</li>
        </ul>
      </section>

      <footer><p>Construido con React, FastAPI y SQLite.</p></footer>
    </main>
  );
}

export default App;
