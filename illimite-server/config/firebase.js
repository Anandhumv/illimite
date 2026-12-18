const admin = require("firebase-admin");
const path = require("path");
require("dotenv").config();

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
    : require(path.resolve(__dirname, "..", process.env.SERVICE_ACCOUNT_PATH || "./config/serviceAccountKey.json"));

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "illimite-ec139.firebasestorage.app"
});

const db = admin.firestore();
const bucket = admin.storage().bucket();

module.exports = { admin, db, bucket };
