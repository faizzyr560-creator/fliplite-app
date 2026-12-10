"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PageFlip } from "page-flip";
import { fetchFlipbookBySlug } from "@/lib/flipbookCloud";

function SharedFlipbookContent() {
  const params = useParams();
  const slug = params?.slug;

  const bookContainerRef = useRef(null);
  const pageFlipInstanceRef = useRef(null);

  const [book, setBook] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;

    let active = true;
    setNotFound(false);
    setBook(null);
    setCurrentPage(0);

    fetchFlipbookBySlug(String(slug))
      .then((found) => {
        if (!active) return;
        if (!found) {
          setNotFound(true);
        } else {
          setBook(found);
        }
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!book || !book.pages?.length || !bookContainerRef.current) return;

    if (pageFlipInstanceRef.current) {
      pageFlipInstanceRef.current.destroy();
      pageFlipInstanceRef.current = null;
    }

    const firstPage = book.pages[0];
    const aspectRatio =
      firstPage?.width && firstPage?.height
        ? firstPage.width / firstPage.height
        : 0.75;
    const isMobile = window.innerWidth < 768;

    const baseHeight = isMobile ? 420 : 540;
    const baseWidth = Math.max(260, Math.round(baseHeight * aspectRatio));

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
  }, [book]);

  const handleCopyLink = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (notFound) {
    return (
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Flipbook Not Found
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          This flipbook link may have been removed or does not exist.
        </p>
        <Link
          href="/"
          className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium"
        >
          Back to FlipLite
        </Link>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <p className="text-sm text-gray-600">Loading flipbook from cloud...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <header className="w-full border-b bg-white py-4 px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-gray-900">
                {book.title}
              </h1>
              <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full font-medium">
                {book.category}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">/b/{book.slug}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium"
            >
              {copied ? "Link Copied!" : "Copy Share Link"}
            </button>
            <Link
              href="/"
              className="px-3.5 py-1.5 bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 rounded-lg text-xs font-medium"
            >
              All Flipbooks
            </Link>
          </div>
        </div>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center px-4 py-6">
        <div className="w-full max-w-4xl flex justify-center items-center my-2 overflow-hidden">
          <div ref={bookContainerRef} className="shadow-xl">
            {book.pages.map((page, idx) => (
              <div
                key={idx}
                className="flip-page bg-white flex items-center justify-center overflow-hidden"
              >
                <img
                  src={page.src}
                  alt={`${book.title} - Page ${idx + 1}`}
                  crossOrigin="anonymous"
                  className="w-full h-full object-contain select-none"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => pageFlipInstanceRef.current?.flipPrev()}
            className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-800 shadow-sm"
          >
            ← Previous Page
          </button>

          <span className="text-sm font-medium text-gray-700 px-2">
            Page {currentPage + 1} / {book.pages.length}
          </span>

          <button
            type="button"
            onClick={() => pageFlipInstanceRef.current?.flipNext()}
            className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg text-sm font-medium text-gray-800 shadow-sm"
          >
            Next Page →
          </button>
        </div>
      </section>

      <footer className="w-full py-3 text-center text-xs text-gray-400 border-t bg-white">
        Powered by FlipLite
      </footer>
    </main>
  );
}

export default function SharedFlipbookClient() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <p className="text-sm text-gray-600">Loading flipbook...</p>
        </main>
      }
    >
      <SharedFlipbookContent />
    </Suspense>
  );
}