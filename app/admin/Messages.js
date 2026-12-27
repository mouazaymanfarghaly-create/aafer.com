"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function Messages() {
  const [items, setItems] = useState([]);
  const [note, setNote] = useState("جاري تحميل الرسائل...");

  async function load() {
    try {
      const { data, error } = await supabase().from("messages").select("*")
        .order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      setItems(data);
      setNote(data.length ? "" : "لا توجد رسائل حتى الآن.");
    } catch (error) {
      console.error(error);
      setNote("تعذر تحميل الرسائل. حاول مرة أخرى.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    if (!window.confirm("حذف هذه الرسالة نهائيًا؟")) return;

    try {
      const { error } = await supabase().from("messages").delete().eq("id", id);
      if (error) throw error;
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
                <span>{item.created_at && new Date(item.created_at).toLocaleString("ar-EG")}</span>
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
