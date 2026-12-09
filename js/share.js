/**
 * Share helpers.
 * Builds a plain-text summary of one title or of the whole library and
 * shares it with the Web Share API, falling back to the clipboard.
 */

const STATUS_LABELS = {
  waitlist: "On my waitlist",
  "in-progress": "In progress",
  finished: "Finished"
};

/**
 * Build the text for one saved item.
 * @param {object} item - a library item from localStorage
 * @returns {string}
 */
export function buildItemText(item) {
  const kind = item.type === "book" ? "📖" : "🎬";
  const lines = [`${kind} ${item.title}${item.year ? ` (${item.year})` : ""}`];
  if (item.creator) lines.push(`by ${item.creator}`);
  lines.push(item.notRecommended ? "Not recommended" : STATUS_LABELS[item.status] || "");
  if (item.liked) lines.push("♥ One of my favorites");
  if (item.comment) lines.push(`"${item.comment}"`);
  return lines.filter(Boolean).join("\n");
}

/**
 * Build a short summary of the library: counts and favorite titles.
 * @param {Array<object>} items - every library item
 * @returns {string}
 */
export function buildShareText(items) {
  const books = items.filter((item) => item.type === "book").length;
  const movies = items.length - books;
  const finished = items.filter((item) => item.status === "finished").length;
  const favorites = items
    .filter((item) => item.liked)
    .map((item) => `• ${item.title}`);

  const lines = [
    "My Movie and Book Tracker",
    `${books} books and ${movies} movies, ${finished} finished.`
  ];
  if (favorites.length > 0) {
    lines.push("", "Favorites:", ...favorites);
  }
  return lines.join("\n");
}

/**
 * Share text with the native share sheet when available, otherwise copy it
 * to the clipboard, or show it in a prompt so it can be copied by hand.
 * @param {string} title
 * @param {string} text
 * @returns {Promise<string>} message to show the user
 */
export async function shareText(title, text) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return "Shared!";
    } catch (error) {
      if (error.name === "AbortError") return "";
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return "Copied to the clipboard.";
  } catch {
    // Last resort: let the user copy the text by hand.
    window.prompt("Copy this text to share it:", text);
    return "";
  }
}
