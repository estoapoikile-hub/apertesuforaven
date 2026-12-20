import type { Metadata } from "next";

export const openGraph = {
  type: "website",
  locale: "es_VE",
  siteName: "APERTESUFORAVEN",
  images: [{
    url: "/apertesuforaven-og.jpg",
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: "Escudo y nombre de APERTESUFORAVEN sobre un paisaje forestal de montaña",
  }],
} satisfies Metadata["openGraph"];
