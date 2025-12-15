'use client';

import React, { useState } from 'react';
import { LogOut, Menu, X, Shield } from 'lucide-react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface AdminHeaderProps {
  onMenuClick?: () => void;
  sidebarOpen?: boolean;
}

export function AdminHeader({ onMenuClick, sidebarOpen }: AdminHeaderProps) {
  const { admin, logout } = useAdminAuth();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/admin/login');
  };

  if (!admin) return null;

  return (
    <header className="bg-gradient-to-r from-purple-900 to-indigo-900 border-b border-purple-800 fixed top-0 left-0 right-0 z-50 shadow-lg">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Left Side */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu Button */}
          <button
            onClick={onMenuClick}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-lg hover:bg-purple-800/50 transition-colors"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Menu className="w-5 h-5 text-white" />
            )}
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2">
            <Image
              src="/logo-transparent.png"
              alt="TenderNex Admin"
              width={140}
              height={32}
              className="h-7 w-auto brightness-0 invert"
              priority
            />
            <span className="hidden sm:inline-block px-2 py-0.5 bg-purple-700 text-purple-100 text-[10px] font-bold rounded uppercase">
              Admin
            </span>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 hover:bg-purple-800/50 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-purple-700 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-purple-100" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-semibold text-white truncate max-w-[150px]">
                  {admin.name}
                </p>
                <p className="text-xs text-purple-300 capitalize">{admin.role.replace('_', ' ')}</p>
              </div>
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-20">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate">{admin.name}</p>
                    <p className="text-xs text-gray-500 truncate">{admin.email}</p>
                    <p className="text-xs text-purple-600 mt-1 capitalize font-medium">
                      {admin.role.replace('_', ' ')}
                    </p>
                  </div>
                  
                  <div className="border-t border-gray-100 my-1"></div>
                  
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}