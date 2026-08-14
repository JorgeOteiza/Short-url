export const HISTORY_KEY = "shorturl:recent-links";
export const HISTORY_LIMIT = 5;

export function addRecentLink(history, link) {
  const withoutDuplicate = history.filter((item) => item.shortId !== link.shortId);
  return [link, ...withoutDuplicate].slice(0, HISTORY_LIMIT);
}

export function parseRecentLinks(value) {
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        typeof item?.shortUrl === "string" &&
        typeof item?.originalUrl === "string" &&
        typeof item?.shortId === "string",
    ).slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}
