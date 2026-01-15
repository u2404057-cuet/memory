import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBuf-s1zfMACcQY6SKvSaPFIo9l36M9hw4",
    authDomain: "project-memory-bb332.firebaseapp.com",
    projectId: "project-memory-bb332",
    storageBucket: "project-memory-bb332.firebasestorage.app",
    messagingSenderId: "979551072505",
    appId: "1:979551072505:web:119dbdf4aa22bd98fff228",
    measurementId: "G-5HDPJGP8NC"
  };

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
