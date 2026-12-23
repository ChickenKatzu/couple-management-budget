// src/context/LoanContext.js
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db, ensureFirebaseInitialized } from "../firebase";

const LoanContext = createContext();
const LOAN_COLLECTION = "loans";

export function LoanProvider({ children }) {
  const [loans, setLoans] = useState([]);
  const [ready, setReady] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);

  // Tunggu Firebase siap
  useEffect(() => {
    ensureFirebaseInitialized().then((ok) => {
      setFirebaseReady(ok);
    });
  }, []);

  // Listener real-time setelah Firebase siap
  useEffect(() => {
    if (!firebaseReady) return;
    if (!db) return; // safety check

    const unsub = onSnapshot(
      query(collection(db, LOAN_COLLECTION), orderBy("createdAt", "desc")),
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setLoans(data);
        setReady(true);
      },
      (error) => {
        console.error("Loan listener error:", error);
        setReady(true);
      },
    );
    return () => unsub();
  }, [firebaseReady]);

  const addLoan = useCallback(async (loan) => {
    if (!db) throw new Error("Firebase belum siap");
    const { id, ...newLoan } = loan;
    await addDoc(collection(db, LOAN_COLLECTION), {
      ...newLoan,
      createdAt: new Date().toISOString(),
    });
  }, []);

  const updateLoan = useCallback(async (id, patch) => {
    if (!db) throw new Error("Firebase belum siap");
    await updateDoc(doc(db, LOAN_COLLECTION, id), patch);
  }, []);

  const deleteLoan = useCallback(async (id) => {
    if (!db) throw new Error("Firebase belum siap");
    await deleteDoc(doc(db, LOAN_COLLECTION, id));
  }, []);

  const markPaid = useCallback(
    async (id) => {
      if (!db) throw new Error("Firebase belum siap");
      const loan = loans.find((l) => l.id === id);
      if (!loan) return;
      await updateDoc(doc(db, LOAN_COLLECTION, id), {
        paidMonths: loan.paidMonths + 1,
      });
    },
    [loans],
  );

  return (
    <LoanContext.Provider
      value={{ loans, ready, addLoan, updateLoan, deleteLoan, markPaid }}
    >
      {children}
    </LoanContext.Provider>
  );
}

export const useLoans = () => useContext(LoanContext);
