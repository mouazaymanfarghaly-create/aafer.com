
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      router.replace("/admin");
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

  return (
    <main className="login-page" dir="rtl">
      <div className="login-background">
        <div className="login-shape shape-one" />
        <div className="login-shape shape-two" />
      </div>

      <div className="login-card">
        <a href="/" className="brand">
          <span className="brand-ar">عافر</span>
          <span className="brand-en">AAFER</span>
        </a>

        <div className="login-icon">✦</div>

        <span className="eyebrow">AAFER ADMINISTRATION</span>

        <h1>مرحبًا بعودتك</h1>

        <p className="description">
          سجّل الدخول للوصول إلى لوحة إدارة منصة عافر.
        </p>

        <form onSubmit={handleLogin}>
          <div className="field">
            <label>البريد الإلكتروني</label>
            <input
              type="email"
              placeholder="أدخل البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="field">
            <label>كلمة المرور</label>
            <input
              type="password"
              placeholder="أدخل كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
            <span>←</span>
          </button>
        </form>

        <a href="/" className="back-home">
          العودة إلى الصفحة الرئيسية
        </a>

        <div className="login-footer">
          AAFER — فرص بلا حدود
        </div>
      </div>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Tahoma, Arial, sans-serif;
        }

        .login-page {
          min-height: 100vh;
          background: #f3f7f6;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 25px;
          position: relative;
          overflow: hidden;
        }

        .login-background {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .login-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(2px);
          opacity: .7;
        }

        .shape-one {
          width: 450px;
          height: 450px;
          background: #dcece3;
          top: -200px;
          right: -120px;
        }

        .shape-two {
          width: 380px;
          height: 380px;
          background: #e1eaf0;
          bottom: -180px;
          left: -100px;
        }

        .login-card {
          width: 100%;
          max-width: 460px;
          position: relative;
          z-index: 1;
          background: white;
          padding: 45px;
          border-radius: 22px;
          border: 1px solid #e6eeea;
          box-shadow: 0 20px 70px #17394a12;
        }

        .brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-decoration: none;
          margin-bottom: 28px;
        }

        .brand-ar {
          color: #17394a;
          font-size: 38px;
          font-weight: 900;
        }

        .brand-en {
          color: #267253;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 5px;
        }

        .login-icon {
          width: 55px;
          height: 55px;
          margin: 0 auto 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #edf5ef;
          color: #267253;
          border-radius: 16px;
          font-size: 27px;
        }

        .eyebrow {
          display: block;
          text-align: center;
          color: #267253;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .login-card h1 {
          text-align: center;
          color: #17394a;
          font-size: 29px;
          margin: 12px 0;
        }

        .description {
          text-align: center;
          color: #77868a;
          font-size: 14px;
          line-height: 1.8;
          margin-bottom: 30px;
        }

        .login-card form {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .field label {
          color: #29434b;
          font-size: 13px;
          font-weight: 700;
        }

        .field input {
          width: 100%;
          padding: 15px;
          border: 1px solid #dce6e0;
          border-radius: 10px;
          background: #fbfcfb;
          outline: none;
          font-size: 14px;
          color: #17394a;
          transition: .2s;
        }

        .field input:focus {
          border-color: #267253;
          box-shadow: 0 0 0 3px #26725314;
        }

        .login-card form button {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: 10px;
          background: #1d624b;
          color: white;
          font-weight: 800;
          font-size: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          transition: .2s;
        }

        .login-card form button:hover {
          background: #164c3a;
          transform: translateY(-1px);
        }

        .login-card form button:disabled {
          opacity: .65;
          cursor: wait;
          transform: none;
        }

        .error-message {
          background: #fff0ef;
          color: #a43c3c;
          border: 1px solid #f2d4d1;
          border-radius: 9px;
          padding: 12px;
          font-size: 13px;
          line-height: 1.7;
        }

        .back-home {
          display: block;
          text-align: center;
          color: #60736c;
          text-decoration: none;
          font-size: 13px;
          margin-top: 24px;
        }

        .back-home:hover {
          color: #267253;
        }

        .login-footer {
          border-top: 1px solid #edf0ed;
          margin-top: 27px;
          padding-top: 20px;
          text-align: center;
          color: #9aa6a0;
          font-size: 11px;
        }

        @media (max-width: 500px) {
          .login-card {
            padding: 32px 22px;
          }

          .login-card h1 {
            font-size: 25px;
          }
        }
      `}</style>
    </main>
  );
}
