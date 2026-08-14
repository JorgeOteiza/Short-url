import QRCode from "qrcode";

function qrOptions(width) {
  return {
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#07110f", light: "#ffffff" },
  };
}

export function generateQrDataUrl(value, width = 320) {
  return QRCode.toDataURL(value, qrOptions(width));
}

export function drawQrToCanvas(canvas, value, width = 320) {
  return QRCode.toCanvas(canvas, value, qrOptions(width));
}
