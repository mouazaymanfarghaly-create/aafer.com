async function read(params) {
  const response = await fetch("/api/opportunities?" + params.toString(), { cache: "no-store" });
  if (!response.ok) throw new Error("Opportunity request failed (" + response.status + ")");
  return response.json();
}

export function getCategoryCounts() {
  return read(new URLSearchParams({ view: "counts" }));
}

export function getPublishedPage({ category = "all", subcategory = "all", words = [], offset = 0, limit = 12 } = {}) {
  return read(new URLSearchParams({
    category, subcategory, words: words.join(" "), offset: String(offset), limit: String(limit),
  }));
}

