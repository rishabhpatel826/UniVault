import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X
} from 'lucide-react';
import type { Transaction } from '../types';

interface ExpenseTrackerProps {
  transactions: Transaction[];
  monthlyBudget: number;
  onUpdateBudget: (amount: number) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
}

const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
  transactions,
  monthlyBudget,
  onUpdateBudget,
  onAddTransaction,
  onDeleteTransaction,
}) => {
  // Budget editor state
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [newBudgetVal, setNewBudgetVal] = useState(monthlyBudget.toString());

  // Form input states
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'Food' | 'Rent' | 'Books' | 'Entertainment' | 'Travel' | 'Other'>('Food');
  const [description, setDescription] = useState('');

  // Calculations
  const totalSpent = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const remaining = monthlyBudget - totalSpent;
  const spentRatio = monthlyBudget > 0 ? totalSpent / monthlyBudget : 0;
  const spentPercentage = Math.round(spentRatio * 100);

  // Status limits
  const isDanger = spentRatio >= 0.75;
  const isOverBudget = spentRatio > 1.0;

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newBudgetVal);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudget(val);
      setIsEditingBudget(false);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0 || !description.trim()) return;

    onAddTransaction({
      amount: amt,
      category,
      description: description.trim(),
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    });

    // Reset fields
    setAmount('');
    setDescription('');
  };

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-1 pb-6">
      
      {/* Upper Section: Progress visual ring and details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Card: Dynamic progress and stats (8 columns) */}
        <div className="lg:col-span-8 rounded-2xl p-5 border border-slate-900 bg-slate-950/40 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          
          <div className="flex-1 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-1.5 text-emerald-400">
                <Wallet size={14} />
                <span className="text-[10px] font-bold tracking-widest uppercase">Financial Allocation</span>
              </div>
              
              {/* Monthly budget display and inline editor */}
              <div className="mt-2.5">
                <div className="text-xs font-bold text-slate-500">Total Monthly Budget</div>
                {isEditingBudget ? (
                  <form onSubmit={handleBudgetSubmit} className="flex items-center gap-2 mt-1">
                    <input
                      type="number"
                      value={newBudgetVal}
                      onChange={(e) => setNewBudgetVal(e.target.value)}
                      className="rounded-xl px-3 py-1.5 text-sm font-black border border-indigo-500 bg-slate-950 text-slate-100 w-32 focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingBudget(false)}
                      className="p-1.5 rounded-xl hover:bg-slate-905 border border-slate-800 text-slate-400"
                    >
                      <X size={14} />
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xl font-black text-slate-100">
                      ₹{monthlyBudget.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => {
                        setNewBudgetVal(monthlyBudget.toString());
                        setIsEditingBudget(true);
                      }}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold hover:underline cursor-pointer"
                    >
                      Change Limit
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Spent statistics details */}
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Spent So Far</span>
                <p className="text-base font-black text-slate-200 mt-0.5">
                  ₹{totalSpent.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Remaining Balance</span>
                <p className={`text-base font-black mt-0.5 ${remaining < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {remaining < 0 ? '-' : ''}₹{Math.abs(remaining).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          {/* Right Area: Large circular progress indicators */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="relative w-32 h-32 flex items-center justify-center">
              
              {/* SVG Circle Progress */}
              <svg className="w-full h-full transform -rotate-95">
                {/* Background Ring */}
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  stroke="#1e293b"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Foreground Ring */}
                <motion.circle
                  cx="64"
                  cy="64"
                  r="52"
                  stroke={isDanger ? '#ef4444' : '#10b981'}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - Math.min(spentRatio, 1))}
                  strokeLinecap="round"
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </svg>

              {/* Progress Text overlay inside circle */}
              <div className="absolute text-center">
                <span className="text-xl font-black text-slate-100">{spentPercentage}%</span>
                <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mt-0.5">Used</p>
              </div>
            </div>

            {/* Warning banners */}
            {isOverBudget ? (
              <div className="flex items-center gap-1 mt-3 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/35 text-rose-400 text-[10px] font-bold">
                <AlertTriangle size={11} /> Over Budget Limit
              </div>
            ) : isDanger ? (
              <div className="flex items-center gap-1 mt-3 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/35 text-amber-400 text-[10px] font-bold">
                <AlertTriangle size={11} /> High Spending Pace
              </div>
            ) : (
              <div className="flex items-center gap-1 mt-3 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/35 text-emerald-400 text-[10px] font-bold">
                <CheckCircle2 size={11} /> Safe Zone
              </div>
            )}
          </div>

        </div>

        {/* Right Card: Log New Expense form (4 columns) */}
        <div className="lg:col-span-4 rounded-2xl p-5 border border-slate-900 bg-slate-950/20">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
            <Plus size={14} className="text-slate-400" />
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Log New Expense</h3>
          </div>

          <form onSubmit={handleAddSubmit} className="flex flex-col gap-3.5 mt-3">
            
            {/* Amount Input */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Amount (INR)</label>
              <input
                type="number"
                placeholder="e.g. 250"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-emerald-500 transition-all"
                required
              />
            </div>

            {/* Category Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
              >
                <option value="Food" className="bg-[#03030b]">Food & Dine out</option>
                <option value="Rent" className="bg-[#03030b]">Rent & Housing</option>
                <option value="Books" className="bg-[#03030b]">Books & Learning</option>
                <option value="Entertainment" className="bg-[#03030b]">Entertainment & Fun</option>
                <option value="Travel" className="bg-[#03030b]">Transit & Fuel</option>
                <option value="Other" className="bg-[#03030b]">Other Expenses</option>
              </select>
            </div>

            {/* Description Input */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Description</label>
              <input
                type="text"
                placeholder="e.g. Hostel dinner bill"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-emerald-500 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-emerald-600/15 text-center"
            >
              Add Transaction
            </button>

          </form>
        </div>

      </div>

      {/* Lower Section: Transactions Table */}
      <div className="rounded-2xl border border-slate-900 bg-slate-950/40 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-200">Transaction History</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Detailed records of logged bills and cash flow</p>
          </div>
        </div>

        {/* Responsive Table layout */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-900 text-slate-500 font-bold">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3 text-center w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-slate-500 text-center font-medium">No expenses logged. Add transactions above to get started.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-900/15 transition-all">
                    {/* Date */}
                    <td className="py-3.5 px-3 text-slate-400 font-medium">
                      {new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    
                    {/* Description */}
                    <td className="py-3.5 px-3 font-semibold text-slate-200">
                      {tx.description}
                    </td>

                    {/* Category Badge */}
                    <td className="py-3.5 px-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        tx.category === 'Food' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        tx.category === 'Rent' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        tx.category === 'Books' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                        tx.category === 'Entertainment' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {tx.category}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-3 font-extrabold text-slate-100 text-right">
                      -₹{tx.amount.toLocaleString('en-IN')}
                    </td>

                    {/* Delete action button */}
                    <td className="py-3.5 px-3 text-center">
                      <button
                        onClick={() => onDeleteTransaction(tx.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Delete Transaction"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default ExpenseTracker;
