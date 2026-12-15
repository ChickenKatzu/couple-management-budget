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
  updateDoc,
  increment,
  setDoc,
  getDoc,
} from "firebase/firestore";

const TX_COLLECTION = "transactions";
const BUDGET_COLLECTION = "budgets";
const INCOME_COLLECTION = "incomes";
const MAIN_CASH_DOC = "balance"; // Dokumen spesial untuk saldo kas utama

// --- FUNGSI UNTUK TRANSAKSI ---
export async function loadTransactions() {
  try {
    const q = query(
      collection(db, TX_COLLECTION),
      orderBy("createdAt", "desc"),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Error load transactions: ", e);
    return [];
  }
}

export async function addTransaction(tx) {
  try {
    const newTx = { ...tx, createdAt: new Date().toISOString() };
    await addDoc(collection(db, TX_COLLECTION), newTx);
    return true;
  } catch (e) {
    console.error("Error add transaction: ", e);
    return false;
  }
}

export async function deleteTransaction(id) {
  try {
    await deleteDoc(doc(db, TX_COLLECTION, id));
    return true;
  } catch (e) {
    console.error("Error delete transaction: ", e);
    return false;
  }
}

// --- FUNGSI UNTUK KANTONG (BUDGETS) ---
export async function loadBudgets() {
  try {
    const snapshot = await getDocs(collection(db, BUDGET_COLLECTION));
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Error load budgets: ", e);
    return [];
  }
}

export async function addBudget(budget) {
  await addDoc(collection(db, BUDGET_COLLECTION), budget);
}

export async function updateBudget(id, patch) {
  await updateDoc(doc(db, BUDGET_COLLECTION, id), patch);
}

export async function deleteBudget(id) {
  await deleteDoc(doc(db, BUDGET_COLLECTION, id));
}

// --- FUNGSI UNTUK KAS UTAMA ---
export async function getMainCash() {
  try {
    const docRef = doc(db, "main_cash", MAIN_CASH_DOC);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data().balance || 0;
    } else {
      // Jika belum ada, buat dengan saldo 0
      await setDoc(docRef, { balance: 0 });
      return 0;
    }
  } catch (e) {
    console.error("Error get main cash: ", e);
    return 0;
  }
}

export async function updateMainCash(amountChange) {
  try {
    const docRef = doc(db, "main_cash", MAIN_CASH_DOC);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      await setDoc(docRef, { balance: amountChange });
    } else {
      await updateDoc(docRef, { balance: increment(amountChange) });
    }
  } catch (e) {
    console.error("Error update main cash: ", e);
  }
}

// --- FUNGSI UNTUK INCOME (PEMASUKAN) ---
export async function loadIncomes() {
  try {
    const snapshot = await getDocs(collection(db, INCOME_COLLECTION));
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (e) {
    console.error("Error load incomes: ", e);
    return [];
  }
}

export async function addIncome(income) {
  await addDoc(collection(db, INCOME_COLLECTION), income);
}

export async function updateIncome(id, patch) {
  await updateDoc(doc(db, INCOME_COLLECTION, id), patch);
}

export async function deleteIncome(id) {
  await deleteDoc(doc(db, INCOME_COLLECTION, id));
}

// --- FUNGSI INISIALISASI DATA DEFAULT ---
import {
  BUDGETS as DEFAULT_BUDGETS,
  INCOME_SOURCES as DEFAULT_INCOME,
} from "./constants";

export async function initializeDefaultData() {
  try {
    const budgetsSnap = await getDocs(collection(db, BUDGET_COLLECTION));
    if (budgetsSnap.empty) {
      const batch = writeBatch(db); // <-- Perlu import writeBatch
      DEFAULT_BUDGETS.forEach((b) => {
        const newDoc = doc(collection(db, BUDGET_COLLECTION));
        batch.set(newDoc, b);
      });
      DEFAULT_INCOME.forEach((i) => {
        const newDoc = doc(collection(db, INCOME_COLLECTION));
        batch.set(newDoc, i);
      });
      await batch.commit();
    }
  } catch (e) {
    console.error("Error initialize default: ", e);
  }
}

// Tambahan import writeBatch di atas
import { writeBatch } from "firebase/firestore";
