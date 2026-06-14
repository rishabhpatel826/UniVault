import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Shield, Lock, User as UserIcon, Sparkles, LogIn } from 'lucide-react';
import Sidebar from './components/Sidebar';
import CommandHeader from './components/CommandHeader';
import DashboardOverview from './components/DashboardOverview';
import ScholarshipMatcher from './components/ScholarshipMatcher';
import ExpenseTracker from './components/ExpenseTracker';
import InternshipPortal from './components/InternshipPortal';
import ProfileView from './components/ProfileView';
import UniVaultLoader from './components/UniVaultLoader';
import { useAuth } from './context/AuthContext';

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
  // Application initial loading state
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Authentication & Onboarding States via useAuth
  const { user, login, signup, logout, registerSession, completeProfile } = useAuth();
  const isAuthenticated = !!user;
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Sync profile details when backend updates user session
  useEffect(() => {
    if (user) {
      const fallbackName = user.displayName || user.email?.split('@')[0] || 'Student';
      const fallbackUserId = user.email?.split('@')[0] || user.uid;
      
      registerSession(fallbackName, fallbackUserId)
        .then((res) => {
          if (res.success && res.user) {
            const dbUser = res.user;
            setProfile({
              name: dbUser.name,
              category: dbUser.reservationCategory || 'General',
              income: dbUser.familyIncomeLimit || 'No Limit',
              cgpa: dbUser.academicCGPA || 0.0,
              state: dbUser.homeStateAffiliation || 'Delhi',
            });
            setMonthlyBudget(dbUser.monthlyBudgetLimit || 20000);
            setIsOnboarded(dbUser.profileCompleted);
          }
        })
        .catch((err) => {
          console.error('Session registration auto-sync failed:', err);
        });
    } else {
      setIsOnboarded(false);
    }
  }, [user]);

  // Auth Form Inputs
  const [authName, setAuthName] = useState('');
  const [authUserId, setAuthUserId] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Onboarding Form Questionnaire Inputs
  const [onboardIncome, setOnboardIncome] = useState('< 2.5 LPA');
  const [onboardCategory, setOnboardCategory] = useState<'General' | 'OBC' | 'SC' | 'ST'>('General');
  const [onboardCgpa, setOnboardCgpa] = useState('');
  const [onboardEnrollment, setOnboardEnrollment] = useState('');
  const [onboardAcadYear, setOnboardAcadYear] = useState('1st Year');
  const [onboardState, setOnboardState] = useState('Delhi');
  const [onboardError, setOnboardError] = useState('');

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

  // Auth Submit Handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    // Input Validations
    if (authMode === 'signup' && !authName.trim()) {
      setAuthError('Name is required.');
      return;
    }
    if (!authUserId.trim() || authUserId.length < 3) {
      setAuthError('UserID / Username must be at least 3 characters.');
      return;
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    try {
      if (authMode === 'login') {
        await login(authUserId, authPassword);
      } else {
        await signup(authName.trim(), authUserId, authPassword);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication process failed.');
    }
  };

  // Onboarding Submit Handler
  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardError('');

    const gpa = parseFloat(onboardCgpa);
    if (isNaN(gpa) || gpa < 0 || gpa > 10) {
      setOnboardError('CGPA must be a valid number between 0.0 and 10.0.');
      return;
    }
    if (!onboardEnrollment.trim()) {
      setOnboardError('Enrollment Number is required.');
      return;
    }
    if (!onboardState.trim()) {
      setOnboardError('Home State is required.');
      return;
    }

    try {
      const res = await completeProfile({
        academicCGPA: gpa,
        familyIncomeLimit: onboardIncome,
        reservationCategory: onboardCategory,
        homeStateAffiliation: onboardState.trim(),
        monthlyBudgetLimit: monthlyBudget,
      });

      if (res.success && res.user) {
        const dbUser = res.user;
        setProfile({
          name: dbUser.name,
          category: dbUser.reservationCategory || 'General',
          income: dbUser.familyIncomeLimit || 'No Limit',
          cgpa: dbUser.academicCGPA || 0.0,
          state: dbUser.homeStateAffiliation || 'Delhi',
        });
        setMonthlyBudget(dbUser.monthlyBudgetLimit || 20000);
        setIsOnboarded(true);
      }
    } catch (err: any) {
      setOnboardError(err.message || 'Failed to update profile onboarding data.');
    }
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

  // 1. STEP 1: Authentication Wall
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#03030b] overflow-hidden p-4 select-none">
        <AmbientBackground />
        
        <motion.div
          className="relative z-10 w-full max-w-md rounded-2xl border border-slate-900 bg-slate-950/40 p-7 backdrop-blur-2xl shadow-2xl flex flex-col justify-between"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* Logo Header */}
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/25">
              <Shield size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-black text-slate-100 tracking-wide mt-1">UniVault Platform</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Secure Student Portal</p>
          </div>

          {/* Mode Switch Toggle Button */}
          <div className="flex p-1 rounded-xl bg-slate-950/60 border border-slate-900 mb-6">
            <button
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                authMode === 'login' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setAuthMode('signup'); setAuthError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                authMode === 'signup' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Alert Box */}
          {authError && (
            <div className="mb-4 text-xs font-bold px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
              {authError}
            </div>
          )}

          {/* Authentication Input Form */}
          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
            {authMode === 'signup' && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full rounded-xl pl-8 pr-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <UserIcon size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">UserID / Email</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Username or email"
                  value={authUserId}
                  onChange={(e) => setAuthUserId(e.target.value)}
                  className="w-full rounded-xl pl-8 pr-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
                <UserIcon size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full rounded-xl pl-8 pr-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
                <Lock size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <button
              type="submit"
              className="mt-3 w-full py-2.5 rounded-xl flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/15 cursor-pointer"
            >
              <LogIn size={13} /> {authMode === 'login' ? 'Access Wallet Vault' : 'Register Account'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // 2. STEP 2: Conditional Onboarding Questionnaire redirects
  if (!isOnboarded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#03030b] overflow-hidden p-4 select-none">
        <AmbientBackground />
        
        <motion.div
          className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-900 bg-slate-950/40 p-7 backdrop-blur-2xl shadow-2xl flex flex-col justify-between"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 pb-3 border-b border-slate-900 mb-5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Sparkles size={16} className="animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-200">Complete Your UniVault Profile</h2>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">Let's setup your criteria for scholarships & budgeting advice</p>
            </div>
          </div>

          {/* Onboarding Error Alert Box */}
          {onboardError && (
            <div className="mb-4 text-xs font-bold px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
              {onboardError}
            </div>
          )}

          {/* Onboarding Questionnaire Form */}
          <form onSubmit={handleOnboardSubmit} className="flex flex-col gap-4">
            
            <div className="grid grid-cols-2 gap-4">
              {/* Category */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Social Category</label>
                <select
                  value={onboardCategory}
                  onChange={(e) => setOnboardCategory(e.target.value as any)}
                  className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="General">General (UR)</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>

              {/* Income */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Family Annual Income</label>
                <select
                  value={onboardIncome}
                  onChange={(e) => setOnboardIncome(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="< 2.5 LPA">&lt; 2.5 LPA</option>
                  <option value="< 6.0 LPA">&lt; 6.0 LPA</option>
                  <option value="< 8.0 LPA">&lt; 8.0 LPA (Creamy Limit)</option>
                  <option value="No Limit">No Limit</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {/* CGPA */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CGPA (0 - 10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g. 8.5"
                  value={onboardCgpa}
                  onChange={(e) => setOnboardCgpa(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              {/* Enrollment No */}
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Enrollment Number</label>
                <input
                  type="text"
                  placeholder="e.g. EN19CS4001"
                  value={onboardEnrollment}
                  onChange={(e) => setOnboardEnrollment(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Academic Year */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Academic Year</label>
                <select
                  value={onboardAcadYear}
                  onChange={(e) => setOnboardAcadYear(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="1st Year">1st Year (Freshman)</option>
                  <option value="2nd Year">2nd Year (Sophomore)</option>
                  <option value="3rd Year">3rd Year (Junior)</option>
                  <option value="4th Year">4th Year (Senior)</option>
                </select>
              </div>

              {/* State */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Home State</label>
                <input
                  type="text"
                  placeholder="e.g. Delhi, Maharashtra"
                  value={onboardState}
                  onChange={(e) => setOnboardState(e.target.value)}
                  className="w-full rounded-xl px-3 py-2 text-xs border border-slate-850 bg-slate-950/50 text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-lg shadow-purple-600/15 cursor-pointer text-center"
            >
              Submit & Enter Vault
            </button>

          </form>
        </motion.div>
      </div>
    );
  }

  // 3. STEP 3: reveal the main dashboard framework once logged-in and onboarded
  return (
    <div className="fixed inset-0 flex overflow-hidden bg-[#03030b] text-slate-200 antialiased font-sans select-none">
      {/* Dynamic boot loader */}
      <UniVaultLoader isLoading={appLoading} />
      
      {/* Background radial overlays */}
      <AmbientBackground />

      {/* Responsive Sidebar component */}
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        profile={profile}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={logout}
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
