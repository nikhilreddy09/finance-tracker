import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Sun, Moon, Monitor, Plus, Menu, LogOut } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import client from '@/api/client';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useUiStore } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const ThemeButton = () => {
  const { theme, setTheme } = useThemeStore();
  const icons = { light: Sun, dark: Moon, system: Monitor };
  const next = { light: 'dark', dark: 'system', system: 'light' };
  const Icon = icons[theme];
  return (
    <button
      onClick={() => setTheme(next[theme])}
      className="p-2 rounded-md text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
};

export const Topbar = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toggleMobileSidebar } = useUiStore();
  const { user, clearUser } = useAuthStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    await authApi.logout().catch(() => {});
    clearUser();
    qc.clear();
    navigate('/login');
  };

  const { data: notifications } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: () => client.get('/notifications?unread=true&limit=1').then((r) => r.data),
    refetchInterval: 60_000,
  });

  const unreadCount = notifications?.meta?.total ?? 0;

  return (
    <header className="h-14 md:h-16 px-4 md:px-6 flex items-center justify-between border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-950 sticky top-0 z-30 flex-shrink-0">
      <div className="flex items-center gap-2">
        {/* Hamburger — mobile only */}
        <button
          onClick={toggleMobileSidebar}
          className="md:hidden p-2 rounded-md text-surface-500 hover:text-surface-900 dark:hover:text-surface-50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search */}
        {searchOpen ? (
          <div className="flex items-center gap-2 bg-surface-100 dark:bg-surface-800 rounded-md px-3 py-1.5">
            <Search className="h-4 w-4 text-surface-400 flex-shrink-0" />
            <input
              autoFocus
              type="text"
              placeholder="Search..."
              className="w-40 sm:w-64 text-sm bg-transparent border-none outline-none text-surface-900 dark:text-surface-50 placeholder:text-surface-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                  setSearchOpen(false);
                  setSearchQuery('');
                }
                if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); }
              }}
              onBlur={() => { if (!searchQuery) setSearchOpen(false); }}
            />
          </div>
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:block text-surface-400">Search...</span>
            <kbd className="hidden lg:block text-xs bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded font-mono text-surface-400">⌘K</kbd>
          </button>
        )}
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/transactions?add=true')}
          icon={<Plus className="h-3.5 w-3.5" />}
          className="hidden sm:inline-flex"
        >
          Add Transaction
        </Button>
        {/* Mobile: icon only */}
        <button
          onClick={() => navigate('/transactions?add=true')}
          className="sm:hidden p-2 rounded-md bg-brand-600 text-white hover:bg-brand-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>

        <ThemeButton />

        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-md text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-surface-200 dark:border-surface-800">
            <span className="hidden sm:block text-sm text-surface-600 dark:text-surface-400 max-w-[120px] truncate">{user.name}</span>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-md text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
