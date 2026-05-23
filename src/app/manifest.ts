import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pass My Yearbook",
    short_name: "PMY",
    description: "Get your digital yearbook signed by friends.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf6ef",
    theme_color: "#693b24",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
