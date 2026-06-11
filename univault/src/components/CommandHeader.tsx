import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Calendar, Sparkles } from 'lucide-react';
import type { UserProfile } from '../types';

interface CommandHeaderProps {
  profile: UserProfile;
  notificationCount: number;
  onOpenNotifications?: () => void;
}

const CommandHeader: React.FC<CommandHeaderProps> = ({
  profile,
  notificationCount,
  onOpenNotifications,
}) => {
  const now = new Date();
  
  // Format current date: e.g. "Thursday, June 11, 2026"
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <motion.div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-1"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {/* Welcome Block */}
      <div>
        <div className="flex items-center gap-2 text-indigo-400">
          <Sparkles size={14} className="animate-pulse" />
          <span className="text-[10px] font-bold tracking-widest uppercase">
            UniVault Academics
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-100 mt-1 leading-tight tracking-tight">
          Hello,{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
            {profile.name || 'Student'}!
          </span>
        </h1>
        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium">
          <Calendar size={12} className="text-slate-600" />
          {formattedDate}
        </p>
      </div>

      {/* Action Row */}
      <div className="flex items-center gap-3 self-end sm:self-center">
        {/* Notifications */}
        <motion.button
          onClick={onOpenNotifications}
          className="relative w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-200 border border-slate-800 bg-slate-950/40 hover:bg-slate-900/60 transition-all cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Bell size={18} />
          {notificationCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-[#03030b]">
              {notificationCount}
            </span>
          )}
        </motion.button>

        {/* Mini User Profile Badge */}
        <div className="flex items-center gap-2.5 pl-1.5 border-l border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-indigo-500/10">
            {profile.name ? profile.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-300 leading-none">{profile.name}</span>
            <span className="text-[10px] text-slate-500 mt-0.5 leading-none">CGPA: {profile.cgpa.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CommandHeader;
