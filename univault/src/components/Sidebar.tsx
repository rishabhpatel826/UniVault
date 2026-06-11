import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  GraduationCap,
  Wallet,
  Briefcase,
  User,
  LogOut,
  Sparkles,
  X
} from 'lucide-react';
import type { NavSection, UserProfile } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;
  profile: UserProfile;
  onLogout?: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.ElementType;
  color: string;
  glowColor: string;
}

const navItems: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    color: '#6366f1', // Indigo
    glowColor: 'rgba(99, 102, 241, 0.25)',
  },
  {
    id: 'scholarships',
    label: 'Scholarships',
    icon: GraduationCap,
    color: '#8b5cf6', // Violet/Purple
    glowColor: 'rgba(139, 92, 246, 0.25)',
  },
  {
    id: 'expense-tracker',
    label: 'Expense Tracker',
    icon: Wallet,
    color: '#10b981', // Emerald
    glowColor: 'rgba(16, 185, 129, 0.25)',
  },
  {
    id: 'internship-portal',
    label: 'Internship Portal',
    icon: Briefcase,
    color: '#3b82f6', // Blue
    glowColor: 'rgba(59, 130, 246, 0.25)',
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: User,
    color: '#64748b', // Slate
    glowColor: 'rgba(100, 116, 139, 0.25)',
  },
];

const SidebarContent: React.FC<{
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;
  profile: UserProfile;
  onLogout?: () => void;
  onCloseMobile?: () => void;
}> = ({ activeSection, onSectionChange, profile, onLogout, onCloseMobile }) => {
  return (
    <div className="flex flex-col h-full py-6 px-4">
      {/* Header / Logo */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/25">
            <Sparkles size={18} className="text-white animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-100 tracking-wide">
              UniVault
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none mt-0.5">
              Hub
            </p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Nav Links */}
      <div className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <motion.button
              key={item.id}
              onClick={() => {
                onSectionChange(item.id);
                if (onCloseMobile) onCloseMobile();
              }}
              className="relative w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer group"
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${item.color}15 0%, ${item.color}05 100%)`
                  : 'transparent',
                border: isActive
                  ? `1px solid ${item.color}35`
                  : '1px solid transparent',
                color: isActive ? '#f8fafc' : '#94a3b8',
              }}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Active Side Highlight Indicator */}
              {isActive && (
                <motion.div
                  className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-md"
                  style={{
                    background: item.color,
                    boxShadow: `0 0 10px ${item.color}`,
                  }}
                  layoutId="activeIndicator"
                />
              )}
              <Icon
                size={18}
                style={{
                  color: isActive ? item.color : '#64748b',
                }}
                className="group-hover:scale-105 transition-transform duration-200"
              />
              <span className="flex-1 text-left">{item.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* User Info & Logout */}
      <div className="mt-auto pt-6 border-t border-slate-900">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-950/20 border border-slate-900">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-slate-100 text-sm">
            {profile.name ? profile.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-300 truncate leading-none">{profile.name}</p>
            <p className="text-[10px] text-slate-500 truncate mt-1">Student</p>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionChange,
  profile,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) => {
  return (
    <>
      {/* Desktop Sidebar (Always Visible on Large Screens) */}
      <div className="hidden md:block w-64 h-full border-r border-slate-900 bg-slate-950/50 backdrop-blur-2xl flex-shrink-0">
        <SidebarContent
          activeSection={activeSection}
          onSectionChange={onSectionChange}
          profile={profile}
          onLogout={onLogout}
        />
      </div>

      {/* Mobile Drawer (Visible on click on small screens) */}
      {isOpenMobile && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={onCloseMobile}
          />

          {/* Drawer panel */}
          <motion.div
            className="relative flex flex-col w-64 max-w-xs h-full bg-[#03030b] border-r border-slate-900 shadow-2xl"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <SidebarContent
              activeSection={activeSection}
              onSectionChange={onSectionChange}
              profile={profile}
              onLogout={onLogout}
              onCloseMobile={onCloseMobile}
            />
          </motion.div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
