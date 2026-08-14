import { useState } from "react";

function ShortenedURL({ shortUrl, originalUrl, visitCount = 0, createdAt }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="result-card" aria-labelledby="result-title">
      <div className="result-heading">
        <div>
          <p className="result-kicker">¡Tu enlace está listo!</p>
          <h2 id="result-title">Enlace acortado</h2>
        </div>
        <span className="success-badge">Activo</span>
      </div>

      <div className="result-url">
        <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
        <button type="button" onClick={copyToClipboard} className="copy-button">
          {copied ? "Copiado ✓" : "Copiar"}
        </button>
      </div>

      <p className="original-url" title={originalUrl}>
        Destino: <span>{originalUrl}</span>
      </p>
      <div className="result-meta" aria-label="Información del enlace">
        <span>{visitCount} visitas</span>
        {createdAt && (
          <span>
            Creado {new Intl.DateTimeFormat("es-CL", { dateStyle: "medium" }).format(new Date(createdAt))}
          </span>
        )}
      </div>
    </section>
  );
}

export default ShortenedURL;
