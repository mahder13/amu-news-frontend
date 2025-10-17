import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyDsgQhvX3fOxbQXiMz8qvPhv22W1EZtWeE",
    authDomain: "amu-news-feed.firebaseapp.com",
    projectId: "amu-news-feed",
    storageBucket: "amu-news-feed.firebasestorage.app",
    messagingSenderId: "771717672917",
    appId: "1:771717672917:web:7e579dde6248889ebf575c",
    measurementId: "G-FEHJ6JK6CX"
};
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

export { app, storage };