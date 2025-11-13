import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyALkK0ymXVlBApW2r0UKvMl1D33wWucaCY",
  authDomain: "ki-farming.firebaseapp.com",
  projectId: "ki-farming",
  storageBucket: "ki-farming.firebasestorage.app",
  messagingSenderId: "479913730915",
  appId: "1:479913730915:web:7a6c018ff6892dc1696956",
};

//Iniciar Firebase
const app = initializeApp(firebaseConfig);

//Exportar las instancias
export const auth = getAuth(app);
export const db = getFirestore(app);
