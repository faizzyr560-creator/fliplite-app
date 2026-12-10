"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PdfUploader from "@/components/PdfUploader";
import FlipbookViewer from "@/components/FlipbookViewer";
import { listFlipbooks, removeCloudFlipbook } from "@/lib/flipbookCloud";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [flipbooks, setFlipbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedSlug, setCopiedSlug] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const refreshFlipbooks = async () => {
    try {
      setErrorMsg("");
      const data = await listFlipbooks();
      setFlipbooks(data);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load flipbooks from cloud.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshFlipbooks();
  }, []);

  const handleCopyLink = async (slug) => {
    const shareUrl = `${window.location.origin}/b/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(""), 2000);
    } catch {
      setCopiedSlug("");
    }
  };

  const handleDelete = async (book) => {
    try {
      setDeletingId(book.id);
      await removeCloudFlipbook(book.id, book.slug);
      setFlipbooks((prev) => prev.filter((item) => item.id !== book.id));
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete flipbook.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <header className="w-full border-b bg-white py-4 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold tracking-tight text-gray-900">
              FlipLite
            </span>
            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-medium">
              Beta
            </span>
          </div>
          <p className="text-xs text-gray-500 hidden sm:block">
            Create Menus, Brochures & Catalogs • Share via Link
          </p>
        </div>
      </header>

      <section className="flex-1 flex flex-col items-center px-4 py-8">
        {!selectedFile ? (
          <div className="w-full max-w-4xl">
            <div className="w-full max-w-2xl mx-auto text-center">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">
                Turn Any PDF Into a Shareable Flipbook
              </h1>
              <p className="text-gray-600 text-sm sm:text-base mb-8">
                Add separate flipbooks for your Menu, Brochure, or Catalog and share a direct link—no download needed.
              </p>
              <PdfUploader onFileSelect={(file) => setSelectedFile(file)} />
            </div>

            <div className="mt-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  Your Flipbooks ({flipbooks.length})
                </h2>
              </div>

              {errorMsg && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                  {errorMsg}
                </div>
              )}

              {loading ? (
                <div className="bg-white border rounded-2xl p-8 text-center text-sm text-gray-500">
                  Loading flipbooks from cloud...
                </div>
              ) : flipbooks.length === 0 ? (
                <div className="bg-white border rounded-2xl p-8 text-center text-sm text-gray-500">
                  No saved flipbooks yet. Upload a PDF above to create your first Menu, Brochure, or Catalog.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {flipbooks.map((book) => (
                    <div
                      key={book.id}
                      className="bg-white border rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">
                            {book.category}
                          </span>
                          <span className="text-xs text-gray-400">
                            {book.pageCount ?? book.pages?.length ?? 0} pages
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-gray-900 truncate">
                          {book.title}
                        </h3>
                        <p className="text-xs text-gray-400 truncate mt-0.5">
                          /b/{book.slug}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t">
                        <Link
                          href={`/b/${book.slug}`}
                          className="flex-1 text-center px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white rounded-lg text-xs font-medium"
                        >
                          Open
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(book.slug)}
                          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-medium"
                        >
                          {copiedSlug === book.slug ? "Copied" : "Copy Link"}
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === book.id}
                          onClick={() => handleDelete(book)}
                          className="px-2.5 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50 rounded-lg text-xs font-medium"
                        >
                          {deletingId === book.id ? "..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <FlipbookViewer
            file={selectedFile}
            onReset={() => setSelectedFile(null)}
            onSaved={refreshFlipbooks}
          />
        )}
      </section>

      <footer className="w-full py-4 text-center text-xs text-gray-400 border-t bg-white">
        Fast, Clean PDF-to-Flipbook • Built for Instant Sharing
      </footer>
    </main>
  );
}