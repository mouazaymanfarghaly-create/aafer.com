"use client";

import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import SiteHeader from "../../components/SiteHeader";

const EMPTY = { name: "", phone: "", email: "", message: "" };

const fields = [
  { name: "name", label: "الاسم", type: "text", max: 100, autoComplete: "name" },
  { name: "phone", label: "رقم التليفون (به واتساب)", type: "tel", max: 25, autoComplete: "tel" },
  { name: "email", label: "الإيميل", type: "email", max: 150, autoComplete: "email" },
];

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (status !== "sending") setStatus("idle");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (status === "sending") return;

    const data = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()])
    );

    if (Object.values(data).some((value) => !value)) {
      setStatus("empty");
      return;
    }

    setStatus("sending");

    try {
      await addDoc(collection(db, "messages"), {
        ...data,
        createdAt: serverTimestamp(),
      });
      setForm(EMPTY);
      setStatus("sent");
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("error");
    }
  }

  return (
    <main className="x-page">
      <SiteHeader />

      <section className="x-page-hero">
        <h1>تواصل معنا</h1>
        <p>اقتراح أو مشكلة أو أي شيء آخر، اكتب لنا.</p>
      </section>

      <div className="x-page-body">
        <form className="x-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <label key={field.name}>
              {field.label}
              <input
                name={field.name}
                type={field.type}
                maxLength={field.max}
                autoComplete={field.autoComplete}
                value={form[field.name]}
                onChange={handleChange}
                required
              />
            </label>
          ))}

          <label>
            الاقتراح أو المشكلة أو أي شيء آخر
            <textarea
              name="message"
              rows="6"
              maxLength="3000"
              value={form.message}
              onChange={handleChange}
              required
            />
          </label>

          <button className="x-cta" disabled={status === "sending"}>
            {status === "sending" ? "جاري الإرسال..." : "إرسال"}
          </button>

          <p role="status">
            {status === "sent" && "وصلتنا رسالتك، شكرًا لك."}
            {status === "empty" && "من فضلك املأ كل الخانات."}
            {status === "error" && "تعذر الإرسال. حاول مرة أخرى."}
          </p>
        </form>
      </div>
    </main>
  );
}
