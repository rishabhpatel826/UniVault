import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  TrendingUp as BudgetIcon,
  GraduationCap,
  Briefcase,
  Sparkles,
  Send,
  Plus
} from 'lucide-react';
import type { NavSection, Transaction, Scholarship, InternshipApplication } from '../types';

interface DashboardOverviewProps {
  transactions: Transaction[];
  scholarships: Scholarship[];
  internships: InternshipApplication[];
  monthlyBudget: number;
  onNavigate: (section: NavSection) => void;
  onQuickAddExpense?: () => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  transactions,
  scholarships,
  internships,
  monthlyBudget,
  onNavigate,
  onQuickAddExpense,
}) => {
  // AI Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    {
      sender: 'ai',
      text: 'Hi there! I am your UniVault Copilot. Ask me anything about your current budget, internships, or scholarship deadlines!',
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Remaining budget calculations
  const totalSpent = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const remainingBudget = monthlyBudget - totalSpent;
  const spentPercentage = monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0;
  const budgetStatus = spentPercentage >= 75 ? 'Warning' : 'Safe';

  // Matched scholarships (active matches)
  const matchedCount = scholarships.length;

  // Active internship applications
  const pendingApps = internships.filter(
    (app) => app.status === 'Applied/Assessment' || app.status === 'Interview/Offer'
  ).length;

  // Recent transactions (last 4 items)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  // SVG Chart Mock Data for "Weekly Expense Visual Balance Chart"
  const chartPoints = [
    { day: 'Mon', amount: 1200 },
    { day: 'Tue', amount: 800 },
    { day: 'Wed', amount: 2400 },
    { day: 'Thu', amount: 1500 },
    { day: 'Fri', amount: 3200 },
    { day: 'Sat', amount: 2000 },
    { day: 'Sun', amount: totalSpent > 0 ? totalSpent % 3000 : 900 },
  ];

  const maxVal = Math.max(...chartPoints.map((p) => p.amount), 3500);
  const width = 500;
  const height = 180;
  const padding = 35;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  // Generate coordinates for SVG path
  const points = chartPoints.map((p, index) => {
    const x = padding + (index / (chartPoints.length - 1)) * chartWidth;
    const y = padding + chartHeight - (p.amount / maxVal) * chartHeight;
    return { x, y, ...p };
  });

  const linePath = points.reduce((path, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
  }, '');

  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : '';

  // AI Response triggers
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = "I've logged that query. Let me look at your dashboard metrics: ";
      const textLower = userText.toLowerCase();

      if (textLower.includes('budget') || textLower.includes('money') || textLower.includes('expense')) {
        reply = `You have spent ₹${totalSpent.toLocaleString('en-IN')} out of your ₹${monthlyBudget.toLocaleString('en-IN')} budget (${spentPercentage.toFixed(0)}% spent). ${
          budgetStatus === 'Warning'
            ? "You are near your spending limit. I'd recommend freezing entertainment spend for 4 days."
            : 'Your spending pace looks stable and is in the safe zone!'
        }`;
      } else if (textLower.includes('scholarship') || textLower.includes('nsp') || textLower.includes('free')) {
        reply = `You currently have ${matchedCount} scholarship matches waiting! The NSP Central Sector Scheme deadline is coming up. I recommend applying this week.`;
      } else if (textLower.includes('intern') || textLower.includes('step') || textLower.includes('job')) {
        reply = `You have ${pendingApps} active application processes. Your interview phase is critical: make sure to prepare with standard DSA practice or behavioral questions!`;
      } else {
        reply = `Interesting question! Regarding your university expenses, you've spent ₹${totalSpent} recently. Don't forget to track all details using the Expense Tracker tab.`;
      }

      setChatMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-1 pb-6">
      
      {/* Row 1: Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Remaining Budget Stat */}
        <motion.div
          className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remaining Budget</span>
            <div className={`p-1.5 rounded-lg ${budgetStatus === 'Warning' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
              <BudgetIcon size={16} />
            </div>
          </div>
          
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-100">
              ₹{remainingBudget.toLocaleString('en-IN')}
            </h3>
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
              <span>Spent: ₹{totalSpent.toLocaleString('en-IN')} ({spentPercentage.toFixed(0)}%)</span>
              <span className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                budgetStatus === 'Warning' ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'
              }`}>
                {budgetStatus}
              </span>
            </div>
          </div>

          {/* Mini progress bar */}
          <div className="relative w-full h-1.5 bg-slate-900 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetStatus === 'Warning' ? 'bg-gradient-to-r from-amber-500 to-rose-500' : 'bg-gradient-to-r from-emerald-500 to-indigo-500'
              }`}
              style={{ width: `${Math.min(spentPercentage, 100)}%` }}
            />
          </div>
        </motion.div>

        {/* Matched Scholarships Stat */}
        <motion.div
          className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40 relative overflow-hidden group hover:border-purple-500/30 transition-all duration-300"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Matched Scholarships</span>
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
              <GraduationCap size={16} />
            </div>
          </div>

          <div className="mt-3 flex items-end justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-100">{matchedCount} Active</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Custom matches ready</p>
            </div>
            <button
              onClick={() => onNavigate('scholarships')}
              className="flex items-center gap-1 text-[11px] font-bold text-purple-400 hover:text-purple-300 hover:underline cursor-pointer"
            >
              View Matches <ArrowRight size={12} />
            </button>
          </div>
        </motion.div>

        {/* Application Status Stat */}
        <motion.div
          className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-300"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Application Status</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <Briefcase size={16} />
            </div>
          </div>

          <div className="mt-3 flex items-end justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-100">{pendingApps} Active</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Internships pending</p>
            </div>
            <button
              onClick={() => onNavigate('internship-portal')}
              className="flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:text-blue-300 hover:underline cursor-pointer"
            >
              Portal Board <ArrowRight size={12} />
            </button>
          </div>
        </motion.div>

      </div>

      {/* Row 2: Main Focus Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Column (65% width equivalent: 8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          
          {/* Visual Balance Chart Container */}
          <div className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Weekly Expense Balance</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Average weekly cash spend fluctuations</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900/40 text-slate-400">
                INR (₹)
              </span>
            </div>

            {/* Premium Animated SVG Line Chart */}
            <div className="w-full mt-4 h-48 relative flex items-center justify-center">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                {[0, 1, 2, 3].map((_, idx) => {
                  const y = padding + (idx / 3) * chartHeight;
                  return (
                    <line
                      key={idx}
                      x1={padding}
                      y1={y}
                      x2={width - padding}
                      y2={y}
                      stroke="#1e293b"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {/* Path Area */}
                {areaPath && (
                  <motion.path
                    d={areaPath}
                    fill="url(#chartGradient)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                  />
                )}

                {/* Path Curve */}
                {linePath && (
                  <motion.path
                    d={linePath}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, ease: 'easeInOut' }}
                  />
                )}

                {/* Data Points */}
                {points.map((p, idx) => (
                  <g key={idx}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4"
                      fill="#0f172a"
                      stroke="#818cf8"
                      strokeWidth="2.5"
                      className="cursor-pointer hover:r-6 transition-all"
                    />
                  </g>
                ))}
              </svg>

              {/* Day labels below chart */}
              <div className="absolute bottom-1 left-0 right-0 px-9 flex justify-between text-[10px] font-bold text-slate-500">
                {chartPoints.map((p, idx) => (
                  <span key={idx} className="w-8 text-center">{p.day}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Transactions List */}
          <div className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Recent Transactions</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Your last entries logged locally</p>
              </div>
              <button
                onClick={onQuickAddExpense}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-300 hover:text-slate-100 transition-all cursor-pointer"
              >
                <Plus size={12} /> Log Expense
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {recentTransactions.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No recent expenses logged. Click "Log Expense" to add some!</p>
              ) : (
                recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/20 border border-slate-900/60 hover:bg-slate-900/40 hover:border-slate-800/80 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        tx.category === 'Food' ? 'bg-emerald-500/10 text-emerald-400' :
                        tx.category === 'Rent' ? 'bg-indigo-500/10 text-indigo-400' :
                        tx.category === 'Books' ? 'bg-purple-500/10 text-purple-400' :
                        tx.category === 'Entertainment' ? 'bg-rose-500/10 text-rose-400' :
                        'bg-amber-500/10 text-amber-400'
                      }`}>
                        {tx.category.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-200">{tx.description}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {tx.category} · {new Date(tx.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-slate-100">
                      -₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column (35% width equivalent: 4 columns) */}
        <div className="lg:col-span-4">
          
          {/* AI Copilot Advice Card */}
          <div className="rounded-2xl p-5 border border-slate-900 bg-gradient-to-b from-indigo-950/20 via-slate-950/30 to-purple-950/10 h-full flex flex-col justify-between shadow-xl">
            
            {/* Header info */}
            <div>
              <div className="flex items-center gap-2 mb-2 text-indigo-400">
                <Sparkles size={16} className="text-indigo-400 animate-bounce" />
                <span className="text-[10px] font-extrabold tracking-widest uppercase">UniVault AI Advice</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-200">Budgeting Copilot</h3>
              <p className="text-[11px] text-slate-500 mt-1">Get real-time insights based on your academic financial track.</p>
            </div>

            {/* Chat Messages Log */}
            <div className="flex-1 flex flex-col gap-3 my-4 overflow-y-auto max-h-56 pr-1 border-y border-slate-900 py-3 scrollbar-thin">
              <AnimatePresence initial={false}>
                {chatMessages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className={`max-w-[85%] rounded-xl px-3 py-2 text-[11px] font-medium leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-slate-905 border border-slate-800 text-slate-300 rounded-bl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-900 border border-slate-800 text-slate-500 rounded-xl rounded-bl-none px-3 py-2 text-[10px]">
                    Copilot is typing...
                  </div>
                </div>
              )}
            </div>

            {/* Question Input Form */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                placeholder="Ask about your budget..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 rounded-xl px-3 py-2 text-xs border border-slate-800 bg-slate-950/80 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all"
              />
              <button
                type="submit"
                className="w-8 h-8 rounded-xl flex items-center justify-center bg-indigo-600 text-white hover:bg-indigo-500 transition-all cursor-pointer flex-shrink-0"
              >
                <Send size={12} />
              </button>
            </form>

          </div>

        </div>

      </div>

    </div>
  );
};

export default DashboardOverview;
