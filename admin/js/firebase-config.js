// Firebase configuration for Moiz Malik Portfolio
const firebaseConfig = {
    apiKey: "AIzaSyB8Dngd-TJtLMrEk-7yac8kMDzgZIE2x-A",
    authDomain: "moizmalik-c82f2.firebaseapp.com",
    projectId: "moizmalik-c82f2",
    storageBucket: "moizmalik-c82f2.firebasestorage.app",
    messagingSenderId: "875929154756",
    appId: "1:875929154756:web:c423bcc02b6255c58ac591",
    measurementId: "G-J3H8ZN5635"
};

// Initialize Firebase (using compat libraries since we use window.firebase)
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
} else {
    firebase.app(); // if already initialized, use that one
}

const db = firebase.firestore();
