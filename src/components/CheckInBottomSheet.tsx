/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import { auth } from '../services/firebase';
import { saveCheckin, skipCheckin, getCheckinToday } from '../services/checkinService';
import { REF_TYPE } from '../constants/enums';
import { cn } from '../lib/utils';

interface CheckInBottomSheetProps {
  reminder: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CheckInBottomSheet({ reminder, onClose, onSuccess }: CheckInBottomSheetProps) {
  const [mood, setMood] = useState<'WORSE' | 'SAME' | 'BETTER' | null>(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [existingCheckin, setExistingCheckin] = useState<any>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const fetchExisting = async () => {
      const userId = auth.currentUser?.uid;
      if (!userId || !reminder) return;
      const checkin = await getCheckinToday(userId, reminder.treatment_id);
      if (checkin) {
        setExistingCheckin(checkin);
        setNotes(checkin.notes || '');
        setMood(checkin.mood || null);
      }
    };
    fetchExisting();
  }, [reminder]);

  const handleSave = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    setIsLoading(true);
    try {
      await saveCheckin(userId, {
        treatment_id: reminder.treatment_id,
        reminder_id: reminder.id,
        mood: mood || undefined,
        notes: notes,
        checkin_date: new Date().toISOString().split('T')[0],
      });
      setToast('Check-in saved!');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (error) {
      console.error(error);
      alert('Failed to save check-in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    setIsLoading(true);
    try {
      await skipCheckin(userId, reminder.id);
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert('Failed to skip check-in');
    } finally {
      setIsLoading(false);
    }
  };

  if (!reminder) return null;

  const isWellness = reminder.ref_type === REF_TYPE.WELLNESS_SESSION;
  const timeStr = reminder.scheduled_at.toDate().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/50 animate-in fade-in duration-300" 
        onClick={onClose}
      />
      
      {/* Bottom Sheet */}
      <div className="relative bg-white w-full sm:max-w-[480px] sm:mb-8 rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-500 overflow-hidden">
        {/* Success Toast */}
        {toast && (
          <div className="absolute inset-0 z-10 bg-white/90 flex flex-col items-center justify-center animate-in fade-in scale-in duration-300">
            <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center text-white mb-4 shadow-lg shadow-green-100">
              <CheckCircle2 size={32} />
            </div>
            <p className="text-xl font-extrabold text-gray-900">{toast}</p>
          </div>
        )}

        <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-8" />
        
        <header className="mb-8">
          <h2 className="text-2xl font-extrabold text-gray-900">
            {isWellness ? 'Session done!' : 'How are you feeling?'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {isWellness 
              ? `${reminder.drug_name} • ${reminder.instruction}` 
              : `Taken: ${reminder.drug_name} • ${timeStr}`
            }
          </p>
        </header>

        <div className="space-y-8">
          {/* Mood Selector (Only for Medication, or if Wellness specifically wants it - per prompt, Medication only has mood explicitly mentioned) */}
          {!isWellness && !existingCheckin && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 ml-1">Current Mood</label>
              <div className="flex justify-between gap-4">
                {[
                  { emoji: '😔', label: 'Worse', value: 'WORSE' },
                  { emoji: '😐', label: 'Same', value: 'SAME' },
                  { emoji: '😊', label: 'Better', value: 'BETTER' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setMood(option.value as any)}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all active:scale-95",
                      mood === option.value 
                        ? "border-primary bg-purple-50 shadow-sm" 
                        : "border-gray-100 bg-gray-50 text-gray-400"
                    )}
                  >
                    <span className="text-3xl">{option.emoji}</span>
                    <span className="text-[10px] font-bold uppercase">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
              {isWellness ? 'Notes from therapist (optional)' : 'Any notes? (optional)'}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isWellness ? 'e.g. continue stretching at home' : 'e.g. felt dizzy after taking'}
              rows={3}
              className="w-full bg-gray-50 border border-gray-100 rounded-3xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none shadow-inner"
            />
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-4">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="w-full bg-primary text-white font-bold py-5 rounded-full shadow-xl shadow-purple-100 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : (existingCheckin ? 'Update Check-in' : 'Save Check-in')}
            </button>
            <button
              onClick={handleSkip}
              disabled={isLoading}
              className="w-full py-2 text-gray-400 font-bold text-sm active:text-gray-600 transition-colors"
            >
              Skip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
