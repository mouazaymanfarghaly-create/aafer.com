"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const menuLinks = [
  ["/about", "عن المنصة"],
  ["/about#vision", "رؤيتنا"],
  ["/about#mission", "رسالتنا"],
  ["/about#direction", "اتجاهنا"],
  ["/about#values", "قيمنا"],
  ["/#categories", "أقسام الفرص"],
  ["/scholarships", "المنح حسب المرحلة"],
  ["/languages", "كورسات اللغات"],
  ["/partnerships", "الشراكات والتعاونات"],
  ["/contact", "تواصل معنا"],
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="x-header">
      <Link href="/" className="x-logo" aria-label="عافر - الرئيسية">
        <img src="/aafer-logo-light.png" alt="عافر AAFER" />
      </Link>

      <nav className="x-nav">
        <Link href="/#categories">الفرص</Link>
        <Link href="/about">عن عافر</Link>
        <Link href="/contact">تواصل معنا</Link>
      </nav>

      <button
        type="button"
        className="x-menu-button"
        onClick={() => setOpen(!open)}
        aria-label="القائمة"
        aria-expanded={open}
      >
        {open ? <X size={26} /> : <Menu size={26} />}
      </button>

      {open && (
        <div className="x-menu">
          {menuLinks.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
