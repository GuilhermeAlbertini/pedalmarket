import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PedalMarket",
    short_name: "PedalMarket",
    description: "Marketplace de bikes: Road, Gravel, MTB e mais",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1E3A5F",
    orientation: "portrait-primary",
    lang: "pt-BR",
    categories: ["shopping", "sports"],
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/icons/192",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/512",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/maskable",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Ver anúncios",
        url: "/anuncios",
      },
      {
        name: "Anunciar bike",
        url: "/anunciar",
      },
    ],
  };
}
