// import React, {
//   createContext,
//   useContext,
//   useState,
//   useEffect,
//   useCallback,
//   useMemo,
// } from "react";
// import { db } from "../firebase";
// import {
//   collection,
//   onSnapshot,
//   addDoc,
//   updateDoc,
//   deleteDoc,
//   doc,
//   getDocs,
//   writeBatch,
//   query,
//   orderBy,
//   increment,
//   setDoc,
//   getDoc,
// } from "firebase/firestore";
// import {
//   BUDGETS as DEFAULT_BUDGETS,
//   INCOME_SOURCES as DEFAULT_INCOME,
// } from "../constants";

// const BudgetContext = createContext();
// const BUDGET_COLLECTION = "budgets";
// const INCOME_COLLECTION = "incomes";
// const TX_COLLECTION = "transactions";
// const MAIN_CASH_COLLECTION = "main_cash";
// const MAIN_CASH_DOC = "balance";

// export function BudgetProvider({ children }) {
//   const [budgets, setBudgets] = useState([]);
//   const [incomes, setIncomes] = useState([]);
//   const [transactions, setTransactions] = useState([]);
//   const [mainCash, setMainCash] = useState(0);
//   const [ready, setReady] = useState(false);

//   // --- 1. INISIALISASI DATA DEFAULT & MAIN CASH ---
//   useEffect(() => {
//     let isMounted = true;
//     const initializeData = async () => {
//       try {
//         const bSnapshot = await getDocs(collection(db, BUDGET_COLLECTION));
//         if (bSnapshot.empty) {
//           const batch = writeBatch(db);
//           DEFAULT_BUDGETS.forEach((b) => {
//             const newDoc = doc(collection(db, BUDGET_COLLECTION));
//             batch.set(newDoc, b);
//           });
//           DEFAULT_INCOME.forEach((i) => {
//             const newDoc = doc(collection(db, INCOME_COLLECTION));
//             batch.set(newDoc, i);
//           });
//           await batch.commit();
//         }
//         const mainCashRef = doc(db, MAIN_CASH_COLLECTION, MAIN_CASH_DOC);
//         const mainCashSnap = await getDoc(mainCashRef);
//         if (!mainCashSnap.exists()) {
//           await setDoc(mainCashRef, { balance: 0 });
//         }
//       } catch (error) {
//         console.error("Gagal inisialisasi:", error);
//       }
//     };
//     initializeData();

//     const unsubBudgets = onSnapshot(
//       collection(db, BUDGET_COLLECTION),
//       (snapshot) => {
//         if (isMounted) {
//           const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
//           setBudgets(data.sort((a, b) => a.label.localeCompare(b.label)));
//         }
//       },
//     );
//     const unsubIncomes = onSnapshot(
//       collection(db, INCOME_COLLECTION),
//       (snapshot) => {
//         if (isMounted) {
//           const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
//           setIncomes(data.sort((a, b) => a.label.localeCompare(b.label)));
//         }
//       },
//     );
//     const unsubTx = onSnapshot(
//       query(collection(db, TX_COLLECTION), orderBy("createdAt", "desc")),
//       (snapshot) => {
//         if (isMounted) {
//           const txs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
//           setTransactions(txs);
//           setReady(true);
//           // Hitung ulang mainCash setiap kali transaksi berubah
//           // (ini akan meng-override nilai dari onSnapshot mainCash)
//           const calculatedCash = txs.reduce((total, tx) => {
//             const amt = Number(tx.amount || 0);
//             if (tx.type === "Pemasukan" && tx.to === "main_cash")
//               return total + amt;
//             if (tx.type === "Alokasi" && tx.from === "main_cash")
//               return total - amt;
//             if (tx.type === "Pengeluaran" && tx.from === "main_cash")
//               return total - amt;
//             if (tx.type === "Transfer" && tx.to === "main_cash")
//               return total + amt;
//             if (tx.type === "Transfer" && tx.from === "main_cash")
//               return total - amt;
//             return total;
//           }, 0);
//           setMainCash(calculatedCash);
//         }
//       },
//     );
//     const unsubMainCash = onSnapshot(
//       doc(db, MAIN_CASH_COLLECTION, MAIN_CASH_DOC),
//       (docSnap) => {
//         // Kita tidak lagi mengandalkan nilai dari dokumen ini untuk state,
//         // karena kita hitung ulang dari transaksi. Tapi ini tetap berguna untuk update dokumen.
//         if (isMounted && docSnap.exists()) {
//           // Optional: bisa diabaikan karena kita hitung dari transaksi
//         }
//       },
//     );

