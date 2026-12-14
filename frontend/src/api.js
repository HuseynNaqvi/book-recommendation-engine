const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

const get = (path) => request(path);
const send = (path, method, body) =>
  request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

export const searchBooks = (q) => get(`/books/search?q=${encodeURIComponent(q)}`);
export const getPopular = () => get("/books/popular");
export const getRecommendations = (id) => get(`/books/${id}/recommendations`);

export const loginProfile = (username) => send("/profiles/login", "POST", { username });
export const getMyRatings = (pid) => get(`/profiles/${pid}/ratings`);
export const getForYou = (pid) => get(`/profiles/${pid}/recommendations`);
export const rateBook = (pid, bookId, rating) =>
  send(`/profiles/${pid}/ratings/${bookId}`, "PUT", { rating });
export const deleteRating = (pid, bookId) => send(`/profiles/${pid}/ratings/${bookId}`, "DELETE");
