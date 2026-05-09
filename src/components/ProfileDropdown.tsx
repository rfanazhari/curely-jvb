import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Users, LogOut } from 'lucide-react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

interface ProfileDropdownProps {
  onClose: () => void;
}

export default function ProfileDropdown({ onClose }: ProfileDropdownProps) {
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = auth.currentUser;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleSignOut = async () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      try {
        onClose();
        await signOut(auth);
        localStorage.clear();
        sessionStorage.clear();
        navigate('/onboarding');
      } catch (error) {
        console.error('Error signing out:', error);
      }
    }
  };

  return (
    <div 
      ref={dropdownRef}
      className="absolute top-[60px] right-4 w-[220px] bg-white rounded-2xl shadow-xl border border-gray-100 z-50 animate-in fade-in zoom-in-95 duration-100 origin-top-right overflow-hidden"
    >
      {/* Profile Info */}
      <div className="p-4 flex items-center gap-3 border-b border-gray-50 bg-gray-50/50">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <span className="text-primary font-bold text-xs">
              {user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900 truncate">{user?.displayName || 'User'}</p>
          <p className="text-[10px] text-gray-400 truncate">{user?.email}</p>
        </div>
      </div>

      {/* Menu Items */}
      <div className="py-1">
        <button
          onClick={() => {
            navigate('/settings');
            onClose();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Settings size={18} className="text-gray-400" />
          <span className="font-medium">Settings</span>
        </button>
        <button
          onClick={() => {
            navigate('/settings');
            onClose();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Users size={18} className="text-gray-400" />
          <span className="font-medium">My Patients</span>
        </button>
      </div>

      {/* Sign Out */}
      <div className="border-t border-gray-50 py-1">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut size={18} />
          <span className="font-bold">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
