import { addDoc, collection, doc, getDocs, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "./firebase";
import { makeSearchTerms } from "./search";

function timestamp(value) {
  return value?.toMillis?.() || 0;
}

export async function listPartnerships(publishedOnly = false) {
  const constraints = [where("category", "==", "partnership")];
  if (publishedOnly) constraints.push(where("status", "==", "published"));
  const snapshot = await getDocs(query(collection(db, "opportunities"), ...constraints));
  return snapshot.docs
    .map(item => ({ id: item.id, ...item.data(), organization: item.data().subcategory || "" }))
    .sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt));
}

export async function savePartnership(id, form, uid) {
  const data = {
    title: form.title.trim(),
    category: "partnership",
    subcategory: form.organization.trim(),
    description: form.description.trim(),
    officialUrl: form.officialUrl.trim(),
    imageUrl: form.imageUrl.trim(),
    status: form.status === "draft" ? "draft" : "published",
    searchTerms: makeSearchTerms(form.title, form.organization),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  if (id) {
    await updateDoc(doc(db, "opportunities", id), data);
  } else {
    await addDoc(collection(db, "opportunities"), {
      ...data, country: "", deadline: "", funding: "", createdAt: serverTimestamp(), createdBy: uid,
    });
  }
}

