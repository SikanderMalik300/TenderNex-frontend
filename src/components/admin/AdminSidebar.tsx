'use client';

import { Users, FileText, Shield, ChevronRight, Database, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

interface AdminSidebarProps {
  onNavigate?: () => void;
}

export default function AdminSidebar({ onNavigate }: AdminSidebarProps) {
  const pathname = usePathname();
  const { admin, isLoading } = useAdminAuth();

  // Base navigation items available to all admins
  const baseNavItems = [
  {
    name: 'Users',
    href: '/admin/users',
    icon: Users,
    description: 'Manage users',
  },
  {
    name: 'Tenders',
    href: '/admin/tenders',
    icon: FileText,
    description: 'Manage tenders',
  },
  {
    name: 'Sources',
    href: '/admin/sources',
    icon: Database,
    description: 'Manage sources',
  },
  {
    name: 'Subscriptions',
    href: '/admin/subscriptions',
    icon: CreditCard,
    description: 'View subscriptions',
  },
];
  // Super admin only item
  const superAdminItem = {
    name: 'Admins',
    href: '/admin/admins',
    icon: Shield,
    description: 'Manage admin users',
  };

  // Don't filter during loading - show all items
  const navItems = !admin || isLoading
    ? baseNavItems
    : admin.role === 'super_admin' 
        ? [...baseNavItems, superAdminItem] 
        : baseNavItems;

  return (
    <aside className="w-64 bg-gradient-to-b from-purple-50 to-indigo-50 border-r border-purple-200 h-full overflow-y-auto">
      <nav className="p-3">
        <div className="mb-2 px-3">
          <p className="text-xs font-semibold text-purple-900 uppercase tracking-wider">Admin Panel</p>
        </div>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            // Disable Admins link if still loading or not super admin
            const isDisabled = item.href === '/admin/admins' && !isLoading && admin?.role !== 'super_admin';
            
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  onClick={(e) => {
                    if (isDisabled) {
                      e.preventDefault();
                      return;
                    }
                    onNavigate?.();
                  }}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-md'
                      : isDisabled
                      ? 'text-purple-400 cursor-not-allowed opacity-50'
                      : 'text-purple-900 hover:bg-purple-100'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                    isActive 
                      ? 'bg-purple-700 shadow-sm' 
                      : isDisabled
                      ? 'bg-purple-200'
                      : 'bg-purple-200 group-hover:bg-purple-300'
                  }`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : isDisabled ? 'text-purple-400' : 'text-purple-700'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${isActive ? 'text-white' : isDisabled ? 'text-purple-400' : 'text-purple-900'}`}>
                      {item.name}
                    </p>
                    <p className={`text-xs truncate ${isActive ? 'text-purple-200' : isDisabled ? 'text-purple-400' : 'text-purple-600'}`}>
                      {item.description}
                    </p>
                  </div>
                  {isActive && (
                    <ChevronRight className="w-4 h-4 text-white" />
                  )}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"></div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}