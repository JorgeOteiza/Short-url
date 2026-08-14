const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export const shortenUrl = async (inputUrl) => {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ original_url: inputUrl }),
    });
  } catch {
    throw new Error("No pudimos conectar con el servicio. Inténtalo nuevamente.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "No pudimos acortar este enlace.");

  return new URL(data.short_url, window.location.origin).href;
};
