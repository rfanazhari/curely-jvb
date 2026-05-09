/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from './firebase';

export interface NotificationPreferences {
  medication: boolean;
  wellness: boolean;
  feedback: boolean;
}

export async function createUser(user: User) {
  try {
    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, {
      userId: user.uid,
      name: user.displayName || 'User',
      email: user.email,
      photoURL: user.photoURL,
      created_at: serverTimestamp(),
      onboarded: true,
      notification_preferences: {
        medication: true,
        wellness: true,
        feedback: true,
      }
    }, { merge: true });
  } catch (error) {
    console.error('Error creating user doc:', error);
    throw error;
  }
}

export async function updateNotificationPreferences(userId: string, prefs: NotificationPreferences) {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      notification_preferences: prefs,
      updated_at: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    throw error;
  }
}

export async function getUserPreferences(userId: string) {
  try {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return docSnap.data().notification_preferences as NotificationPreferences;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user preferences:', error);
    return null;
  }
}
