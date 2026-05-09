/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, doc, addDoc, updateDoc, deleteDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export interface PatientData {
  name: string;
  relation: string;
  dob: string;
}

export async function createPatient(userId: string, data: PatientData): Promise<string> {
  try {
    const patientsRef = collection(db, 'users', userId, 'patients');
    const docRef = await addDoc(patientsRef, {
      ...data,
      created_at: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating patient:', error);
    throw error;
  }
}

export async function updatePatient(userId: string, patientId: string, data: PatientData): Promise<void> {
  try {
    const patientRef = doc(db, 'users', userId, 'patients', patientId);
    await updateDoc(patientRef, {
      ...data,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating patient:', error);
    throw error;
  }
}

export async function deletePatient(userId: string, patientId: string): Promise<void> {
  try {
    const patientRef = doc(db, 'users', userId, 'patients', patientId);
    await deleteDoc(patientRef);
  } catch (error) {
    console.error('Error deleting patient:', error);
    throw error;
  }
}
