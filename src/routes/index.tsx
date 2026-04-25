import { createFileRoute, redirect } from "@tanstack/react-router";
import { auth } from "@/lib/hotel-store";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    throw redirect({ to: auth.isLoggedIn() ? "/dashboard" : "/login" });
  },
  component: () => null,
});
