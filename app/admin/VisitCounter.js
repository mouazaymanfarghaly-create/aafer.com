"use client";

import { useEffect, useState } from "react";

export default function VisitCounter() {
  const [total, setTotal] = useState(null);
  const [error, setError] = useState(false);
  async function load() {
    setError(false);
    try {
      const response = await fetch("/api/site-visits", { cache: "no-store" });
      if (!response.ok) throw new Error("Counter unavailable");
      const data = await response.json();
      if (!Number.isSafeInteger(data.total)) throw new Error("Invalid count");
      setTotal(data.total);
    } catch {
      setError(true);
    }
  }
  useEffect(() => { load(); }, []);
  return (
    <div className="stat-card">
      <span>عدد زيارات الموقع</span>
      {error ? <button type="button" className="outline-btn" onClick={load}>إعادة المحاولة</button> : (
        <strong>{total === null ? "—" : total.toLocaleString("en-US")}</strong>
      )}
      <small>يبدأ من 1000 زيارة</small>
    </div>
  );
}

