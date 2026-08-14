import { useEffect, useRef, useState } from "react";
import { normalizeUrl, validateUrl } from "../utils/url";
import { generateQrDataUrl } from "../utils/qr";

function QRGenerator() {
  const [inputUrl, setInputUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [encodedUrl, setEncodedUrl] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const resultRef = useRef(null);

  useEffect(() => {
    if (!qrDataUrl || !resultRef.current) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => {
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [qrDataUrl]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const normalizedUrl = normalizeUrl(inputUrl);
    const validationError = validateUrl(normalizedUrl);

    if (validationError) {
      setError(validationError);
      setQrDataUrl("");
      return;
    }

    setError("");
    setIsGenerating(true);
    try {
      const dataUrl = await generateQrDataUrl(normalizedUrl, 420);
      setQrDataUrl(dataUrl);
      setEncodedUrl(normalizedUrl);
    } catch {
      setError("No pudimos generar el código QR. Inténtalo nuevamente.");
      setQrDataUrl("");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form className="qr-generator" onSubmit={handleSubmit} noValidate>
      <label htmlFor="qr-url">Pega el enlace que quieres convertir en QR</label>
      <div className="input-group">
        <span className="input-icon" aria-hidden="true">▦</span>
        <input
          id="qr-url"
          name="qr-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://ejemplo.com"
          value={inputUrl}
          onChange={(event) => {
            setInputUrl(event.target.value);
            if (error) setError("");
          }}
          aria-describedby={error ? "qr-url-error" : "qr-url-help"}
          aria-invalid={Boolean(error)}
          disabled={isGenerating}
        />
        <button type="submit" disabled={isGenerating}>
          {isGenerating ? "Generando" : "Generar QR"}
        </button>
      </div>

      {error ? (
        <p className="field-error" id="qr-url-error">{error}</p>
      ) : (
        <p className="field-help" id="qr-url-help">El código se genera localmente y no se guarda en el servidor.</p>
      )}

      {qrDataUrl && (
        <section
          className="standalone-qr-result"
          aria-labelledby="standalone-qr-title"
          ref={resultRef}
          tabIndex="-1"
        >
          <img src={qrDataUrl} alt="Código QR generado para el enlace ingresado" width="260" height="260" />
          <div>
            <p className="result-kicker">Código generado</p>
            <h2 id="standalone-qr-title">Tu QR está listo</h2>
            <p className="qr-destination" title={encodedUrl}>{encodedUrl}</p>
            <a className="download-link" href={qrDataUrl} download="short-url-qr.png">
              Descargar PNG
            </a>
          </div>
        </section>
      )}
    </form>
  );
}

export default QRGenerator;
