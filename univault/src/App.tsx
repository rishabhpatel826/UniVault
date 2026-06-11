import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import CommandHeader from './components/CommandHeader';
import DashboardOverview from './components/DashboardOverview';
import ScholarshipMatcher from './components/ScholarshipMatcher';
import ExpenseTracker from './components/ExpenseTracker';
import InternshipPortal from './components/InternshipPortal';
import ProfileView from './components/ProfileView';

import type { NavSection, Transaction, Scholarship, InternshipApplication, UserProfile } from './types';
import {
  initialProfile,
  initialScholarships,
  initialTransactions,
  initialInternships
} from './data/mockData';

// Ambient Background particles
const AmbientBackground: React.FC = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
    <div
      className="absolute"
      style={{
        top: '-15%',
        left: '15%',
        width: '45vw',
        height: '45vw',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)',
        filter: 'blur(50px)',
      }}
    />
    <div
      className="absolute"
      style={{
        bottom: '-10%',
        right: '10%',
        width: '40vw',
        height: '40vw',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)',
        filter: 'blur(50px)',
      }}
    />
    {/* Subtle Star field */}
    {[...Array(30)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute rounded-full bg-slate-600"
        style={{
          width: Math.random() * 1.5 + 0.5,
          height: Math.random() * 1.5 + 0.5,
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          opacity: Math.random() * 0.2 + 0.05,
        }}
        animate={{
          opacity: [0.05, 0.25, 0.05],
        }}
        transition={{
          duration: Math.random() * 3 + 3,
          repeat: Infinity,
          delay: Math.random() * 5,
        }}
      />
    ))}
  </div>
);

const pageVariants = {
  initial: { opacity: 0, y: 10, filter: 'blur(2px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -10, filter: 'blur(2px)' },
};

const App: React.FC = () => {
  // Navigation Section
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  
  // Mobile menu drawer
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Platform states (Lifting State Up)
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [internships, setInternships] = useState<InternshipApplication[]>(initialInternships);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(20000);

  // Dynamically calculate match percentage for scholarships based on profile
  const dynamicScholarships = useMemo<Scholarship[]>(() => {
    return initialScholarships.map((sch) => {
      let score = 100;

      // 1. CGPA criteria check
      if (sch.id === 'sch-1' && profile.cgpa < 8.0) score -= 40;
      if (sch.id === 'sch-2' && profile.cgpa < 7.5) score -= 30;
      if (sch.id === 'sch-3' && profile.cgpa < 7.0) score -= 50;
      if (sch.id === 'sch-4' && profile.cgpa < 6.5) score -= 60;

      // 2. Family Income check
      const cleanIncome = parseFloat(profile.income.replace(/[^\d.]/g, '')) || 8.0;
      if (sch.id === 'sch-1' && cleanIncome > 8.0) score -= 50;
      if (sch.id === 'sch-2' && cleanIncome > 6.0) score -= 40;
      if (sch.id === 'sch-4' && cleanIncome > 2.5) score -= 50;

      // 3. Category match check
      if (sch.id === 'sch-3' && profile.category === 'General') score -= 20;

      // 4. State affinity check
      if (sch.state !== 'All' && sch.state.toLowerCase() !== profile.state.toLowerCase()) {
        score -= 70;
      }

      // Hard clamp score
      const finalScore = Math.max(0, Math.min(100, score));

      return {
        ...sch,
        matchPercentage: finalScore,
      };
    });
  }, [profile]);

  // Transaction Actions
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}`,
    };
    setTransactions((prev) => [transaction, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  // Internship Actions
  const handleAddInternship = (newApp: Omit<InternshipApplication, 'id'>) => {
    const application: InternshipApplication = {
      ...newApp,
      id: `intern-${Date.now()}`,
    };
    setInternships((prev) => [...prev, application]);
  };

  const handleUpdateInternshipStatus = (id: string, status: InternshipApplication['status']) => {
    setInternships((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status } : app))
    );
  };

  const handleDeleteInternship = (id: string) => {
    setInternships((prev) => prev.filter((app) => app.id !== id));
  };

  // Profile Action
  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
  };

  // Route Content Renderer
  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardOverview
            transactions={transactions}
            scholarships={dynamicScholarships}
            internships={internships}
            monthlyBudget={monthlyBudget}
            onNavigate={setActiveSection}
            onQuickAddExpense={() => setActiveSection('expense-tracker')}
          />
        );
      case 'scholarships':
        return (
          <ScholarshipMatcher
            scholarships={dynamicScholarships}
            profile={profile}
            onEditProfile={() => setActiveSection('profile')}
          />
        );
      case 'expense-tracker':
        return (
          <ExpenseTracker
            transactions={transactions}
            monthlyBudget={monthlyBudget}
            onUpdateBudget={setMonthlyBudget}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'internship-portal':
        return (
          <InternshipPortal
            internships={internships}
            onAddInternship={handleAddInternship}
            onUpdateInternshipStatus={handleUpdateInternshipStatus}
            onDeleteInternship={handleDeleteInternship}
          />
        );
      case 'profile':
        return <ProfileView profile={profile} onUpdateProfile={handleUpdateProfile} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-[#03030b] text-slate-200 antialiased font-sans select-none">
      
      {/* Background radial overlays */}
      <AmbientBackground />

      {/* Responsive Sidebar component */}
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        profile={profile}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={() => alert('Log out simulation triggered!')}
      />

      {/* Main viewport area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        
        {/* Navigation Top Header Bar */}
        <header className="flex items-center gap-4 px-5 py-4 border-b border-slate-900 bg-slate-950/30 backdrop-blur-md">
          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden p-2 rounded-xl text-slate-400 hover:text-slate-200 border border-slate-800 bg-slate-950/40"
          >
            <Menu size={16} />
          </button>
          
          <div className="flex-1">
            <CommandHeader
              profile={profile}
              notificationCount={2}
              onOpenNotifications={() => alert('Notification list simulation triggered!')}
            />
          </div>
        </header>

        {/* View Transition wrapper */}
        <main className="flex-1 overflow-hidden px-5 py-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              className="h-full"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>
    </div>
  );
};

export default App;
