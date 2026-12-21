
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBl88yiIJsVdLDJUK1BHh7OIKAhqVNzG0o",
  authDomain: "aafer-a0ab8.firebaseapp.com",
  projectId: "aafer-a0ab8",
  storageBucket: "aafer-a0ab8.firebasestorage.app",
  messagingSenderId: "1006937621108",
  appId: "1:1006937621108:web:2f36b7ae30e57267798721"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
