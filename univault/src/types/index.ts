export const TYPES_MODULE = true;

export type NavSection = 'dashboard' | 'scholarships' | 'expense-tracker' | 'internship-portal' | 'profile';

export interface UserProfile {
  name: string;
  category: string;
  income: string; // e.g. "< 8 LPA"
  cgpa: number;
  state: string;
  avatarUrl?: string;
}

export interface Scholarship {
  id: string;
  name: string;
  organization: string;
  eligibility: string; // criteria description
  amount: number;
  deadline: string;
  link: string;
  matchPercentage: number;
  state: string; // e.g. "Delhi", "All"
  type: 'Private' | 'Government';
}

export interface Transaction {
  id: string;
  description: string;
  category: 'Food' | 'Rent' | 'Books' | 'Entertainment' | 'Travel' | 'Other';
  amount: number;
  date: string;
}

export interface InternshipApplication {
  id: string;
  company: string;
  role: string;
  type: 'STEP/Early' | 'General';
  status: 'Wishlist/Open' | 'Applied/Assessment' | 'Interview/Offer';
  deadline: string;
  logoColor: string; // CSS bg class for placeholder logo
}
