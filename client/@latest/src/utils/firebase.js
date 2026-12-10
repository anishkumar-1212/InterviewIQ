// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "interviewiq-a7d65.firebaseapp.com",
  projectId: "interviewiq-a7d65",
  storageBucket: "interviewiq-a7d65.firebasestorage.app",
  messagingSenderId: "1065712097429",
  appId: "1:1065712097429:web:2cf465fef0867769c7239c",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);    //apne app ke andar authentication enable krne ke liye
const provider=new GoogleAuthProvider();

export {auth,provider} 
