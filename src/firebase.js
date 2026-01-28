import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDD-ksJAd5jNf3PDf9mpEN4zQxRDkbNxm0",
    authDomain: "vistar-omwebapp.firebaseapp.com",
    projectId: "vistar-omwebapp",
    storageBucket: "vistar-omwebapp.appspot.com",
    messagingSenderId: "632617402942",
    appId: "1:632617402942:web:9f89ffc95bcbbde8a4876f"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
