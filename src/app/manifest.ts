import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Danilore Store",
    short_name: "Danilore",
    description:
      "Concept store editorial en Perú: moda, calzado técnico, accesorios y objetos curados con envío nacional.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F1ED",
    theme_color: "#111113",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
