
'use server';

import { initializeFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from './types';

type UserProfileUpdate = Partial<Omit<UserProfile, 'id' | 'email'>>;

export async function updateUserProfile(userId: string, data: UserProfileUpdate) {
  const { firestore } = initializeFirebase();
  const userDocRef = doc(firestore, 'users', userId);
  
  const updateData: Partial<UserProfile> = {};
  if (data.displayName) updateData.displayName = data.displayName;
  if (data.phoneNumber) updateData.phoneNumber = data.phoneNumber;
  if (data.address) updateData.address = data.address;
  if (data.role) updateData.role = data.role;


  if (Object.keys(updateData).length > 0) {
    setDocumentNonBlocking(userDocRef, updateData, { merge: true });
  }
}
