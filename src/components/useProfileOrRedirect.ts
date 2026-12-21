"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useApp } from "@/lib/store";

/** Screens that need farm details send the farmer to the chat if there are none yet. */
export function useProfileOrRedirect() {
  const router = useRouter();
  const app = useApp();
  useEffect(() => {
    if (app.hydrated && !app.state.profile) router.replace("/chat");
  }, [app.hydrated, app.state.profile, router]);
  return app;
}
