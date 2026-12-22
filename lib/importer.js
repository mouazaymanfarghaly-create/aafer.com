import { normalize, makeSearchTerms } from "./search";

export function recordKey(record) {
  const url = String(record.officialUrl || "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "");

  return url + "|" + normalize(record.title);
}

// بتكتب الفرص على دفعات وبتتخطى اللي موجود. commit(chunk) هي اللي بتكتب فعليًا.
export async function runImport({ records, existingKeys, commit, onProgress, max, chunkSize = 400 }) {
  const seen = new Set(existingKeys);
  const fresh = [];

  for (const record of records) {
    if (!record || !record.title) continue;
    const key = recordKey(record);
    if (seen.has(key)) continue;
    seen.add(key);
    fresh.push(record);
  }

  const todo = max ? fresh.slice(0, max) : fresh;
  let written = 0;

  onProgress({ written, total: todo.length, skipped: records.length - fresh.length });

  for (let start = 0; start < todo.length; start += chunkSize) {
    const chunk = todo.slice(start, start + chunkSize).map((record) => ({
      ...record,
      searchTerms: makeSearchTerms(record.title, record.subcategory),
    }));

    await commit(chunk);
    written += chunk.length;
    onProgress({ written, total: todo.length, skipped: records.length - fresh.length });
  }

  return { written, total: todo.length, skipped: records.length - fresh.length };
}
