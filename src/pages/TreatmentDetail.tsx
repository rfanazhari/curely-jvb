/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ChevronLeft, Pill, Sparkles, Clock, AlertCircle, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useTreatmentDetail } from '../hooks/useTreatmentDetail';
import { discontinueTreatment } from '../services/treatmentService';
import { auth } from '../services/firebase';
import { TREATMENT_STATUS, REMINDER_STATUS } from '../constants/enums';
import { cn } from '../lib/utils';

export default function TreatmentDetail() {
  const { treatmentId } = useParams();
  const navigate = useNavigate();
  const { data: treatment, items, reminders, loading, error } = useTreatmentDetail(treatmentId);
  const [isDiscontinuing, setIsDiscontinuing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [selectedLog, setSelectedLog] = useState<any>(null);

  const handleDiscontinue = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId || !treatmentId) return;

    setIsDiscontinuing(true);
    try {
      await discontinueTreatment(userId, treatmentId);
      setShowConfirm(false);
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Failed to discontinue treatment');
    } finally {
      setIsDiscontinuing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case TREATMENT_STATUS.ACTIVE: return 'bg-green-100 text-success';
      case TREATMENT_STATUS.COMPLETED: return 'bg-gray-100 text-gray-500';
      case TREATMENT_STATUS.DISCONTINUED: return 'bg-red-100 text-red-500';
      default: return 'bg-gray-100 text-gray-400';
    }
  };

  const getReminderStatusIcon = (status: string) => {
    switch (status) {
      case REMINDER_STATUS.TAKEN: return <CheckCircle2 className="text-success" size={16} />;
      case REMINDER_STATUS.PENDING: return <Clock className="text-warning" size={16} />;
      case REMINDER_STATUS.SKIPPED:
      case REMINDER_STATUS.IGNORED: return <XCircle className="text-gray-300" size={16} />;
      default: return <Clock className="text-gray-200" size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (error || !treatment) {
    return (
      <div className="p-8 text-center bg-white h-full flex flex-col items-center justify-center">
        <AlertCircle className="text-red-400 mb-4" size={48} />
        <h2 className="text-xl font-bold text-gray-900">Oops!</h2>
        <p className="text-gray-500 mt-2">Could not find this treatment.</p>
        <button onClick={() => navigate('/')} className="mt-8 text-primary font-bold">Back to Dashboard</button>
      </div>
    );
  }

  const completedSessions = items.filter(i => i.status === 'COMPLETED').length;

  return (
    <div className="bg-white min-h-screen flex flex-col pb-24">
      {/* Header */}
      <div className="p-6 flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-900"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 truncate">{treatment.name}</h1>
          <div className="flex items-center gap-2 mt-1">
             <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter", getStatusColor(treatment.status))}>
              {treatment.status}
            </span>
            <span className="text-[10px] bg-purple-100 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">
              {treatment.type}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-8 space-y-8">
        {/* Info Card */}
        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex flex-col sm:grid sm:grid-cols-2 sm:gap-x-12 sm:gap-y-4 space-y-3 sm:space-y-0">
          {treatment.patient_name && (
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Patient</span>
              <span className="text-sm font-bold text-gray-900">{treatment.patient_name}</span>
            </div>
          )}
          {treatment.clinic && (
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Clinic / Doctor</span>
              <span className="text-sm font-bold text-gray-900">{treatment.clinic}</span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Start Date</span>
            <span className="text-sm font-bold text-gray-900">
              {new Date(treatment.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Progress</span>
            <span className="text-sm font-bold text-gray-900">
              {treatment.type === 'MEDICATION' 
                ? `${items.length} medications · ${treatment.max_duration || '?'} days`
                : `${completedSessions} of ${treatment.total_sessions || '?'} sessions completed`
              }
            </span>
          </div>
        </div>

        {/* Medication Items List */}
        {treatment.type === 'MEDICATION' && items.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest px-1">Medication Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.map((item) => (
                <div key={item.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-900">{item.drug_name}</h4>
                    <span className="text-[10px] font-bold bg-green-50 text-success px-2 py-0.5 rounded-full uppercase">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{item.dosage}</p>
                  
                  <div className="flex flex-wrap gap-y-2 gap-x-4">
                    <div className="flex items-center gap-1.5 min-w-[120px]">
                      <Clock size={14} className="text-gray-300" />
                      <span className="text-[11px] text-gray-600 font-medium">
                        {item.consumption_type === 'SCHEDULED' ? `${item.frequency_per_day}x per day` : 'As needed'}
                      </span>
                    </div>
                    {item.meal_relation && (
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
                        <span className="text-[11px] text-gray-600 font-medium capitalize">{item.meal_relation.toLowerCase()} meal</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline Log */}
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Session Log</h3>
          
          {reminders.length > 0 ? (
            <div className="relative pl-8 space-y-8 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
              {reminders.map((reminder) => {
                const date = reminder.scheduled_at.toDate();
                const snoozedUntil = reminder.snoozed_until?.toDate();
                const isSnoozed = reminder.status === REMINDER_STATUS.SNOOZED;
                const isTaken = reminder.status === REMINDER_STATUS.TAKEN;
                const isPending = reminder.status === REMINDER_STATUS.PENDING;

                return (
                  <div 
                    key={reminder.id} 
                    className="relative group cursor-pointer"
                    onClick={() => setSelectedLog(reminder)}
                  >
                    {/* Dot */}
                    <div className={cn(
                      "absolute -left-[23px] top-1 w-4 h-4 rounded-full border-2 bg-white z-10 transition-colors",
                      isTaken ? "border-success bg-success" : isPending ? "border-amber-400" : "border-gray-200",
                      isSnoozed && "border-gray-300"
                    )} />
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                          {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </p>
                        <h5 className="font-bold text-gray-900 mt-0.5">
                          {reminder.drug_name || 'Treatment Dose'}
                          {reminder.mood === 'BETTER' && <span className="ml-2">😊</span>}
                          {reminder.mood === 'SAME' && <span className="ml-2">😐</span>}
                          {reminder.mood === 'WORSE' && <span className="ml-2">😔</span>}
                        </h5>
                        <p className="text-[10px] text-gray-500 mt-1 font-medium">
                          {date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                          {isSnoozed && snoozedUntil 
                            ? ` • Snoozed → ${snoozedUntil.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` 
                            : ` • ${reminder.status}`
                          }
                        </p>
                        {reminder.notes && (
                          <p className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded-lg italic line-clamp-2">
                            "{reminder.notes}"
                          </p>
                        )}
                      </div>
                      <div className="pt-1">
                        {getReminderStatusIcon(reminder.status)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
              <p className="text-gray-400 text-sm italic">No logs yet.</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {treatment.status === TREATMENT_STATUS.ACTIVE && (
          <div className="pt-4">
            <button
               onClick={() => setShowConfirm(true)}
              className="w-full py-4 border-2 border-red-100 text-red-500 font-bold rounded-2xl active:bg-red-50 transition-colors flex items-center justify-center gap-2"
            >
              <XCircle size={20} />
              Discontinue Treatment
            </button>
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[320px] rounded-3xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Discontinue Treatment?</h3>
            <p className="text-gray-500 text-sm mb-8">
              This will stop all future reminders and mark this treatment as discontinued. You cannot undo this action.
            </p>
            <div className="space-y-3">
              <button 
                onClick={handleDiscontinue}
                disabled={isDiscontinuing}
                className="w-full bg-red-500 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isDiscontinuing ? <Loader2 className="animate-spin" size={20} /> : 'Yes, Discontinue'}
              </button>
              <button 
                onClick={() => setShowConfirm(false)}
                disabled={isDiscontinuing}
                className="w-full bg-gray-100 text-gray-900 font-bold py-3 rounded-2xl"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log Details Bottom Sheet */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-end justify-center animate-in fade-in duration-300">
          <div className="bg-white w-full sm:max-w-[480px] sm:mb-8 rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-8" />
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Session Summary</p>
                <h3 className="text-2xl font-extrabold text-gray-900">
                  {selectedLog.drug_name || 'Treatment Dose'}
                </h3>
              </div>
              <div className="w-12 h-12 bg-purple-50 flex items-center justify-center rounded-2xl text-primary">
                <CheckCircle2 size={24} />
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Status</p>
                  <p className="text-sm font-bold text-gray-900">{selectedLog.status}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Time</p>
                  <p className="text-sm font-bold text-gray-900">
                    {selectedLog.scheduled_at.toDate().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {selectedLog.mood && (
                <div className="bg-gray-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Mood After Session</p>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {selectedLog.mood === 'BETTER' ? '😊' : selectedLog.mood === 'SAME' ? '😐' : '😔'}
                    </span>
                    <span className="text-sm font-bold text-gray-900 capitalize">{selectedLog.mood.toLowerCase()}</span>
                  </div>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Check-in Notes</p>
                <p className="text-sm text-gray-600 leading-relaxed italic">
                  {selectedLog.notes ? `"${selectedLog.notes}"` : 'No notes provided for this session.'}
                </p>
              </div>

              <button 
                onClick={() => setSelectedLog(null)}
                className="w-full bg-gray-900 text-white font-bold py-4 rounded-2xl shadow-xl shadow-gray-200 mt-4 active:scale-[0.98] transition-transform"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
