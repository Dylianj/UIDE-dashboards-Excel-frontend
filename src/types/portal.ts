export type DashboardTool = 'Power BI' | 'Excel';

export interface DashboardItem {
  id: string;
  title: string;
  description: string;
  category: string;
  tool: DashboardTool;
  url: string;
  downloadUrl?: string;
  /** Fecha en formato ISO YYYY-MM-DD para edición y ordenamiento preciso */
  updatedAt: string;
}

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  roleLabel?: string;
  isAdmin: boolean;
  /** Permisos por Facultad / Área */
  allowedCategories: string[];
  /** Permisos granulares a dashboards individuales específicos */
  allowedDashboardIds: string[];
}

export interface RecentViewEntry {
  dashboardId: string;
  viewedAt: string;
}

export interface UserActivity {
  favoriteIds: string[];
  recentViews: RecentViewEntry[];
}

export type ActivityByEmail = Record<string, UserActivity>;

export interface AuthSession {
  email: string;
  displayName: string;
  provider: 'prototype' | 'microsoft-entra-id';
  signedInAt: string;
}

export type ThemeMode = 'light' | 'dark';

export type PortalSection = 'showcase' | 'admin';

export type ShowcaseCollection = 'all' | 'favorites' | 'recent';

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'default' | 'success' | 'warning';
}
