import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "studio-4773342781-a72ee",
  "appId": "1:12245604994:web:4178a974b4f1dde54ff29b",
  "storageBucket": "studio-4773342781-a72ee.firebasestorage.app",
  "apiKey": "AIzaSyAjJTMqH8HLA67SBLOvgCDRby5GfWFNamg",
  "authDomain": "studio-4773342781-a72ee.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "12245604994"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
