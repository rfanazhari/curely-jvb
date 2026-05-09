/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { TREATMENT_STATUS } from '../constants/enums';

export interface Treatment {
  id: string;
  name: string;
  type: string;
  clinic: string;
  status: string;
  start_date: any;
  duration_days?: number;
  total_sessions?: number;
  current_day?: number;
  current_session?: number;
}

export function useActiveTreatments() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'users', userId, 'treatments'),
      where('status', '==', TREATMENT_STATUS.ACTIVE)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Treatment[];
      setTreatments(docs);
      setLoading(false);
    }, (err) => {
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { treatments, loading, error };
}
