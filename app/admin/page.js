"use client";

import { useEffect, useRef, useState } from "react";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from "firebase/firestore";

import { auth, db } from "../../lib/firebase";

import Messages from "./Messages";
import VisitCounter from "./VisitCounter";
import PartnershipManager from "./PartnershipManager";
import AdminImagePicker from "../../components/AdminImagePicker";
import { uploadAdminImage } from "../../lib/uploadAdminImage";
import ImportTool from "./ImportTool";
import RebuildSearchIndex from "./RebuildSearchIndex";

import { makeSearchTerms } from "../../lib/search";

const PAGE_SIZE = 30;

const CATEGORIES = [
  { value: "scholarship", label: "منح دراسية" },
  { value: "course", label: "كورسات ودورات" },
  { value: "volunteering", label: "تطوع" },
  { value: "competition", label: "مسابقات" },
  { value: "hackathon", label: "هاكاثونات" },
  { value: "initiative", label: "مبادرات" },
  { value: "conference", label: "مؤتمرات" },
  { value: "forum", label: "منتديات" },
  { value: "partnership", label: "تعاونات" },
];

const SUBCATEGORIES = [
  "برمجة",
  "تصميم",
  "ذكاء اصطناعي وبيانات",
  "أمن وشبكات",
  "أعمال واقتصاد",
  "لغات",
  "علوم ورياضيات",
  "علوم الحاسب",
  "مهارات وتطوير ذاتي",
  "هندسة",
  "صحة",
  "علوم إنسانية واجتماعية",
  "علوم إسلامية",
  "شهادة مجانية",
  "بدون شهادة",
  "الشهادة المدفوعة",
  "مجاني بشروط",
  "عربي",
  "إنجليزي",
  "تحقق من الشهادة",
  "تسويق",
];

