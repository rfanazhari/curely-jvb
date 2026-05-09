/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pill, Sparkles, Plus, ChevronRight, Search, Inbox, Loader2, User } from 'lucide-react';
import { useTreatments, Treatment } from '../hooks/useTreatments';
import { usePatients } from '../hooks/usePatients';
import { TREATMENT_STATUS } from '../constants/enums';
import { cn } from '../lib/utils';

type FilterTab = 'ALL' | 'ACTIVE' | 'COMPLETED' | 'DISCONTINUED';

export default function Treatments() {
  const { treatments, loading } = useTreatments();
  const { patients, loading: patientsLoading } = usePatients();
  const [activeTab, setActiveTab] = useState<FilterTab>('ACTIVE');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('ALL');

  const tabs: { label: string; value: FilterTab }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Discontinued', value: 'DISCONTINUED' },
  ];

  const filteredTreatments = treatments.filter((t) => {
    const statusMatch = activeTab === 'ALL' || t.status === activeTab;
    const patientMatch = selectedPatientId === 'ALL' || t.patient_id === selectedPatientId;
    return statusMatch && patientMatch;
  });

  const calculateProgress = (treatment: Treatment) => {
    if (!treatment.start_date) return 'Ongoing';
    
    let startDate: Date;
    if (treatment.start_date.toDate) {
      startDate = treatment.start_date.toDate();
    } else {
      startDate = new Date(treatment.start_date);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (treatment.type === 'MEDICATION') {
      const maxDays = treatment.max_duration;
      return maxDays ? `Day ${diffDays} of ${maxDays}` : 'Ongoing';
    } else {
      return treatment.total_sessions ? `Session ${treatment.current_session || 1} of ${treatment.total_sessions}` : 'Ongoing';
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

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-8 space-y-6 pb-24 pt-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white pt-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">My Treatments</h1>
        <Link 
          to="/treatments/add"
          className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-purple-100 active:scale-90 transition-transform"
        >
          <Plus size={24} />
        </Link>
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all",
                activeTab === tab.value 
                  ? "bg-primary text-white shadow-md shadow-purple-100" 
                  : "bg-gray-50 text-gray-400 hover:bg-gray-100"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Patient Sub Filter */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 shrink-0">Patient:</span>
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            <button
              onClick={() => setSelectedPatientId('ALL')}
              className={cn(
                "px-4 py-2 rounded-full text-[10px] font-bold whitespace-nowrap transition-all border",
                selectedPatientId === 'ALL' 
                  ? "bg-primary text-white border-primary shadow-sm" 
                  : "bg-white text-gray-400 border-gray-100"
              )}
            >
              All Patients
            </button>
            {patients.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-[10px] font-bold whitespace-nowrap transition-all border",
                  selectedPatientId === p.id 
                    ? "bg-primary text-white border-primary shadow-sm" 
                    : "bg-white text-gray-400 border-gray-100"
                )}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredTreatments.length > 0 ? (
          filteredTreatments.map((treatment) => (
            <Link 
              key={treatment.id}
              to={`/treatments/${treatment.id}`}
              className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 active:scale-[0.98] transition-transform group"
            >
              <div className={cn(
                "w-12 h-12 flex items-center justify-center rounded-2xl shrink-0 transition-transform group-hover:scale-110",
                treatment.type === 'MEDICATION' ? "bg-purple-50 text-primary" : "bg-blue-50 text-blue-500"
              )}>
                {treatment.type === 'MEDICATION' ? <Pill size={24} /> : <Sparkles size={24} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                   <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tighter", getStatusColor(treatment.status))}>
                    {treatment.status}
                  </span>
                  <span className="text-[9px] bg-purple-50 text-primary px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tighter">
                    {treatment.type}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 truncate leading-tight">{treatment.name}</h3>
                <p className="text-[10px] text-gray-400 mt-0.5 font-medium">For: {treatment.patient_name || 'Myself'}</p>
                <p className="text-[10px] text-gray-400 mt-0.5 font-bold">
                  {calculateProgress(treatment)}
                </p>
              </div>
              <ChevronRight className="text-gray-200 group-hover:text-gray-400 transition-colors" size={20} />
            </Link>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 px-8 text-center bg-gray-50 rounded-[40px] border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm text-gray-300">
              <Pill size={32} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No treatments yet</h3>
            <p className="text-gray-400 text-sm mt-1 max-w-[200px]">
              Looks like you haven't started any treatments in this category.
            </p>
            <Link 
              to="/treatments/add"
              className="mt-8 bg-primary text-white font-bold px-8 py-3.5 rounded-full shadow-lg shadow-purple-100 active:scale-95 transition-transform"
            >
              Add your first treatment
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
