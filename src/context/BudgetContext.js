import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  BUDGETS as DEFAULT_BUDGETS,
  INCOME_SOURCES as DEFAULT_INCOME,
} from "../constants";

const KEY_BUDGET = "@custom_budgets";
const KEY_INCOME = "@custom_incomes";

const BudgetContext = createContext();

export function BudgetProvider({ children }) {
  const [budgets, setBudgets] = useState(DEFAULT_BUDGETS);
  const [incomes, setIncomes] = useState(DEFAULT_INCOME);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [b, i] = await Promise.all([
          AsyncStorage.getItem(KEY_BUDGET),
          AsyncStorage.getItem(KEY_INCOME),
        ]);
        if (b) setBudgets(JSON.parse(b));
        if (i) setIncomes(JSON.parse(i));
      } catch (e) {
        // fallback ke default
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = async (b, i) => {
    await Promise.all([
      AsyncStorage.setItem(KEY_BUDGET, JSON.stringify(b)),
      AsyncStorage.setItem(KEY_INCOME, JSON.stringify(i)),
    ]);
  };

  const addBudget = useCallback(
    async (item) => {
      setBudgets((prev) => {
        const next = [
          ...prev,
          { ...item, key: item.key || `custom_${Date.now()}` },
        ];
        persist(next, incomes);
        return next;
      });
    },
    [incomes],
  );

  const updateBudget = useCallback(
    async (key, patch) => {
      setBudgets((prev) => {
        const next = prev.map((b) => (b.key === key ? { ...b, ...patch } : b));
        persist(next, incomes);
        return next;
      });
    },
    [incomes],
  );

  const deleteBudget = useCallback(
    async (key) => {
      setBudgets((prev) => {
        const next = prev.filter((b) => b.key !== key);
        persist(next, incomes);
        return next;
      });
    },
    [incomes],
  );

  const addIncome = useCallback(
    async (item) => {
      setIncomes((prev) => {
        const next = [
          ...prev,
          { ...item, key: item.key || `income_${Date.now()}` },
        ];
        persist(budgets, next);
        return next;
      });
    },
    [budgets],
  );

  const updateIncome = useCallback(
    async (key, patch) => {
      setIncomes((prev) => {
        const next = prev.map((i) => (i.key === key ? { ...i, ...patch } : i));
        persist(budgets, next);
        return next;
      });
    },
    [budgets],
  );

  const deleteIncome = useCallback(
    async (key) => {
      setIncomes((prev) => {
        const next = prev.filter((i) => i.key !== key);
        persist(budgets, next);
        return next;
      });
    },
    [budgets],
  );

  const resetToDefault = useCallback(async () => {
    setBudgets(DEFAULT_BUDGETS);
    setIncomes(DEFAULT_INCOME);
    await AsyncStorage.multiRemove([KEY_BUDGET, KEY_INCOME]);
  }, []);

  const labelOf = useCallback(
    (key) => {
      const b = budgets.find((x) => x.key === key);
      if (b) return b.label;
      const i = incomes.find((x) => x.key === key);
      if (i) return i.label;
      return key;
    },
    [budgets, incomes],
  );

  //   const totalBudget = budgets.reduce((s, b) => s + Number(b.budget || 0), 0);
  //   const totalIncome = incomes.reduce((s, i) => s + Number(i.budget || 0), 0);

  const safeBudgets = Array.isArray(budgets) ? budgets : [];
  const safeIncomes = Array.isArray(incomes) ? incomes : [];

  const totalBudget = safeBudgets.reduce(
    (s, b) => s + Number(b.budget || 0),
    0,
  );
  const totalIncome = safeIncomes.reduce(
    (s, i) => s + Number(i.budget || 0),
    0,
  );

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
        resetToDefault,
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
