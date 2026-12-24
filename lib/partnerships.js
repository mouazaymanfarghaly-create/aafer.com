import { addDoc, collection, doc, getDocs, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "./firebase";

const partnerships = collection(db, "partnerships");

function timestamp(value) {
  return value?.toMillis?.() || 0;
}

export async function listPartnerships(publishedOnly = false) {
  const snapshot = await getDocs(publishedOnly
    ? query(partnerships, where("status", "==", "published"))
    : partnerships);
  return snapshot.docs
    .map(item => ({ id: item.id, ...item.data() }))
    .sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt));
}

export async function savePartnership(id, form) {
  const data = {
    title: form.title.trim(),
    organization: form.organization.trim(),
    description: form.description.trim(),
    officialUrl: form.officialUrl.trim(),
    imageUrl: form.imageUrl.trim(),
    status: form.status === "draft" ? "draft" : "published",
    updatedAt: serverTimestamp(),
  };
  if (id) {
    await updateDoc(doc(db, "partnerships", id), data);
  } else {
    await addDoc(partnerships, { ...data, createdAt: serverTimestamp() });
  }
}