const EMPTY_FORM = {
  title: "",
  category: "scholarship",
  subcategory: "",
  description: "",
  country: "",
  deadline: "",
  funding: "",
  officialUrl: "",
  imageUrl: "",
  status: "published",
};

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [opportunities, setOpportunities] = useState([]);

  const [counts, setCounts] = useState({
    total: 0,
    published: 0,
    draft: 0,
  });

  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const cursor = useRef(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingStats, setUpdatingStats] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // AUTHORIZATION
  // ==========================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setUser(currentUser);
        setAuthorized(false);

        if (!currentUser) {
          setChecking(false);
          return;
        }

        try {
          const adminSnap = await getDoc(
            doc(db, "admins", currentUser.uid)
          );

          if (
            adminSnap.exists() &&
            adminSnap.data().active === true
          ) {
            setAuthorized(true);
            await loadOpportunities();
          } else {
            await signOut(auth);

            setError(
              "هذا الحساب غير مصرح له بدخول لوحة الإدارة."
            );
          }
        } catch (err) {
          console.error(err);

          setError(
            "تعذر التحقق من صلاحيات الحساب."
          );
        }

        setChecking(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ==========================================
  // STATISTICS
  // ==========================================

  async function rebuildStats() {
    setUpdatingStats(true);

    try {
      const base = collection(db, "opportunities");

      const [
        totalSnap,
        publishedSnap,
        draftSnap,
        ...categorySnaps
      ] = await Promise.all([
        getCountFromServer(base),

        getCountFromServer(
          query(
            base,
            where("status", "==", "published")
          )
        ),

        getCountFromServer(
          query(
            base,
            where("status", "==", "draft")
          )
        ),

        ...CATEGORIES.map((category) =>
          getCountFromServer(
            query(
              base,
              where("status", "==", "published"),
              where("category", "==", category.value)
            )
          )
        ),
      ]);

      const byCategory = {};

      CATEGORIES.forEach((category, index) => {
        byCategory[category.value] =
          categorySnaps[index].data().count;
      });

      const newCounts = {
        total: totalSnap.data().count,
        published: publishedSnap.data().count,
        draft: draftSnap.data().count,
      };

      await setDoc(
        doc(db, "stats", "overview"),
        {
          ...newCounts,
          byCategory,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setCounts(newCounts);

      return true;
    } catch (err) {
      console.error("Statistics error:", err);

      setError(
        "تعذر تحديث الإحصائيات. تحقق من صلاحيات stats في Firestore."
      );

      return false;
    } finally {
      setUpdatingStats(false);
    }
  }

  async function handleRebuildStats() {
    setError("");
    setSuccess("");

    const result = await rebuildStats();

    if (result) {
      setSuccess(
        "تم تحديث إحصائيات المنصة بنجاح."
      );
    }
  }

  // ==========================================
  // LOAD OPPORTUNITIES
  // ==========================================

  async function loadOpportunities(more = false) {
    if (more) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      cursor.current = null;
    }

    try {
      const constraints = [
        orderBy("createdAt", "desc"),
      ];

      if (more && cursor.current) {
        constraints.push(
          startAfter(cursor.current)
        );
      }

      constraints.push(limit(PAGE_SIZE));

      const snapshot = await getDocs(
        query(
          collection(db, "opportunities"),
          ...constraints
        )
      );

      const items = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      cursor.current =
        snapshot.docs[snapshot.docs.length - 1] ||
        cursor.current;

      setHasMore(
        snapshot.docs.length === PAGE_SIZE
      );

      setOpportunities((previous) =>
        more ? [...previous, ...items] : items
      );

      if (!more) {
        const statsSnap = await getDoc(
          doc(db, "stats", "overview")
        );

        if (statsSnap.exists()) {
          const stats = statsSnap.data();

          setCounts({
            total: stats.total || 0,
            published: stats.published || 0,
            draft: stats.draft || 0,
          });
        }
      }
    } catch (err) {
      console.error(err);

      setError(
        "حدث خطأ أثناء تحميل الفرص."
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  // ==========================================
  // LOGIN
  // ==========================================

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
    } catch (err) {
      console.error(err);

      const messages = {
        "auth/invalid-credential":
          "البريد الإلكتروني أو كلمة المرور غير صحيحة.",

        "auth/user-not-found":
          "هذا الحساب غير موجود.",

        "auth/wrong-password":
          "كلمة المرور غير صحيحة.",

        "auth/invalid-email":
          "البريد الإلكتروني غير صحيح.",

        "auth/too-many-requests":
          "محاولات كثيرة. حاول مرة أخرى لاحقًا.",
      };

      setError(
        messages[err.code] ||
          "تعذر تسجيل الدخول. حاول مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);

    setAuthorized(false);
    setOpportunities([]);
    setPassword("");
    setError("");
    setSuccess("");
  }

  // ==========================================
  // FORM
  // ==========================================

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "category" ? { subcategory: "" } : {}),
    }));
  }

  async function handleSave(e) {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim()
    ) {
      setError(
        "يرجى إدخال عنوان الفرصة والوصف."
      );

      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      let imageUrl = form.imageUrl || "";
      if (imageFile) {
        imageUrl = await uploadAdminImage(imageFile);
        setForm(previous => ({ ...previous, imageUrl }));
        setImageFile(null);
      }
      const opportunityData = {
        ...form,
        imageUrl,

        title: form.title.trim(),

        description:
          form.description.trim(),

        country:
          form.country.trim(),

        subcategory:
          form.subcategory || "",

        // فهرسة العنوان والتصنيف والدولة
        searchTerms: makeSearchTerms(
          form.title,
          form.subcategory,
          form.country
        ),

        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      };

      if (editingId) {
        await updateDoc(
          doc(db, "opportunities", editingId),
          opportunityData
        );

        setSuccess(
          "تم تحديث الفرصة بنجاح."
        );
      } else {
        await addDoc(
          collection(db, "opportunities"),
          {
            ...opportunityData,
            createdAt: serverTimestamp(),
            createdBy: user.uid,
          }
        );

        setSuccess(
          "تمت إضافة الفرصة بنجاح."
        );
      }

      setForm(EMPTY_FORM);
      setImageFile(null);
      setEditingId(null);

      await rebuildStats();
      await loadOpportunities();

    } catch (err) {
      console.error(err);

      setError(err.message?.startsWith("تعذر رفع الصورة")
        ? err.message
        : "تعذر حفظ الفرصة. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // EDIT
  // ==========================================

  function startEditing(item) {
    setImageFile(null);
    setEditingId(item.id);

    setForm({
      title: item.title || "",
      category: item.category || "scholarship",
      subcategory: item.subcategory || "",
      description: item.description || "",
      country: item.country || "",
      deadline: item.deadline || "",
      funding: item.funding || "",
      officialUrl: item.officialUrl || "",
      imageUrl: item.imageUrl || "",
      status: item.status || "published",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEditing() {
    setImageFile(null);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
  }

  // ==========================================
  // DELETE
  // ==========================================

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه الفرصة نهائيًا؟"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(
        doc(db, "opportunities", id)
      );

      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }

      setSuccess(
        "تم حذف الفرصة بنجاح."
      );

      await rebuildStats();
      await loadOpportunities();

    } catch (err) {
      console.error(err);

      setError(
        "تعذر حذف الفرصة."
      );
    }
  }

  // ==========================================
  // IMPORT
  // ==========================================

  async function handleImportDone() {
    setSuccess(
      "تم الانتهاء من الاستيراد."
    );

    setError("");

    await rebuildStats();
    await loadOpportunities();
  }

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (checking) {
    return (
      <main className="admin-loading" dir="rtl">
        <div className="loader"></div>

        <p>
          جاري التحقق من صلاحيات الدخول...
        </p>

        <AdminStyles />
      </main>
    );
  }

  // ==========================================
  // LOGIN SCREEN
  // ==========================================

  if (!user || !authorized) {
    return (
      <main className="admin-login" dir="rtl">

        <div className="login-card">

          <div className="admin-logo">
            AAF<span>ER</span>
          </div>

          <div className="login-icon">✦</div>

          <h1>لوحة الإدارة</h1>

          <p>
            تسجيل الدخول للمسؤولين المعتمدين فقط
          </p>

          <form onSubmit={handleLogin}>

            <label>البريد الإلكتروني</label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="admin@example.com"
              required
            />

            <label>كلمة المرور</label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="أدخل كلمة المرور"
              required
            />

            {error && (
              <div className="admin-alert error">
                {error}
              </div>
            )}

            <button
              className="primary-btn"
              disabled={loading}
            >
              {loading
                ? "جاري تسجيل الدخول..."
                : "تسجيل الدخول"}
            </button>

          </form>

          <a href="/" className="back-home">
            العودة إلى الموقع الرئيسي
          </a>

        </div>

        <AdminStyles />

      </main>
    );
  }

  // ==========================================
  // ADMIN DASHBOARD
  // ==========================================

  return (
    <main className="admin-dashboard" dir="rtl">

      <header className="admin-header">

        <div>
          <div className="admin-logo">
            AAF<span>ER</span>
          </div>

          <p>نظام إدارة الفرص</p>
        </div>

        <div className="header-actions">

          <a href="/" className="outline-btn">
            عرض الموقع
          </a>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            تسجيل الخروج
          </button>

        </div>

      </header>

      <section className="admin-welcome">

        <div>

          <span className="eyebrow">
            ADMINISTRATION PANEL
          </span>

          <h1>
            مرحبًا بك في لوحة التحكم
          </h1>

          <p>
            من هنا يمكنك إدارة الفرص المنشورة على منصة عافر.
          </p>

        </div>

        <div className="welcome-symbol">✦</div>

      </section>

      {/* STATISTICS */}

      <section className="stats-grid">
        <VisitCounter />

        <div className="stat-card">
          <span>إجمالي الفرص</span>
          <strong>{counts.total}</strong>
        </div>

        <div className="stat-card">
          <span>الفرص المنشورة</span>
          <strong>{counts.published}</strong>
        </div>

        <div className="stat-card">
          <span>المسودات</span>
          <strong>{counts.draft}</strong>
        </div>

        <div className="stat-card">
          <span>التصنيفات الفرعية</span>
          <strong>{SUBCATEGORIES.length}</strong>
        </div>

      </section>

      <div className="stats-update">

        <button
          className="outline-btn"
          onClick={handleRebuildStats}
          disabled={updatingStats || saving}
        >
          {updatingStats
            ? "جاري تحديث الإحصائيات..."
            : "إعادة بناء إحصائيات المنصة ↻"}
        </button>

      </div>

      {error && (
        <div className="admin-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-alert success">
          {success}
        </div>
      )}

      <PartnershipManager userId={user.uid} />

      {/* ADD / EDIT OPPORTUNITY */}

      <section className="admin-section">

        <div className="section-heading">

          <div>

            <span className="eyebrow">
              OPPORTUNITY MANAGEMENT
            </span>

            <h2>
              {editingId
                ? "تعديل الفرصة"
                : "إضافة فرصة جديدة"}
            </h2>

          </div>

          {editingId && (
            <button
              className="outline-btn"
              onClick={cancelEditing}
            >
              إلغاء التعديل
            </button>
          )}

        </div>

        <form
          className="opportunity-form"
          onSubmit={handleSave}
        >

          <div className="form-grid">

            <div className="field full">

              <label>عنوان الفرصة *</label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="مثال: منحة دراسية ممولة بالكامل..."
                required
              />

            </div>

            <div className="field">

              <label>القسم الأساسي *</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >

                {CATEGORIES.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))}

              </select>

            </div>

            <div className="field">

              <label>{form.category === "partnership" ? "اسم الجهة" : "التصنيف الفرعي"}</label>

              {form.category === "partnership" ? (
                <input name="subcategory" value={form.subcategory} onChange={handleChange} placeholder="اسم الجهة المتعاونة" />
              ) : (
              <select
                name="subcategory"
                value={form.subcategory}
                onChange={handleChange}
              >

                <option value="">
                  بدون تصنيف فرعي
                </option>

                {SUBCATEGORIES.map((subcategory) => (
                  <option
                    key={subcategory}
                    value={subcategory}
                  >
                    {subcategory}
                  </option>
                ))}

              </select>
              )}

              <small className="field-hint">
                اختر التصنيف الأقرب لمحتوى الفرصة.
              </small>

            </div>

            <div className="field">

              <label>الدولة أو النطاق</label>

              <input
                name="country"
                value={form.country}
                onChange={handleChange}
                placeholder="مصر / دولي / عن بُعد"
              />

            </div>

            <div className="field">

              <label>آخر موعد للتقديم</label>

              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
              />

            </div>

            <div className="field">

              <label>التمويل أو التكلفة</label>

              <input
                name="funding"
                value={form.funding}
                onChange={handleChange}
                placeholder="ممولة بالكامل / مجانية / جزئية"
              />

            </div>

            <div className="field full">

              <label>وصف الفرصة *</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="اكتب تفاصيل الفرصة وشروط التقديم..."
                rows="6"
                required
              />

            </div>

            <div className="field full">

              <label>رابط التقديم الرسمي</label>

              <input
                type="url"
                name="officialUrl"
                value={form.officialUrl}
                onChange={handleChange}
                placeholder="https://..."
              />

            </div>

            <AdminImagePicker
              file={imageFile}
              imageUrl={form.imageUrl}
              onFileChange={setImageFile}
              onRemove={() => setForm(previous => ({ ...previous, imageUrl: "" }))}
              disabled={saving}
            />

            <div className="field">

              <label>حالة الفرصة</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >

                <option value="published">
                  منشورة
                </option>

                <option value="draft">
                  مسودة
                </option>

              </select>

            </div>

          </div>

          <button
            className="primary-btn save-btn"
            disabled={saving}
          >
            {saving
              ? "جاري الحفظ..."
              : editingId
                ? "حفظ التعديلات"
                : "إضافة الفرصة"}
          </button>

        </form>

      </section>

      {/* OPPORTUNITIES LIST */}

      <section className="admin-section">

        <div className="section-heading">

          <div>

            <span className="eyebrow">
              PUBLISHED CONTENT
            </span>

            <h2>إدارة الفرص</h2>

            <p>
              جميع الفرص الموجودة في قاعدة البيانات.
            </p>

          </div>

          <button
            className="outline-btn"
            onClick={() => loadOpportunities()}
            disabled={loading}
          >
            تحديث القائمة ↻
          </button>

        </div>

        {loading ? (

          <p className="empty-state">
            جاري تحميل الفرص...
          </p>

        ) : opportunities.length === 0 ? (

          <p className="empty-state">
            لا توجد فرص مضافة حتى الآن.
          </p>

        ) : (

          <div className="opportunities-list">

            {opportunities.map((item) => {

              const category = CATEGORIES.find(
                (cat) => cat.value === item.category
              );

              return (

                <article
                  className="opportunity-item"
                  key={item.id}
                >

                  <div className="opportunity-info">

                    <div className="item-meta">

                      <span className="category-tag">
                        {category?.label || item.category}
                      </span>

                      {item.subcategory && (
                        <span className="subcategory-tag">
                          {item.subcategory}
                        </span>
                      )}

                      <span
                        className={
                          item.status === "published"
                            ? "status published"
                            : "status draft"
                        }
                      >
                        {item.status === "published"
                          ? "منشورة"
                          : "مسودة"}
                      </span>

                    </div>

                    <h3>{item.title}</h3>

                    <p>
                      {item.description?.length > 160
                        ? item.description.slice(0, 160) + "..."
                        : item.description}
                    </p>

                    <div className="item-details">

                      {item.country && (
                        <span>🌍 {item.country}</span>
                      )}

                      {item.deadline && (
                        <span>📅 {item.deadline}</span>
                      )}

                      {item.funding && (
                        <span>✦ {item.funding}</span>
                      )}

                    </div>

                  </div>

                  <div className="item-actions">

                    <button
                      className="edit-btn"
                      onClick={() => startEditing(item)}
                    >
                      تعديل
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      حذف
                    </button>

                  </div>

                </article>

              );
            })}

          </div>

        )}

      </section>

      {hasMore && (

        <div
          style={{
            textAlign: "center",
            marginTop: 18,
          }}
        >

          <button
            className="outline-btn"
            onClick={() => loadOpportunities(true)}
            disabled={loadingMore}
          >
            {loadingMore
              ? "جاري التحميل..."
              : "تحميل المزيد من الفرص"}
          </button>

        </div>

      )}

      {/* IMPORT TOOL */}

      <ImportTool onDone={handleImportDone} />

      {/* SEARCH INDEX REBUILD */}

      <RebuildSearchIndex
        disabled={saving || updatingStats}
      />

      {/* ADMIN MESSAGES */}

      <Messages />

      <footer className="admin-footer">
        AAFER — إدارة الفرص وصناعة المستقبل
      </footer>

      <AdminStyles />

    </main>
  );
}

