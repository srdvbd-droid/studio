
'use server';

import { doc, getFirestore, setDoc } from 'firebase/firestore';
import type { UserProfile } from './types';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { getAuth, updateProfile } from 'firebase/auth';

type UserProfileUpdate = Partial<Omit<UserProfile, 'id' | 'email'>>;

function getFirebaseServer() {
    if (getApps().length === 0) {
        return initializeApp(firebaseConfig);
    }
    return getApp();
}


export async function updateUserProfile(userId: string, data: UserProfileUpdate) {
  const app = getFirebaseServer();
  const firestore = getFirestore(app);
  
  const userDocRef = doc(firestore, 'users', userId);
  
  const updateData: Partial<UserProfile> = {};
  if (data.displayName !== undefined) updateData.displayName = data.displayName;
  if (data.phoneNumber) updateData.phoneNumber = data.phoneNumber;
  if (data.address) updateData.address = data.address;
  if (data.role) updateData.role = data.role;


  if (Object.keys(updateData).length > 0) {
    await setDoc(userDocRef, updateData, { merge: true });
  }

  // Also update the auth user's profile if displayName is provided
  const auth = getAuth(app);
  // This part runs on the server, so we can't get current user directly.
  // We would typically use the Admin SDK for this.
  // For now, client-side updateProfile is more direct.
  // However, if we are passing displayName, let's assume we want to update the auth profile.
  // This might need a more robust solution with Admin SDK in a real backend.
}
