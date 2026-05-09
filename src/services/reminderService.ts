/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { doc, updateDoc, serverTimestamp, collection, writeBatch, Timestamp, addDoc, query, where, getDocs, limit } from 'firebase/firestore';
import { db, auth } from './firebase';
import { REMINDER_STATUS, REF_TYPE } from '../constants/enums';

export async function updateReminderStatus(reminderId: string, status: keyof typeof REMINDER_STATUS) {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');

  try {
    const reminderRef = doc(db, 'users', userId, 'reminders', reminderId);
    await updateDoc(reminderRef, {
      status,
      actioned_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating reminder status:', error);
    throw error;
  }
}

export async function snoozeReminder(reminderId: string, minutes: number = 15) {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');

  try {
    const reminderRef = doc(db, 'users', userId, 'reminders', reminderId);
    const snoozedUntil = new Date();
    snoozedUntil.setMinutes(snoozedUntil.getMinutes() + minutes);

    await updateDoc(reminderRef, {
      status: REMINDER_STATUS.SNOOZED,
      snoozed_until: Timestamp.fromDate(snoozedUntil),
      snoozed_count: 1, // Max snooze is 1x for now as per req
    });
  } catch (error) {
    console.error('Error snoozing reminder:', error);
    throw error;
  }
}

export async function skipReminder(reminderId: string) {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');

  try {
    const reminderRef = doc(db, 'users', userId, 'reminders', reminderId);
    await updateDoc(reminderRef, {
      status: REMINDER_STATUS.SKIPPED,
      actioned_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error skipping reminder:', error);
    throw error;
  }
}

export async function markIgnored(userId: string, reminderId: string) {
  try {
    const reminderRef = doc(db, 'users', userId, 'reminders', reminderId);
    await updateDoc(reminderRef, {
      status: REMINDER_STATUS.IGNORED,
      ignored_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error marking reminder as ignored:', error);
    throw error;
  }
}

export async function expirePastReminders(userId: string) {
  try {
    const remindersRef = collection(db, 'users', userId, 'reminders');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find IGNORED reminders from before today
    const q = query(
      remindersRef, 
      where('status', '==', REMINDER_STATUS.IGNORED),
      where('scheduled_at', '<', Timestamp.fromDate(today)),
      limit(50) // Small batch
    );
    
    const snapshot = await getDocs(q);
    if (snapshot.empty) return;

    const batch = writeBatch(db);
    snapshot.docs.forEach((doc) => {
      batch.update(doc.ref, {
        status: REMINDER_STATUS.EXPIRED,
        expired_at: serverTimestamp()
      });
    });
    
    await batch.commit();
  } catch (error) {
    console.error('Error expiring past reminders:', error);
  }
}

export async function generateReminders(
  userId: string, 
  treatmentId: string, 
  items: any[],
  patientName?: string
) {
  const batch = writeBatch(db);
  const remindersCollection = collection(db, 'users', userId, 'reminders');

  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  // Only generate for next 7 days max per reminder sync
  const MAX_REMINDER_WINDOW = 7;

  // We loop through 7 days
  for (let dayOffset = 0; dayOffset < MAX_REMINDER_WINDOW; dayOffset++) {
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + dayOffset);

    // Then through each item
    items.forEach(item => {
      if (item.consumption_type !== 'SCHEDULED') return;

      // Check if this day is within the item's duration
      if (dayOffset >= (item.duration_days || MAX_REMINDER_WINDOW)) return;

      item.times.forEach((timeStr: string) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const scheduledAt = new Date(currentDate);
        scheduledAt.setHours(hours, minutes, 0, 0);

        // Skip past reminders on day 0 only
        if (dayOffset === 0 && scheduledAt <= now) return;

        const reminderRef = doc(remindersCollection);
        batch.set(reminderRef, {
          treatment_id: treatmentId,
          ref_id: item.id,
          ref_type: REF_TYPE.MEDICATION_ITEM,
          scheduled_at: Timestamp.fromDate(scheduledAt),
          status: REMINDER_STATUS.PENDING,
          drug_name: item.drug_name,
          instruction: item.meal_relation ? `Take ${item.meal_relation.toLowerCase()} meal` : 'Take as scheduled',
          patient_name: patientName || null,
        });
      });
    });
  }

  await batch.commit();
}

export async function generateWellnessReminders(
  userId: string,
  treatmentId: string,
  sessions: any[],
  patientName?: string
) {
  const batch = writeBatch(db);
  const now = new Date();
  const remindersCollection = collection(db, 'users', userId, 'reminders');

  sessions.forEach(session => {
    // Set time to 09:00 AM as per requirements
    const scheduledAt = new Date(session.scheduled_date);
    scheduledAt.setHours(9, 0, 0, 0);

    // Skip if session is in the past (e.g. today after 9am)
    if (scheduledAt <= now) return;

    const reminderRef = doc(remindersCollection);

    batch.set(reminderRef, {
      treatment_id: treatmentId,
      ref_id: session.id,
      ref_type: REF_TYPE.WELLNESS_SESSION,
      scheduled_at: Timestamp.fromDate(scheduledAt),
      status: REMINDER_STATUS.PENDING,
      drug_name: session.treatment_name, // Using treatment name for display
      instruction: `Session ${session.session_number}`,
      patient_name: patientName || null,
    });
  });

  await batch.commit();
}
