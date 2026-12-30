import type { MetadataRoute } from "next";

const SITE_URL = "https://www.toolnook.app";

// AI training and scraping crawlers. AI search agents (OAI-SearchBot,
// ChatGPT-User, PerplexityBot) and GPTBot are deliberately allowed so they can cite us.
const AI_CRAWLERS = [
  "ClaudeBot", "Claude-Web", "anthropic-ai",
  "CCBot", "Google-Extended", "Applebot-Extended", "Bytespider", "Amazonbot",
  "meta-externalagent", "FacebookBot", "Diffbot", "cohere-ai",
  "Omgilibot", "ImagesiftBot", "Timpibot",
];

// SEO and marketing crawlers.
const SEO_CRAWLERS = [
  "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "BLEXBot", "DataForSeoBot",
  "PetalBot", "serpstatbot", "MegaIndex", "SeznamBot", "barkrowler",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: AI_CRAWLERS, disallow: "/" },
      { userAgent: SEO_CRAWLERS, disallow: "/" },
      {
        // Everyone else (Google, Bing, DuckDuckGo, Apple, …).
        userAgent: "*",
        allow: "/",
        // The admin area is private and the API routes are not pages.
        disallow: ["/admin", "/api/"],
        crawlDelay: 10,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
