import { createFileRoute } from "@tanstack/react-router";
import { ProfileScreen } from "@/components/account/profile-screen";

export const Route = createFileRoute("/worker/profile")({
  component: ProfileScreen,
});
