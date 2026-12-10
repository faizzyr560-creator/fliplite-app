import { supabase } from "./supabase";

const BUCKET = "flipbook-pages";
const TABLE = "flipbooks";

function makeSlug(title, shortId) {
  const clean = (title || "flipbook")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);

  return `${clean || "flipbook"}-${shortId}`;
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);

  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new Blob([bytes], { type: mime });
}

async function uploadPagesToBucket(slug, pages, versionTag) {
  const uploadedPages = [];

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const blob = dataUrlToBlob(page.src);
    const filePath = `${slug}/v${versionTag}-page-${i + 1}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Page ${i + 1} upload failed: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

    uploadedPages.push({
      src: publicUrlData.publicUrl,
      width: page.width,
      height: page.height,
    });
  }

  return uploadedPages;
}

export async function listFlipbooks() {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    pages: Array.isArray(row.page_urls) ? row.page_urls : [],
    pageCount: row.page_count || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function fetchFlipbookBySlug(slug) {
  if (!slug) return null;

  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("slug", String(slug))
    .single();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    category: data.category,
    pages: Array.isArray(data.page_urls) ? data.page_urls : [],
    pageCount: data.page_count || 0,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function createCloudFlipbook({ title, category, pages }) {
  const shortId = Math.random().toString(36).slice(2, 8);
  const slug = makeSlug(title, shortId);
  const versionTag = Date.now();

  const uploadedPages = await uploadPagesToBucket(slug, pages, versionTag);

  const cleanTitle = (title || "").trim() || "Untitled Flipbook";
  const cleanCategory = category || "General";

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      slug,
      title: cleanTitle,
      category: cleanCategory,
      page_count: uploadedPages.length,
      page_urls: uploadedPages,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    category: data.category,
    pages: data.page_urls,
    pageCount: data.page_count,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function updateExistingFlipbook(id, slug, { title, category, pages }) {
  const versionTag = Date.now();
  const uploadedPages = await uploadPagesToBucket(slug, pages, versionTag);

  const updatePayload = {
    page_count: uploadedPages.length,
    page_urls: uploadedPages,
    updated_at: new Date().toISOString(),
  };

  if (title && title.trim()) {
    updatePayload.title = title.trim();
  }
  if (category) {
    updatePayload.category = category;
  }

  const { data, error } = await supabase
    .from(TABLE)
    .update(updatePayload)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    category: data.category,
    pages: data.page_urls,
    pageCount: data.page_count,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function removeCloudFlipbook(id, slug) {
  if (slug) {
    const { data: files } = await supabase.storage.from(BUCKET).list(slug);
    if (files && files.length > 0) {
      const paths = files.map((f) => `${slug}/${f.name}`);
      await supabase.storage.from(BUCKET).remove(paths);
    }
  }

  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}