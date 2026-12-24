"use client";

import { useEffect, useId, useRef, useState } from "react";
import { imageFileError } from "../lib/uploadAdminImage";

export default function AdminImagePicker({ file, imageUrl, onFileChange, onRemove, disabled }) {
  const input = useRef(null);
  const id = useId();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      if (input.current) input.current.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function choose(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const message = imageFileError(selected);
    setError(message);
    if (message) {
      event.target.value = "";
      onFileChange(null);
      return;
    }
    onFileChange(selected);
  }

  function remove() {
    if (input.current) input.current.value = "";
    setError("");
    onFileChange(null);
    onRemove();
  }

  const visibleImage = file ? preview : imageUrl;
  return (
    <div className="field full">
      <label htmlFor={id}>الصورة (اختياري)</label>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={choose}
        disabled={disabled}
      />
      <small className="field-hint">JPG أو PNG أو WebP أو GIF، حتى 5 ميجابايت.</small>
      {error && <small role="alert" style={{ color: "#a43c3c" }}>{error}</small>}
      {visibleImage && <img src={visibleImage} alt="معاينة الصورة" style={{ width: 150, height: 100, objectFit: "contain" }} />}
      {(file || imageUrl) && (
        <button type="button" className="outline-btn" onClick={remove} disabled={disabled}>إزالة الصورة</button>
      )}
    </div>
  );
}

