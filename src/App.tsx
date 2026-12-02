import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/admin/AdminPanel';
import { DashboardShowcase } from './components/DashboardShowcase';
import { LoginScreen } from './components/LoginScreen';
import { NoAccessScreen } from './components/NoAccessScreen';
import { ToastStack } from './components/ToastStack';
import { TopHeader } from './components/TopHeader';
import {
  getAccessibleDashboards,
  getAllCategories,
  normalizeEmail,
} from './data/seedData';
import { authService } from './services/authService';
import { storageService } from './services/storageService';
import type {
  ActivityByEmail,
  AuthSession,
  DashboardItem,
  PortalSection,
  PortalUser,
  ThemeMode,
  ToastNotice,
} from './types/portal';

function createUniqueId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => storageService.loadTheme());
  const [dashboards, setDashboards] = useState<DashboardItem[]>(() =>
    storageService.loadDashboards()
  );
  const [users, setUsers] = useState<PortalUser[]>(() =>
    storageService.loadUsers()
  );
  const [customCategories, setCustomCategories] = useState<string[]>(() =>
    storageService.loadCustomCategories()
  );
  const [activityByEmail, setActivityByEmail] = useState<ActivityByEmail>(() =>
    storageService.loadActivity()
  );
  const [session, setSession] = useState<AuthSession | null>(() =>
    authService.getStoredSession()
  );
  const [activeSection, setActiveSection] = useState<PortalSection>('showcase');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Sincronización de clase .dark en <html> y persistencia de tema
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.saveTheme(theme);
  }, [theme]);

  const notify = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'default') => {
      const id = createUniqueId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Resuelve el perfil actual desde la lista de usuarios; si no existe, es un usuario sin permisos
  const currentUser: PortalUser | null = useMemo(() => {
    if (!session) return null;
    const normalized = normalizeEmail(session.email);
    const registered = users.find((u) => normalizeEmail(u.email) === normalized);
    if (registered) return registered;
    return {
      id: `guest-${normalized}`,
      name: session.displayName,
      email: normalized,
      isAdmin: false,
      allowedCategories: [],
      allowedDashboardIds: [],
    };
  }, [session, users]);

  const allCategories = useMemo(
    () => getAllCategories(dashboards, customCategories),
    [dashboards, customCategories]
  );

  const accessibleDashboards = useMemo(
    () => getAccessibleDashboards(currentUser, dashboards),
    [currentUser, dashboards]
  );

  const currentUserActivity = useMemo(() => {
    if (!session) {
      return { favoriteIds: [], recentViews: [] };
    }
    return (
      activityByEmail[normalizeEmail(session.email)] ?? {
        favoriteIds: [],
        recentViews: [],
      }
    );
  }, [session, activityByEmail]);

  // Autenticación y cambio de cuenta
  const handleSignIn = useCallback(
    async (email: string) => {
      const nextSession = await authService.signInWithMicrosoft(email, users);
      setSession(nextSession);
      setActiveSection('showcase');
      setMobileSidebarOpen(false);
    },
    [users]
  );

  const handleSwitchAccount = useCallback(
    async (email: string) => {
      const nextSession = await authService.signInWithMicrosoft(email, users);
      setSession(nextSession);
      setActiveSection('showcase');
      setMobileSidebarOpen(false);
      notify(`Sesión cambiada a ${nextSession.email}.`, 'success');
    },
    [users, notify]
  );

  const handleSignOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
    setActiveSection('showcase');
    setMobileSidebarOpen(false);
  }, []);

  // Favoritos y Recientes por usuario
  const handleToggleFavorite = useCallback(
    (dashboardId: string) => {
      if (!session) return;
      const emailKey = normalizeEmail(session.email);
      setActivityByEmail((prev) => {
        const current = prev[emailKey] ?? { favoriteIds: [], recentViews: [] };
        const exists = current.favoriteIds.includes(dashboardId);
        const nextFavorites = exists
          ? current.favoriteIds.filter((id) => id !== dashboardId)
          : [dashboardId, ...current.favoriteIds];

        const next: ActivityByEmail = {
          ...prev,
          [emailKey]: {
            ...current,
            favoriteIds: nextFavorites,
          },
        };
        storageService.saveActivity(next);
        return next;
      });
    },
    [session]
  );

  const handleOpenDashboard = useCallback(
    (dashboard: DashboardItem) => {
      if (!session) return;
      const emailKey = normalizeEmail(session.email);
      setActivityByEmail((prev) => {
        const current = prev[emailKey] ?? { favoriteIds: [], recentViews: [] };
        const filtered = current.recentViews.filter(
          (entry) => entry.dashboardId !== dashboard.id
        );
        const nextRecent = [
          { dashboardId: dashboard.id, viewedAt: new Date().toISOString() },
          ...filtered,
        ].slice(0, 12);

        const next: ActivityByEmail = {
          ...prev,
          [emailKey]: {
            ...current,
            recentViews: nextRecent,
          },
        };
        storageService.saveActivity(next);
        return next;
      });
    },
    [session]
  );

  // CRUD Dashboards (Admin)
  const handleSaveDashboard = useCallback(
    (
      data: Omit<DashboardItem, 'id'>,
      editingId?: string,
      newCategoryName?: string
    ) => {
      if (newCategoryName) {
        setCustomCategories((prev) => {
          const exists = prev.some(
            (c) => c.toLowerCase() === newCategoryName.toLowerCase()
          );
          if (exists) return prev;
          const updated = [...prev, newCategoryName];
          storageService.saveCustomCategories(updated);
          return updated;
        });
      }

      setDashboards((prev) => {
        const updated = editingId
          ? prev.map((item) =>
              item.id === editingId ? { ...data, id: editingId } : item
            )
          : [{ ...data, id: createUniqueId('dash') }, ...prev];
        storageService.saveDashboards(updated);
        return updated;
      });

      notify(
        editingId
          ? `Dashboard «${data.title}» actualizado.`
          : `Dashboard «${data.title}» creado.`,
        'success'
      );
    },
    [notify]
  );

  const handleDeleteDashboard = useCallback(
    (dashboardId: string) => {
      setDashboards((prev) => {
        const updated = prev.filter((item) => item.id !== dashboardId);
        storageService.saveDashboards(updated);
        return updated;
      });

      // Limpia referencias en permisos granulares
      setUsers((prev) => {
        const updated = prev.map((u) => ({
          ...u,
          allowedDashboardIds: u.allowedDashboardIds.filter(
            (id) => id !== dashboardId
          ),
        }));
        storageService.saveUsers(updated);
        return updated;
      });

      // Limpia referencias en favoritos y recientes
      setActivityByEmail((prev) => {
        const next: ActivityByEmail = {};
        for (const [emailKey, record] of Object.entries(prev)) {
          next[emailKey] = {
            favoriteIds: record.favoriteIds.filter((id) => id !== dashboardId),
            recentViews: record.recentViews.filter(
              (entry) => entry.dashboardId !== dashboardId
            ),
          };
        }
        storageService.saveActivity(next);
        return next;
      });

      notify('Dashboard eliminado del catálogo.', 'default');
    },
    [notify]
  );

  // CRUD Usuarios y Permisos (Admin)
  const handleSaveUser = useCallback(
    (data: Omit<PortalUser, 'id'>, editingId?: string) => {
      setUsers((prev) => {
        const updated = editingId
          ? prev.map((u) => (u.id === editingId ? { ...data, id: editingId } : u))
          : [...prev, { ...data, id: createUniqueId('user') }];
        storageService.saveUsers(updated);
        return updated;
      });

      notify(
        editingId
          ? `Permisos actualizados para ${data.name}.`
          : `Usuario ${data.name} registrado.`,
        'success'
      );
    },
    [notify]
  );

  const handleDeleteUser = useCallback(
    (userId: string) => {
      setUsers((prev) => {
        const updated = prev.filter((u) => u.id !== userId);
        storageService.saveUsers(updated);
        return updated;
      });
      notify('Usuario eliminado de la lista de permisos.', 'default');
    },
    [notify]
  );

  // Restaurar datos de demostración
  const handleRestoreDemoData = useCallback(() => {
    const restored = storageService.restoreDemoData();
    setDashboards(restored.dashboards);
    setUsers(restored.users);
    setActivityByEmail(restored.activity);
    setCustomCategories(restored.customCategories);
    notify('Datos de demostración restaurados correctamente.', 'success');
  }, [notify]);

  // Pantalla de Inicio de Sesión cuando no hay sesión activa
  if (!session || !currentUser) {
    return (
      <>
        <LoginScreen
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onSignIn={handleSignIn}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const hasAnyAccess = currentUser.isAdmin || accessibleDashboards.length > 0;
  const effectiveSection: PortalSection =
    activeSection === 'admin' && currentUser.isAdmin ? 'admin' : 'showcase';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#090F1A] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-200">
      <TopHeader
        session={session}
        currentUser={currentUser}
        activeSection={effectiveSection}
        theme={theme}
        hasAnyAccess={hasAnyAccess}
        onToggleTheme={handleToggleTheme}
        onChangeSection={(next) => {
          setActiveSection(next);
          setMobileSidebarOpen(false);
        }}
        onSwitchAccount={handleSwitchAccount}
        onSignOut={handleSignOut}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      {effectiveSection === 'admin' ? (
        <AdminPanel
          currentUserEmail={session.email}
          dashboards={dashboards}
          users={users}
          categories={allCategories}
          onSaveDashboard={handleSaveDashboard}
          onDeleteDashboard={handleDeleteDashboard}
          onSaveUser={handleSaveUser}
          onDeleteUser={handleDeleteUser}
          onRestoreDemoData={handleRestoreDemoData}
        />
      ) : !hasAnyAccess ? (
        <NoAccessScreen userEmail={session.email} onNotify={notify} />
      ) : (
        <DashboardShowcase
          currentUser={currentUser}
          accessibleDashboards={accessibleDashboards}
          favoriteIds={currentUserActivity.favoriteIds}
          recentViews={currentUserActivity.recentViews}
          mobileSidebarOpen={mobileSidebarOpen}
          onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
          onToggleFavorite={handleToggleFavorite}
          onOpenDashboard={handleOpenDashboard}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
