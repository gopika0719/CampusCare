import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "studio-3339831632-d6e5f",
  "appId": "1:58040855460:web:0ad7e3a29b355a932aef31",
  "apiKey": "AIzaSyBQyjTFNflQX3tQX9bLdZZ8y2LAfAbyBGg",
  "authDomain": "studio-3339831632-d6e5f.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "58040855460"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
