// src/context/BudgetContext.js
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import {
  BUDGETS as DEFAULT_BUDGETS,
  INCOME_SOURCES as DEFAULT_INCOME,
} from "../constants";

const BudgetContext = createContext();

const BUDGET_COLLECTION = "budgets";
const INCOME_COLLECTION = "incomes";

export function BudgetProvider({ children }) {
  const [budgets, setBudgets] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const initializeData = async () => {
      try {
        const bSnapshot = await getDocs(collection(db, BUDGET_COLLECTION));
        // HANYA jalankan jika benar-benar kosong
        if (bSnapshot.empty) {
          console.log("Inisialisasi data default ke Firebase...");
          const batch = writeBatch(db);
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
      } catch (error) {
        console.error("Gagal inisialisasi data:", error);
      }
    };

    initializeData();

    // Listener real-time
    const unsubBudgets = onSnapshot(
      collection(db, BUDGET_COLLECTION),
      (snapshot) => {
        if (isMounted) {
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setBudgets(data.sort((a, b) => a.label.localeCompare(b.label)));
        }
      },
    );

    const unsubIncomes = onSnapshot(
      collection(db, INCOME_COLLECTION),
      (snapshot) => {
        if (isMounted) {
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setIncomes(data.sort((a, b) => a.label.localeCompare(b.label)));
          setReady(true);
        }
      },
    );

    return () => {
      isMounted = false;
      unsubBudgets();
      unsubIncomes();
    };
  }, []);

  const addBudget = useCallback(async (item) => {
    // Pastikan item tidak memiliki 'id' bawaan agar Firebase membuatkan ID baru
    const { id, ...newItem } = item;
    await addDoc(collection(db, BUDGET_COLLECTION), newItem);
  }, []);

  const updateBudget = useCallback(async (id, patch) => {
    const docRef = doc(db, BUDGET_COLLECTION, id);
    await updateDoc(docRef, patch);
  }, []);

  const deleteBudget = useCallback(async (id) => {
    const docRef = doc(db, BUDGET_COLLECTION, id);
    await deleteDoc(docRef);
  }, []);

  const addIncome = useCallback(async (item) => {
    const { id, ...newItem } = item;
    await addDoc(collection(db, INCOME_COLLECTION), newItem);
  }, []);

  const updateIncome = useCallback(async (id, patch) => {
    const docRef = doc(db, INCOME_COLLECTION, id);
    await updateDoc(docRef, patch);
  }, []);

  const deleteIncome = useCallback(async (id) => {
    const docRef = doc(db, INCOME_COLLECTION, id);
    await deleteDoc(docRef);
  }, []);

  const labelOf = useCallback(
    (key) => {
      // Cari berdasarkan ID Firebase ATAU key lama (untuk jaga-jaga transaksi lama)
      const b = budgets.find((x) => x.id === key || x.key === key);
      if (b) return b.label;
      const i = incomes.find((x) => x.id === key || x.key === key);
      if (i) return i.label;
      return key;
    },
    [budgets, incomes],
  );

  const totalBudget = budgets.reduce((s, b) => s + Number(b.budget || 0), 0);
  const totalIncome = incomes.reduce((s, i) => s + Number(i.budget || 0), 0);

  return (
    <BudgetContext.Provider
      value={{
        ready,
        budgets,
        incomes,
        addBudget,
        updateBudget,
        deleteBudget,
        addIncome,
        updateIncome,
        deleteIncome,
        labelOf,
        totalBudget,
        totalIncome,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export const useBudgets = () => useContext(BudgetContext);
