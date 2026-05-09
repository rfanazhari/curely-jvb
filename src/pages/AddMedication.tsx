/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Plus, Loader2 } from 'lucide-react';
import { auth } from '../services/firebase';
import { createMedicationTreatment } from '../services/treatmentService';
import MedicationItemForm from '../components/MedicationItemForm';
import PatientBottomSheet from '../components/PatientBottomSheet';
import { usePatients } from '../hooks/usePatients';
import { cn } from '../lib/utils';

export default function AddMedication() {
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
      const newPatient = patients[patients.length - 1]; // Assuming creation order is maintained
      if (newPatient) {
        setTreatmentInfo(prev => ({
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
  const [treatmentInfo, setTreatmentInfo] = useState({
    conditionName: '',
    clinic: '',
    startDate: new Date().toISOString().split('T')[0],
    patientId: '',
    patientName: '',
  });

  const [items, setItems] = useState([
    {
      drug_name: '',
      dosage: '',
      consumption_type: 'SCHEDULED',
      frequency_per_day: 1,
      times: ['08:00'],
      meal_relation: 'AFTER',
      duration_days: 7,
      condition_note: '',
    }
  ]);

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, {
      drug_name: '',
      dosage: '',
      consumption_type: 'SCHEDULED',
      frequency_per_day: 1,
      times: ['08:00'],
      meal_relation: 'AFTER',
      duration_days: 7,
      condition_note: '',
    }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!treatmentInfo.patientId) {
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
      await createMedicationTreatment(userId, {
        ...treatmentInfo,
        items
      });
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Failed to create treatment. Please try again.');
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
        <div className="flex gap-2">
          <div className={cn("w-2 h-2 rounded-full transition-all", step === 1 ? "bg-primary w-4" : "bg-gray-200")} />
          <div className={cn("w-2 h-2 rounded-full transition-all", step === 2 ? "bg-primary w-4" : "bg-gray-200")} />
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col px-4 sm:px-8 overflow-y-auto no-scrollbar">
        <div className="mb-8 p-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {step === 1 ? 'Treatment Details' : 'Medication Schedule'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {step === 1 ? 'Tell us what we are treating.' : 'Add drugs and set reminders.'}
          </p>
        </div>

        {step === 1 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Patient</label>
              <select
                value={treatmentInfo.patientId}
                onChange={(e) => {
                  if (e.target.value === 'ADD_NEW') {
                    setIsPatientSheetOpen(true);
                    // Don't change actual selection yet
                    return;
                  }
                  const p = patients.find(p => p.id === e.target.value);
                  setTreatmentInfo({
                    ...treatmentInfo, 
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
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Condition / Diagnosis</label>
              <input
                type="text"
                required
                value={treatmentInfo.conditionName}
                onChange={(e) => setTreatmentInfo({...treatmentInfo, conditionName: e.target.value})}
                placeholder="e.g. Hypertension"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Doctor / Clinic (Optional)</label>
              <input
                type="text"
                value={treatmentInfo.clinic}
                onChange={(e) => setTreatmentInfo({...treatmentInfo, clinic: e.target.value})}
                placeholder="e.g. Dr. Smith, City Hospital"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Start Date</label>
              <input
                type="date"
                required
                value={treatmentInfo.startDate}
                onChange={(e) => setTreatmentInfo({...treatmentInfo, startDate: e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-6">
            {items.map((item, index) => (
              <MedicationItemForm
                key={index}
                item={item}
                index={index}
                updateItem={updateItem}
                removeItem={removeItem}
                showRemove={items.length > 1}
              />
            ))}
            
            <button
              type="button"
              onClick={addItem}
              className="w-full py-4 border-2 border-dashed border-gray-200 rounded-3xl text-gray-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
            >
              <Plus size={20} />
              Add another medication
            </button>
          </div>
        )}

        {/* Floating CTA */}
        <div className="mt-auto pt-8 pb-10">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white font-bold py-4 rounded-full shadow-lg shadow-purple-100 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : (step === 1 ? 'Next Step' : 'Start Treatment')}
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
