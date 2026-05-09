/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Shield, Info, Bell, User, Loader2, Plus, Users } from 'lucide-react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { getUserPreferences, updateNotificationPreferences, NotificationPreferences } from '../services/userService';
import { usePatients } from '../hooks/usePatients';
import PatientBottomSheet from '../components/PatientBottomSheet';
import { RELATION } from '../constants/enums';
import { cn } from '../lib/utils';

export default function Settings() {
  const navigate = useNavigate();
  const user = auth.currentUser;
  
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    medication: true,
    wellness: true,
    feedback: true,
  });
  const [loading, setLoading] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const { patients, loading: patientsLoading } = usePatients();
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [isPatientSheetOpen, setIsPatientSheetOpen] = useState(false);

  const RELATION_COLORS: Record<string, string> = {
    [RELATION.MYSELF]: 'bg-purple-100 text-primary',
    [RELATION.SPOUSE]: 'bg-pink-100 text-pink-500',
    [RELATION.CHILD]: 'bg-blue-100 text-blue-500',
    [RELATION.PARENT]: 'bg-teal-100 text-teal-500',
    [RELATION.SIBLING]: 'bg-amber-100 text-amber-500',
    [RELATION.OTHER]: 'bg-gray-100 text-gray-500',
  };

  useEffect(() => {
    if (user) {
      getUserPreferences(user.uid).then(p => {
        if (p) setPrefs(p);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  const togglePref = async (key: keyof NotificationPreferences) => {
    if (!user) return;
    const newPrefs = { ...prefs, [key]: !prefs[key] };
    setPrefs(newPrefs);
    try {
      await updateNotificationPreferences(user.uid, newPrefs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      localStorage.clear();
      sessionStorage.clear();
      navigate('/onboarding');
    } catch (err) {
      console.error(err);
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
    <div className="bg-white min-h-screen pb-24">
      {/* Header */}
      <div className="px-4 sm:px-8 pt-10 pb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Settings</h1>
      </div>

      <div className="px-4 sm:px-8 space-y-10">
        {/* Profile Section */}
        <section>
          <div className="flex items-center gap-4 bg-gray-50 p-5 rounded-[32px] border border-gray-100 shadow-sm text-left">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-16 h-16 rounded-full border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-primary border-2 border-white shadow-sm">
                <User size={32} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-gray-900 truncate">{user?.displayName || 'Curely User'}</h2>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
        </section>
        
        {/* My Patients Section */}
        <section>
          <div className="flex items-center justify-between mb-4 ml-1">
            <div className="flex items-center gap-2">
              <Users size={14} className="text-primary" />
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">My Patients</span>
            </div>
            <button 
              onClick={() => {
                setSelectedPatient(null);
                setIsPatientSheetOpen(true);
              }}
              className="text-primary text-[10px] font-extrabold uppercase tracking-widest"
            >
              + Add Patient
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {patients.length > 0 ? (
              patients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => {
                    setSelectedPatient(patient);
                    setIsPatientSheetOpen(true);
                  }}
                  className="w-full flex items-center gap-4 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-[0.98] transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg">
                    {patient.name.charAt(0)}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className="font-bold text-gray-900 truncate">{patient.name}</h4>
                      <span className={cn(
                        "text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-tighter",
                        RELATION_COLORS[patient.relation] || 'bg-gray-100 text-gray-500'
                      )}>
                        {patient.relation}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-medium">Born: {patient.dob}</p>
                  </div>
                  <ChevronRight className="text-gray-200" size={18} />
                </button>
              ))
            ) : (
              <div className="bg-gray-50 border border-dashed border-gray-200 rounded-3xl p-6 text-center">
                <p className="text-xs text-gray-400 italic">No patients added yet.</p>
              </div>
            )}
          </div>
        </section>

        {/* Notifications Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 ml-1">
            <Bell size={14} className="text-primary" />
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Notifications</span>
          </div>
          <div className="space-y-4">
            <ToggleRow 
              label="Medication reminders" 
              description="Get notified when it's time to take your medication"
              checked={prefs.medication}
              onToggle={() => togglePref('medication')}
            />
            <ToggleRow 
              label="Wellness session reminders" 
              description="Get reminded before your upcoming sessions"
              checked={prefs.wellness}
              onToggle={() => togglePref('wellness')}
            />
            <ToggleRow 
              label="Feedback reminders" 
              description="Get a nudge to log how you're feeling"
              checked={prefs.feedback}
              onToggle={() => togglePref('feedback')}
            />
          </div>
        </section>

        {/* App Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 ml-1">
            <Shield size={14} className="text-primary" />
            <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">App</span>
          </div>
          <div className="bg-gray-50 rounded-[32px] overflow-hidden border border-gray-100 shadow-inner">
            <SettingsRow label="About Curely" icon={<Info size={18} />} onClick={() => setShowAbout(true)} />
            <SettingsRow label="Privacy Policy" icon={<Shield size={18} />} />
            <SettingsRow label="Terms of Service" icon={<Shield size={18} />} />
          </div>
        </section>

        {/* Account Section */}
        <section className="pt-4">
          <button 
            onClick={() => setShowSignOutConfirm(true)}
            className="w-full py-4 border-2 border-red-100 text-red-500 font-bold rounded-2xl active:bg-red-50 transition-colors flex items-center justify-center gap-2"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </section>
      </div>

      {/* About Bottom Sheet */}
      {showAbout && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-end justify-center animate-in fade-in duration-300">
          <div 
            className="absolute inset-0" 
            onClick={() => setShowAbout(false)}
          />
          <div className="relative bg-white w-full sm:max-w-[480px] sm:mb-8 rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-10" />
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-50 rounded-3xl flex items-center justify-center text-primary mx-auto mb-6 shadow-sm">
                <Shield size={40} />
              </div>
              <h3 className="text-2xl font-extrabold text-gray-900 mb-2">Curely</h3>
              <p className="text-gray-500 text-sm mb-10 italic">Your personal treatment companion</p>
              
              <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 text-left space-y-3 mb-10">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400 font-bold uppercase">Version</span>
                  <span className="text-xs text-gray-900 font-bold">1.0.2 (Build 42)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400 font-bold uppercase">Build Environment</span>
                  <span className="text-xs text-gray-900 font-bold">AI Studio Preview</span>
                </div>
              </div>

              <button 
                onClick={() => setShowAbout(false)}
                className="w-full bg-gray-900 text-white font-bold py-4 rounded-full"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Confirm */}
      {showSignOutConfirm && (
        <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[320px] rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Sign Out?</h3>
            <p className="text-gray-500 text-sm mb-8">
              Are you sure you want to sign out? You'll need to sign back in with your Google account to access your treatments.
            </p>
            <div className="space-y-3">
              <button 
                onClick={handleSignOut}
                className="w-full bg-red-500 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-red-100 active:scale-95 transition-transform"
              >
                Yes, Sign Out
              </button>
              <button 
                onClick={() => setShowSignOutConfirm(false)}
                className="w-full bg-gray-100 text-gray-900 font-bold py-3.5 rounded-2xl active:scale-95 transition-transform"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Bottom Sheet */}
      {isPatientSheetOpen && (
        <PatientBottomSheet 
          patient={selectedPatient}
          onClose={() => {
            setIsPatientSheetOpen(false);
            setSelectedPatient(null);
          }}
        />
      )}
    </div>
  );
}

function ToggleRow({ label, description, checked, onToggle }: { label: string; description: string; checked: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="flex-1 text-left">
        <h4 className="text-sm font-bold text-gray-900">{label}</h4>
        <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{description}</p>
      </div>
      <button 
        onClick={onToggle}
        className={cn(
          "w-12 h-6 rounded-full relative transition-colors duration-300 shrink-0",
          checked ? "bg-primary" : "bg-gray-200"
        )}
      >
        <div className={cn(
          "absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm",
          checked ? "translate-x-6" : "translate-x-0"
        )} />
      </button>
    </div>
  );
}

function SettingsRow({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-5 hover:bg-gray-100/50 active:bg-gray-100 transition-colors group"
    >
      <div className="flex items-center gap-4">
        <div className="text-gray-300 group-hover:text-primary transition-colors">
          {icon}
        </div>
        <span className="text-sm font-bold text-gray-700">{label}</span>
      </div>
      <ChevronRight className="text-gray-200 group-hover:text-gray-400 transition-colors" size={20} />
    </button>
  );
}
