"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useParams } from "next/navigation";

export default function Detail() {
  const params = useParams();
  const id = params?.id;

  const [x, X] = useState(null);
  const [done, D] = useState(false);

  useEffect(() => {
    if (!id) {
      D(true);
      return;
    }

    let active = true;

    async function loadOpportunity() {
      try {
        const snapshot = await getDoc(
          doc(db, "opportunities", id)
        );

        if (!active) return;

        if (
          snapshot.exists() &&
          snapshot.data().status === "published"
        ) {
          X(snapshot.data());
        }
      } catch (error) {
        console.error("Opportunity loading error:", error);
      } finally {
        if (active) D(true);
      }
    }

    loadOpportunity();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="section">
      <a href="/">← الرئيسية</a>

      {x ? (
        <article className="detail">
          {(x.imageUrl || x.image) && (
            <img src={x.imageUrl || x.image} alt="" />
          )}

          <h1>{x.title}</h1>
          <p>{x.description}</p>
          <p>الدولة: {x.country}</p>
          <p>آخر موعد: {x.deadline}</p>
          <p>التمويل: {x.funding}</p>

          {/^https?:\/\//i.test(x.officialUrl || x.link || "") && (
            <a
              className="action"
              href={x.officialUrl || x.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              التقديم الرسمي
            </a>
          )}
        </article>
      ) : (
        <p>
          {done ? "الفرصة غير متاحة" : "جاري التحميل..."}
        </p>
      )}
    </main>
  );
}
