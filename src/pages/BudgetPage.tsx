import React, { useState } from 'react';
import { Wallet, TrendingUp, PiggyBank, Check, Plus, Trash2, Receipt } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate } from '@/utils';
import { CATEGORY_DISPLAY_NAMES } from '@/types';
import { AddExpenseModal } from '@/components/budget/AddExpenseModal';

export const BudgetPage: React.FC = () => {
  const { items, monthlyBudget, updateMonthlyBudget, expenses, deleteExpense } = useApp();

  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [newCombinedLimit, setNewCombinedLimit] = useState(monthlyBudget.combinedLimit);
  const [newU1Limit, setNewU1Limit] = useState(monthlyBudget.user1Limit || 0);
  const [newU2Limit, setNewU2Limit] = useState(monthlyBudget.user2Limit || 0);

  const activeItems = items.filter((i) => !i.isArchived);
  const totalEstimatedWishlist = activeItems.reduce((acc, curr) => acc + curr.budget.combinedEstimated, 0);

  // Combine recorded expenses + any direct item actuals not already covered by expenses
  const expenseTotal = expenses.reduce((acc, e) => acc + e.amount, 0);
  const expenseU1 = expenses.reduce((acc, e) => acc + e.user1Paid, 0);
  const expenseU2 = expenses.reduce((acc, e) => acc + e.user2Paid, 0);

  const itemOnlyActual = items
    .filter((i) => !expenses.some((e) => e.linkedItemId === i.id))
    .reduce((acc, curr) => acc + curr.budget.combinedActual, 0);
  const itemOnlyU1 = items
    .filter((i) => !expenses.some((e) => e.linkedItemId === i.id))
    .reduce((acc, curr) => acc + curr.budget.user1Actual, 0);
  const itemOnlyU2 = items
    .filter((i) => !expenses.some((e) => e.linkedItemId === i.id))
    .reduce((acc, curr) => acc + curr.budget.user2Actual, 0);

  const totalActualSpent = expenseTotal + itemOnlyActual;
  const user1Spent = expenseU1 + itemOnlyU1;
  const user2Spent = expenseU2 + itemOnlyU2;

  // Group estimated vs actual by category
  const categoriesList = ['food', 'dessert', 'shopping', 'todo', 'travel'] as const;
  const categorySpending = categoriesList.map((cat) => {
    const catItems = items.filter((i) => i.category === cat);
    const est = catItems.reduce((acc, curr) => acc + curr.budget.combinedEstimated, 0);
    const catExpenses = expenses
      .filter((e) => e.category === cat)
      .reduce((acc, e) => acc + e.amount, 0);
    const catItemActuals = catItems
      .filter((i) => !expenses.some((e) => e.linkedItemId === i.id))
      .reduce((acc, curr) => acc + curr.budget.combinedActual, 0);
    return {
      category: cat,
      name: CATEGORY_DISPLAY_NAMES[cat],
      Estimated: est,
      Actual: catExpenses + catItemActuals,
    };
  });

  const handleSaveBudgetLimit = () => {
    updateMonthlyBudget({
      combinedLimit: Number(newCombinedLimit) || 0,
      user1Limit: Number(newU1Limit) || 0,
      user2Limit: Number(newU2Limit) || 0,
    });
    setIsEditingLimit(false);
  };

  const remainingMonthly = Math.max(0, monthlyBudget.combinedLimit - totalActualSpent);
  const spendingPct = monthlyBudget.combinedLimit > 0
    ? Math.min(100, Math.round((totalActualSpent / monthlyBudget.combinedLimit) * 100))
    : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum-700 tracking-tight">Our Budget</h1>
          <p className="text-xs text-stone-500">
            Planned estimates vs actual money spent — with individual partner contributions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditingLimit(!isEditingLimit)}
            className="py-2 px-4 bg-white hover:bg-peach-50 border border-[#EFE2D4] text-plum-700 text-xs font-semibold rounded-2xl transition-colors shadow-2xs"
          >
            {isEditingLimit ? 'Cancel' : 'Set Monthly Limits'}
          </button>
          <button
            onClick={() => setIsAddExpenseOpen(true)}
            className="py-2 px-4 bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold rounded-2xl shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Record Expense
          </button>
        </div>
      </div>

      {/* Editing Monthly Limits Form */}
      {isEditingLimit && (
        <div className="bg-white p-5 rounded-3xl border border-[#EFE2D4] shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-plum-700">Edit Monthly Limits</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Combined Monthly Limit (₹)</label>
              <input
                type="number"
                value={newCombinedLimit}
                onChange={(e) => setNewCombinedLimit(Number(e.target.value))}
                className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl p-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Alex's Limit (₹)</label>
              <input
                type="number"
                value={newU1Limit}
                onChange={(e) => setNewU1Limit(Number(e.target.value))}
                className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl p-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Sam's Limit (₹)</label>
              <input
                type="number"
                value={newU2Limit}
                onChange={(e) => setNewU2Limit(Number(e.target.value))}
                className="w-full text-xs bg-[#FFF9F0] border border-[#EFE2D4] rounded-xl p-2"
              />
            </div>
          </div>
          <button
            onClick={handleSaveBudgetLimit}
            className="px-4 py-2 bg-plum-700 text-white rounded-2xl text-xs font-semibold shadow-md flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" /> Save Allocation
          </button>
        </div>
      )}

      {/* Top 3 Pastel Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bubbly-card bg-mint-50 p-5 border border-mint-100 space-y-3">
          <div className="flex items-center justify-between text-plum-700">
            <span className="text-xs font-bold uppercase tracking-wider">Monthly Limit</span>
            <PiggyBank className="w-5 h-5" />
          </div>
          <p className="font-serif text-3xl font-bold text-plum-700">
            {formatCurrency(monthlyBudget.combinedLimit)}
          </p>
          <div className="space-y-1.5 pt-2 border-t border-mint-200/70">
            <div className="flex justify-between text-xs text-stone-600">
              <span>Actual spent: {formatCurrency(totalActualSpent)}</span>
              <span className="font-bold text-plum-700">{spendingPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white overflow-hidden">
              <div className="h-full bg-plum-700 rounded-full transition-all duration-500" style={{ width: `${spendingPct}%` }} />
            </div>
            <p className="text-[11px] text-stone-600 pt-0.5">Remaining: <b>{formatCurrency(remainingMonthly)}</b></p>
          </div>
        </div>

        <div className="bubbly-card bg-peach-50 p-5 border border-peach-100 space-y-3">
          <div className="flex items-center justify-between text-plum-700">
            <span className="text-xs font-bold uppercase tracking-wider">Planned Wishes Pipeline</span>
            <Wallet className="w-5 h-5 text-coral-400" />
          </div>
          <p className="font-serif text-3xl font-bold text-plum-700">
            {formatCurrency(totalEstimatedWishlist)}
          </p>
          <p className="text-xs text-stone-600 pt-2 border-t border-peach-200/70">
            Estimated total across <b>{activeItems.length} active wishlist items</b> (separate from actual spend).
          </p>
        </div>

        <div className="bubbly-card bg-lilac-50 p-5 border border-lilac-100 space-y-3">
          <div className="flex items-center justify-between text-plum-700">
            <span className="text-xs font-bold uppercase tracking-wider">Actual By Partner</span>
            <TrendingUp className="w-5 h-5" />
          </div>
          <p className="font-serif text-3xl font-bold text-plum-700">
            {formatCurrency(totalActualSpent)}
          </p>
          <div className="pt-2 border-t border-lilac-200/70 flex justify-between text-xs text-stone-700">
            <div>
              <span className="block text-[10px] text-stone-500 font-bold uppercase">Alex Paid</span>
              <span className="font-bold text-plum-700">{formatCurrency(user1Spent)}</span>
            </div>
            <div className="text-right">
              <span className="block text-[10px] text-stone-500 font-bold uppercase">Sam Paid</span>
              <span className="font-bold text-plum-700">{formatCurrency(user2Spent)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Estimated vs Actual Chart */}
      <div className="bg-white rounded-3xl border border-[#EFE2D4] shadow-2xs p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-plum-700">Estimated vs Actual by Category</h2>
          <p className="text-xs text-stone-500">Visual comparison of planned wishlist estimates and real money spent</p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categorySpending}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#51405F' }} />
              <YAxis tick={{ fontSize: 11, fill: '#51405F' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Estimated" fill="#DCD3F7" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Actual" fill="#51405F" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recorded Expenses List */}
      <div className="bg-white rounded-3xl border border-[#EFE2D4] shadow-2xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-plum-700">Recorded Expenses ({expenses.length})</h2>
            <p className="text-xs text-stone-500">Individual & split expenditures linked to memories, wishes, or dates</p>
          </div>
        </div>

        {expenses.length === 0 ? (
          <div className="text-center py-8 bg-[#FFF9F0] rounded-2xl border border-[#EFE2D4] text-xs text-stone-500">
            No standalone expenses recorded yet. Click <b>+ Record Expense</b> above to log actual money spent.
          </div>
        ) : (
          <div className="space-y-2.5">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl bg-[#FFF9F0] border border-[#EFE2D4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-plum-700">{exp.title}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-lilac-100 text-plum-700">
                      {exp.category === 'other' ? 'Other' : CATEGORY_DISPLAY_NAMES[exp.category]}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    {formatDate(exp.expenseDate)} • Alex: {formatCurrency(exp.user1Paid, exp.currency)} • Sam: {formatCurrency(exp.user2Paid, exp.currency)}
                  </p>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  {exp.receiptUrl && (
                    <a href={exp.receiptUrl} target="_blank" rel="noreferrer" className="text-xs text-plum-700 hover:underline flex items-center gap-1">
                      <Receipt className="w-3.5 h-3.5" /> Receipt
                    </a>
                  )}
                  <span className="font-serif font-bold text-base text-plum-700">
                    {formatCurrency(exp.amount, exp.currency)}
                  </span>
                  <button
                    onClick={() => deleteExpense(exp.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-500 rounded-lg"
                    title="Delete expense"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AddExpenseModal isOpen={isAddExpenseOpen} onClose={() => setIsAddExpenseOpen(false)} />
    </div>
  );
};
