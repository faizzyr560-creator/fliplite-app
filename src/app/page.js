"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PdfUploader from "@/components/PdfUploader";
import FlipbookViewer from "@/components/FlipbookViewer";
import { listFlipbooks, removeCloudFlipbook } from "@/lib/flipbookCloud";

const USE_CASES = [
  {
    title: "Digital Restaurant Menu Link & PDF Menu to Flipbook",
    description:
      "Turn PDF menus into a mobile-friendly cafe menu or digital restaurant menu link that diners can open fast on any phone without heavy downloads.",
  },
  {
    title: "Digital Product Catalog Online & Interactive Lookbook",
    description:
      "Publish an interactive catalog flipbook or online lookbook maker experience so buyers can flip through products smoothly in their browser.",
  },
  {
    title: "Digital Brochure Maker & Shareable Business Brochure Link",
    description:
      "Create a shareable business brochure link or interactive real estate brochure from a PDF and send it anywhere with a single click.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Upload PDF to Page Flip Online",
    description:
      "Select your menu, catalog, or brochure PDF to prepare interactive flipbook pages in seconds.",
  },
  {
    step: "2",
    title: "Preview & Save in Cloud",
    description:
      "Check page transitions and save your flipbook with a clean URL ready for sharing.",
  },
  {
    step: "3",
    title: "Share Direct Link Anywhere",
    description:
      "Use FlipLite as a shareable PDF link viewer so readers open your flipbook smoothly on mobile and desktop.",
  },
];

const FAQS = [
  {
    question: "How can I turn a PDF into a shareable flipbook online free?",
    answer:
      "Upload your PDF to FlipLite, preview the page-flip experience, and save it to get a shareable /b/ link that opens directly in web browsers.",
  },
  {
    question: "How do I share a large PDF without downloading it for the reader?",
    answer:
      "Instead of sending a heavy PDF attachment, convert it with FlipLite and share the flipbook link so visitors can view pages directly on mobile or desktop.",
  },
  {
    question:
      "Can I use FlipLite for a digital restaurant menu link, product catalog, and brochure?",
    answer:
      "Yes. FlipLite supports separate flipbooks for menus, interactive product catalogs, lookbooks, and business or real estate brochures.",
  },
];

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

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "FlipLite",
        url: "https://fliplite-app.vercel.app",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description:
          "Interactive flipbook maker web tool to turn PDFs into shareable flipbooks for digital menus, product catalogs, lookbooks, and brochures.",
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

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
          <nav
            aria-label="Page sections"
            className="hidden sm:flex items-center gap-5 text-xs text-gray-600"
          >
            <a href="#your-flipbooks" className="hover:text-gray-900">
              Flipbooks
            </a>
            <a href="#use-cases" className="hover:text-gray-900">
              Use Cases
            </a>
            <a href="#faq" className="hover:text-gray-900">
              FAQ
            </a>
          </nav>
        </div>
      </header>

      <section className="flex-1 flex flex-col items-center px-4 py-8">
        {!selectedFile ? (
          <div className="w-full max-w-4xl space-y-14">
            <div className="w-full max-w-2xl mx-auto text-center">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">
                Turn Any PDF Into a Shareable Flipbook Online
              </h1>
              <p className="text-gray-600 text-sm sm:text-base mb-8">
                Interactive flipbook maker web app for digital menus, product catalogs, lookbooks, and brochures—share a direct link with zero download needed.
              </p>
              <PdfUploader onFileSelect={(file) => setSelectedFile(file)} />
            </div>

            <div id="your-flipbooks">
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
                    <article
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
                    </article>
                  ))}
                </div>
              )}
            </div>

            <section id="how-it-works" aria-labelledby="how-it-works-heading">
              <h2
                id="how-it-works-heading"
                className="text-xl font-bold text-gray-900 mb-4"
              >
                How FlipLite Works as a PDF to Flipbook Viewer
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {HOW_IT_WORKS.map((item) => (
                  <div
                    key={item.step}
                    className="bg-white border rounded-2xl p-5 shadow-sm"
                  >
                    <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 mb-2">
                      Step {item.step}
                    </span>
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="use-cases" aria-labelledby="use-cases-heading">
              <h2
                id="use-cases-heading"
                className="text-xl font-bold text-gray-900 mb-4"
              >
                Popular Use Cases: Menus, Catalogs &amp; Brochures
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {USE_CASES.map((useCase) => (
                  <article
                    key={useCase.title}
                    className="bg-white border rounded-2xl p-5 shadow-sm"
                  >
                    <h3 className="text-base font-bold text-gray-900 mb-1.5">
                      {useCase.title}
                    </h3>
                    <p className="text-sm text-gray-600">{useCase.description}</p>
                  </article>
                ))}
              </div>
            </section>

            <section id="faq" aria-labelledby="faq-heading">
              <h2
                id="faq-heading"
                className="text-xl font-bold text-gray-900 mb-4"
              >
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {FAQS.map((faq) => (
                  <article
                    key={faq.question}
                    className="bg-white border rounded-2xl p-5 shadow-sm"
                  >
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                      {faq.question}
                    </h3>
                    <p className="text-sm text-gray-600">{faq.answer}</p>
                  </article>
                ))}
              </div>
            </section>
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