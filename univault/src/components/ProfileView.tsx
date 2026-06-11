import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, Check, Save } from 'lucide-react';
import type { UserProfile } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ profile, onUpdateProfile }) => {
  const [name, setName] = useState(profile.name);
  const [category, setCategory] = useState(profile.category);
  const [income, setIncome] = useState(profile.income);
  const [cgpa, setCgpa] = useState(profile.cgpa.toString());
  const [state, setState] = useState(profile.state);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cgpaVal = parseFloat(cgpa);
    if (isNaN(cgpaVal) || cgpaVal < 0 || cgpaVal > 10) return;

    onUpdateProfile({
      name: name.trim(),
      category,
      income,
      cgpa: cgpaVal,
      state: state.trim(),
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-1 pb-6 max-w-xl">
      
      <motion.div
        className="rounded-2xl p-6 border border-slate-900 bg-slate-950/40 relative overflow-hidden"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-900 mb-5 text-indigo-400">
          <User size={18} />
          <h2 className="text-base font-extrabold text-slate-100">Student Profile & Settings</h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Student Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            
            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Reservation Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="General">General (UR)</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            {/* Income Range */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Family Income Limit</label>
              <select
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="< 2.5 LPA">&lt; 2.5 LPA</option>
                <option value="< 6.0 LPA">&lt; 6.0 LPA</option>
                <option value="< 8.0 LPA">&lt; 8.0 LPA (Creamy Limit)</option>
                <option value="No Limit">No Limit</option>
              </select>
            </div>

          </div>

          <div className="grid grid-cols-2 gap-4">
            
            {/* CGPA */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Academic CGPA (out of 10)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* State */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Home State Affiliation</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

          </div>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/15 transition-all cursor-pointer"
            >
              <Save size={13} /> Save Profile Details
            </button>

            {saved && (
              <motion.span
                className="text-[10px] font-bold text-emerald-400 flex items-center gap-1"
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Check size={12} /> Saved Successfully
              </motion.span>
            )}
          </div>

        </form>
      </motion.div>

      {/* Account Security details */}
      <div className="rounded-2xl p-6 border border-slate-900 bg-slate-950/20 flex gap-4 items-start">
        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
          <Shield size={18} />
        </div>
        <div>
          <h4 className="text-xs font-extrabold text-slate-300">Criteria-based Matching</h4>
          <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
            We use these criteria (Category, Income, and CGPA) to automatically search and match scholarship details. Make sure your inputs are accurate to avoid matching discrepancies.
          </p>
        </div>
      </div>

    </div>
  );
};

export default ProfileView;
