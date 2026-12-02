import React, { useState } from 'react';
import { ArrowRight, KeyRound, Moon, Shield, Sun } from 'lucide-react';
import { isValidInstitutionalEmail } from '../data/seedData';
import { DEMO_PROFILES } from '../services/authService';
import type { ThemeMode } from '../types/portal';
import { MicrosoftLogoIcon } from './ToolIcons';
import { UideLogo } from './UideLogo';

interface LoginScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignIn: (email: string) => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  onToggleTheme,
  onSignIn,
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!isValidInstitutionalEmail(trimmed)) {
      setError('Solo se permiten correos institucionales de la UIDE.');
      return;
    }
    try {
      setLoadingEmail(trimmed);
      await onSignIn(trimmed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo completar el inicio de sesión.'
      );
    } finally {
      setLoadingEmail(null);
    }
  };

  const handleQuickDemo = async (demoEmail: string) => {
    setError(null);
    setEmail(demoEmail);
    try {
      setLoadingEmail(demoEmail);
      await onSignIn(demoEmail);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo iniciar sesión con el perfil seleccionado.'
      );
    } finally {
      setLoadingEmail(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090F1A] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col transition-colors duration-200">
      {/* Barra superior discreta */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <UideLogo size="md" />
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111A2B] text-[#334155] dark:text-[#E2E8F0] hover:border-[#910048]/40 dark:hover:border-[#EAAA00]/50 hover:bg-[#F8FAFC] dark:hover:bg-[#172236] text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#910048] dark:focus-visible:ring-[#EAAA00]"
          aria-label={
            theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
          }
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-4 h-4 text-[#002d72]" />
              <span>Modo oscuro</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-[#EAAA00]" />
              <span>Modo claro</span>
            </>
          )}
        </button>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 flex items-center justify-center px-6 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Columna izquierda: Presentación institucional */}
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#910048] dark:text-[#EAAA00]">
              Dirección de Business Intelligence · UIDE
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.15] [text-wrap:balance]">
              Portal Institucional de Dashboards de BI
            </h1>
          </div>

          {/* Columna derecha: Tarjeta de autenticación Microsoft + Perfiles Demo */}
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                    Iniciar sesión
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                    Utiliza tu correo institucional o selecciona un perfil de prueba.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] dark:bg-[#172236] border border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-center shrink-0">
                  <MicrosoftLogoIcon className="w-5 h-5" />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="institutional-email"
                    className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
                  >
                    Correo institucional
                  </label>
                  <input
                    id="institutional-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="nombre.apellido@uide.edu.ec"
                    autoComplete="email"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#910048]/30 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00] transition-colors"
                  />
                  {error && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#910048] dark:text-[#FCA5A5]"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={Boolean(loadingEmail)}
                  className="w-full h-11 px-4 rounded-lg bg-[#910048] hover:bg-[#75003A] active:translate-y-0 hover:-translate-y-0.5 text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2.5 shadow-sm hover:shadow transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#910048] dark:focus-visible:ring-offset-[#111A2B]"
                >
                  <MicrosoftLogoIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {loadingEmail && loadingEmail === email.trim()
                      ? 'Verificando credenciales...'
                      : 'Iniciar sesión con cuenta institucional Microsoft'}
                  </span>
                </button>
              </form>

              {/* Separador hacia accesos rápidos de demostración */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-[#1E293B]" />
                <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                  Acceso rápido de demostración
                </span>
                <div className="h-px flex-1 bg-[#E2E8F0] dark:bg-[#1E293B]" />
              </div>

              <div className="space-y-2.5">
                {DEMO_PROFILES.map((profile, index) => {
                  const isBusy = loadingEmail === profile.email;
                  return (
                    <button
                      key={profile.email}
                      type="button"
                      disabled={Boolean(loadingEmail)}
                      onClick={() => handleQuickDemo(profile.email)}
                      className="w-full group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC]/70 dark:bg-[#0C1322] hover:bg-white dark:hover:bg-[#172236] hover:border-[#002d72]/50 dark:hover:border-[#EAAA00]/60 hover:shadow-sm transition-all duration-150 text-left cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002d72] dark:focus-visible:ring-[#EAAA00]"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            index === 0
                              ? 'bg-[#910048]/10 text-[#910048] dark:bg-[#910048]/30 dark:text-[#F8FAFC]'
                              : index === 1
                                ? 'bg-[#002d72]/10 text-[#002d72] dark:bg-[#002d72]/40 dark:text-[#93C5FD]'
                                : 'bg-[#E2E8F0] text-[#475569] dark:bg-[#1E293B] dark:text-[#94A3B8]'
                          }`}
                        >
                          {index === 0 ? (
                            <Shield className="w-4 h-4" />
                          ) : (
                            <KeyRound className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-display font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                              {profile.label}
                            </span>
                            <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                              · {profile.badge}
                            </span>
                          </div>
                          <p className="text-xs font-mono text-[#002d72] dark:text-[#EAAA00] truncate mt-0.5">
                            {profile.email}
                          </p>
                          <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5 line-clamp-1">
                            {profile.description}
                          </p>
                        </div>
                      </div>

                      {isBusy ? (
                        <span className="text-[11px] font-semibold text-[#910048] dark:text-[#EAAA00] whitespace-nowrap shrink-0">
                          Ingresando...
                        </span>
                      ) : (
                        <ArrowRight className="w-4 h-4 shrink-0 text-[#94A3B8] group-hover:text-[#910048] dark:group-hover:text-[#EAAA00] group-hover:translate-x-0.5 transition-all" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Pie discreto */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#64748B]">
        <span>© 2026 Universidad Internacional del Ecuador — UIDE</span>
        <span>Portal de Business Intelligence</span>
      </footer>
    </div>
  );
};
