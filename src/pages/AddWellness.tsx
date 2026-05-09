import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Sparkles, Loader2, Calendar } from 'lucide-react';
import { auth } from '../services/firebase';
import { createWellnessTreatment } from '../services/treatmentService';
import PatientBottomSheet from '../components/PatientBottomSheet';
import { usePatients } from '../hooks/usePatients';
import { cn } from '../lib/utils';

export default function AddWellness() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { patients } = usePatients();
  const [isPatientSheetOpen, setIsPatientSheetOpen] = useState(false);
  const [patientError, setPatientError] = useState<string | null>(null);

  const prevPatientsLength = useRef(patients.length);

  // Auto-select newly added patient
  useEffect(() => {
    if (patients.length > prevPatientsLength.current) {
      const newPatient = patients[patients.length - 1];
      if (newPatient) {
        setFormData(prev => ({
          ...prev,
          patientId: newPatient.id,
          patientName: newPatient.name
        }));
        setPatientError(null);
      }
    }
    prevPatientsLength.current = patients.length;
  }, [patients]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    clinic: '',
    totalSessions: 6,
    frequencyStep: 1,
    frequencyUnit: 'weeks' as 'days' | 'weeks',
    startDate: new Date().toISOString().split('T')[0],
    notes: '',
    patientId: '',
    patientName: '',
  });

  const [previewSessions, setPreviewSessions] = useState<{ number: number; date: Date }[]>([]);

  useEffect(() => {
    if (!formData.startDate || !formData.totalSessions) {
      setPreviewSessions([]);
      return;
    }

    const sessions = [];
    const firstDate = new Date(formData.startDate);
    
    for (let i = 0; i < Math.min(formData.totalSessions, 100); i++) {
      const sessionDate = new Date(firstDate);
      const offset = i * formData.frequencyStep;
      
      if (formData.frequencyUnit === 'days') {
        sessionDate.setDate(firstDate.getDate() + offset);
      } else {
        sessionDate.setDate(firstDate.getDate() + offset * 7);
      }
      
      sessions.push({
        number: i + 1,
        date: sessionDate
      });
    }
    setPreviewSessions(sessions);
  }, [formData.startDate, formData.totalSessions, formData.frequencyStep, formData.frequencyUnit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (step === 1) {
      if (!formData.patientId) {
        setPatientError('Please select a patient to continue');
        return;
      }
      setStep(2);
      return;
    }

    const userId = auth.currentUser?.uid;
    if (!userId) return;

    setIsLoading(true);
    try {
      await createWellnessTreatment(userId, {
        ...formData,
        sessions: previewSessions.map(s => ({
          session_number: s.number,
          scheduled_date: s.date.toISOString().split('T')[0],
        }))
      });
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Failed to create wellness treatment.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-6 flex items-center justify-between">
        <button 
          onClick={() => step === 1 ? navigate(-1) : setStep(1)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-900 active:scale-90 transition-transform"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="flex gap-1.5">
          <div className={cn("w-2 h-2 rounded-full transition-colors", step === 1 ? "bg-primary" : "bg-gray-200")} />
          <div className={cn("w-2 h-2 rounded-full transition-colors", step === 2 ? "bg-primary" : "bg-gray-200")} />
        </div>
        <div className="w-10" />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col px-4 sm:px-8 overflow-y-auto no-scrollbar">
        <div className="mb-8 p-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {step === 1 ? 'Wellness Session' : 'Configuration'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {step === 1 ? 'Set up treatment details' : 'Set up your recurring schedule'}
          </p>
        </div>

        {step === 1 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Patient</label>
              <select
                value={formData.patientId}
                onChange={(e) => {
                  if (e.target.value === 'ADD_NEW') {
                    setIsPatientSheetOpen(true);
                    return;
                  }
                  const p = patients.find(p => p.id === e.target.value);
                  setFormData({
                    ...formData, 
                    patientId: e.target.value,
                    patientName: p ? p.name : ''
                  });
                  setPatientError(null);
                }}
                className={cn(
                  "w-full bg-gray-50 border rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none",
                  patientError ? "border-red-500" : "border-gray-200"
                )}
              >
                <option value="" disabled>Select Patient</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.relation})</option>
                ))}
                <option value="ADD_NEW" className="text-primary font-bold">+ Add new patient</option>
              </select>
              {patientError && <p className="text-[10px] text-red-500 mt-1 ml-1 font-medium">{patientError}</p>}
              {patients.length === 0 && !patientError && (
                <p className="text-[10px] text-primary mt-1 ml-1 font-medium italic">
                  No patients found. Add one to continue.
                </p>
              )}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Treatment Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Facial Glow Series, Fisioterapi"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Clinic / Therapist (Optional)</label>
              <input
                type="text"
                value={formData.clinic}
                onChange={(e) => setFormData({ ...formData, clinic: e.target.value })}
                placeholder="e.g. Klinik Sehat, Dr. Rina"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Total Sessions</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.totalSessions}
                  onChange={(e) => setFormData({ ...formData, totalSessions: parseInt(e.target.value) || 0 })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">First Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Repeat Every</label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  value={formData.frequencyStep}
                  onChange={(e) => setFormData({ ...formData, frequencyStep: parseInt(e.target.value) || 1 })}
                  className="w-20 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-center"
                />
                <div className="flex-1 flex bg-gray-50 p-1 rounded-2xl border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, frequencyUnit: 'days' })}
                    className={cn(
                      "flex-1 py-3 text-xs font-bold rounded-xl transition-all",
                      formData.frequencyUnit === 'days' ? "bg-primary text-white shadow-md shadow-purple-100" : "text-gray-400"
                    )}
                  >
                    Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, frequencyUnit: 'weeks' })}
                    className={cn(
                      "flex-1 py-3 text-xs font-bold rounded-xl transition-all",
                      formData.frequencyUnit === 'weeks' ? "bg-primary text-white shadow-md shadow-purple-100" : "text-gray-400"
                    )}
                  >
                    Weeks
                  </button>
                </div>
              </div>
            </div>

            {previewSessions.length > 0 && (
              <div className="bg-gray-50 rounded-3xl p-5 border border-gray-100">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Session Preview</label>
                <div className="space-y-2">
                  {previewSessions.slice(0, 3).map((s) => (
                    <div key={s.number} className="flex justify-between items-center bg-white px-4 py-3 rounded-2xl border border-gray-100 shadow-sm">
                      <span className="text-sm font-bold text-gray-900">Session {s.number}</span>
                      <span className="text-xs text-primary font-medium flex items-center gap-1">
                        <Calendar size={12} />
                        {s.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  ))}
                  {previewSessions.length > 3 && (
                    <p className="text-center text-[10px] text-gray-400 font-medium pt-1">
                      and {previewSessions.length - 3} more sessions...
                    </p>
                  )}
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Notes (Optional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="e.g. Bring referral letter"
                rows={3}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
              />
            </div>
          </div>
        )}

        {/* Floating CTA */}
        <div className="mt-auto pt-8 pb-10">
          <button
            type="submit"
            disabled={isLoading || (step === 1 && (!formData.name))}
            className="w-full bg-primary text-white font-bold py-5 rounded-full shadow-lg shadow-purple-100 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              step === 1 ? 'Next' : 'Start Treatment'
            )}
          </button>
        </div>
      </form>

      {/* Patient Bottom Sheet */}
      {isPatientSheetOpen && (
        <PatientBottomSheet 
          onClose={() => setIsPatientSheetOpen(false)}
        />
      )}
    </div>
  );
}
