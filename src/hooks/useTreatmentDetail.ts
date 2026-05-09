/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { doc, collection, query, where, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { db, auth } from '../services/firebase';

export function useTreatmentDetail(treatmentId: string | undefined) {
  const [data, setData] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    if (!userId || !treatmentId) {
      setLoading(false);
      return;
    }

    // 1. Fetch treatment doc
    const treatmentRef = doc(db, 'users', userId, 'treatments', treatmentId);
    const unsubTreatment = onSnapshot(treatmentRef, (docSnap) => {
      if (docSnap.exists()) {
        const treatmentData = { id: docSnap.id, ...docSnap.data() };
        setData(treatmentData);

        // 2. Fetch items (subcollection name depends on type)
        const subcollName = (docSnap.data() as any).type === 'MEDICATION' ? 'medication_items' : 'wellness_sessions';
        const itemsRef = collection(db, 'users', userId, 'treatments', treatmentId, subcollName);
        getDocs(itemsRef).then(snap => {
          setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        });
      } else {
        setError(new Error('Treatment not found'));
      }
    }, (err) => setError(err));

    // 3. Fetch reminders for this treatment
    const remindersRef = collection(db, 'users', userId, 'reminders');
    const qReminders = query(
      remindersRef, 
      where('treatment_id', '==', treatmentId),
      orderBy('scheduled_at', 'desc')
    );
    const unsubReminders = onSnapshot(qReminders, (snap) => {
      setReminders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => setError(err));

    return () => {
      unsubTreatment();
      unsubReminders();
    };
  }, [treatmentId]);

  return { data, items, reminders, loading, error };
}
