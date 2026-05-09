import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDtuJO225OweFWGRkUwnQeNPbY3X9n7ByE",
  authDomain: "crop-disease-prediction-b4881.firebaseapp.com",
  projectId: "crop-disease-prediction-b4881",
  storageBucket: "crop-disease-prediction-b4881.firebasestorage.app",
  messagingSenderId: "1048223291560",
  appId: "1:1048223291560:web:71db4d0826edbf3ff98a9d",
  measurementId: "G-2MSR2MV5KD"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export auth instance for use in languageselect/Register
export const auth = getAuth(app);

// (Optional) export analytics if you want to use it
export const analytics = getAnalytics(app);

