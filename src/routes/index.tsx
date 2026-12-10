import { createFileRoute } from "@tanstack/react-router";
import FishingGame from "../components/FishingGame";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hội Câu Cá — Game câu cá đài" },
      { name: "description", content: "Hội Câu Cá: ngồi câu bên hồ, giật cần, kéo cá và bán cá. Liên hệ 0337523346." },
    ],
  }),
  component: FishingGame,
});
