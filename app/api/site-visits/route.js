export const dynamic = "force-dynamic";

async function forward(method) {
  const key = process.env.SUPABASE_LEGACY_ANON_KEY;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!key || !base) return Response.json({ error: "Counter unavailable" }, { status: 503 });
  try {
    const response = await fetch(base + "/functions/v1/site-visits-counter", {
      method,
      headers: { apikey: key, Authorization: "Bearer " + key },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Counter request failed");
    return Response.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Visit counter unavailable:", error);
    return Response.json({ error: "Counter unavailable" }, { status: 503 });
  }
}

export function GET() { return forward("GET"); }
export function POST() { return forward("POST"); }

