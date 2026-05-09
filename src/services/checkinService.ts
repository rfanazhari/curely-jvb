/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { REMINDER_STATUS } from '../constants/enums';

export interface CheckinData {
  treatment_id: string;
  reminder_id: string;
  mood?: 'WORSE' | 'SAME' | 'BETTER';
  notes?: string;
  checkin_date: string; // YYYY-MM-DD
}

export async function getCheckinToday(userId: string, treatmentId: string) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const checkinsRef = collection(db, 'users', userId, 'checkins');
    const q = query(
      checkinsRef,
      where('treatment_id', '==', treatmentId),
      where('checkin_date', '==', today)
    );
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as CheckinData & { id: string };
    }
    return null;
  } catch (error) {
    console.error('Error fetching checkin:', error);
    return null;
  }
}

export async function saveCheckin(userId: string, data: CheckinData) {
  try {
    const batch = writeBatch(db);

    // 1. Create or update checkin
    const checkinRef = collection(db, 'users', userId, 'checkins');
    const checkinDocRef = doc(checkinRef);
    
    batch.set(checkinDocRef, {
      ...data,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });

    // 2. Update reminder status
    const reminderRef = doc(db, 'users', userId, 'reminders', data.reminder_id);
    batch.update(reminderRef, {
      status: REMINDER_STATUS.TAKEN,
      actioned_at: serverTimestamp(),
    });

    await batch.commit();
    return checkinDocRef.id;
  } catch (error) {
    console.error('Error saving checkin:', error);
    throw error;
  }
}

export async function skipCheckin(userId: string, reminderId: string) {
  try {
    const reminderRef = doc(db, 'users', userId, 'reminders', reminderId);
    await updateDoc(reminderRef, {
      status: REMINDER_STATUS.TAKEN,
      actioned_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error skipping checkin:', error);
    throw error;
  }
}
