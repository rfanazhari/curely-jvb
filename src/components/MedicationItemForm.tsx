/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Plus, Clock } from 'lucide-react';
import { MEAL_RELATION } from '../constants/enums';
import { cn } from '../lib/utils';

interface MedicationItemFormProps {
  item: any;
  index: number;
  updateItem: (index: number, field: string, value: any) => void;
  removeItem: (index: number) => void;
  showRemove: boolean;
}

const MedicationItemForm: React.FC<MedicationItemFormProps> = ({
  item,
  index,
  updateItem,
  removeItem,
  showRemove
}) => {
  return (
    <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 space-y-4 animate-in slide-in-from-bottom-2">
      <div className="flex justify-between items-center">
        <h4 className="font-bold text-gray-900 text-sm">Medication {index + 1}</h4>
        {showRemove && (
          <button 
            onClick={() => removeItem(index)}
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Drug Name</label>
          <input
            type="text"
            required
            value={item.drug_name}
            onChange={(e) => updateItem(index, 'drug_name', e.target.value)}
            placeholder="e.g. Lisinopril"
            className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Dosage</label>
            <input
              type="text"
              value={item.dosage}
              onChange={(e) => updateItem(index, 'dosage', e.target.value)}
              placeholder="e.g. 10mg"
              className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Duration (days)</label>
            <input
              type="number"
              min="1"
              value={item.duration_days}
              onChange={(e) => updateItem(index, 'duration_days', parseInt(e.target.value))}
              className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Type</label>
          <div className="flex bg-white p-1 rounded-2xl border border-gray-200">
            <button
              type="button"
              onClick={() => updateItem(index, 'consumption_type', 'SCHEDULED')}
              className={cn(
                "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                item.consumption_type === 'SCHEDULED' ? "bg-primary text-white shadow-sm" : "text-gray-400"
              )}
            >
              Scheduled
            </button>
            <button
              type="button"
              onClick={() => updateItem(index, 'consumption_type', 'AS_NEEDED')}
              className={cn(
                "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                item.consumption_type === 'AS_NEEDED' ? "bg-primary text-white shadow-sm" : "text-gray-400"
              )}
            >
              As Needed
            </button>
          </div>
        </div>

        {item.consumption_type === 'SCHEDULED' ? (
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Frequency</label>
              <div className="flex bg-white p-1 rounded-2xl border border-gray-200">
                {[1, 2, 3].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                        const newTimes = Array(f).fill('').map((_, i) => item.times[i] || '08:00');
                        updateItem(index, 'frequency_per_day', f);
                        updateItem(index, 'times', newTimes);
                    }}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                      item.frequency_per_day === f ? "bg-primary text-white shadow-sm" : "text-gray-400"
                    )}
                  >
                    {f}x per day
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {item.times.map((time: string, tIndex: number) => (
                <div key={tIndex} className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-gray-200">
                  <Clock size={16} className="text-gray-400" />
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => {
                      const newTimes = [...item.times];
                      newTimes[tIndex] = e.target.value;
                      updateItem(index, 'times', newTimes);
                    }}
                    className="flex-1 text-sm font-medium focus:outline-none"
                  />
                  <span className="text-[10px] font-bold text-gray-300 uppercase">Reminder {tIndex + 1}</span>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Meal Relation</label>
              <div className="flex bg-white p-1 rounded-2xl border border-gray-200">
                {['BEFORE', 'AFTER', 'ANYTIME'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateItem(index, 'meal_relation', m)}
                    className={cn(
                      "flex-1 py-2 text-[10px] font-bold rounded-xl transition-all uppercase",
                      item.meal_relation === m ? "bg-primary text-white shadow-sm" : "text-gray-400"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-2">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Condition Note (When to take)</label>
            <input
              type="text"
              value={item.condition_note}
              onChange={(e) => updateItem(index, 'condition_note', e.target.value)}
              placeholder="e.g. if fever, every 4 hours"
              className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicationItemForm;
