export function normalizeUrl(value) {
  return value.trim();
}

export function validateUrl(value) {
  if (!value) return "Ingresa una dirección para continuar.";

  try {
    const parsedUrl = new URL(value);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return "Usa una dirección que comience con http:// o https://.";
    }
    return "";
  } catch {
    return "Ingresa una dirección válida, incluyendo http:// o https://.";
  }
}
