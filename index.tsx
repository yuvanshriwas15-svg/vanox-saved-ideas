import { createFileRoute } from "@tanstack/react-router";
import SavedIdeasPage from "@/components/SavedIdeasPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VanoX AI — Saved Ideas Vault" },
      { name: "description", content: "Your AI-powered opportunity vault. Save, organize, and act on business ideas with VanoX AI." },
      { property: "og:title", content: "VanoX AI — Saved Ideas Vault" },
      { property: "og:description", content: "Premium AI innovation vault for business opportunities." },
    ],
  }),
  component: SavedIdeasPage,
});
