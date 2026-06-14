import React, { createContext, useContext, useEffect, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut
} from 'firebase/auth';

const API_URL = 'http://localhost:5000/api';

// Web client Firebase configuration fueled by environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if Firebase configs are available
const isFirebaseConfigured = !!firebaseConfig.apiKey;

let auth: any = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
  } catch (err) {
    console.error('Firebase Auth initialization error:', err);
  }
}

interface AppUser {
  uid: string;
  email?: string | null;
  displayName?: string | null;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  login: (userId: string, password: string) => Promise<AppUser>;
  signup: (name: string, userId: string, password: string) => Promise<AppUser>;
  logout: () => Promise<void>;
  registerSession: (name?: string, userId?: string) => Promise<any>;
  completeProfile: (profileData: {
    academicCGPA: number;
    familyIncomeLimit: string;
    reservationCategory: string;
    homeStateAffiliation: string;
    monthlyBudgetLimit?: number;
  }) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const idToken = await firebaseUser.getIdToken();
          setToken(idToken);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          });
        } else {
          setToken(null);
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Offline/Mock Dev Mode
      const storedUser = localStorage.getItem('univault_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
        setToken('univault-secret-mock-token-998877');
      }
      setLoading(false);
    }
  }, []);

  const login = async (userId: string, password: string): Promise<AppUser> => {
    setLoading(true);
    try {
      if (auth) {
        // Firebase real Auth
        const email = userId.includes('@') ? userId : `${userId}@univault.mock`;
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = credential.user;
        const idToken = await firebaseUser.getIdToken();
        setToken(idToken);
        const appUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        };
        setUser(appUser);
        return appUser;
      } else {
        // Mock Auth Flow
        const appUser = {
          uid: 'user-rishabh-1234',
          email: userId.includes('@') ? userId : `${userId}@univault.mock`,
          displayName: 'Rishabh Patel',
        };
        localStorage.setItem('univault_user', JSON.stringify(appUser));
        setToken('univault-secret-mock-token-998877');
        setUser(appUser);
        return appUser;
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name: string, userId: string, password: string): Promise<AppUser> => {
    setLoading(true);
    try {
      if (auth) {
        // Firebase real Auth
        const email = userId.includes('@') ? userId : `${userId}@univault.mock`;
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = credential.user;
        await updateProfile(firebaseUser, { displayName: name });
        const idToken = await firebaseUser.getIdToken();
        setToken(idToken);
        const appUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: name,
        };
        setUser(appUser);
        return appUser;
      } else {
        // Mock Auth Flow
        const appUser = {
          uid: `mock-uid-${Date.now()}`,
          email: userId.includes('@') ? userId : `${userId}@univault.mock`,
          displayName: name,
        };
        localStorage.setItem('univault_user', JSON.stringify(appUser));
        setToken('univault-secret-mock-token-998877');
        setUser(appUser);
        return appUser;
      }
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    try {
      if (auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem('univault_user');
      }
      setUser(null);
      setToken(null);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const registerSession = async (name?: string, userId?: string): Promise<any> => {
    const currentToken = token || 'univault-secret-mock-token-998877';
    const response = await fetch(`${API_URL}/auth/register-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`,
      },
      body: JSON.stringify({ name, userId }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || 'Session registration failed');
    }

    return response.json();
  };

  const completeProfile = async (profileData: {
    academicCGPA: number;
    familyIncomeLimit: string;
    reservationCategory: string;
    homeStateAffiliation: string;
    monthlyBudgetLimit?: number;
  }): Promise<any> => {
    const currentToken = token || 'univault-secret-mock-token-998877';
    const response = await fetch(`${API_URL}/auth/complete-profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`,
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || 'Profile completion failed');
    }

    return response.json();
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    signup,
    logout,
    registerSession,
    completeProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be invoked inside an AuthProvider');
  }
  return context;
};
