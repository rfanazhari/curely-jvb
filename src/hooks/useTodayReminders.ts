/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { REMINDER_STATUS } from '../constants/enums';
import { markIgnored } from '../services/reminderService';

export interface Reminder {
  id: string;
  treatment_id: string;
  ref_id: string;
  ref_type: string;
  scheduled_at: Timestamp;
  status: string;
  actioned_at?: Timestamp;
  drug_name?: string; // Denormalized or joined later
  instruction?: string;
  patient_name?: string;
  snoozed_until?: Timestamp;
  snoozed_count?: number;
}

export function useTodayReminders(treatmentIds?: string[]) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activeReminder, setActiveReminder] = useState<Reminder | null>(null);
  const [nextReminderTime, setNextReminderTime] = useState<Timestamp | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setLoading(false);
      return;
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, 'users', userId, 'reminders'),
      where('scheduled_at', '>=', Timestamp.fromDate(startOfDay)),
      where('scheduled_at', '<=', Timestamp.fromDate(endOfDay)),
      orderBy('scheduled_at', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const now = new Date();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

      const allDocs = snapshot.docs.map(doc => {
        const data = doc.data();
        const scheduledAt = data.scheduled_at.toDate();
        
        // Auto-ignore logic
        if (data.status === REMINDER_STATUS.PENDING && scheduledAt < twoHoursAgo) {
          markIgnored(userId, doc.id).catch(console.error);
        }

        return {
          id: doc.id,
          ...data
        } as Reminder;
      });

      // Filter by treatmentIds if provided
      const docs = treatmentIds 
        ? allDocs.filter(d => treatmentIds.includes(d.treatment_id))
        : allDocs;

      // Filter and Sort logic:
      // Show PENDING reminders
      // OR SNOOZED reminders where snoozed_until <= now
      // OR IGNORED reminders (missed)
      const visibleReminders = docs.filter(r => {
        if (r.status === REMINDER_STATUS.PENDING) return true;
        if (r.status === REMINDER_STATUS.IGNORED) return true;
        if (r.status === REMINDER_STATUS.SNOOZED) {
          if (!r.snoozed_until) return false;
          return r.snoozed_until.toDate() <= now;
        }
        return false;
      });

      setReminders(visibleReminders);

      // Hero Card Logic
      const in10Min = new Date(now.getTime() + 10 * 60 * 1000);
      
      const upcoming = visibleReminders.filter(r => {
        if (r.status === REMINDER_STATUS.IGNORED) return true;
        
        const effectiveTime = r.status === REMINDER_STATUS.SNOOZED && r.snoozed_until
          ? r.snoozed_until.toDate()
          : r.scheduled_at.toDate();

        return effectiveTime <= in10Min;
      });

      const nextFuture = docs.filter(r => {
        const isPendingOrSnoozed = r.status === REMINDER_STATUS.PENDING || r.status === REMINDER_STATUS.SNOOZED;
        if (!isPendingOrSnoozed) return false;
        
        const effectiveTime = r.status === REMINDER_STATUS.SNOOZED && r.snoozed_until
          ? r.snoozed_until.toDate()
          : r.scheduled_at.toDate();
          
        return effectiveTime > in10Min;
      }).sort((a, b) => {
        const timeA = a.status === REMINDER_STATUS.SNOOZED && a.snoozed_until ? a.snoozed_until.toDate().getTime() : a.scheduled_at.toDate().getTime();
        const timeB = b.status === REMINDER_STATUS.SNOOZED && b.snoozed_until ? b.snoozed_until.toDate().getTime() : b.scheduled_at.toDate().getTime();
        return timeA - timeB;
      })[0];

      setActiveReminder(upcoming[0] || null);
      
      const nextTime = nextFuture 
        ? (nextFuture.status === REMINDER_STATUS.SNOOZED && nextFuture.snoozed_until ? nextFuture.snoozed_until : nextFuture.scheduled_at)
        : null;

      setNextReminderTime(nextTime);
      
      setLoading(false);
    }, (err) => {
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [treatmentIds?.join(',')]);

  return { reminders, activeReminder, nextReminderTime, loading, error };
}
