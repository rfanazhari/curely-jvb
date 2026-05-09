/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pill, Sparkles, ChevronRight, Inbox, Loader2 } from 'lucide-react';
import { useTreatments, Treatment } from '../hooks/useTreatments';
import { usePatients } from '../hooks/usePatients';
import { TREATMENT_STATUS } from '../constants/enums';
import { cn } from '../lib/utils';

type HistoryFilter = 'ALL' | 'COMPLETED' | 'DISCONTINUED';

export default function History() {
  const { treatments, loading } = useTreatments();
  const { patients, loading: patientsLoading } = usePatients();
  const [activeTab, setActiveTab] = useState<HistoryFilter>('ALL');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('ALL');

  const tabs: { label: string; value: HistoryFilter }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Discontinued', value: 'DISCONTINUED' },
  ];

  const historyTreatments = treatments.filter((t) => 
    t.status === TREATMENT_STATUS.COMPLETED || t.status === TREATMENT_STATUS.DISCONTINUED
  ).filter((t) => {
    const statusMatch = activeTab === 'ALL' || t.status === activeTab;
    const patientMatch = selectedPatientId === 'ALL' || t.patient_id === selectedPatientId;
    return statusMatch && patientMatch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case TREATMENT_STATUS.COMPLETED: return 'bg-green-100 text-success';
      case TREATMENT_STATUS.DISCONTINUED: return 'bg-red-100 text-red-500';
      default: return 'bg-gray-100 text-gray-400';
    }
  };

  const formatDateRange = (treatment: Treatment) => {
    if (!treatment.start_date) return '';
    const start = treatment.start_date.toDate ? treatment.start_date.toDate() : new Date(treatment.start_date);
    
    // We don't have an explicit end_date in the schema, 
    // but we can use updated_at for history items as it represents when status changed
    const end = treatment.created_at?.toDate ? treatment.created_at.toDate() : new Date(); // Fallback
    
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const yearOptions: Intl.DateTimeFormatOptions = { ...options, year: 'numeric' };
    
    return `${start.toLocaleDateString('en-US', options)} – ${new Date().toLocaleDateString('en-US', yearOptions)}`;
  };

  const getProgressLabel = (treatment: Treatment) => {
    if (treatment.type === 'MEDICATION') {
      return `${treatment.max_duration || '?'} days total`;
    } else {
      return `${treatment.total_sessions || '?'} sessions total`;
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
      <div className="bg-white pt-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">History</h1>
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
        {historyTreatments.length > 0 ? (
          historyTreatments.map((treatment) => (
            <Link 
              key={treatment.id}
              to={`/treatments/${treatment.id}`}
              className="bg-white p-5 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-4 active:scale-[0.98] transition-transform group"
            >
              <div className={cn(
                "w-12 h-12 flex items-center justify-center rounded-2xl shrink-0 transition-transform group-hover:scale-110",
                treatment.type === 'MEDICATION' ? "bg-purple-50 text-primary" : "bg-blue-50 text-blue-500"
              )}>
                {treatment.type === 'MEDICATION' ? <Pill size={24} /> : <Sparkles size={24} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                   <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tighter", getStatusColor(treatment.status))}>
                    {treatment.status}
                  </span>
                  <span className="text-[9px] bg-gray-50 text-gray-400 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tighter">
                    {treatment.type}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 truncate text-base leading-tight">{treatment.name}</h3>
                <p className="text-[10px] text-gray-400 mt-1 font-medium italic">For: {treatment.patient_name || 'Myself'}</p>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-[10px] text-gray-400 font-medium">
                    {formatDateRange(treatment)}
                  </p>
                  <p className="text-[10px] text-gray-500 font-bold">
                    {getProgressLabel(treatment)}
                  </p>
                </div>
              </div>
              <ChevronRight className="text-gray-200 group-hover:text-gray-400 transition-colors" size={20} />
            </Link>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-24 px-8 text-center bg-gray-50 rounded-[48px] border border-dashed border-gray-200">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm text-gray-300">
              <Pill size={40} />
            </div>
            <h3 className="text-xl font-extrabold text-gray-800">No treatment history yet</h3>
            <p className="text-gray-400 text-sm mt-2 max-w-[240px] italic">
              Completed or discontinued treatments will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
