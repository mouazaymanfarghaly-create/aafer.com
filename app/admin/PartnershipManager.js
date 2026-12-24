"use client";

import { useEffect, useState } from "react";
import { listPartnerships, savePartnership } from "../../lib/partnerships";
import AdminImagePicker from "../../components/AdminImagePicker";
import { uploadAdminImage } from "../../lib/uploadAdminImage";

const EMPTY = {
  title: "", organization: "", description: "", officialUrl: "", imageUrl: "", status: "published",
};

export default function PartnershipManager({ userId }) {
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      setItems(await listPartnerships());
    } catch (err) {
      console.error("Partnership list:", err);
      setError("تعذر تحميل التعاونات. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  }

  function cancel() {
    setImageFile(null);
    setEditing(null);
    setForm(EMPTY);
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setMessage("");
    if (!form.title.trim() || !form.description.trim()) {
      setError("اكتب عنوان التعاون ووصفه.");
      return;
    }
    for (const url of [form.officialUrl]) {
      if (url.trim() && !/^https?:\/\//i.test(url.trim())) {
        setError("استخدم رابطًا يبدأ بـ https:// أو http://.");
        return;
      }
    }
    setSaving(true);
    try {
      let imageUrl = form.imageUrl || "";
      if (imageFile) {
        imageUrl = await uploadAdminImage(imageFile);
        setForm(previous => ({ ...previous, imageUrl }));
        setImageFile(null);
      }
      await savePartnership(editing, { ...form, imageUrl }, userId);
      setMessage(editing ? "تم حفظ التعديلات." : "تمت إضافة التعاون.");
      cancel();
      await refresh();
    } catch (err) {
      console.error("Partnership save:", err);
      setError(err.message?.startsWith("تعذر رفع الصورة") ? err.message : "تعذر حفظ التعاون. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  function edit(item) {
    setImageFile(null);
    setEditing(item.id);
    setForm({
      title: item.title || "", organization: item.organization || "",
      description: item.description || "", officialUrl: item.officialUrl || "",
      imageUrl: item.imageUrl || "", status: item.status || "draft",
    });
    setMessage("");
    setError("");
    document.getElementById("manage-partnerships")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section className="admin-section" id="manage-partnerships" dir="rtl">
      <div className="section-heading">
        <div>
          <span className="eyebrow">PARTNERSHIPS</span>
          <h2>{editing ? "تعديل التعاون" : "إضافة تعاون جديد"}</h2>
          <p>التعاونات المنشورة تظهر في صفحة الشراكات والتعاونات.</p>
        </div>
        {editing && <button type="button" className="outline-btn" onClick={cancel}>إلغاء التعديل</button>}
      </div>
      {error && <p className="admin-alert error" role="alert">{error}</p>}
      {message && <p className="admin-alert success" role="status">{message}</p>}
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="partner-title">عنوان التعاون *</label>
            <input id="partner-title" name="title" value={form.title} onChange={change} required />
          </div>
          <div className="field">
            <label htmlFor="partner-org">اسم الجهة</label>
            <input id="partner-org" name="organization" value={form.organization} onChange={change} />
          </div>
          <div className="field full">
            <label htmlFor="partner-description">وصف التعاون *</label>
            <textarea id="partner-description" name="description" value={form.description} onChange={change} rows={5} required />
          </div>
          <div className="field">
            <label htmlFor="partner-url">رابط الجهة أو التعاون</label>
            <input id="partner-url" name="officialUrl" type="url" value={form.officialUrl} onChange={change} placeholder="https://..." />
          </div>
          <AdminImagePicker
            file={imageFile}
            imageUrl={form.imageUrl}
            onFileChange={setImageFile}
            onRemove={() => setForm(previous => ({ ...previous, imageUrl: "" }))}
            disabled={saving}
          />
          <div className="field">
            <label htmlFor="partner-status">الحالة</label>
            <select id="partner-status" name="status" value={form.status} onChange={change}>
              <option value="published">منشور</option>
              <option value="draft">مسودة</option>
            </select>
          </div>
        </div>
        <button className="primary-btn save-btn" disabled={saving}>
          {saving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "إضافة التعاون"}
        </button>
      </form>
      <h3>التعاونات المضافة</h3>
      {loading ? <p>جاري التحميل...</p> : items.length === 0 ? <p className="empty-state">لا توجد تعاونات معروضة حاليًا.</p> : (
        <div className="opportunities-list">
          {items.map(item => (
            <article className="opportunity-item" key={item.id}>
              <div className="opportunity-info">
                <span className={item.status === "published" ? "status published" : "status draft"}>
                  {item.status === "published" ? "منشور" : "مسودة"}
                </span>
                <h3>{item.title}</h3>
                {item.organization && <p>{item.organization}</p>}
              </div>
              <button type="button" className="edit-btn" onClick={() => edit(item)}>تعديل</button>
            </article>
          ))}
        </div>
      )}
      <a className="outline-btn" href="/partnerships">عرض صفحة التعاونات</a>
    </section>
  );
}

