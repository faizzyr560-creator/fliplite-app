const STORAGE_KEY = "fliplite_flipbooks_v1";

function createSlug(title, id) {
  const cleanTitle = (title || "flipbook")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);

  return `${cleanTitle || "flipbook"}-${id.slice(0, 6)}`;
}

function writeFlipbooks(books) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    return { ok: true };
  } catch (err) {
    console.error("Failed to save flipbooks to localStorage:", err);
    return {
      ok: false,
      error:
        "Browser storage is full. Delete an older flipbook or test with a smaller PDF.",
    };
  }
}

export function getAllFlipbooks() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read flipbooks:", err);
    return [];
  }
}

export function getFlipbookBySlug(slug) {
  if (!slug) return null;
  const books = getAllFlipbooks();
  return books.find((book) => book.slug === String(slug)) || null;
}

export function getFlipbookById(id) {
  if (!id) return null;
  const books = getAllFlipbooks();
  return books.find((book) => book.id === id) || null;
}

export function saveFlipbook({ title, category, pages }) {
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const slug = createSlug(title, id);
  const now = new Date().toISOString();

  const newBook = {
    id,
    slug,
    title: (title || "").trim() || "Untitled Flipbook",
    category: category || "General",
    pages: Array.isArray(pages) ? pages : [],
    createdAt: now,
    updatedAt: now,
  };

  const existing = getAllFlipbooks();
  const updated = [newBook, ...existing];
  const writeResult = writeFlipbooks(updated);

  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, book: newBook };
}

export function updateFlipbookPages(id, { title, category, pages }) {
  const existing = getAllFlipbooks();
  const target = existing.find((book) => book.id === id);

  if (!target) {
    return { ok: false, error: "Flipbook not found." };
  }

  const updatedBook = {
    ...target,
    title: title !== undefined ? (title || "").trim() || target.title : target.title,
    category: category || target.category,
    pages: Array.isArray(pages) ? pages : target.pages,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = existing.map((book) =>
    book.id === id ? updatedBook : book
  );

  const writeResult = writeFlipbooks(updatedList);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, book: updatedBook };
}

export function deleteFlipbookById(id) {
  const updated = getAllFlipbooks().filter((book) => book.id !== id);
  writeFlipbooks(updated);
  return updated;
}