//     return () => {
//       isMounted = false;
//       unsubBudgets();
//       unsubIncomes();
//       unsubTx();
//       unsubMainCash();
//     };
//   }, []);

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { db } from "../firebase";
import { ensureFirebaseInitialized } from "../firebase";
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
  const [firebaseReady, setFirebaseReady] = useState(false);

  // Tunggu Firebase siap
  useEffect(() => {
    ensureFirebaseInitialized().then((ok) => {
      setFirebaseReady(ok);
    });
  }, []);

  useEffect(() => {
    if (!firebaseReady) return;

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
          const txs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setTransactions(txs);
          setReady(true);
          const calculatedCash = txs.reduce((total, tx) => {
            const amt = Number(tx.amount || 0);
            if (tx.type === "Pemasukan" && tx.to === "main_cash")
              return total + amt;
            if (tx.type === "Alokasi" && tx.from === "main_cash")
              return total - amt;
            if (tx.type === "Pengeluaran" && tx.from === "main_cash")
              return total - amt;
            if (tx.type === "Transfer" && tx.to === "main_cash")
              return total + amt;
            if (tx.type === "Transfer" && tx.from === "main_cash")
              return total - amt;
            return total;
          }, 0);
          setMainCash(calculatedCash);
        }
      },
    );

    return () => {
      isMounted = false;
      unsubBudgets();
      unsubIncomes();
      unsubTx();
    };
  }, [firebaseReady]);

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

  // --- 3. FUNGSI UNTUK MENULIS ULANG MAIN CASH KE FIRESTORE ---
  const syncMainCashToFirestore = useCallback(async (newBalance) => {
    const ref = doc(db, MAIN_CASH_COLLECTION, MAIN_CASH_DOC);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { balance: newBalance });
    } else {
      await updateDoc(ref, { balance: newBalance });
    }
  }, []);

  // --- 4. RECORD TRANSACTION (Validasi pakai hitungan dari transaksi) ---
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

        // Hitung saldo main cash secara langsung dari transaksi saat ini
        const currentMainCash = transactions.reduce((total, tx) => {
          const a = Number(tx.amount || 0);
          if (tx.type === "Pemasukan" && tx.to === "main_cash")
            return total + a;
          if (tx.type === "Alokasi" && tx.from === "main_cash")
            return total - a;
          if (tx.type === "Pengeluaran" && tx.from === "main_cash")
            return total - a;
          if (tx.type === "Transfer" && tx.to === "main_cash") return total + a;
          if (tx.type === "Transfer" && tx.from === "main_cash")
            return total - a;
          return total;
        }, 0);

        // Validasi
        if (
          type === "Alokasi" ||
          type === "Pengeluaran" ||
          type === "Transfer"
        ) {
          if (from === "main_cash" && currentMainCash < amt)
            throw new Error("Saldo Kas Utama tidak cukup!");
          if (from !== "main_cash" && from !== null) {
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

        // Hitung ulang main cash setelah transaksi baru dan tulis ke Firestore
        // (onSnapshot akan meng-update state, tapi kita juga tulis dokumennya agar konsisten)
        let newMainCash = currentMainCash;
        if (type === "Pemasukan" && to === "main_cash") newMainCash += amt;
        if (type === "Alokasi" && from === "main_cash") newMainCash -= amt;
        if (type === "Pengeluaran" && from === "main_cash") newMainCash -= amt;
        if (type === "Transfer" && to === "main_cash") newMainCash += amt;
        if (type === "Transfer" && from === "main_cash") newMainCash -= amt;
        await syncMainCashToFirestore(newMainCash);

        return true;
      } catch (error) {
        console.error("Error record transaction:", error);
        throw error;
      }
    },
    [transactions, calculateEnvelopeBalance, syncMainCashToFirestore],
  );

  // --- 5. FUNGSI HAPUS TRANSAKSI (YANG BARU, DENGAN REKALKULASI MAIN CASH) ---
  const deleteTransaction = useCallback(
    async (id) => {
      try {
        // Ambil transaksi yang akan dihapus untuk referensi
        const txRef = doc(db, TX_COLLECTION, id);
        const txSnap = await getDoc(txRef);
        if (!txSnap.exists()) throw new Error("Transaksi tidak ditemukan");
        const deletedTx = txSnap.data();

        // Hapus transaksi
        await deleteDoc(txRef);

        // Hitung ulang main cash setelah penghapusan
        // Kita harus hitung dari state transactions yang sudah tidak termasuk transaksi yang dihapus.
        // Karena state transactions mungkin belum ter-update secara sinkron, kita hitung manual.
        const remainingTxs = transactions.filter((t) => t.id !== id);
        let newMainCash = remainingTxs.reduce((total, tx) => {
          const a = Number(tx.amount || 0);
          if (tx.type === "Pemasukan" && tx.to === "main_cash")
            return total + a;
          if (tx.type === "Alokasi" && tx.from === "main_cash")
            return total - a;
          if (tx.type === "Pengeluaran" && tx.from === "main_cash")
            return total - a;
          if (tx.type === "Transfer" && tx.to === "main_cash") return total + a;
          if (tx.type === "Transfer" && tx.from === "main_cash")
            return total - a;
          return total;
        }, 0);

        await syncMainCashToFirestore(newMainCash);
        return true;
      } catch (error) {
        console.error("Error delete transaction:", error);
        return false;
      }
    },
    [transactions, syncMainCashToFirestore],
  );

  // --- 6. CRUD BUDGET/INCOME (sama) ---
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
        deleteTransaction, // <-- Sertakan deleteTransaction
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
