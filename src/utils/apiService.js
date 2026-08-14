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
  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).filter(Boolean).join(" ")
      : data.detail;
    throw new Error(detail || "No pudimos acortar este enlace.");
  }

  return {
    shortUrl: new URL(data.short_url, window.location.origin).href,
    originalUrl: data.original_url,
    shortId: data.short_id,
    visitCount: data.visit_count,
    createdAt: data.created_at,
  };
};
