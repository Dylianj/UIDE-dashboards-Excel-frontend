import {
  INITIAL_ACTIVITY,
  INITIAL_DASHBOARDS,
  INITIAL_USERS,
} from '../data/seedData';
import type {
  ActivityByEmail,
  DashboardItem,
  PortalUser,
  ThemeMode,
} from '../types/portal';

const STORAGE_KEYS = {
  dashboards: 'uide_bi_dashboards_v1',
  users: 'uide_bi_users_v1',
  activity: 'uide_bi_activity_v1',
  theme: 'uide_bi_theme_v1',
  customCategories: 'uide_bi_custom_categories_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Manejo silencioso si el navegador limita localStorage
  }
}

export const storageService = {
  loadDashboards(): DashboardItem[] {
    const stored = readJson<DashboardItem[] | null>(STORAGE_KEYS.dashboards, null);
    if (!stored || !Array.isArray(stored)) {
      writeJson(STORAGE_KEYS.dashboards, INITIAL_DASHBOARDS);
      return INITIAL_DASHBOARDS;
    }
    return stored;
  },

  saveDashboards(dashboards: DashboardItem[]): void {
    writeJson(STORAGE_KEYS.dashboards, dashboards);
  },

  loadUsers(): PortalUser[] {
    const stored = readJson<PortalUser[] | null>(STORAGE_KEYS.users, null);
    if (!stored || !Array.isArray(stored)) {
      writeJson(STORAGE_KEYS.users, INITIAL_USERS);
      return INITIAL_USERS;
    }
    return stored;
  },

  saveUsers(users: PortalUser[]): void {
    writeJson(STORAGE_KEYS.users, users);
  },

  loadActivity(): ActivityByEmail {
    const stored = readJson<ActivityByEmail | null>(STORAGE_KEYS.activity, null);
    if (!stored || typeof stored !== 'object') {
      writeJson(STORAGE_KEYS.activity, INITIAL_ACTIVITY);
      return INITIAL_ACTIVITY;
    }
    return stored;
  },

  saveActivity(activity: ActivityByEmail): void {
    writeJson(STORAGE_KEYS.activity, activity);
  },

  loadCustomCategories(): string[] {
    return readJson<string[]>(STORAGE_KEYS.customCategories, []);
  },

  saveCustomCategories(categories: string[]): void {
    writeJson(STORAGE_KEYS.customCategories, categories);
  },

  loadTheme(): ThemeMode {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // fallback
    }
    return 'light';
  },

  saveTheme(theme: ThemeMode): void {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  },

  restoreDemoData(): {
    dashboards: DashboardItem[];
    users: PortalUser[];
    activity: ActivityByEmail;
    customCategories: string[];
  } {
    writeJson(STORAGE_KEYS.dashboards, INITIAL_DASHBOARDS);
    writeJson(STORAGE_KEYS.users, INITIAL_USERS);
    writeJson(STORAGE_KEYS.activity, INITIAL_ACTIVITY);
    writeJson(STORAGE_KEYS.customCategories, []);
    return {
      dashboards: INITIAL_DASHBOARDS,
      users: INITIAL_USERS,
      activity: INITIAL_ACTIVITY,
      customCategories: [],
    };
  },
};
