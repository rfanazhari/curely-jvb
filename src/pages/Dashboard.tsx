import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Sparkles, Pill as PillIcon, PlusCircle, Loader2, FastForward } from 'lucide-react';
import { auth } from '../services/firebase';
import { useTodayReminders } from '../hooks/useTodayReminders';
import { useActiveTreatments } from '../hooks/useActiveTreatments';
import { REMINDER_STATUS, REF_TYPE } from '../constants/enums';
import { cn } from '../lib/utils';
import CheckInBottomSheet from '../components/CheckInBottomSheet';
import ProfileDropdown from '../components/ProfileDropdown';
import { snoozeReminder, skipReminder, updateReminderStatus } from '../services/reminderService';

export default function Dashboard() {
  const user = auth.currentUser;
  const { treatments, loading: treatmentsLoading } = useActiveTreatments();
  const activeTreatmentIds = treatments.map(t => t.id);
  const { 
    reminders: activeReminders, 
    activeReminder, 
    nextReminderTime, 
    loading: remindersLoading 
  } = useTodayReminders(activeTreatmentIds.length > 0 ? activeTreatmentIds : undefined);

  const [selectedReminder, setSelectedReminder] = useState<any>(null);
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).toUpperCase();

  const handleLogAsTaken = (reminder: any) => {
    setSelectedReminder(reminder);
    setIsCheckInOpen(true);
  };

  const handleSnooze = async (reminder: any) => {
    try {
      await snoozeReminder(reminder.id, 15);
    } catch (error) {
      console.error('Snooze failed:', error);
    }
  };

  const handleSkip = async (reminder: any) => {
    if (!window.confirm('Are you sure you want to skip this dose?')) return;
    try {
      await skipReminder(reminder.id);
    } catch (error) {
      console.error('Skip failed:', error);
    }
  };

  const handleLoggedLate = async (reminder: any) => {
    setSelectedReminder(reminder);
    setIsCheckInOpen(true);
  };

  const getTimeString = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const calculateProgress = (treatment: any) => {
    if (!treatment.start_date) return 'Ongoing';
    
    // Parse start date (it could be a Firestore Timestamp or a string depending on how it was saved)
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

  if (remindersLoading || treatmentsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center animate-pulse">
          <div className="space-y-2">
            <div className="h-3 w-24 bg-gray-200 rounded" />
            <div className="h-8 w-40 bg-gray-200 rounded" />
          </div>
          <div className="w-10 h-10 bg-gray-200 rounded-full" />
        </div>
        <div className="h-48 bg-gray-100 rounded-3xl animate-pulse" />
        <div className="space-y-4">
          <div className="h-6 w-32 bg-gray-200 rounded" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
            <div className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-8 space-y-8 pb-24 pt-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest">{today}</h2>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Hi, {user?.displayName?.split(' ')[0] || 'Alex'} 👋</h1>
        </div>
        <button 
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden active:scale-95 transition-transform"
        >
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="bg-primary w-full h-full flex items-center justify-center text-white font-bold text-lg">
              {user?.displayName?.[0] || 'A'}
            </div>
          )}
        </button>

        {isProfileOpen && (
          <ProfileDropdown onClose={() => setIsProfileOpen(false)} />
        )}
      </div>

      {/* Hero Card */}
      {activeReminder ? (
        <div className={cn(
          "rounded-3xl p-6 text-white shadow-lg relative overflow-hidden transition-all",
          activeReminder.status === REMINDER_STATUS.IGNORED 
            ? "bg-gray-400 shadow-gray-100" 
            : "bg-primary shadow-purple-200"
        )}>
          <div className="mb-4 flex items-center justify-between">
            <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              {activeReminder.status === REMINDER_STATUS.IGNORED 
                ? 'Missed Task' 
                : activeReminder.ref_type === REF_TYPE.WELLNESS_SESSION 
                  ? 'Next Session' 
                  : 'Next Dose'}
            </span>
            <span className="text-sm font-bold opacity-90">{getTimeString(activeReminder.scheduled_at)}</span>
          </div>
          <h3 className="text-2xl font-bold truncate pr-4">
            {activeReminder.status === REMINDER_STATUS.IGNORED && 'Missed — '}
            {activeReminder.drug_name || 'Medication'}
          </h3>
          <p className="text-white/80 text-xs mt-1">For: {activeReminder.patient_name || 'Myself'}</p>
          <p className="text-white/80 text-sm mt-1 mb-6">{activeReminder.instruction || 'Take as scheduled'}</p>
          
          <div className="space-y-3">
            <button 
              onClick={() => handleLogAsTaken(activeReminder)}
              className={cn(
                "w-full font-bold py-4 rounded-2xl shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2",
                activeReminder.status === REMINDER_STATUS.IGNORED 
                  ? "bg-white text-gray-900" 
                  : "bg-white text-primary"
              )}
            >
              {activeReminder.status === REMINDER_STATUS.IGNORED ? 'Mark as Taken' : 'Log as Taken'}
            </button>
            
            {activeReminder.status !== REMINDER_STATUS.IGNORED && (
              <div className="flex gap-2">
                {(!activeReminder.snoozed_count || activeReminder.snoozed_count === 0) && (
                  <button 
                    onClick={() => handleSnooze(activeReminder)}
                    className="flex-1 bg-white/20 text-white font-bold py-3 rounded-xl text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Clock size={16} />
                    Snooze 15m
                  </button>
                )}
                <button 
                  onClick={() => handleSkip(activeReminder)}
                  className="flex-1 bg-white/10 text-white/80 font-bold py-3 rounded-xl text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <FastForward size={16} />
                  Skip
                </button>
              </div>
            )}
          </div>
        </div>
      ) : nextReminderTime ? (
        <div className="bg-gray-50 border border-gray-100 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center text-gray-400 mb-4">
            <Clock size={24} />
          </div>
          <h3 className="text-gray-900 font-bold">Up Next</h3>
          <p className="text-gray-500 text-sm mt-1">
            Next reminder at <span className="font-bold text-gray-900">{getTimeString(nextReminderTime)}</span>
          </p>
        </div>
      ) : (
        <div className="bg-primary rounded-3xl p-6 text-white text-center">
          <CheckCircle2 className="mx-auto mb-3 opacity-50" size={40} />
          <h3 className="text-lg font-bold">You're all caught up!</h3>
          <p className="text-white/80 text-sm mt-1">No pending reminders for today.</p>
        </div>
      )}

      {/* Routine Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-gray-900 font-bold sm:text-lg text-sm uppercase tracking-tight">Today's Routine</h4>
          <Link to="/treatments" className="text-primary text-sm font-semibold">View All</Link>
        </div>
        
        {activeReminders.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {activeReminders.map((reminder) => (
              <div 
                key={reminder.id}
                className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col relative"
              >
                {/* Status Dot */}
                <div className={cn(
                  "absolute top-3 right-3 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm",
                  reminder.status === REMINDER_STATUS.TAKEN ? "bg-success" : 
                  reminder.status === REMINDER_STATUS.PENDING ? "bg-amber-400" :
                  "bg-gray-300" // SNOOZED, SKIPPED, IGNORED
                )} />

                <div className={cn(
                  "w-10 h-10 flex items-center justify-center rounded-xl mb-3",
                  reminder.status === REMINDER_STATUS.TAKEN ? "bg-green-100 text-success" : 
                  reminder.status === REMINDER_STATUS.IGNORED ? "bg-red-50 text-red-300" :
                  "bg-amber-100 text-warning"
                )}>
                  {reminder.ref_type === REF_TYPE.WELLNESS_SESSION ? <Sparkles size={20} /> : <PillIcon size={20} />}
                </div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                  {reminder.ref_type === REF_TYPE.MEDICATION_ITEM ? 'MEDICATION' : 'WELLNESS'}
                </span>
                <p className={cn(
                  "font-bold truncate",
                  reminder.status === REMINDER_STATUS.IGNORED ? "text-gray-400" : "text-gray-900"
                )}>{reminder.drug_name || 'Treatment'}</p>
                <p className="text-[10px] text-gray-400 font-medium">For: {reminder.patient_name || 'Myself'}</p>
                <p className="text-[10px] text-gray-500 mt-1 font-medium">{getTimeString(reminder.scheduled_at)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-6 text-center">
            <p className="text-gray-400 text-xs italic">No reminders scheduled for today</p>
          </div>
        )}
      </div>

      {/* Active Treatments Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-gray-900 font-bold sm:text-lg text-sm uppercase tracking-tight">Active Treatments</h4>
        </div>
        {treatments.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {treatments.map((treatment) => (
              <Link 
                key={treatment.id} 
                to={`/treatments/${treatment.id}`}
                className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-50 flex items-center justify-center rounded-xl text-primary">
                    <PillIcon size={24} />
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-900 leading-tight">{treatment.name}</h5>
                    <p className="text-[10px] text-gray-400 font-medium h-3">For: {treatment.patient_name || 'Myself'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] bg-purple-100 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">
                        {treatment.type}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {calculateProgress(treatment)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-success rounded-full" />
                  <span className="text-[10px] font-bold text-success uppercase">Active</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Link 
            to="/treatments" 
            className="flex flex-col items-center justify-center p-8 bg-gray-50 border border-dashed border-gray-200 rounded-3xl group transition-colors hover:bg-gray-100"
          >
            <PlusCircle className="text-gray-300 group-hover:text-primary transition-colors mb-2" size={32} />
            <p className="text-gray-400 text-sm font-medium">Start your first treatment</p>
          </Link>
        )}
      </div>

      {/* Check-in Bottom Sheet */}
      {isCheckInOpen && selectedReminder && (
        <CheckInBottomSheet 
          reminder={selectedReminder}
          onClose={() => {
            setIsCheckInOpen(false);
            setSelectedReminder(null);
          }}
          onSuccess={() => {
            // No-op, real-time listener will update
          }}
        />
      )}
    </div>
  );
}
