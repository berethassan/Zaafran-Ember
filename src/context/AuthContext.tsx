import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

const BOOTSTRAPPED_ADMIN_EMAIL = 'berethassan@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        // Sync basic profile document for verified user
        if (currentUser.emailVerified && currentUser.email) {
          const userPath = `users/${currentUser.uid}`;
          try {
            const existing = await getDoc(doc(db, 'users', currentUser.uid));
            if (!existing.exists()) {
              await setDoc(doc(db, 'users', currentUser.uid), {
                uid: currentUser.uid,
                email: currentUser.email,
                fullName: currentUser.displayName || '',
                updatedAt: serverTimestamp(),
              });
            }
          } catch {
            // Non-blocking if profile read/init encounters transient issues
            void userPath;
          }
        }

        if (currentUser.emailVerified && currentUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(Boolean(adminSnap.exists() && currentUser.emailVerified));
          } catch {
            setIsAdmin(false);
          }
        }
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  const signInWithGoogle = async (): Promise<User> => {
    const credential = await signInWithPopup(auth, googleAuthProvider);
    const signedUser = credential.user;
    if (signedUser.emailVerified && signedUser.email) {
      const userPath = `users/${signedUser.uid}`;
      try {
        await setDoc(
          doc(db, 'users', signedUser.uid),
          {
            uid: signedUser.uid,
            email: signedUser.email,
            fullName: signedUser.displayName || '',
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }
    }
    return signedUser;
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, authReady, isAdmin, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
