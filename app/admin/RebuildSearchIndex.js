"use client";

import { useState } from "react";

import {
  collection,
  documentId,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  writeBatch,
} from "firebase/firestore";

import { db } from "../../lib/firebase";
import { makeSearchTerms } from "../../lib/search";

const BATCH_SIZE = 200;

export default function RebuildSearchIndex({ disabled = false }) {
  const [running, setRunning] = useState(false);
  const [updated, setUpdated] = useState(0);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function rebuildIndex() {
    if (running || disabled) return;

    const confirmed = window.confirm(
      "هل تريد تحديث كلمات البحث لجميع الفرص؟ لن يتم حذف أي فرصة."
    );

    if (!confirmed) return;

    setRunning(true);
    setUpdated(0);
    setMessage("جاري تحديث فهرس البحث...");
    setFailed(false);

    let lastDoc = null;
    let totalUpdated = 0;

    try {
      while (true) {
        const constraints = [
          orderBy(documentId()),
          limit(BATCH_SIZE),
        ];

        if (lastDoc) {
          constraints.push(startAfter(lastDoc));
        }

        const snapshot = await getDocs(
          query(
            collection(db, "opportunities"),
            ...constraints
          )
        );

        if (snapshot.empty) break;

        const batch = writeBatch(db);

        for (const item of snapshot.docs) {
          const data = item.data();

          batch.update(item.ref, {
            searchTerms: makeSearchTerms(
              data.title,
              data.subcategory,
              data.country
            ),
          });
        }

        await batch.commit();

        totalUpdated += snapshot.size;

        setUpdated(totalUpdated);

        setMessage(
          `جاري تحديث كلمات البحث: ${totalUpdated} فرصة`
        );

        lastDoc = snapshot.docs[snapshot.docs.length - 1];

        if (snapshot.size < BATCH_SIZE) break;
      }

      setMessage(
        `تم تحديث فهرس البحث بنجاح لـ ${totalUpdated} فرصة.`
      );
    } catch (error) {
      console.error("Search index rebuild error:", error);

      setFailed(true);

      setMessage(
        `تعذر إكمال التحديث بعد تحديث ${totalUpdated} فرصة. تحقق من صلاحيات Firestore وحاول مرة أخرى.`
      );
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="admin-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            SEARCH INDEX
          </span>

          <h2>إدارة فهرس البحث</h2>

          <p>
            تحديث كلمات البحث لجميع الفرص القديمة والجديدة.
          </p>
        </div>
      </div>

      <button
        type="button"
        className="outline-btn"
        disabled={running || disabled}
        onClick={rebuildIndex}
      >
        {running
          ? "جاري تحديث الفهرس..."
          : "إعادة بناء فهرس البحث ↻"}
      </button>

      {running && (
        <p style={{ marginTop: 14 }}>
          تم تحديث {updated} فرصة. لا تغلق الصفحة.
        </p>
      )}

      {message && (
        <div
          className={`admin-alert ${
            failed ? "error" : running ? "" : "success"
          }`}
        >
          {message}
        </div>
      )}
    </section>
  );
}
