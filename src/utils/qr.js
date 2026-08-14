import QRCode from "qrcode";

export function generateQrDataUrl(value, width = 320) {
  return QRCode.toDataURL(value, {
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#07110f", light: "#ffffff" },
  });
}
