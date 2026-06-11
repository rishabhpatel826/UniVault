import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Layers,
  ChevronDown,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import type { InternshipApplication } from '../types';

interface InternshipPortalProps {
  internships: InternshipApplication[];
  onAddInternship: (app: Omit<InternshipApplication, 'id'>) => void;
  onUpdateInternshipStatus: (id: string, status: InternshipApplication['status']) => void;
  onDeleteInternship: (id: string) => void;
}

const InternshipPortal: React.FC<InternshipPortalProps> = ({
  internships,
  onAddInternship,
  onUpdateInternshipStatus,
  onDeleteInternship,
}) => {
  // Toggle filter program type: 'STEP/Early' vs 'General'
  const [activeTab, setActiveTab] = useState<'STEP/Early' | 'General'>('STEP/Early');

  // Modal / Add form toggle state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newType, setNewType] = useState<'STEP/Early' | 'General'>('STEP/Early');

  // Filter internships by active tab
  const filteredInternships = internships.filter((app) => app.type === activeTab);

  // Status columns configuration
  const columns: { id: InternshipApplication['status']; label: string; color: string; border: string }[] = [
    {
      id: 'Wishlist/Open',
      label: 'Wishlist / Open',
      color: 'text-slate-400 bg-slate-900 border-slate-800',
      border: 'border-slate-800',
    },
    {
      id: 'Applied/Assessment',
      label: 'Applied / Assessment',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      border: 'border-blue-900/50',
    },
    {
      id: 'Interview/Offer',
      label: 'Interviewing / Offers',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      border: 'border-emerald-900/50',
    },
  ];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim() || !newDeadline) return;

    // Pick a random background class for the placeholder logo color
    const logoColors = ['bg-indigo-500', 'bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-rose-500', 'bg-amber-500'];
    const randomColor = logoColors[Math.floor(Math.random() * logoColors.length)];

    onAddInternship({
      company: newCompany.trim(),
      role: newRole.trim(),
      type: newType,
      status: 'Wishlist/Open',
      deadline: newDeadline,
      logoColor: randomColor,
    });

    // Reset
    setNewCompany('');
    setNewRole('');
    setNewDeadline('');
    setNewType(activeTab);
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-1 pb-6 relative">
      
      {/* Top Header Selector & Control Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Toggle selectors */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/40 border border-slate-900 self-start">
          <button
            onClick={() => setActiveTab('STEP/Early')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'STEP/Early'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Early Career / STEP Programs
          </button>
          <button
            onClick={() => setActiveTab('General')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'General'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            General Summer Internships
          </button>
        </div>

        {/* Add internship trigger */}
        <button
          onClick={() => {
            setNewType(activeTab);
            setShowAddForm(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white shadow-lg shadow-blue-600/15 transition-all cursor-pointer"
        >
          <Plus size={14} /> Add Internship Track
        </button>

      </div>

      {/* Kanban Board Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
        {columns.map((col) => {
          const colCards = filteredInternships.filter((app) => app.status === col.id);

          return (
            <div
              key={col.id}
              className={`rounded-2xl border ${col.border} bg-slate-950/20 p-4 flex flex-col gap-4 min-h-[350px]`}
            >
              {/* Column Title Card Header */}
              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${col.color}`}>
                <span className="text-xs font-black tracking-wide uppercase">{col.label}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-950/40 border border-slate-800">
                  {colCards.length}
                </span>
              </div>

              {/* Column Cards Lists */}
              <div className="flex flex-col gap-3 flex-1 overflow-y-auto">
                {colCards.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-slate-700">
                    <Layers size={20} className="stroke-1 mb-1.5" />
                    <p className="text-[10px] font-bold text-slate-500">Drop/Add items here</p>
                  </div>
                ) : (
                  colCards.map((card) => (
                    <motion.div
                      key={card.id}
                      className="rounded-xl p-4 border border-slate-900 bg-slate-950/40 hover:border-slate-800/80 transition-all flex flex-col gap-3.5 relative group"
                      layout
                    >
                      {/* Trash Delete button */}
                      <button
                        onClick={() => onDeleteInternship(card.id)}
                        className="absolute right-3 top-3 p-1 rounded hover:bg-rose-500/10 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                        title="Remove tracking"
                      >
                        <Trash2 size={12} />
                      </button>

                      {/* Header Logo and Info */}
                      <div className="flex gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-extrabold text-xs shrink-0 ${card.logoColor}`}>
                          {card.company.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1 pr-4">
                          <h4 className="text-xs font-black text-slate-200 truncate">{card.role}</h4>
                          <p className="text-[10px] font-bold text-slate-500 truncate mt-0.5">{card.company}</p>
                        </div>
                      </div>

                      {/* Info & status actions switcher */}
                      <div className="flex items-center justify-between border-t border-slate-900 pt-3">
                        
                        {/* Deadline */}
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                          <Calendar size={11} />
                          <span>{new Date(card.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                        </div>

                        {/* Status Switcher Action Dropdown */}
                        <div className="relative">
                          <select
                            value={card.status}
                            onChange={(e) => onUpdateInternshipStatus(card.id, e.target.value as any)}
                            className="appearance-none rounded-lg pl-2 pr-6 py-1 bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-slate-200 focus:outline-none cursor-pointer transition-all"
                          >
                            <option value="Wishlist/Open" className="bg-[#03030b]">Wishlist</option>
                            <option value="Applied/Assessment" className="bg-[#03030b]">Applied</option>
                            <option value="Interview/Offer" className="bg-[#03030b]">Interview</option>
                          </select>
                          <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                        </div>

                      </div>

                    </motion.div>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Add New Internship Modal Overlay */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowAddForm(false)} />
          <motion.div
            className="relative w-full max-w-sm rounded-2xl border border-slate-850 bg-[#03030b] p-6 shadow-2xl"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-900 mb-4">
              <h3 className="text-sm font-extrabold text-slate-200">Track New Internship</h3>
              <button onClick={() => setShowAddForm(false)} className="p-1 rounded hover:bg-slate-900 text-slate-500">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              {/* Company */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. Google, Microsoft..."
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-blue-500 w-full"
                  required
                />
              </div>

              {/* Role Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Role Title</label>
                <input
                  type="text"
                  placeholder="e.g. STEP Intern, Summer Analyst..."
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-blue-500 w-full"
                  required
                />
              </div>

              {/* Deadline */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Application Deadline</label>
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-blue-500 w-full"
                  required
                />
              </div>

              {/* Selection type */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Program Category</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNewType('STEP/Early')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      newType === 'STEP/Early'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    STEP/Early Career
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewType('General')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      newType === 'General'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'border-slate-800 text-slate-400'
                    }`}
                  >
                    General Internship
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-blue-600/15"
              >
                Track Opportunity
              </button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
};

export default InternshipPortal;
