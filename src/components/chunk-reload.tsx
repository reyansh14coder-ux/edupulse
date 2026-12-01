"use client";

import { useEffect } from "react";

const RELOAD_KEY = "vidyora:chunk-reload-at";

function shouldReload(message: string) {
  return /ChunkLoadError|Loading chunk \d+ failed|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
    message
  );
}

function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? "0");
    if (Date.now() - last < 15_000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable — fall through to reload.
  }
  window.location.reload();
}

export function ChunkReload() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      const message = String(event.message || event.error?.message || "");
      if (shouldReload(message)) reloadOnce();
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const message =
        typeof reason === "string"
          ? reason
          : String(reason?.message ?? reason ?? "");
      if (shouldReload(message)) reloadOnce();
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
