"use client";

import { useEffect, useRef, useState } from "react";
import { PageFlip } from "page-flip";
import { createCloudFlipbook } from "@/lib/flipbookCloud";

const MAX_PAGES = 25;
const CATEGORIES = ["Menu", "Brochure", "Catalog", "Presentation", "Other"];

export default function FlipbookViewer({ file, onReset, onSaved }) {
  const bookContainerRef = useRef(null);
  const pageFlipInstanceRef = useRef(null);

  const defaultTitle = file?.name
    ? file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ")
    : "My Flipbook";

  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [truncatedNote, setTruncatedNote] = useState("");
  const [error, setError] = useState("");

  const [title, setTitle] = useState(defaultTitle);
  const [category, setCategory] = useState("Menu");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [savedBook, setSavedBook] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function renderPdfPages() {
      try {
        setLoading(true);
        setError("");
        setTruncatedNote("");
        setSaveMessage("");
        setSaveError("");
        setSavedBook(null);

        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        const actualPages = pdf.numPages;
        const pagesToRender = Math.min(actualPages, MAX_PAGES);

        if (actualPages > MAX_PAGES) {
          setTruncatedNote(
            `This PDF has ${actualPages} pages. Showing the first ${MAX_PAGES} pages for fast performance.`
          );
        }

        const renderedImages = [];

        for (let i = 1; i <= pagesToRender; i++) {
          if (isCancelled) return;

          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          await page.render({ canvasContext: context, viewport }).promise;

          const imgData = canvas.toDataURL("image/jpeg", 0.8);
          renderedImages.push({
            src: imgData,
            width: viewport.width,
            height: viewport.height,
          });

          setProgress(Math.round((i / pagesToRender) * 100));
        }

        if (!isCancelled) {
          setPages(renderedImages);
          setTotalPages(renderedImages.length);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (!isCancelled) {
          setError("Could not render this PDF. Please try another file.");
          setLoading(false);
        }
      }
    }

    renderPdfPages();

    return () => {
      isCancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (loading || pages.length === 0 || !bookContainerRef.current) return;

    if (pageFlipInstanceRef.current) {
      pageFlipInstanceRef.current.destroy();
      pageFlipInstanceRef.current = null;
    }

    const firstPage = pages[0];
    const aspectRatio = firstPage.width / firstPage.height;
    const isMobile = window.innerWidth < 768;

    const baseHeight = isMobile ? 420 : 540;
    const baseWidth = Math.round(baseHeight * aspectRatio);

    const pageFlip = new PageFlip(bookContainerRef.current, {
      width: baseWidth,
      height: baseHeight,
      size: "stretch",
      minWidth: 260,
      maxWidth: 650,
      minHeight: 350,
      maxHeight: 800,
      showCover: true,
      mobileScrollSupport: false,
      usePortrait: isMobile,
    });

    const pageElements = bookContainerRef.current.querySelectorAll(".flip-page");
    pageFlip.loadFromHTML(pageElements);

    pageFlip.on("flip", (e) => {
      setCurrentPage(e.data);
    });

    pageFlipInstanceRef.current = pageFlip;

    return () => {
      if (pageFlipInstanceRef.current) {
        pageFlipInstanceRef.current.destroy();
        pageFlipInstanceRef.current = null;
      }
    };
  }, [loading, pages]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!pages.length || saving) return;

    setSaveMessage("");
    setSaveError("");
    setSaving(true);

    try {
      const created = await createCloudFlipbook({
        title,
        category,
        pages,
      });

      setSavedBook(created);
      setSaveMessage("Saved to Supabase cloud!");
      await onSaved?.();
    } catch (err) {
      setSaveError(err.message || "Could not save flipbook to cloud.");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyShareLink = async () => {
    if (!savedBook) return;
    const fullUrl = `${window.location.origin}/b/${savedBook.slug}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border text-center">
        <p className="text-base font-semibold text-gray-800 mb-2">
          Preparing Your Flipbook...
        </p>
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2 overflow-hidden">
          <div
            className="bg-blue-600 h-2.5 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-gray-500">{progress}% complete</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <p className="text-red-600 font-medium mb-4">{error}</p>
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm"
        >
          Try Another PDF
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      {truncatedNote && (
        <div className="mb-4 px-4 py-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg">
          {truncatedNote}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="w-full max-w-3xl bg-white border rounded-2xl p-4 mb-5 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Flipbook Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Cafe Menu or Company Brochure"
            className="w-full px-3 py-2 text-sm border rounded-lg text-gray-900"
          />
        </div>

        <div className="w-full sm:w-44">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Type
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm border rounded-lg text-gray-900 bg-white"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-sm font-medium whitespace-nowrap"
        >
          {saving ? "Uploading..." : "Save Flipbook"}
        </button>
      </form>

      {saveError && (
        <div className="mb-4 w-full max-w-3xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs">
          {saveError}
        </div>
      )}

      {saveMessage && (
        <div className="mb-4 w-full max-w-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium">{saveMessage}</span>
          {savedBook && (
            <div className="flex items-center gap-2">
              <code className="bg-white px-2 py-1 rounded border text-gray-800">
                /b/{savedBook.slug}
              </code>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="px-3 py-1 bg-gray-900 text-white rounded-lg font-medium"
              >
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="w-full max-w-4xl flex justify-center items-center my-2 overflow-hidden">
        <div ref={bookContainerRef} className="shadow-xl">
          {pages.map((page, idx) => (
            <div
              key={idx}
              className="flip-page bg-white flex items-center justify-center overflow-hidden"
            >
              <img
                src={page.src}
                alt={`Page ${idx + 1}`}
                className="w-full h-full object-contain select-none"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => pageFlipInstanceRef.current?.flipPrev()}
          className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-800 shadow-sm"
        >
          ← Previous Page
        </button>

        <span className="text-sm font-medium text-gray-700 px-2">
          Page {currentPage + 1} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => pageFlipInstanceRef.current?.flipNext()}
          className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-800 shadow-sm"
        >
          Next Page →
        </button>

        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg text-sm font-medium shadow-sm"
        >
          Upload Another PDF
        </button>
      </div>
    </div>
  );
}