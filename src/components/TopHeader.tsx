import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import { DEMO_PROFILES } from '../services/authService';
import type { AuthSession, PortalSection, PortalUser, ThemeMode } from '../types/portal';
import { UideLogo } from './UideLogo';

interface TopHeaderProps {
  session: AuthSession;
  currentUser: PortalUser;
  activeSection: PortalSection;
  theme: ThemeMode;
  hasAnyAccess: boolean;
  onToggleTheme: () => void;
  onChangeSection: (section: PortalSection) => void;
  onSwitchAccount: (email: string) => void;
  onSignOut: () => void;
  onOpenMobileSidebar?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  session,
  currentUser,
  activeSection,
  theme,
  hasAnyAccess,
  onToggleTheme,
  onChangeSection,
  onSwitchAccount,
  onSignOut,
  onOpenMobileSidebar,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    if (accountMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [accountMenuOpen]);

  const initials = (currentUser.name || session.displayName)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0C1322]/95 backdrop-blur-sm border-b border-[#E2E8F0] dark:border-[#1E293B] transition-colors duration-200">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Zona 1: Menú móvil + Imagotipo adaptable UIDE */}
        <div className="flex items-center gap-3 min-w-0">
          {hasAnyAccess && activeSection === 'showcase' && onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] hover:border-[#CBD5E1] dark:hover:border-[#334155] transition-colors cursor-pointer"
              aria-label="Abrir menú de facultades"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => hasAnyAccess && onChangeSection('showcase')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#910048] dark:focus-visible:ring-[#EAAA00] rounded-md py-1 cursor-pointer"
            title="Ir a la Vitrina de Dashboards"
          >
            <UideLogo size="sm" compact={false} className="hidden sm:inline-flex" />
            <UideLogo size="sm" compact={true} className="sm:hidden" />
          </button>
        </div>

        {/* Zona 2: Acciones principales (Admin, Tema Claro/Oscuro, Cuenta) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {currentUser.isAdmin && (
            <button
              type="button"
              onClick={() =>
                onChangeSection(activeSection === 'admin' ? 'showcase' : 'admin')
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#910048] dark:focus-visible:ring-offset-[#090F1A] ${
                activeSection === 'admin'
                  ? 'bg-[#002d72] text-white hover:bg-[#002257] shadow-sm'
                  : 'bg-[#910048] text-white hover:bg-[#75003A] shadow-sm hover:-translate-y-0.5'
              }`}
            >
              {activeSection === 'admin' ? (
                <>
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span>Volver a Vitrina</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Panel Admin</span>
                </>
              )}
            </button>
          )}

          {/* Interruptor Modo Claro / Modo Oscuro */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 h-10 px-3 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#111A2B] text-[#334155] dark:text-[#E2E8F0] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] hover:border-[#910048]/40 dark:hover:border-[#EAAA00]/50 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#910048] dark:focus-visible:ring-[#EAAA00]"
            aria-label={
              theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
            }
            title={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-[#002d72]" />
                <span className="hidden md:inline">Modo oscuro</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-[#EAAA00]" />
                <span className="hidden md:inline">Modo claro</span>
              </>
            )}
          </button>

          {/* Menú de Cuenta + Cambio Rápido / Cerrar Sesión */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2.5 h-10 pl-2 pr-3 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2B] hover:border-[#002d72]/40 dark:hover:border-[#475569] hover:bg-[#F8FAFC] dark:hover:bg-[#172236] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#910048] dark:focus-visible:ring-[#EAAA00]"
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
            >
              <span className="w-7 h-7 rounded-md bg-[#002d72] dark:bg-[#910048] text-white text-xs font-display font-semibold inline-flex items-center justify-center shrink-0">
                {initials || 'UI'}
              </span>
              <div className="hidden sm:flex flex-col items-start text-left max-w-[160px]">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate w-full leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate w-full leading-tight">
                  {currentUser.isAdmin ? 'Administrador BI' : session.email}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-150 ${
                  accountMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {accountMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] shadow-xl p-2 z-50"
              >
                <div className="px-3 py-2.5 border-b border-[#F1F5F9] dark:border-[#1E293B]">
                  <p className="text-sm font-display font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                    {session.email}
                  </p>
                  <p className="text-[11px] font-medium text-[#910048] dark:text-[#EAAA00] mt-1">
                    {currentUser.isAdmin
                      ? 'Super Admin · Acceso Total'
                      : currentUser.roleLabel || 'Cuenta Institucional UIDE'}
                  </p>
                </div>

                {/* Cambio rápido de perfiles para demostraciones en vivo */}
                <div className="py-2 border-b border-[#F1F5F9] dark:border-[#1E293B]">
                  <p className="px-3 pb-1.5 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Cambiar perfil de demostración
                  </p>
                  <div className="space-y-0.5">
                    {DEMO_PROFILES.map((profile) => {
                      const isCurrent =
                        profile.email.toLowerCase() === session.email.toLowerCase();
                      return (
                        <button
                          key={profile.email}
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            if (!isCurrent) {
                              onSwitchAccount(profile.email);
                            }
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#910048]/8 dark:bg-[#910048]/25 text-[#910048] dark:text-[#F8FAFC]'
                              : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#172236]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">
                              {profile.label}
                            </p>
                            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                              {profile.email}
                            </p>
                          </div>
                          {isCurrent && (
                            <UserCheck className="w-4 h-4 shrink-0 text-[#910048] dark:text-[#EAAA00]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#910048] dark:text-[#F8FAFC] hover:bg-[#910048]/8 dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cambiar cuenta / Cerrar sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
