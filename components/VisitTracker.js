"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let recording = false;

export default function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/login") || recording) return;
    try {
      if (sessionStorage.getItem("aafer-visit-recorded")) return;
    } catch {
      return;
    }
    recording = true;
    fetch("/api/site-visits", { method: "POST", keepalive: true })
      .then(response => {
        if (response.ok) {
          try { sessionStorage.setItem("aafer-visit-recorded", "1"); } catch {}
        }
      })
      .catch(() => {})
      .finally(() => { recording = false; });
  }, [pathname]);
  return null;
}

