import React, { createContext, useEffect, useState, useContext } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { AppUser } from '../types/models';

type AuthState = {
  firebaseUser: User | null;
  appUser: AppUser | null;
  loading: boolean;
};

const AuthContext = createContext<AuthState>({ firebaseUser: null, appUser: null, loading: true });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({ firebaseUser: null, appUser: null, loading: true });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ firebaseUser: null, appUser: null, loading: false });
        return;
      }
      const snap = await getDoc(doc(db, 'users', user.uid));
      const appUser = snap.exists() ? (snap.data() as AppUser) : null;
      setState({ firebaseUser: user, appUser, loading: false });
    });
    return () => unsub();
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