// ==========================================
// ADMIN STYLES
// ==========================================

function AdminStyles() {
  return (
    <style jsx global>{`

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background: #f5f7f5;
        color: #172d36;
        font-family: Arial, Tahoma, sans-serif;
      }

      button, input, textarea, select {
        font: inherit;
      }

      button {
        cursor: pointer;
      }

      .admin-loading,
      .admin-login {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }

      .admin-loading {
        flex-direction: column;
        gap: 14px;
        color: #52666b;
      }

      .loader {
        width: 38px;
        height: 38px;
        border: 4px solid #dce5df;
        border-top-color: #1e654f;
        border-radius: 50%;
        animation: spin .8s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .login-card {
        width: 100%;
        max-width: 440px;
        background: white;
        padding: 42px;
        border-radius: 20px;
        box-shadow: 0 12px 45px #183b3010;
        border: 1px solid #e5ebe7;
      }

      .admin-logo {
        color: #17394a;
        font-size: 30px;
        font-weight: 900;
        letter-spacing: 2px;
      }

      .admin-logo span {
        color: #267253;
      }

      .login-icon {
        margin-top: 28px;
        color: #267253;
        font-size: 30px;
      }

      .login-card h1 {
        margin: 10px 0;
        font-size: 27px;
      }

      .login-card > p,
      .admin-welcome p {
        color: #718087;
        line-height: 1.8;
      }

      .login-card form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 28px;
      }

      .login-card label,
      .field label {
        font-size: 14px;
        font-weight: 700;
        margin-bottom: 5px;
      }

      .login-card input,
      .field input,
      .field textarea,
      .field select {
        width: 100%;
        border: 1px solid #dce5df;
        background: #fbfcfb;
        padding: 13px 14px;
        border-radius: 9px;
        outline: none;
        color: #172d36;
      }

      .login-card input:focus,
      .field input:focus,
      .field textarea:focus,
      .field select:focus {
        border-color: #267253;
        box-shadow: 0 0 0 3px #26725315;
      }

      .primary-btn {
        border: 0;
        border-radius: 9px;
        padding: 14px 22px;
        background: #1d624b;
        color: white;
        font-weight: 700;
        transition: .2s;
      }

      .primary-btn:hover {
        background: #164c3a;
      }

      .primary-btn:disabled,
      .outline-btn:disabled {
        opacity: .6;
        cursor: wait;
      }

      .login-card .primary-btn {
        margin-top: 10px;
      }

      .back-home {
        display: block;
        text-align: center;
        margin-top: 24px;
        color: #60736c;
        text-decoration: none;
        font-size: 14px;
      }

      .admin-dashboard {
        max-width: 1250px;
        margin: auto;
        padding: 28px 24px 45px;
      }

      .admin-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding-bottom: 22px;
        border-bottom: 1px solid #e1e8e3;
      }

      .admin-header p {
        margin: 5px 0 0;
        color: #718087;
        font-size: 13px;
      }

      .header-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .outline-btn,
      .logout-btn,
      .edit-btn,
      .delete-btn {
        border: 1px solid #dce5df;
        background: white;
        color: #24433a;
        padding: 10px 16px;
        border-radius: 8px;
        text-decoration: none;
        font-size: 13px;
        font-weight: 700;
      }

      .logout-btn,
      .delete-btn {
        color: #a43c3c;
        border-color: #f0dada;
      }

      .admin-welcome {
        margin: 30px 0;
        padding: 30px;
        border-radius: 16px;
        background: #17394a;
        color: white;
        display: flex;
        align-items: center;
        justify-content: space-between;
        overflow: hidden;
      }

      .admin-welcome h1 {
        margin: 10px 0;
        font-size: clamp(23px, 4vw, 34px);
      }

      .admin-welcome p {
        color: #d0dedb;
        margin-bottom: 0;
      }

      .eyebrow {
        color: #78ae91;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.5px;
      }

      .welcome-symbol {
        font-size: 85px;
        color: #83b99b;
        opacity: .7;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 15px;
        margin-bottom: 15px;
      }

      .stat-card {
        background: white;
        border: 1px solid #e5ebe7;
        border-radius: 13px;
        padding: 22px;
      }

      .stat-card span {
        display: block;
        color: #718087;
        font-size: 13px;
      }

      .stat-card strong {
        display: block;
        color: #1d624b;
        font-size: 30px;
        margin-top: 10px;
      }

      .stats-update {
        margin-bottom: 25px;
      }

      .admin-section {
        background: white;
        border: 1px solid #e5ebe7;
        border-radius: 15px;
        padding: 27px;
        margin-top: 22px;
      }

      .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        margin-bottom: 25px;
      }

      .section-heading h2 {
        font-size: 23px;
        margin: 8px 0;
      }

      .section-heading p {
        color: #718087;
        margin: 0;
        font-size: 13px;
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 19px;
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .field.full {
        grid-column: 1 / -1;
      }

      .field textarea {
        resize: vertical;
        line-height: 1.8;
      }

      .field-hint {
        color: #718087;
        font-size: 12px;
      }

      .save-btn {
        margin-top: 22px;
        min-width: 180px;
      }

      .opportunities-list {
        display: flex;
        flex-direction: column;
        gap: 13px;
      }

      .opportunity-item {
        border: 1px solid #e6ece8;
        border-radius: 12px;
        padding: 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
      }

      .opportunity-info {
        min-width: 0;
      }

      .item-meta {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
      }

      .category-tag,
      .subcategory-tag,
      .status {
        padding: 5px 10px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 700;
      }

      .category-tag {
        background: #edf4ef;
        color: #28634c;
      }

      .subcategory-tag {
        background: #edf2f8;
        color: #244f72;
      }

      .status.published {
        background: #e8f4ec;
        color: #26734d;
      }

      .status.draft {
        background: #f4f0e5;
        color: #94702b;
      }

      .opportunity-item h3 {
        margin: 12px 0 7px;
        font-size: 18px;
      }

      .opportunity-item p {
        color: #718087;
        font-size: 13px;
        line-height: 1.8;
        margin: 0;
      }

      .item-details {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin-top: 12px;
        color: #63756e;
        font-size: 12px;
      }

      .item-actions {
        display: flex;
        gap: 8px;
        flex-shrink: 0;
      }

      .edit-btn {
        color: #1d624b;
        border-color: #d4e7dc;
      }

      .empty-state {
        text-align: center;
        padding: 35px;
        color: #718087;
        background: #fafcfb;
        border-radius: 10px;
      }

      .admin-alert {
        padding: 13px 16px;
        border-radius: 9px;
        margin: 15px 0;
        font-size: 13px;
        line-height: 1.7;
      }

      .admin-alert.error {
        background: #fff0ef;
        color: #a43c3c;
        border: 1px solid #f2d4d1;
      }

      .admin-alert.success {
        background: #edf7ef;
        color: #276442;
        border: 1px solid #d5e9da;
      }

      .admin-footer {
        text-align: center;
        color: #84928c;
        padding: 35px 0 0;
        font-size: 12px;
      }

      @media (max-width: 750px) {

        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .admin-welcome {
          padding: 23px;
        }

        .welcome-symbol {
          font-size: 55px;
        }

        .opportunity-item {
          align-items: flex-start;
          flex-direction: column;
        }

        .item-actions {
          width: 100%;
        }

        .item-actions button {
          flex: 1;
        }

      }

      @media (max-width: 520px) {

        .admin-dashboard {
          padding: 18px 13px 35px;
        }

        .admin-header {
          align-items: flex-start;
          flex-direction: column;
        }

        .admin-section {
          padding: 18px 14px;
        }

        .form-grid {
          grid-template-columns: 1fr;
        }

        .field.full {
          grid-column: auto;
        }

        .section-heading {
          align-items: flex-start;
          flex-direction: column;
        }

        .login-card {
          padding: 28px 22px;
        }

      }

    `}</style>
  );
}
