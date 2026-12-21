"use client";

import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "../../../lib/firebase";
import { categories } from "../../../lib/categories";

const initialForm = {
  title: "",
  description: "",
  category: "scholarships",
  country: "",
  deadline: "",
  funding: "",
  image: "",
  link: "",
  status: "draft"
};

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState("");
  const [tab, setTab] = useState("list");
  const [busy, setBusy] = useState(false);

  async function loadItems() {
    const snapshot = await getDocs(
      collection(db, "opportunities")
    );

    setItems(
      snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }))
    );
  }

  useEffect(() => {
    return onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);
      setAllowed(false);
      setReady(false);

      if (currentUser) {
        try {
          const admin = await getDoc(
            doc(db, "admins", currentUser.uid)
          );

          if (admin.exists() && admin.data().active === true) {
            setAllowed(true);
            await loadItems();
          } else {
            setMessage("ليس لديك صلاحية دخول الأدمن");
          }
        } catch {
          setMessage("تعذر تحميل بيانات لوحة التحكم");
        }
      }

      setReady(true);
    });
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } catch {
      setMessage("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    } finally {
      setBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    if (!allowed || busy) return;

    setBusy(true);

    try {
      if (editing) {
        await updateDoc(
          doc(db, "opportunities", editing),
          {
            ...form,
            updatedAt: serverTimestamp()
          }
        );
      } else {
        await addDoc(collection(db, "opportunities"), {
          ...form,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      setForm(initialForm);
      setEditing("");
      setTab("list");
      setMessage("تم حفظ الفرصة بنجاح");
      await loadItems();
    } catch {
      setMessage("تعذر حفظ الفرصة");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!allowed || !confirm("هل تريد حذف الفرصة؟")) return;

    try {
      await deleteDoc(doc(db, "opportunities", id));
      await loadItems();
      setMessage("تم حذف الفرصة");
    } catch {
      setMessage("تعذر حذف الفرصة");
    }
  }

  function edit(item) {
    const { id, createdAt, updatedAt, ...data } = item;
    setForm({ ...initialForm, ...data });
    setEditing(id);
    setTab("form");
    setMessage("");
  }

  function newOpportunity() {
    setForm(initialForm);
    setEditing("");
    setTab("form");
    setMessage("");
  }

  if (!ready) {
    return <main className="section">جاري التحميل...</main>;
  }

  if (!user || !allowed) {
    return (
      <main className="login" dir="rtl">
        <form onSubmit={login}>
          <h1>دخول الأدمن</h1>
          <p>عافر | AAFER</p>

          {!user ? (
            <>
              <input
                type="email"
                placeholder="البريد الإلكتروني"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="كلمة المرور"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button disabled={busy}>
                تسجيل الدخول
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => signOut(auth)}
            >
              تسجيل الخروج
            </button>
          )}

          <p>{message}</p>
        </form>
      </main>
    );
  }

  return (
    <main className="admin" dir="rtl">
      <aside>
        <h2>عافر | AAFER</h2>

        <button onClick={() => setTab("list")}>
          لوحة التحكم
        </button>

        <button onClick={newOpportunity}>
          إضافة فرصة
        </button>

        <a href="/">الموقع الرئيسي</a>

        <button onClick={() => signOut(auth)}>
          تسجيل الخروج
        </button>
      </aside>

      <section className="section">
        <h1>لوحة تحكم عافر</h1>
        <p>{message}</p>

        {tab === "list" ? (
          <>
            <div className="metrics">
              <div>
                إجمالي الفرص
                <b>{items.length}</b>
              </div>

              <div>
                الفرص المنشورة
                <b>
                  {items.filter(
                    x => x.status === "published"
                  ).length}
                </b>
              </div>

              <div>
                المسودات
                <b>
                  {items.filter(
                    x => x.status === "draft"
                  ).length}
                </b>
              </div>
            </div>

            <h2>إدارة الفرص</h2>

            {items.length === 0 && (
              <p>لا توجد فرص حتى الآن.</p>
            )}

            {items.map(item => (
              <div className="adminrow" key={item.id}>
                <b>{item.title}</b>

                <span>
                  {item.status === "published"
                    ? "منشورة"
                    : "مسودة"}
                </span>

                <button onClick={() => edit(item)}>
                  تعديل
                </button>

                <button onClick={() => remove(item.id)}>
                  حذف
                </button>
              </div>
            ))}
          </>
        ) : (
          <form className="editor" onSubmit={save}>
            <h2>
              {editing ? "تعديل فرصة" : "إضافة فرصة جديدة"}
            </h2>

            {[
              ["title", "عنوان الفرصة"],
              ["country", "الدولة"],
              ["deadline", "آخر موعد للتقديم"],
              ["funding", "نوع التمويل"],
              ["image", "رابط الصورة"],
              ["link", "رابط التقديم الرسمي"]
            ].map(([key, label]) => (
              <label key={key}>
                {label}

                <input
                  type={
                    key === "deadline"
                      ? "date"
                      : ["image", "link"].includes(key)
                      ? "url"
                      : "text"
                  }
                  required={["title", "link"].includes(key)}
                  value={form[key] || ""}
                  onChange={e =>
                    setForm({
                      ...form,
                      [key]: e.target.value
                    })
                  }
                />
              </label>
            ))}

            <label>
              وصف الفرصة

              <textarea
                required
                value={form.description}
                onChange={e =>
                  setForm({
                    ...form,
                    description: e.target.value
                  })
                }
              />
            </label>

            <label>
              القسم

              <select
                value={form.category}
                onChange={e =>
                  setForm({
                    ...form,
                    category: e.target.value
                  })
                }
              >
                {categories.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              حالة الفرصة

              <select
                value={form.status}
                onChange={e =>
                  setForm({
                    ...form,
                    status: e.target.value
                  })
                }
              >
                <option value="draft">مسودة</option>
                <option value="published">نشر</option>
              </select>
            </label>

            <button disabled={busy}>
              {busy ? "جاري الحفظ..." : "حفظ الفرصة"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
