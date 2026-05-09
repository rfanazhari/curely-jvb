/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, doc, setDoc, serverTimestamp, addDoc, writeBatch, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { TREATMENT_STATUS, TREATMENT_TYPE, MEDICATION_STATUS, WELLNESS_STATUS } from '../constants/enums';
import { generateReminders, generateWellnessReminders } from './reminderService';

export async function createMedicationTreatment(userId: string, data: any) {
  try {
    const batch = writeBatch(db);
    
    // 1. Create treatment doc
    const treatmentsRef = collection(db, 'users', userId, 'treatments');
    const treatmentDocRef = doc(treatmentsRef);
    const treatmentId = treatmentDocRef.id;

    const treatmentData = {
      type: TREATMENT_TYPE.MEDICATION,
      name: data.conditionName,
      clinic: data.clinic || '',
      status: TREATMENT_STATUS.ACTIVE,
      start_date: data.startDate,
      created_at: serverTimestamp(),
      max_duration: Math.max(...data.items.map((i: any) => i.duration_days || 0), 0),
      patient_id: data.patientId || null,
      patient_name: data.patientName || null,
    };

    batch.set(treatmentDocRef, treatmentData);

    // 2. Create medication items
    const medicationItemsRef = collection(db, 'users', userId, 'treatments', treatmentId, 'medication_items');
    const itemsWithIds = data.items.map((item: any) => {
      const itemRef = doc(medicationItemsRef);
      const itemData = {
        ...item,
        id: itemRef.id,
        status: MEDICATION_STATUS.ACTIVE,
      };
      batch.set(itemRef, itemData);
      return itemData;
    });

    await batch.commit();

    // 3. Generate reminders
    await generateReminders(userId, treatmentId, itemsWithIds, data.patientName);

    return treatmentId;
  } catch (error) {
    console.error('Error creating medication treatment:', error);
    throw error;
  }
}

export async function createWellnessTreatment(userId: string, data: any) {
  try {
    const batch = writeBatch(db);
    
    // 1. Create treatment doc
    const treatmentsRef = collection(db, 'users', userId, 'treatments');
    const treatmentDocRef = doc(treatmentsRef);
    const treatmentId = treatmentDocRef.id;

    const treatmentData = {
      type: TREATMENT_TYPE.WELLNESS,
      name: data.name,
      clinic: data.clinic || '',
      status: TREATMENT_STATUS.ACTIVE,
      start_date: data.startDate,
      total_sessions: data.totalSessions,
      created_at: serverTimestamp(),
      patient_id: data.patientId || null,
      patient_name: data.patientName || null,
    };

    batch.set(treatmentDocRef, treatmentData);

    // 2. Create wellness sessions
    const sessionsRef = collection(db, 'users', userId, 'treatments', treatmentId, 'wellness_sessions');
    const sessionsWithIds = data.sessions.map((session: any) => {
      const sessionRef = doc(sessionsRef);
      const sessionData = {
        ...session,
        id: sessionRef.id,
        status: WELLNESS_STATUS.PENDING,
      };
      batch.set(sessionRef, sessionData);
      return {
        ...sessionData,
        treatment_name: data.name // Pass treatment name for reminders
      };
    });

    await batch.commit();

    // 3. Generate reminders
    await generateWellnessReminders(userId, treatmentId, sessionsWithIds, data.patientName);

    return treatmentId;
  } catch (error) {
    console.error('Error creating wellness treatment:', error);
    throw error;
  }
}

export async function discontinueTreatment(userId: string, treatmentId: string) {
  try {
    const treatmentRef = doc(db, 'users', userId, 'treatments', treatmentId);
    await updateDoc(treatmentRef, {
      status: TREATMENT_STATUS.DISCONTINUED,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error discontinuing treatment:', error);
    throw error;
  }
}
