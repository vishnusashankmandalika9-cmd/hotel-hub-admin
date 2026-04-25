import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAvcU2_2NYUUT3SUYK5iL2nkdoSJp8tkSU",
  authDomain: "hotel-automation-mvp.firebaseapp.com",
  projectId: "hotel-automation-mvp",
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
