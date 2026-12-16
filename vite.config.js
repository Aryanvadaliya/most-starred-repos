import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function seoPlugin(siteUrl) {
  const cleanUrl = siteUrl ? siteUrl.replace(/\/+$/, "") : "";

  return {
    name: "starpulse-seo",
    transformIndexHtml() {
      if (!cleanUrl) return [];
      return [
        {
          tag: "link",
          attrs: { rel: "canonical", href: `${cleanUrl}/` },
          injectTo: "head",
        },
        {
          tag: "meta",
          attrs: { property: "og:url", content: `${cleanUrl}/` },
          injectTo: "head",
        },
        {
          tag: "meta",
          attrs: { property: "og:image", content: `${cleanUrl}/og-image.svg` },
          injectTo: "head",
        },
        {
          tag: "meta",
          attrs: { name: "twitter:image", content: `${cleanUrl}/og-image.svg` },
          injectTo: "head",
        },
      ];
    },
    generateBundle() {
      if (!cleanUrl) return;
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${cleanUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *
Allow: /
Sitemap: ${cleanUrl}/sitemap.xml
`,
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss(), seoPlugin(env.VITE_SITE_URL)],
  };
});
