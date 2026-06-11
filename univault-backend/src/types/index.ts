export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Scholarship {
  id: string;
  name: string;
  organization: string;
  eligibility: string;
  amount: number;
  deadline: string;
  link: string;
  state: string;
  type: 'Private' | 'Government';
  categories: string[];      // e.g. ["OBC", "SC", "ST", "General", "EWS"]
  minCgpa: number;           // e.g. 7.5
  maxIncomeLpa: number;      // e.g. 8.0
  gender: 'Male' | 'Female' | 'All';
}

export interface Expense {
  id: string;
  amount: number;
  category: 'Food' | 'Rent' | 'Books' | 'Entertainment' | 'Travel' | 'Other';
  date: string;
  description: string;
}

export interface Internship {
  id: string;
  company: string;
  role: string;
  type: 'STEP/Early' | 'General';
  status: 'Wishlist/Open' | 'Applied/Assessment' | 'Interview/Offer';
  deadline: string;
  logoColor?: string;
}
