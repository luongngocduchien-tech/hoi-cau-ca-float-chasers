import { createFileRoute } from "@tanstack/react-router";
import FishingGame from "../components/FishingGame";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hội Câu Cá — Game câu cá đài" },
      { name: "description", content: "Hội Câu Cá: ngồi câu bên hồ, giật cần, kéo cá và bán cá. Có cửa hàng đồ câu, bảng xếp hạng và chat cộng đồng. Liên hệ 0337523346." },
      { property: "og:title", content: "Hội Câu Cá — Game câu cá đài" },
      { property: "og:description", content: "Câu cá bên hồ: quăng cần, giật phao, kéo cá, bán cá. Cửa hàng đồ câu, bảng xếp hạng và chat cộng đồng. Liên hệ 0337523346." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FishingGame,
});
