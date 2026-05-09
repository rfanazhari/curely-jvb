/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useNavigate } from 'react-router-dom';
import { Pill, Sparkles, ChevronLeft } from 'lucide-react';

export default function AddTreatment() {
  const navigate = useNavigate();

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-6 flex items-center">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-900 active:scale-90 transition-transform"
        >
          <ChevronLeft size={24} />
        </button>
      </div>

      <div className="flex-1 px-4 sm:px-8 flex flex-col justify-center pb-20">
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">What type of treatment?</h1>
          <p className="text-gray-500 text-sm">Choose the category that fits your needs.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/treatments/add/medication')}
            className="w-full p-6 bg-purple-50 border-2 border-primary/10 rounded-[32px] flex items-center gap-6 text-left transition-all active:scale-[0.98] group"
          >
            <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200 group-hover:scale-110 transition-transform">
              <Pill size={32} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Medication</h3>
              <p className="text-gray-500 text-xs mt-1">Track prescriptions and drug schedules</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/treatments/add/wellness')}
            className="w-full p-6 bg-gray-50 border-2 border-transparent rounded-[32px] flex items-center gap-6 text-left transition-all active:scale-[0.98] group"
          >
            <div className="w-16 h-16 bg-white text-gray-400 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Sparkles size={32} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Wellness Session</h3>
              <p className="text-gray-500 text-xs mt-1">Track recurring therapy or clinic sessions</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
