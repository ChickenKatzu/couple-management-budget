// src/context/BudgetContext.js
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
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
  query,
  orderBy,
  increment,
  setDoc,
  getDoc,
} from "firebase/firestore";
import {
  BUDGETS as DEFAULT_BUDGETS,
  INCOME_SOURCES as DEFAULT_INCOME,
} from "../constants";

const BudgetContext = createContext();
const BUDGET_COLLECTION = "budgets";
const INCOME_COLLECTION = "incomes";
const TX_COLLECTION = "transactions";
const MAIN_CASH_COLLECTION = "main_cash";
const MAIN_CASH_DOC = "balance";

export function BudgetProvider({ children }) {
  const [budgets, setBudgets] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [mainCash, setMainCash] = useState(0);
  const [ready, setReady] = useState(false);

  // --- 1. INISIALISASI DATA DEFAULT & MAIN CASH ---
  useEffect(() => {
    let isMounted = true;
    const initializeData = async () => {
      try {
        const bSnapshot = await getDocs(collection(db, BUDGET_COLLECTION));
        if (bSnapshot.empty) {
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
        // Pastikan dokumen main_cash/balance ada
        const mainCashRef = doc(db, MAIN_CASH_COLLECTION, MAIN_CASH_DOC);
        const mainCashSnap = await getDoc(mainCashRef);
        if (!mainCashSnap.exists()) {
          await setDoc(mainCashRef, { balance: 0 });
        }
      } catch (error) {
        console.error("Gagal inisialisasi:", error);
      }
    };
    initializeData();

    const unsubBudgets = onSnapshot(
      collection(db, BUDGET_COLLECTION),
      (snapshot) => {
        if (isMounted) {
          const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setBudgets(data.sort((a, b) => a.label.localeCompare(b.label)));
        }
      },
    );
    const unsubIncomes = onSnapshot(
      collection(db, INCOME_COLLECTION),
      (snapshot) => {
        if (isMounted) {
          const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setIncomes(data.sort((a, b) => a.label.localeCompare(b.label)));
        }
      },
    );
    const unsubTx = onSnapshot(
      query(collection(db, TX_COLLECTION), orderBy("createdAt", "desc")),
      (snapshot) => {
        if (isMounted) {
          setTransactions(
            snapshot.docs.map((d) => ({ id: d.id, ...d.data() })),
          );
          setReady(true);
        }
      },
    );
    const unsubMainCash = onSnapshot(
      doc(db, MAIN_CASH_COLLECTION, MAIN_CASH_DOC),
      (docSnap) => {
        if (isMounted && docSnap.exists()) {
          setMainCash(docSnap.data().balance || 0);
        }
      },
    );

    return () => {
      isMounted = false;
      unsubBudgets();
      unsubIncomes();
      unsubTx();
      unsubMainCash();
    };
  }, []);

  // --- 2. HITUNG SALDO KANTONG ---
  const calculateEnvelopeBalance = useCallback(
    (envelopeId) => {
      let balance = 0;
      transactions.forEach((tx) => {
        const amount = Number(tx.amount || 0);
        if (
          (tx.type === "Alokasi" || tx.type === "Transfer") &&
          tx.to === envelopeId
        )
          balance += amount;
        else if (
          (tx.type === "Pengeluaran" || tx.type === "Transfer") &&
          tx.from === envelopeId
        )
          balance -= amount;
      });
      return balance;
    },
    [transactions],
  );

  // --- 3. RECORD TRANSACTION DENGAN VALIDASI YANG TEPAT ---
  const recordTransaction = useCallback(
    async ({
      type,
      amount,
      from = null,
      to = null,
      date,
      period,
      pic,
      note,
    }) => {
      try {
        const amt = Number(amount);
        if (!amt || amt <= 0) throw new Error("Nominal tidak valid");

        // Validasi saldo
        if (type === "Alokasi") {
          if (from === "main_cash" && mainCash < amt)
            throw new Error("Saldo Kas Utama tidak cukup!");
        } else if (type === "Pengeluaran") {
          if (from === "main_cash" && mainCash < amt)
            throw new Error("Saldo Kas Utama tidak cukup!");
          if (from !== "main_cash") {
            const bal = calculateEnvelopeBalance(from);
            if (bal < amt) throw new Error("Saldo kantong tidak cukup!");
          }
        } else if (type === "Transfer") {
          if (from === "main_cash" && mainCash < amt)
            throw new Error("Saldo Kas Utama tidak cukup!");
          if (from !== "main_cash") {
            const bal = calculateEnvelopeBalance(from);
            if (bal < amt) throw new Error("Saldo kantong tidak cukup!");
          }
        }

        // Simpan transaksi
        await addDoc(collection(db, TX_COLLECTION), {
          type,
          amount: amt,
          from,
          to,
          date,
          period,
          pic,
          note: note || "",
          createdAt: new Date().toISOString(),
        });

        // Update main_cash jika perlu
        const mainCashRef = doc(db, MAIN_CASH_COLLECTION, MAIN_CASH_DOC);
        let cashDelta = 0;
        if (type === "Pemasukan" && to === "main_cash") cashDelta = amt;
        if (type === "Alokasi" && from === "main_cash") cashDelta = -amt;
        if (type === "Pengeluaran" && from === "main_cash") cashDelta = -amt;
        if (type === "Transfer" && to === "main_cash") cashDelta = amt;
        if (type === "Transfer" && from === "main_cash") cashDelta = -amt;

        if (cashDelta !== 0) {
          const snap = await getDoc(mainCashRef);
          if (!snap.exists()) {
            await setDoc(mainCashRef, { balance: cashDelta });
          } else {
            await updateDoc(mainCashRef, { balance: increment(cashDelta) });
          }
        }
        return true;
      } catch (error) {
        console.error("Error record transaction:", error);
        throw error;
      }
    },
    [mainCash, calculateEnvelopeBalance],
  );

  // --- 4. CRUD BUDGET/INCOME (sama seperti sebelumnya) ---
  const addBudget = useCallback(async (item) => {
    const { id, ...newItem } = item;
    await addDoc(collection(db, BUDGET_COLLECTION), newItem);
  }, []);
  const updateBudget = useCallback(async (id, patch) => {
    await updateDoc(doc(db, BUDGET_COLLECTION, id), patch);
  }, []);
  const deleteBudget = useCallback(async (id) => {
    await deleteDoc(doc(db, BUDGET_COLLECTION, id));
  }, []);
  const addIncome = useCallback(async (item) => {
    const { id, ...newItem } = item;
    await addDoc(collection(db, INCOME_COLLECTION), newItem);
  }, []);
  const updateIncome = useCallback(async (id, patch) => {
    await updateDoc(doc(db, INCOME_COLLECTION, id), patch);
  }, []);
  const deleteIncome = useCallback(async (id) => {
    await deleteDoc(doc(db, INCOME_COLLECTION, id));
  }, []);

  const labelOf = useCallback(
    (key) => {
      if (key === "main_cash") return "Kas Utama";
      const b = budgets.find((x) => x.id === key || x.key === key);
      if (b) return b.label;
      const i = incomes.find((x) => x.id === key || x.key === key);
      if (i) return i.label;
      return key;
    },
    [budgets, incomes],
  );

  const totalTarget = useMemo(
    () => budgets.reduce((s, b) => s + Number(b.target || 0), 0),
    [budgets],
  );
  const totalIncomeTarget = useMemo(
    () => incomes.reduce((s, i) => s + Number(i.target || 0), 0),
    [incomes],
  );
  const totalEnvelopeBalance = useMemo(
    () => budgets.reduce((s, b) => s + calculateEnvelopeBalance(b.id), 0),
    [budgets, calculateEnvelopeBalance],
  );

  return (
    <BudgetContext.Provider
      value={{
        ready,
        budgets,
        incomes,
        transactions,
        mainCash,
        totalTarget,
        totalIncomeTarget,
        totalEnvelopeBalance,
        recordTransaction,
        calculateEnvelopeBalance,
        addBudget,
        updateBudget,
        deleteBudget,
        addIncome,
        updateIncome,
        deleteIncome,
        labelOf,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}
export const useBudgets = () => useContext(BudgetContext);
