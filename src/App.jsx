import { useEffect, useState } from "react";
import URLForm from "./components/URLForm";
import ShortenedURL from "./components/ShortenedURL";
import RecentLinks from "./components/RecentLinks";
import QRGenerator from "./components/QRGenerator";
import { shortenUrl } from "./utils/apiService";
import { addRecentLink, HISTORY_KEY, parseRecentLinks } from "./utils/history";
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

function NotFoundPage() {
  return (
    <main className="page-shell not-found-shell">
      <section className="not-found-card" aria-labelledby="not-found-title">
        <div className="brand-mark"><LinkIcon /></div>
        <p className="section-kicker">Error 404</p>
        <h1 id="not-found-title">Este enlace no existe.</h1>
        <p>Puede haber expirado, estar incompleto o contener un identificador incorrecto.</p>
        <a className="primary-link" href="/">Crear un enlace nuevo</a>
      </section>
    </main>
  );
}

function App() {
  const isMissingShortLink = window.location.pathname.startsWith("/r/");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recentLinks, setRecentLinks] = useState(() =>
    parseRecentLinks(window.localStorage.getItem(HISTORY_KEY)),
  );
  const [activeTool, setActiveTool] = useState("shorten");

  useEffect(() => {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(recentLinks));
  }, [recentLinks]);

  const handleShorten = async (url) => {
    setError("");
    setResult(null);
    setIsLoading(true);

    try {
      const createdLink = await shortenUrl(url);
      setResult(createdLink);
      setRecentLinks((current) => addRecentLink(current, createdLink));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isMissingShortLink) return <NotFoundPage />;

  return (
    <main className="page-shell">
      <section className="hero" aria-labelledby="page-title">
        <div className="hero-intro">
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
            Convierte direcciones largas en enlaces simples o crea un código QR
            listo para descargar y compartir.
          </p>

          <ul className="benefits" aria-label="Características principales">
            <li>Sin cuentas</li>
            <li>Redirección instantánea</li>
            <li>QR descargable</li>
          </ul>
        </div>

        <div className="tool-column">
          <div className="shortener-card">
            <div className="tool-tabs" role="tablist" aria-label="Herramientas disponibles">
              <button
                type="button"
                role="tab"
                aria-selected={activeTool === "shorten"}
                onClick={() => setActiveTool("shorten")}
              >
                Acortar enlace
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTool === "qr"}
                onClick={() => setActiveTool("qr")}
              >
                Generar QR
              </button>
            </div>

            <div role="tabpanel">
              {activeTool === "shorten" ? (
                <>
                  <URLForm onSubmit={handleShorten} isLoading={isLoading} />
                  <div className="feedback" aria-live="polite">
                    {error && <p className="error-message">{error}</p>}
                    {result && <ShortenedURL {...result} />}
                  </div>
                </>
              ) : (
                <QRGenerator />
              )}
            </div>
          </div>

          <p className="privacy-note">
            Tus enlaces recientes se guardan solo en este navegador. No usamos cuentas ni rastreadores publicitarios.
          </p>
        </div>

        <RecentLinks links={recentLinks} onClear={() => setRecentLinks([])} />
      </section>

      <footer><p>Construido con React, FastAPI y PostgreSQL.</p></footer>
    </main>
  );
}

export default App;
