import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Sổ chi tiêu",
    short_name: "Sổ chi tiêu",
    description: "Ghi và theo dõi chi tiêu cá nhân",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f5f2",
    theme_color: "#f3f5f2",
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      // Android tự cắt theo hình tròn hoặc vuông bo góc, nên bản này tô kín nền.
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
