import {
  ADMIN_EMAIL,
  isValidInstitutionalEmail,
  normalizeEmail,
} from '../data/seedData';
import type { AuthSession, PortalUser } from '../types/portal';

/**
 * ============================================================================
 * SERVICIO DE AUTENTICACIÓN — UIDE PORTAL BI
 * Preparado para integración con Microsoft Entra ID (@azure/msal-browser)
 * ============================================================================
 *
 * Variables de entorno listas para producción (definidas en .env.example):
 *  - VITE_MSAL_CLIENT_ID    : ID de aplicación (cliente) registrado en Entra ID
 *  - VITE_MSAL_TENANT_ID    : ID de directorio (inquilino) de la UIDE
 *  - VITE_MSAL_REDIRECT_URI : URL de redirección configurada en Azure Portal
 *
 * Pasos para activar Microsoft Entra ID en producción:
 *  1. Instalar dependencia oficial: `npm install @azure/msal-browser`
 *  2. Configurar VITE_MSAL_CLIENT_ID y VITE_MSAL_TENANT_ID en el entorno.
 *  3. Descomentar la instancia PublicClientApplication con msalConfig y
 *     reemplazar la rama `prototype` en signInWithMicrosoft() por:
 *     `const result = await msalInstance.loginPopup(loginRequest);`
 *     extrayendo `result.account.username` y `result.account.name`.
 */

export const MSAL_CONFIG = {
  auth: {
    clientId: import.meta.env.VITE_MSAL_CLIENT_ID || '',
    authority: import.meta.env.VITE_MSAL_TENANT_ID
      ? `https://login.microsoftonline.com/${import.meta.env.VITE_MSAL_TENANT_ID}`
      : 'https://login.microsoftonline.com/common',
    redirectUri:
      import.meta.env.VITE_MSAL_REDIRECT_URI ||
      (typeof window !== 'undefined' ? window.location.origin : ''),
  },
  cache: {
    cacheLocation: 'localStorage' as const,
    storeAuthStateInCookie: false,
  },
};

export const MSAL_LOGIN_REQUEST = {
  scopes: ['User.Read', 'openid', 'profile', 'email'],
};

export const isMsalConfigured = Boolean(
  MSAL_CONFIG.auth.clientId && import.meta.env.VITE_MSAL_TENANT_ID
);

const SESSION_STORAGE_KEY = 'uide_bi_portal_session_v1';

export interface DemoAccountProfile {
  email: string;
  label: string;
  badge: string;
  description: string;
}

export const DEMO_PROFILES: DemoAccountProfile[] = [
  {
    email: ADMIN_EMAIL,
    label: 'Super Admin / Jefe BI',
    badge: 'Acceso Total',
    description: 'Visualiza todos los tableros y gestiona el Panel de Administrador.',
  },
  {
    email: 'decano.salud@uide.edu.ec',
    label: 'Usuario Mixto (Decano)',
    badge: 'Medicina y Finanzas',
    description: 'Acceso filtrado únicamente a sus facultades asignadas.',
  },
  {
    email: 'nuevo.usuario@uide.edu.ec',
    label: 'Usuario sin permisos',
    badge: 'Sin acceso',
    description: 'Demuestra la pantalla institucional de solicitud de permisos.',
  },
];

function deriveDisplayNameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? 'Usuario UIDE';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');
}

export const authService = {
  /**
   * Inicia sesión con correo institucional (@uide.edu.ec).
   * En modo prototipo (activo por defecto) simula la respuesta de Entra ID
   * para permitir pruebas en vivo con cualquier perfil.
   */
  async signInWithMicrosoft(
    rawEmail: string,
    registeredUsers: PortalUser[]
  ): Promise<AuthSession> {
    const email = normalizeEmail(rawEmail);
    if (!isValidInstitutionalEmail(email)) {
      throw new Error('Solo se permiten correos institucionales de la UIDE.');
    }

    // Simula latencia breve de verificación de sesión corporativa
    await new Promise((resolve) => setTimeout(resolve, 260));

    const matchedUser = registeredUsers.find(
      (u) => normalizeEmail(u.email) === email
    );

    const session: AuthSession = {
      email,
      displayName: matchedUser?.name || deriveDisplayNameFromEmail(email),
      provider: isMsalConfigured ? 'microsoft-entra-id' : 'prototype',
      signedInAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignora restricciones de almacenamiento privado
    }

    return session;
  },

  /**
   * Recupera la sesión persistida en localStorage si existe.
   */
  getStoredSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed || typeof parsed.email !== 'string') return null;
      return parsed;
    } catch {
      return null;
    }
  },

  /**
   * Cierra la sesión actual. Con MSAL en producción invocaría `logoutPopup()`.
   */
  async signOut(): Promise<void> {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignora restricciones de almacenamiento
    }
  },
};
