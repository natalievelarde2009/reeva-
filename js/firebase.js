
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCFOH1XxxG5mOsNhDFV3-Nl0xmZtGEJgOs",
  authDomain: "reeva-2a61c.firebaseapp.com",
  projectId: "reeva-2a61c",
  storageBucket: "reeva-2a61c.firebasestorage.app",
  messagingSenderId: "462131557690",
  appId: "1:462131557690:web:81c09d0258948cc8830c03"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;