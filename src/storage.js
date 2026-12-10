// src/storage.js
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";

// Koleksi di Firestore
const TX_COLLECTION = "transactions";

export async function loadTransactions() {
  try {
    const q = query(
      collection(db, TX_COLLECTION),
      orderBy("createdAt", "desc"),
    );
    const querySnapshot = await getDocs(q);
    const txs = [];
    querySnapshot.forEach((doc) => {
      txs.push({ id: doc.id, ...doc.data() });
    });
    return txs;
  } catch (e) {
    console.error("Error load data: ", e);
    return [];
  }
}

export async function saveTransaction(tx) {
  try {
    const newTx = { ...tx, createdAt: new Date().toISOString() };
    await addDoc(collection(db, TX_COLLECTION), newTx);
    return true;
  } catch (e) {
    console.error("Error save data: ", e);
    return false;
  }
}

export async function deleteTransaction(id) {
  try {
    await deleteDoc(doc(db, TX_COLLECTION, id));
    return true;
  } catch (e) {
    console.error("Error delete data: ", e);
    return false;
  }
}
