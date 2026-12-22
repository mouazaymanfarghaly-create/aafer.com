export function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function searchWords(text) {
  return normalize(text)
    .split(" ")
    .filter((word) => word.length >= 2);
}

// كل كلمة بتتخزن بالبادئات بتاعتها (من حرفين لحد 8 حروف) عشان البحث يلاقي الكلمة وهو لسه بيكتب.
export function makeSearchTerms(...texts) {
  const terms = new Set();

  for (const word of searchWords(texts.join(" "))) {
    for (let length = 2; length <= Math.min(word.length, 8); length += 1) {
      terms.add(word.slice(0, length));
    }
  }

  return Array.from(terms).slice(0, 80);
}

export function searchKey(words) {
  const longest = [...words].sort((a, b) => b.length - a.length)[0] || "";
  return longest.slice(0, 8);
}

export function matchesAll(item, words) {
  const text = normalize(
    [item.title, item.subcategory, item.country].filter(Boolean).join(" ")
  );

  return words.every((word) => text.includes(word));
}
