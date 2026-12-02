import React, { useState } from 'react';
import { Check, Copy, Lock, Mail } from 'lucide-react';
import { BI_REQUEST_MAILTO, BI_SUPPORT_EMAIL } from '../data/seedData';

interface NoAccessScreenProps {
  userEmail: string;
  onNotify: (message: string, tone?: 'default' | 'success' | 'warning') => void;
}

export const NoAccessScreen: React.FC<NoAccessScreenProps> = ({
  userEmail,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(BI_SUPPORT_EMAIL);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = BI_SUPPORT_EMAIL;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      onNotify(`Correo ${BI_SUPPORT_EMAIL} copiado al portapapeles.`, 'success');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      onNotify(
        `No se pudo copiar automáticamente. Usa ${BI_SUPPORT_EMAIL}.`,
        'warning'
      );
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-8 sm:p-10 text-center shadow-sm">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#910048]/8 dark:bg-[#910048]/25 border border-[#910048]/15 dark:border-[#910048]/40 flex items-center justify-center mb-6">
          <Lock className="w-6 h-6 text-[#910048] dark:text-[#EAAA00]" />
        </div>

        <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-white tracking-tight [text-wrap:balance]">
          No tienes permisos asignados para ver esta información
        </h1>

        <p className="mt-3 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
          Tu cuenta (<span className="font-mono text-xs text-[#0F172A] dark:text-[#E2E8F0]">{userEmail}</span>)
          aún no cuenta con facultades ni tableros habilitados. Solicita la
          activación de tus accesos directamente al equipo de Business
          Intelligence de la UIDE.
        </p>

        <div className="mt-8">
          <a
            href={BI_REQUEST_MAILTO}
            className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-6 py-3 rounded-xl bg-[#910048] hover:bg-[#75003A] hover:-translate-y-0.5 text-white font-display font-semibold text-sm shadow-sm hover:shadow transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#910048] dark:focus-visible:ring-offset-[#111A2B]"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Solicitar acceso por correo</span>
          </a>
        </div>

        <div className="mt-6 pt-6 border-t border-[#F1F5F9] dark:border-[#1E293B] flex flex-col sm:flex-row items-center justify-center gap-3">
          <span className="font-mono text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1] select-all">
            {BI_SUPPORT_EMAIL}
          </span>
          <button
            type="button"
            onClick={handleCopyEmail}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002d72] dark:focus-visible:ring-[#EAAA00] ${
              copied
                ? 'border-[#002d72] bg-[#002d72] text-white dark:border-[#EAAA00] dark:bg-[#EAAA00] dark:text-[#090F1A]'
                : 'border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0C1322] text-[#334155] dark:text-[#E2E8F0] hover:border-[#002d72] hover:text-[#002d72] dark:hover:border-[#EAAA00] dark:hover:text-[#EAAA00]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Correo copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar correo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
};
