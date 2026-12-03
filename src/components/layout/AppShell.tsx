import React, { useEffect, useState } from 'react';
import { NotificationItem, RouteId } from '../../types';
import { CommandSearchModal } from './CommandSearchModal';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  currentRoute: RouteId;
  activeWorkspace: string;
  onNavigate: (route: RouteId) => void;
  children: React.ReactNode;
}

export function AppShell({
  currentRoute,
  activeWorkspace,
  onNavigate,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        setNotificationsOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleToggleNotifications = () => {
    setNotificationsOpen((prev) => !prev);
    setProfileMenuOpen(false);
  };

  const handleToggleProfileMenu = () => {
    setProfileMenuOpen((prev) => !prev);
    setNotificationsOpen(false);
  };

  return (
    <div className="app-shell">
      <Sidebar
        currentRoute={currentRoute}
        activeWorkspace={activeWorkspace}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigate={onNavigate}
        onOpenProfile={() => setProfileMenuOpen(true)}
      />

      <main className="sos-main">
        <TopBar
          activeWorkspace={activeWorkspace}
          notifications={notifications}
          notificationsOpen={notificationsOpen}
          profileMenuOpen={profileMenuOpen}
          onToggleMobileMenu={() => setMobileOpen((prev) => !prev)}
          onOpenSearch={() => {
            setSearchOpen(true);
            setNotificationsOpen(false);
            setProfileMenuOpen(false);
          }}
          onToggleNotifications={handleToggleNotifications}
          onCloseNotifications={() => setNotificationsOpen(false)}
          onMarkNotificationRead={(id) =>
            setNotifications((prev) =>
              prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
            )
          }
          onMarkAllNotificationsRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
          onClearNotifications={() => setNotifications([])}
          onToggleProfileMenu={handleToggleProfileMenu}
          onCloseProfileMenu={() => setProfileMenuOpen(false)}
          onNavigate={onNavigate}
        />

        <div>{children}</div>
      </main>

      <CommandSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
