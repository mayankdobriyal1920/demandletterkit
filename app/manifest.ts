import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * PWA manifest. Icons are generated from the official brand mark so an
 * installed app and the browser tab always show the same identity.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — Demand letter generator`,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#FBFCFE",
    theme_color: "#012860",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
