
'use server';

import { doc, getFirestore, setDoc } from 'firebase/firestore';
import type { UserProfile } from './types';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';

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
  if (data.displayName) updateData.displayName = data.displayName;
  if (data.phoneNumber) updateData.phoneNumber = data.phoneNumber;
  if (data.address) updateData.address = data.address;
  if (data.role) updateData.role = data.role;


  if (Object.keys(updateData).length > 0) {
    // Use server-side setDoc directly instead of client-side non-blocking one.
    await setDoc(userDocRef, updateData, { merge: true });
  }
}
