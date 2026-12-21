"use client";

import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function Messages() {
  const [items, setItems] = useState([]);
  const [note, setNote] = useState("جاري تحميل الرسائل...");

  async function load() {
    try {
      const snapshot = await getDocs(
        query(collection(db, "messages"), orderBy("createdAt", "desc"))
      );
      setItems(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      setNote(snapshot.empty ? "لا توجد رسائل حتى الآن." : "");
    } catch (error) {
      console.error(error);
      setNote("تعذر تحميل الرسائل. تأكد من نشر قواعد Firestore.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    if (!window.confirm("حذف هذه الرسالة نهائيًا؟")) return;

    try {
      await deleteDoc(doc(db, "messages", id));
      await load();
    } catch (error) {
      console.error(error);
      setNote("تعذر حذف الرسالة.");
    }
  }

  return (
    <section className="admin-section">
      <div className="section-heading">
        <h2>رسائل الزوار</h2>
        <button className="outline-btn" onClick={load}>تحديث ↻</button>
      </div>

      {note && <p className="empty-state">{note}</p>}

      <div className="opportunities-list">
        {items.map((item) => (
          <article className="opportunity-item" key={item.id}>
            <div className="opportunity-info">
              <h3>{item.name}</h3>
              <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {item.message}
              </p>
              <div className="item-details">
                <span dir="ltr">{item.phone}</span>
                <span>{item.email}</span>
                <span>{item.createdAt?.toDate?.().toLocaleString("ar-EG")}</span>
              </div>
            </div>
            <div className="item-actions">
              <button className="delete-btn" onClick={() => remove(item.id)}>
                حذف
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
