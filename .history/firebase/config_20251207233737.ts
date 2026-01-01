import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDr6WD2PknOc5EboYNM1F0_-B-bFd-BCFk",
  authDomain: "canal-de-vendas-cb2a3.firebaseapp.com",
  databaseURL: "https://canal-de-vendas-cb2a3-default-rtdb.firebaseio.com",
  projectId: "canal-de-vendas-cb2a3",
  storageBucket: "canal-de-vendas-cb2a3.appspot.com",
  messagingSenderId: "108446693660",
  appId: "1:108446693660:web:9d78f7c21a144efa79a2d9",
  measurementId: "G-B7B2578S4S"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
