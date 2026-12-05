import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBhYX0q3CR85Kz0Rh1nijy_D_gpp7E3ZE8",
  authDomain: "hamovil-home.firebaseapp.com",
  projectId: "hamovil-home",
  storageBucket: "hamovil-home.firebasestorage.app",
  messagingSenderId: "1055659619140",
  appId: "1:1055659619140:web:f25c71342649486f1ddd11",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
