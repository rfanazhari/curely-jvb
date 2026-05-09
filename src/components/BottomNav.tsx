/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Home, Pill, Clock, Settings as SettingsIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/src/lib/utils';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/treatments', label: 'Treatments', icon: Pill },
  { path: '/history', label: 'History', icon: Clock },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="absolute bottom-0 w-full bg-white border-t border-gray-100 px-6 sm:px-10 pt-4 pb-8 flex justify-between items-center z-50">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        const Icon = item.icon;

        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive ? "text-primary font-bold" : "text-gray-400"
            )}
            id={`nav-item-${item.label.toLowerCase()}`}
          >
            <Icon 
              size={24} 
              strokeWidth={isActive ? 2.5 : 2} 
              className="transition-all"
            />
            <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
