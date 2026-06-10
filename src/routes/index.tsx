import { createFileRoute } from "@tanstack/react-router";
import SavedIdeasPage from "@/components/SavedIdeasPage";

export const Route = createFileRoute("/")({
  component: SavedIdeasPage,
});
