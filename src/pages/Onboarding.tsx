/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Pill, Calendar } from 'lucide-react';
import { signInWithGoogle } from '@/src/services/authService';
import { createUser } from '@/src/services/userService';

export default function Onboarding() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleStart = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      await createUser(user);
      localStorage.setItem('curely_onboarded', 'true');
      navigate('/');
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 animate-in fade-in duration-500 overflow-y-auto">
      <div className="bg-white w-full max-w-[480px] rounded-[32px] sm:rounded-[48px] shadow-xl shadow-gray-200/50 p-8 sm:p-12 text-center space-y-10">
        {/* Top Section - Brand */}
        <div>
          <h1 className="text-4xl font-extrabold text-primary mb-1 tracking-tight">Curely</h1>
          <p className="text-gray-400 text-sm font-medium tracking-wide uppercase">Your personal treatment companion</p>
        </div>
        
        {/* Center Section - Illustration */}
        <div className="flex justify-center py-4">
          <div className="relative w-48 h-48 flex items-center justify-center">
            <div className="absolute inset-0 bg-purple-50 rounded-full scale-110 opacity-50" />
            <div className="relative z-10 bg-white p-6 rounded-3xl shadow-xl shadow-purple-100/50 rotate-3 translate-x-2">
              <Calendar size={64} className="text-primary" strokeWidth={1.5} />
            </div>
            <div className="absolute z-20 top-1/2 left-0 -translate-y-1/2 -rotate-12 bg-white p-4 rounded-2xl shadow-lg border border-purple-50">
              <Pill size={48} className="text-success" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* Bottom Section - Content */}
        <div className="space-y-8">
          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
              Stay on track with your treatment
            </h2>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed max-w-[280px] mx-auto italic">
              Get reminders, log your progress, and feel better — one day at a time.
            </p>
          </div>

          {error && (
            <p className="text-red-500 text-xs animate-in slide-in-from-top-1">{error}</p>
          )}

          <button
            onClick={handleStart}
            disabled={isLoading}
            className="w-full bg-primary text-white font-bold py-4 rounded-full shadow-lg shadow-purple-100 flex items-center justify-center gap-3 transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-70 disabled:active:scale-100"
            id="btn-google-signin"
          >
            {isLoading ? (
              <Loader2 className="animate-spin text-white" size={20} />
            ) : (
              <>
                <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.07-3.71 1.07-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.11c-.22-.67-.35-1.39-.35-2.11s.13-1.44.35-2.11V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.83z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z"
                  />
                </svg>
                Continue with Google
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
