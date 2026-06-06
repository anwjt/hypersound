import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAKOUmVWHpVLBKk19rpDQ2s9Ms5CDKsj4c",
  authDomain: "hypermusic-labels.firebaseapp.com",
  projectId: "hypermusic-labels",
  storageBucket: "hypermusic-labels.firebasestorage.app",
  messagingSenderId: "778704642193",
  appId: "1:778704642193:web:cae6df5b3371ae05689f30",
  measurementId: "G-7YCBYV5W9H"
};

// Initialize Firebase (avoid re-initialization error in Next.js dev mode)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
