"use client";

import { useState } from "react";
import { recordKey, runImport } from "../../lib/importer";
import { insertOpportunities, listExisting } from "../../lib/adminData";

export default function ImportTool({ userId, onDone }) {
  const [file, setFile] = useState(null);
  const [max, setMax] = useState("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(null);
  const [message, setMessage] = useState("");

  async function start() {
    if (!file || running) return;

    setRunning(true);
    setMessage("");
    setProgress(null);

    let committed = false;

    try {
      const records = JSON.parse(await file.text());

      if (!Array.isArray(records)) {
        throw new Error("الملف لازم يكون قائمة فرص.");
      }

      setMessage("بقرأ الفرص الموجودة عشان ما أكررهاش...");

      const existingKeys = (await listExisting()).map(recordKey);

      const result = await runImport({
        records,
        existingKeys,

        max: Number(max) > 0 ? Number(max) : 0,

        onProgress: (value) => {
          setProgress(value);
          setMessage("");
        },

        commit: async (chunk) => {
          await insertOpportunities(chunk, userId);
          committed = true;
        },
      });

      setMessage(
        `تمام. اتكتب ${result.written} فرصة، واتخطى ${result.skipped} موجودة قبل كده. جاري تحديث القائمة...`
      );

      if (onDone) {
        await onDone();
      }

      setMessage(
        `تم الاستيراد: ${result.written} فرصة جديدة، و${result.skipped} فرصة تم تخطيها لتجنب التكرار.`
      );
    } catch (error) {
      console.error(error);

      setMessage(
        "وقف الاستيراد: " +
          (error.message || "خطأ غير معروف") +
          ". الفرص اللي اتكتبت بالفعل هتفضل موجودة."
      );

      if (committed && onDone) {
        try {
          await onDone();
        } catch (statsError) {
          console.error(statsError);
          setMessage((previous) =>
            previous + " تعذر تحديث القائمة، حدّث الصفحة."
          );
        }
      }
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="admin-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">BULK IMPORT</span>
          <h2>استيراد فرص من ملف</h2>
          <p>
            اختار ملف aafer-opportunities.json.
            الفرص الموجودة بتتخطى تلقائيًا.
          </p>
        </div>
      </div>

      <div className="field">
        <label>الملف</label>
        <input
          type="file"
          accept=".json,application/json"
          disabled={running}
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
      </div>

      <div
        className="field"
        style={{ marginTop: 14, maxWidth: 260 }}
      >
        <label>عدد الفرص (فاضي = الكل، اكتب 5 للتجربة)</label>
        <input
          type="number"
          min="1"
          step="1"
          value={max}
          disabled={running}
          onChange={(e) => setMax(e.target.value)}
        />
      </div>

      <button
        className="primary-btn save-btn"
        disabled={!file || running}
        onClick={start}
      >
        {running
          ? "جاري الاستيراد... لا تقفل الصفحة"
          : "ابدأ الاستيراد"}
      </button>

      {progress && (
        <p style={{ marginTop: 14, fontWeight: 700 }}>
          اتكتب {progress.written} من {progress.total}
        </p>
      )}

      {message && (
        <p style={{ marginTop: 10 }}>{message}</p>
      )}
    </section>
  );
}
