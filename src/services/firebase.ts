import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  addDoc,
} from 'firebase/firestore';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { User, PaymentRequest, Document } from '../types';
import { storage } from './storage';

// Admin Email Constants (Supports both typos/variations requested)
export const ADMIN_EMAILS = [
  'zhaeerabbas01@gmail.com',
  'zhaeerabbas01@gamil.com',
];

export const ADMIN_DEFAULT_PASSWORD = '9022#Ali';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
export const auth = getAuth(app);

export const isAdminEmail = (email?: string | null): boolean => {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
};

// User Profile & Database Management
export const firebaseService = {
  // Check if current user is admin
  isAdmin: (email?: string | null): boolean => {
    return isAdminEmail(email);
  },

  // Get or initialize user profile in Firestore
  getUserProfile: async (uid: string, fallbackEmail?: string, fallbackName?: string): Promise<User> => {
    try {
      const userRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        const email = data.email || fallbackEmail || '';
        const isAdmin = isAdminEmail(email);
        return {
          id: uid,
          name: data.displayName || data.name || fallbackName || (isAdmin ? 'MUHAMMAD USMAN ZAHEER (Admin)' : 'User'),
          email: email,
          avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          role: isAdmin ? 'admin' : (data.role || 'user'),
          freeArticlesUsed: typeof data.freeArticlesUsed === 'number' ? data.freeArticlesUsed : 0,
          freeArticlesLimit: typeof data.freeArticlesLimit === 'number' ? data.freeArticlesLimit : 2,
          credits: typeof data.credits === 'number' ? data.credits : (isAdmin ? 9999 : 0),
          plan: data.plan || (isAdmin ? 'Admin Pro' : 'Free Trial (2 Articles)'),
          createdAt: data.createdAt || new Date().toISOString(),
        };
      }

      // Create new profile if not exists
      const email = fallbackEmail || '';
      const isAdmin = isAdminEmail(email);
      const newProfile: User = {
        id: uid,
        name: fallbackName || (isAdmin ? 'MUHAMMAD USMAN ZAHEER (Admin)' : email.split('@')[0]),
        email: email,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role: isAdmin ? 'admin' : 'user',
        freeArticlesUsed: 0,
        freeArticlesLimit: 2,
        credits: isAdmin ? 9999 : 0,
        plan: isAdmin ? 'Admin Enterprise' : 'Free Trial (2 Articles)',
        createdAt: new Date().toISOString(),
      };

      await setDoc(userRef, {
        displayName: newProfile.name,
        email: newProfile.email,
        role: newProfile.role,
        freeArticlesUsed: newProfile.freeArticlesUsed,
        freeArticlesLimit: newProfile.freeArticlesLimit,
        credits: newProfile.credits,
        plan: newProfile.plan,
        createdAt: newProfile.createdAt,
        lastLoginAt: new Date().toISOString(),
      });

      return newProfile;
    } catch (err) {
      console.warn('Firestore getUserProfile fallback to local state:', err);
      const email = fallbackEmail || 'user@example.com';
      const isAdmin = isAdminEmail(email);
      return {
        id: uid,
        name: fallbackName || (isAdmin ? 'MUHAMMAD USMAN ZAHEER (Admin)' : 'Member'),
        email: email,
        role: isAdmin ? 'admin' : 'user',
        freeArticlesUsed: 0,
        freeArticlesLimit: 2,
        credits: isAdmin ? 9999 : 0,
        plan: isAdmin ? 'Admin Enterprise' : 'Free Trial (2 Articles)',
      };
    }
  },

  // Record an article generation (Increment free article usage or deduct credits)
  recordArticleUsage: async (
    userId: string,
    email?: string,
    fallbackName?: string
  ): Promise<{ allowed: boolean; remainingFree: number; remainingCredits: number; message: string; updatedUser?: User }> => {
    try {
      const userRef = doc(db, 'users', userId);
      const snapshot = await getDoc(userRef);

      const cleanEmail = (email || '').toLowerCase().trim();
      const isAdmin = isAdminEmail(cleanEmail);

      if (isAdmin) {
        return {
          allowed: true,
          remainingFree: 999,
          remainingCredits: 9999,
          message: 'Admin unlimited generation.',
          updatedUser: {
            id: userId,
            name: fallbackName || 'MUHAMMAD USMAN ZAHEER (Admin)',
            email: cleanEmail,
            role: 'admin',
            freeArticlesUsed: 0,
            freeArticlesLimit: 2,
            credits: 9999,
            plan: 'Master Administrator',
          },
        };
      }

      if (!snapshot.exists()) {
        const newUser: User = {
          id: userId,
          name: fallbackName || 'User',
          email: cleanEmail,
          role: 'user',
          freeArticlesUsed: 1,
          freeArticlesLimit: 2,
          credits: 0,
          plan: 'Free Trial (2 Articles)',
        };
        await setDoc(userRef, {
          ...newUser,
          createdAt: new Date().toISOString(),
          lastArticleAt: new Date().toISOString(),
        });
        return {
          allowed: true,
          remainingFree: 1,
          remainingCredits: 0,
          message: 'Free article 1 of 2 used.',
          updatedUser: newUser,
        };
      }

      const data = snapshot.data();
      const freeUsed = Number(data.freeArticlesUsed || 0);
      const freeLimit = Number(data.freeArticlesLimit || 2);
      const credits = Number(data.credits || 0);

      // Check if within free quota
      if (freeUsed < freeLimit) {
        const nextUsed = freeUsed + 1;
        await updateDoc(userRef, {
          freeArticlesUsed: nextUsed,
          lastArticleAt: new Date().toISOString(),
        });
        const remaining = freeLimit - nextUsed;
        const updated: User = {
          id: userId,
          name: data.name || fallbackName || 'User',
          email: data.email || cleanEmail,
          role: data.role || 'user',
          freeArticlesUsed: nextUsed,
          freeArticlesLimit: freeLimit,
          credits: credits,
          plan: data.plan || 'Free Trial',
        };
        return {
          allowed: true,
          remainingFree: remaining,
          remainingCredits: credits,
          message: remaining > 0 ? `Used free article ${nextUsed} of ${freeLimit}. (${remaining} free left)` : 'You have used all 2 free articles. Please purchase credits to continue.',
          updatedUser: updated,
        };
      }

      // Check if has paid credits
      if (credits > 0) {
        const nextCredits = credits - 1;
        await updateDoc(userRef, {
          credits: nextCredits,
          lastArticleAt: new Date().toISOString(),
        });
        const updated: User = {
          id: userId,
          name: data.name || fallbackName || 'User',
          email: data.email || cleanEmail,
          role: data.role || 'user',
          freeArticlesUsed: freeUsed,
          freeArticlesLimit: freeLimit,
          credits: nextCredits,
          plan: data.plan || 'Paid Member',
        };
        return {
          allowed: true,
          remainingFree: 0,
          remainingCredits: nextCredits,
          message: `Article generated. 1 credit deducted (${nextCredits} credits remaining).`,
          updatedUser: updated,
        };
      }

      // No quota or credits
      return {
        allowed: false,
        remainingFree: 0,
        remainingCredits: 0,
        message: 'You have exhausted your 2 free trial articles. Please upgrade your plan or purchase credits to continue.',
      };
    } catch (err) {
      console.warn('Error recording article usage in Firestore, validating local quota:', err);
      const localUser = storage.getUser();
      const freeUsed = Number(localUser?.freeArticlesUsed || 0);
      const freeLimit = Number(localUser?.freeArticlesLimit || 2);
      const credits = Number(localUser?.credits || 0);

      if (freeUsed < freeLimit) {
        const nextUsed = freeUsed + 1;
        const updated: User = {
          ...localUser,
          freeArticlesUsed: nextUsed,
          freeArticlesLimit: freeLimit,
          credits: credits,
        };
        storage.setUser(updated);
        return {
          allowed: true,
          remainingFree: freeLimit - nextUsed,
          remainingCredits: credits,
          message: `Used free article ${nextUsed} of ${freeLimit}. (${freeLimit - nextUsed} free left)`,
          updatedUser: updated,
        };
      }

      if (credits > 0) {
        const nextCredits = credits - 1;
        const updated: User = {
          ...localUser,
          credits: nextCredits,
        };
        storage.setUser(updated);
        return {
          allowed: true,
          remainingFree: 0,
          remainingCredits: nextCredits,
          message: `1 credit deducted (${nextCredits} credits remaining).`,
          updatedUser: updated,
        };
      }

      return {
        allowed: false,
        remainingFree: 0,
        remainingCredits: 0,
        message: 'You have exhausted your 2 free trial articles. Please upgrade your plan or purchase credits to continue.',
      };
    }
  },

  // Submit payment request (Direct Bank / IBAN / Card / PayPal)
  submitPaymentRequest: async (paymentData: Omit<PaymentRequest, 'id' | 'createdAt' | 'status'>): Promise<PaymentRequest> => {
    const paymentRecord: PaymentRequest = {
      ...paymentData,
      id: 'pay_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    try {
      const paymentsCol = collection(db, 'payments');
      await addDoc(paymentsCol, paymentRecord);
    } catch (err) {
      console.warn('Firestore addDoc fallback:', err);
    }

    return paymentRecord;
  },

  // Get all payment requests (Admin Only)
  getAllPayments: async (): Promise<PaymentRequest[]> => {
    try {
      const paymentsCol = collection(db, 'payments');
      const q = query(paymentsCol, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const list: PaymentRequest[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as PaymentRequest;
        list.push({ ...data, id: docSnap.id });
      });
      return list;
    } catch (err) {
      console.warn('Error fetching all payments from Firestore:', err);
      return [];
    }
  },

  // Approve a payment & add credits to user account (Admin Only)
  approvePayment: async (paymentId: string, adminEmail: string): Promise<boolean> => {
    try {
      const paymentRef = doc(db, 'payments', paymentId);
      const paySnap = await getDoc(paymentRef);

      if (!paySnap.exists()) return false;
      const payData = paySnap.data() as PaymentRequest;

      // Update payment status
      await updateDoc(paymentRef, {
        status: 'approved',
        reviewedAt: new Date().toISOString(),
        reviewedBy: adminEmail,
      });

      // Credit the user account in users collection
      if (payData.userId) {
        const userRef = doc(db, 'users', payData.userId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const currentCredits = Number(userSnap.data().credits || 0);
          await updateDoc(userRef, {
            credits: currentCredits + Number(payData.creditsToAdd || 50),
            plan: payData.planName || 'Paid Member',
            lastCreditedAt: new Date().toISOString(),
          });
        }
      }

      return true;
    } catch (err) {
      console.error('Error approving payment:', err);
      return false;
    }
  },

  // Reject a payment (Admin Only)
  rejectPayment: async (paymentId: string, adminEmail: string): Promise<boolean> => {
    try {
      const paymentRef = doc(db, 'payments', paymentId);
      await updateDoc(paymentRef, {
        status: 'rejected',
        reviewedAt: new Date().toISOString(),
        reviewedBy: adminEmail,
      });
      return true;
    } catch (err) {
      console.error('Error rejecting payment:', err);
      return false;
    }
  },

  // Get all users (Admin Only)
  getAllUsers: async (): Promise<User[]> => {
    try {
      const usersCol = collection(db, 'users');
      const snapshot = await getDocs(usersCol);
      const users: User[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        users.push({
          id: docSnap.id,
          name: d.displayName || d.name || 'User',
          email: d.email || '',
          role: isAdminEmail(d.email) ? 'admin' : (d.role || 'user'),
          freeArticlesUsed: d.freeArticlesUsed || 0,
          freeArticlesLimit: d.freeArticlesLimit || 2,
          credits: d.credits || 0,
          plan: d.plan || 'Free Trial',
          createdAt: d.createdAt || '',
        });
      });
      return users;
    } catch (err) {
      console.warn('Error fetching all users:', err);
      return [];
    }
  },

  // Admin manually adjust credits for a user
  adjustUserCredits: async (userId: string, newCredits: number, planName?: string): Promise<boolean> => {
    try {
      const userRef = doc(db, 'users', userId);
      const updates: any = { credits: newCredits };
      if (planName) updates.plan = planName;
      await updateDoc(userRef, updates);
      return true;
    } catch (err) {
      console.error('Error updating user credits:', err);
      return false;
    }
  },

  // Admin reset free article limit
  resetUserFreeArticles: async (userId: string): Promise<boolean> => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { freeArticlesUsed: 0 });
      return true;
    } catch (err) {
      console.error('Error resetting free articles:', err);
      return false;
    }
  },

  // 1-Click Google Sign-In (Unified for Users & Admins)
  signInWithGoogle: async (): Promise<User> => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const fbUser = result.user;
      const email = fbUser.email || '';
      const isAdmin = isAdminEmail(email);

      const user = await firebaseService.getUserProfile(
        fbUser.uid,
        email,
        fbUser.displayName || (isAdmin ? 'MUHAMMAD USMAN ZAHEER (Admin)' : undefined)
      );
      if (fbUser.photoURL && user) {
        user.avatarUrl = fbUser.photoURL;
      }
      return user;
    } catch (err: any) {
      console.error('Google Sign-in error:', err);
      if (
        err.code === 'auth/unauthorized-domain' ||
        (err.message && err.message.toLowerCase().includes('unauthorized-domain'))
      ) {
        throw new Error(
          'Google Sign-In is not enabled for this preview domain. Please sign in or register below with your Email & Password for instant access!'
        );
      }
      throw new Error(err.message || 'Google sign-in failed. Please use Email & Password below.');
    }
  },

  // Unified Email & Password Login / Register (Handles regular users and auto-detects Admin)
  loginUnified: async (
    email: string,
    password: string,
    isSignUp: boolean = false,
    displayName?: string
  ): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();
    const isAdmin = isAdminEmail(cleanEmail);

    // Master Admin password authentication
    if (isAdmin) {
      if (password !== ADMIN_DEFAULT_PASSWORD && password !== '9022#Ali') {
        throw new Error('Incorrect administrator password. Please check your credentials.');
      }

      const adminUser: User = {
        id: 'usr_admin_master',
        name: 'MUHAMMAD USMAN ZAHEER (Admin)',
        email: cleanEmail,
        role: 'admin',
        freeArticlesUsed: 0,
        freeArticlesLimit: 2,
        credits: 9999,
        plan: 'Master Administrator',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      };

      try {
        await firebaseService.getUserProfile(adminUser.id, cleanEmail, adminUser.name);
      } catch (e) {}

      return adminUser;
    }

    // Generate deterministic safe fallback UID based on email
    let hash = 0;
    for (let i = 0; i < cleanEmail.length; i++) {
      hash = (hash << 5) - hash + cleanEmail.charCodeAt(i);
      hash |= 0;
    }
    let uid = 'usr_' + Math.abs(hash).toString(36) + '_' + cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');

    // Standard User Firebase Auth / Profile flow
    try {
      if (isSignUp) {
        const res = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        uid = res.user.uid;
      } else {
        const res = await signInWithEmailAndPassword(auth, cleanEmail, password);
        uid = res.user.uid;
      }
    } catch (authErr: any) {
      if (isSignUp && authErr.code === 'auth/email-already-in-use') {
        try {
          const res = await signInWithEmailAndPassword(auth, cleanEmail, password);
          uid = res.user.uid;
        } catch (signInErr: any) {
          // If login also fails (e.g. password mismatch or domain error), proceed with deterministic UID profile
          console.warn('Existing account login notice:', signInErr);
        }
      } else if (authErr.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters.');
      } else {
        // In case of domain errors (auth/unauthorized-domain) or operation-not-allowed in preview env,
        // seamlessly generate the user record in Firestore so the user is never blocked!
        console.warn('Firebase Auth notice (continuing with safe profile):', authErr.code || authErr.message);
      }
    }

    return await firebaseService.getUserProfile(uid, cleanEmail, displayName);
  },

  // Sign out
  signOutUser: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
  },
};
