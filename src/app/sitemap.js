const SITE_URL = "https://fliplite-app.vercel.app";

export default function sitemap() {
  const now = new Date();

  const staticRoutes = ["/"].map((route) => ({
    url: `${SITE_URL}${route === "/" ? "" : route}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: route === "/" ? 1.0 : 0.8,
  }));

  return staticRoutes;
}