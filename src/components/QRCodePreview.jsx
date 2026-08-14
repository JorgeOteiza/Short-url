import { useEffect, useRef, useState } from "react";
import { drawQrToCanvas } from "../utils/qr";

function QRCodePreview({ value, filename }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    setError("");
    drawQrToCanvas(canvas, value, 420)
      .then(() => {
        if (!active) return;
        canvas.style.removeProperty("width");
        canvas.style.removeProperty("height");
      })
      .catch(() => {
        if (active) setError("No pudimos mostrar el código QR.");
      });

    return () => {
      active = false;
    };
  }, [value]);

  const downloadQr = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const download = document.createElement("a");
    download.href = canvas.toDataURL("image/png");
    download.download = filename;
    download.click();
  };

  return (
    <div className="qr-preview">
      <canvas
        ref={canvasRef}
        className="qr-canvas"
        role="img"
        aria-label="Código QR generado para el enlace"
        width="420"
        height="420"
      />
      {error ? (
        <p className="qr-error" role="alert">{error}</p>
      ) : (
        <button type="button" className="download-link" onClick={downloadQr}>
          Descargar PNG
        </button>
      )}
    </div>
  );
}

export default QRCodePreview;
