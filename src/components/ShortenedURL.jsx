import { useEffect, useRef, useState } from "react";
import { generateQrDataUrl } from "../utils/qr";

function ShortenedURL({ shortUrl, originalUrl, visitCount = 0, createdAt }) {
  const [copyStatus, setCopyStatus] = useState("idle");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrError, setQrError] = useState("");
  const [isQrOpen, setIsQrOpen] = useState(false);
  const qrPanelRef = useRef(null);

  useEffect(() => {
    if (!isQrOpen || !qrPanelRef.current) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => {
      qrPanelRef.current?.focus({ preventScroll: true });
      qrPanelRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isQrOpen]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2000);
    } catch {
      setCopyStatus("error");
    }
  };

  const toggleQr = async () => {
    if (isQrOpen) {
      setIsQrOpen(false);
      return;
    }

    setQrError("");
    try {
      const dataUrl = qrDataUrl || await generateQrDataUrl(shortUrl);
      setQrDataUrl(dataUrl);
      setIsQrOpen(true);
    } catch {
      setQrError("No pudimos generar el código QR.");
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
          {copyStatus === "copied" ? "Copiado ✓" : "Copiar"}
        </button>
      </div>

      <p className={`copy-feedback ${copyStatus === "error" ? "is-error" : ""}`} aria-live="polite">
        {copyStatus === "copied" && "Enlace copiado al portapapeles."}
        {copyStatus === "error" && "No fue posible copiarlo. Selecciona el enlace manualmente."}
      </p>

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

      <div className="qr-actions">
        <button type="button" className="secondary-button" onClick={toggleQr} aria-expanded={isQrOpen}>
          {isQrOpen ? "Ocultar QR" : "Generar código QR"}
        </button>
      </div>

      {qrError && <p className="qr-error" role="alert">{qrError}</p>}
      {isQrOpen && qrDataUrl && (
        <div className="qr-panel" ref={qrPanelRef} tabIndex="-1">
          <img src={qrDataUrl} alt="Código QR que abre el enlace corto generado" width="240" height="240" />
          <div>
            <h3>Listo para escanear</h3>
            <p>El QR contiene únicamente tu enlace corto y se generó en este navegador.</p>
            <a className="download-link" href={qrDataUrl} download={`short-url-${shortUrl.split("/").pop()}.png`}>
              Descargar PNG
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

export default ShortenedURL;
