import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ToolNook — Everyday Tools for Work, Code & Life",
    short_name: "ToolNook",
    description:
    "Online tools for developers, documents, AI, images, finance and everyday productivity. No sign-up required.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1b1b19",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
