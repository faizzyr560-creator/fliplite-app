import SharedFlipbookClient from "@/components/SharedFlipbookClient";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = String(resolvedParams?.slug || "").replace(/[-_]+/g, " ").trim();
  const readableTitle = slug
    ? slug.replace(/\b\w/g, (char) => char.toUpperCase())
    : "Shared Flipbook";

  return {
    title: `${readableTitle} | FlipLite`,
    description: `View ${readableTitle} as an interactive digital flipbook on FlipLite. Smooth page-flip reading on mobile and desktop.`,
    openGraph: {
      title: `${readableTitle} | FlipLite`,
      description: `View ${readableTitle} as an interactive digital flipbook on FlipLite.`,
      url: `https://fliplite-app.vercel.app/b/${resolvedParams?.slug || ""}`,
      type: "website",
    },
  };
}

export default function SharedFlipbookPage() {
  return <SharedFlipbookClient />;
}