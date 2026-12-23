import { normalize, makeSearchTerms } from "./search";

// ==========================================
// AAFER — Opportunity Importer
// ==========================================

export function recordKey(record) {
  const url = String(record?.officialUrl || "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "");

  const title = normalize(
    String(record?.title || "").trim()
  );

  return `${url}|${title}`;
}

// ==========================================
// Import opportunities in batches
// ==========================================

export async function runImport({
  records = [],
  existingKeys = [],
  commit,
  onProgress = () => {},
  max,
  chunkSize = 400,
}) {
  if (!Array.isArray(records)) {
    throw new Error("ملف الفرص غير صالح");
  }

  if (typeof commit !== "function") {
    throw new Error("دالة حفظ الفرص غير متاحة");
  }

  const seen = new Set(existingKeys);
  const fresh = [];

  let skipped = 0;
  let written = 0;

  // منع التكرار والتحقق من العناوين

  for (const record of records) {
    if (
      !record ||
      !String(record.title || "").trim()
    ) {
      skipped++;
      continue;
    }

    const key = recordKey(record);

    if (seen.has(key)) {
      skipped++;
      continue;
    }

    seen.add(key);
    fresh.push(record);
  }

  // تحديد الحد الأقصى للاستيراد

  const limit = Number(max);

  const todo =
    Number.isFinite(limit) && limit > 0
      ? fresh.slice(0, Math.floor(limit))
      : fresh;

  // حماية حجم دفعات Firestore

  const requestedSize = Number(chunkSize);

  const safeChunkSize =
    Number.isFinite(requestedSize) &&
    requestedSize > 0
      ? Math.min(400, Math.max(1, Math.floor(requestedSize)))
      : 400;

  const reportProgress = () => {
    onProgress({
      written,
      total: todo.length,
      skipped,
    });
  };

  reportProgress();

  // تجهيز وحفظ الفرص على دفعات

  for (
    let start = 0;
    start < todo.length;
    start += safeChunkSize
  ) {
    const chunk = todo
      .slice(start, start + safeChunkSize)
      .map((record) => ({
        ...record,

        title: String(record.title).trim(),

        searchTerms: makeSearchTerms(
          record.title,
          record.subcategory,
          record.country
        ),
      }));

    await commit(chunk);

    written += chunk.length;

    reportProgress();
  }

  return {
    written,
    total: todo.length,
    skipped,
  };
}
