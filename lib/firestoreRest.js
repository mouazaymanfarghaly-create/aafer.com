// قراءة الفرص المنشورة من السيرفر عن طريق Firestore REST (من غير مفاتيح أدمن).
// القواعد بتسمح بقراءة الفرص المنشورة بس، فأي فرصة مسودة بترجع كأنها مش موجودة.
const PROJECT = "aafer-a0ab8";
const API_KEY = "AIzaSyBl88yiIJsVdLDJUK1BHh7OIKAhqVNzG0o";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

function fromValue(value) {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(fromValue);
  if ("mapValue" in value) return fromFields(value.mapValue.fields || {});
  return null;
}

export function fromFields(fields) {
  const result = {};
  for (const [key, value] of Object.entries(fields || {})) {
    result[key] = fromValue(value);
  }
  return result;
}

export async function getOpportunity(id) {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(id || "")) return null;

  try {
    const response = await fetch(`${BASE}/opportunities/${id}?key=${API_KEY}`, {
      next: { revalidate: 86400 },
    });

    if (!response.ok) return null;

    const data = fromFields((await response.json()).fields);
    return data.status === "published" ? data : null;
  } catch (error) {
    console.error("getOpportunity failed:", error);
    return null;
  }
}

export async function listPublishedIds(max = 45000) {
  try {
    const response = await fetch(`${BASE}:runQuery?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "opportunities" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "status" },
              op: "EQUAL",
              value: { stringValue: "published" },
            },
          },
          select: { fields: [{ fieldPath: "__name__" }] },
          limit: max,
        },
      }),
    });

    if (!response.ok) return [];

    return (await response.json())
      .filter((row) => row.document)
      .map((row) => row.document.name.split("/").pop());
  } catch (error) {
    console.error("listPublishedIds failed:", error);
    return [];
  }
}
