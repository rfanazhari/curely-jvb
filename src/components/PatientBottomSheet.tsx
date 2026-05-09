/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Loader2, Trash2 } from 'lucide-react';
import { auth } from '../services/firebase';
import { createPatient, updatePatient, deletePatient, PatientData } from '../services/patientService';
import { RELATION } from '../constants/enums';
import { cn } from '../lib/utils';

interface PatientBottomSheetProps {
  patient?: any; // If provided, we are in edit mode
  onClose: () => void;
}

export default function PatientBottomSheet({ patient, onClose }: PatientBottomSheetProps) {
  const [name, setName] = useState(patient?.name || '');
  const [relation, setRelation] = useState(patient?.relation || RELATION.MYSELF);
  const [dob, setDob] = useState(patient?.dob || '');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const relations = Object.values(RELATION);

  const handleSave = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId || !name || !relation || !dob) return;

    setIsLoading(true);
    try {
      const data: PatientData = { name, relation, dob };
      if (patient) {
        await updatePatient(userId, patient.id, data);
      } else {
        await createPatient(userId, data);
      }
      onClose();
    } catch (error) {
      console.error(error);
      alert('Failed to save patient');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId || !patient) return;

    setIsLoading(true);
    try {
      await deletePatient(userId, patient.id);
      onClose();
    } catch (error) {
      console.error(error);
      alert('Failed to delete patient');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/50 animate-in fade-in duration-300" 
        onClick={onClose}
      />
      
      {/* Bottom Sheet */}
      <div className="relative bg-white w-full sm:max-w-[480px] sm:mb-8 rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-500 max-h-[90vh] overflow-y-auto">
        <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-8" />
        
        <header className="mb-8 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              {patient ? 'Edit Patient' : 'Add Patient'}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {patient ? 'Update patient details' : 'Add a family member or yourself'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 text-gray-400"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          {/* Relation */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Relation</label>
            <div className="grid grid-cols-3 gap-2">
              {relations.map((rel) => (
                <button
                  key={rel}
                  onClick={() => setRelation(rel)}
                  className={cn(
                    "py-2.5 px-2 rounded-xl text-[10px] font-bold transition-all border-2",
                    relation === rel 
                      ? "border-primary bg-purple-50 text-primary" 
                      : "border-gray-50 bg-gray-50 text-gray-400"
                  )}
                >
                  {rel}
                </button>
              ))}
            </div>
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          {/* Buttons */}
          <div className="space-y-3 pt-4">
            <button
              onClick={handleSave}
              disabled={isLoading || !name || !dob}
              className="w-full bg-primary text-white font-bold py-5 rounded-full shadow-xl shadow-purple-100 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Save Patient'}
            </button>
            
            {patient && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={isLoading}
                className="w-full py-2 text-red-500 font-bold text-sm active:text-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 size={16} />
                Remove Patient
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirm Overlay */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[320px] rounded-[32px] p-8 shadow-2xl">
            <h3 className="text-xl font-extrabold text-gray-900 mb-2">Remove Patient?</h3>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Are you sure you want to remove this patient? Their treatment history will be preserved.
            </p>
            <div className="space-y-3">
              <button 
                onClick={handleDelete}
                disabled={isLoading}
                className="w-full bg-red-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-100 active:scale-95 transition-transform flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Yes, Remove'}
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isLoading}
                className="w-full bg-gray-100 text-gray-900 font-bold py-4 rounded-2xl active:scale-95 transition-transform"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
