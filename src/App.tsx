/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './services/firebase';
import { expirePastReminders } from './services/reminderService';
import { cn } from './lib/utils';
import BottomNav from './components/BottomNav';
import Dashboard from './pages/Dashboard';
import Treatments from './pages/Treatments';
import History from './pages/History';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import AddTreatment from './pages/AddTreatment';
import AddMedication from './pages/AddMedication';
import AddWellness from './pages/AddWellness';
import TreatmentDetail from './pages/TreatmentDetail';

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsInitializing(false);
      
      if (currentUser) {
        expirePastReminders(currentUser.uid).catch(console.error);
      }
    });
    return () => unsubscribe();
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isAuthenticated = !!user;
  const isSpecialPage = location.pathname === '/onboarding' || location.pathname.startsWith('/treatments/add');
  const showNav = isAuthenticated && !isSpecialPage;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center sm:justify-center">
      {/* Responsive Container */}
      <main 
        id="app-container"
        className="w-full max-w-lg sm:max-w-2xl md:max-w-3xl h-[100dvh] sm:h-[calc(100vh-64px)] bg-white shadow-2xl flex flex-col relative overflow-hidden sm:my-8 sm:rounded-[40px] sm:border sm:border-gray-200"
      >
        <div className={cn("flex-1 overflow-y-auto no-scrollbar", showNav && "pb-24")}>
          <Routes>
            <Route 
              path="/" 
              element={isAuthenticated ? <Dashboard /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/onboarding" 
              element={isAuthenticated ? <Navigate to="/" replace /> : <Onboarding />} 
            />
            <Route 
              path="/treatments" 
              element={isAuthenticated ? <Treatments /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/treatments/add" 
              element={isAuthenticated ? <AddTreatment /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/treatments/add/medication" 
              element={isAuthenticated ? <AddMedication /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/treatments/add/wellness" 
              element={isAuthenticated ? <AddWellness /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/treatments/:treatmentId" 
              element={isAuthenticated ? <TreatmentDetail /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/history" 
              element={isAuthenticated ? <History /> : <Navigate to="/onboarding" replace />} 
            />
            <Route 
              path="/settings" 
              element={isAuthenticated ? <Settings /> : <Navigate to="/onboarding" replace />} 
            />
          </Routes>
        </div>

        {showNav && <BottomNav />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
