import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  GraduationCap,
  Calendar,
  ArrowUpRight,
  Sparkles,
  Edit2,
  CheckCircle
} from 'lucide-react';
import type { Scholarship, UserProfile } from '../types';

interface ScholarshipMatcherProps {
  scholarships: Scholarship[];
  profile: UserProfile;
  onEditProfile: () => void;
}

const ScholarshipMatcher: React.FC<ScholarshipMatcherProps> = ({
  scholarships,
  profile,
  onEditProfile,
}) => {
  // Filters state
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('All'); // 'All' | 'Urgent' | 'Standard'
  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique states for filter
  const uniqueStates = ['All', ...Array.from(new Set(scholarships.map((s) => s.state))).filter(s => s !== 'All')];

  // Match scholarships against filter criteria and search query
  const filteredScholarships = scholarships.filter((sch) => {
    // Search query match
    const matchesSearch =
      sch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sch.organization.toLowerCase().includes(searchQuery.toLowerCase());

    // State filter match
    const matchesState = selectedState === 'All' || sch.state === selectedState || sch.state === 'All';

    // Type filter match
    const matchesType = selectedType === 'All' || sch.type === selectedType;

    // Urgency filter match (under 30 days)
    let matchesUrgency = true;
    if (selectedUrgency === 'Urgent') {
      const daysLeft = Math.ceil((new Date(sch.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
      matchesUrgency = daysLeft > 0 && daysLeft <= 45; // let's say 45 days for mock simplicity
    }

    return matchesSearch && matchesState && matchesType && matchesUrgency;
  });

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-1 pb-6">
      
      {/* Student Profile Summary Header Card */}
      <motion.div
        className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40 relative overflow-hidden"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-purple-400">
              <Sparkles size={14} className="animate-spin-slow" />
              <span className="text-[10px] font-bold tracking-widest uppercase">Student Matching Profile</span>
            </div>
            <h2 className="text-base font-extrabold text-slate-100 mt-1">Matched Criteria Details</h2>
            <div className="flex flex-wrap gap-2.5 mt-3">
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                Category: <span className="text-purple-400 font-bold">{profile.category}</span>
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                Family Income: <span className="text-purple-400 font-bold">{profile.income}</span>
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                Min. CGPA: <span className="text-purple-400 font-bold">{profile.cgpa.toFixed(2)}</span>
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300">
                Home State: <span className="text-purple-400 font-bold">{profile.state}</span>
              </span>
            </div>
          </div>
          
          <button
            onClick={onEditProfile}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-lg shadow-purple-600/15 transition-all cursor-pointer self-start sm:self-center"
          >
            <Edit2 size={12} /> Edit Profile Criteria
          </button>
        </div>
      </motion.div>

      {/* Main Matching Area Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Side: Filter Sidebar (4 cols on large, 12 on mobile) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="rounded-2xl p-5 border border-slate-900 bg-slate-950/20 flex flex-col gap-4">
            
            <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
              <Filter size={14} className="text-slate-400" />
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Refine Matches</h3>
            </div>

            {/* Search Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Search Keywords</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Reliance..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl pl-8 pr-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 placeholder-slate-650 focus:outline-none focus:border-purple-500 transition-all"
                />
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {/* State Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">State Affiliation</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500 transition-all cursor-pointer"
              >
                {uniqueStates.map((st) => (
                  <option key={st} value={st} className="bg-[#03030b]">
                    {st === 'All' ? 'All Indian States' : st}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Funding Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500 transition-all cursor-pointer"
              >
                <option value="All" className="bg-[#03030b]">All Types</option>
                <option value="Government" className="bg-[#03030b]">Government Schemes</option>
                <option value="Private" className="bg-[#03030b]">Private / Trusts</option>
              </select>
            </div>

            {/* Urgency Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Application Deadline</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedUrgency('All')}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    selectedUrgency === 'All'
                      ? 'bg-purple-600/10 border-purple-500 text-purple-400'
                      : 'border-slate-800 bg-transparent text-slate-500 hover:text-slate-350'
                  }`}
                >
                  All Dates
                </button>
                <button
                  onClick={() => setSelectedUrgency('Urgent')}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    selectedUrgency === 'Urgent'
                      ? 'bg-rose-600/10 border-rose-500 text-rose-400'
                      : 'border-slate-800 bg-transparent text-slate-500 hover:text-slate-350'
                  }`}
                >
                  Ending Soon
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Matches Grid (9 cols on large, 12 on mobile) */}
        <div className="lg:col-span-9">
          {filteredScholarships.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-950/5">
              <GraduationCap size={40} className="text-slate-700 mb-3" />
              <p className="text-sm font-bold text-slate-400">No Matched Scholarships Found</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm text-center">Try adjusting your filters or editing your profile details to match more grants.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredScholarships.map((sch) => {
                const isEndingSoon = Math.ceil((new Date(sch.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) <= 45;

                return (
                  <motion.div
                    key={sch.id}
                    className="rounded-2xl p-5 border border-slate-900 bg-slate-950/40 hover:border-purple-500/20 hover:bg-slate-950/60 transition-all duration-300 flex flex-col justify-between"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ y: -2 }}
                  >
                    <div>
                      {/* Top Header Card Info */}
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded bg-slate-900 border border-slate-850 text-slate-400">
                          {sch.type}
                        </span>
                        
                        {/* Match Indicator */}
                        <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold">
                          <CheckCircle size={12} />
                          <span>{sch.matchPercentage}% Match</span>
                        </div>
                      </div>

                      {/* Title & Organization */}
                      <h3 className="text-sm font-extrabold text-slate-200 mt-3.5 leading-tight">
                        {sch.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold mt-1">
                        {sch.organization}
                      </p>

                      {/* Criteria notes */}
                      <p className="text-[11px] text-slate-500 mt-3 leading-relaxed border-t border-slate-900 pt-3">
                        <span className="font-semibold text-slate-400">Target Eligibility:</span> {sch.eligibility}
                      </p>
                    </div>

                    {/* Metadata details and Apply Button */}
                    <div className="mt-5 border-t border-slate-900 pt-3 flex items-end justify-between">
                      <div>
                        {/* Amount */}
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Scholarship Value</div>
                        <div className="text-sm font-black text-purple-400 mt-0.5">
                          ₹{sch.amount.toLocaleString('en-IN')}/year
                        </div>
                      </div>

                      <div className="text-right">
                        {/* Deadline */}
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Deadline</div>
                        <div className={`text-[11px] font-bold mt-0.5 flex items-center gap-1 justify-end ${
                          isEndingSoon ? 'text-rose-400' : 'text-slate-400'
                        }`}>
                          <Calendar size={11} />
                          {new Date(sch.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </div>

                    {/* External Apply Link */}
                    <a
                      href={sch.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full py-2.5 rounded-xl flex items-center justify-center gap-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-bold text-slate-200 hover:text-slate-100 transition-all cursor-pointer text-center"
                    >
                      Apply Now <ArrowUpRight size={13} />
                    </a>

                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default ScholarshipMatcher;
