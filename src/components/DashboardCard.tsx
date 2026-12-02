import React from 'react';
import { Calendar, Download, ExternalLink, Star } from 'lucide-react';
import { formatUpdatedDate, resolveExcelDownloadUrl } from '../data/seedData';
import type { DashboardItem } from '../types/portal';
import { ExcelIcon, PowerBiIcon } from './ToolIcons';

interface DashboardCardProps {
  dashboard: DashboardItem;
  isFavorite: boolean;
  onToggleFavorite: (dashboardId: string) => void;
  onOpenDashboard: (dashboard: DashboardItem) => void;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  dashboard,
  isFavorite,
  onToggleFavorite,
  onOpenDashboard,
}) => {
  const isPowerBi = dashboard.tool === 'Power BI';
  const downloadHref = !isPowerBi ? resolveExcelDownloadUrl(dashboard) : '';

  return (
    <article className="group flex flex-col justify-between bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-5 hover:border-[#002d72]/40 dark:hover:border-[#475569] hover:shadow-md hover:-translate-y-0.5 transition-all duration-150">
      <div>
        {/* Fila superior: Ícono herramienta + Facultad/Categoría + Estrella Favorito */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] dark:bg-[#0C1322] border border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-center shrink-0">
              {isPowerBi ? (
                <PowerBiIcon className="w-6 h-6" />
              ) : (
                <ExcelIcon className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-block text-xs font-semibold text-[#002d72] dark:text-[#EAAA00] bg-[#002d72]/8 dark:bg-[#EAAA00]/12 px-2 py-0.5 rounded-md whitespace-nowrap">
                  {dashboard.category}
                </span>
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                  · {dashboard.tool}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(dashboard.id)}
            aria-label={
              isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'
            }
            aria-pressed={isFavorite}
            title={isFavorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
            className={`w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAAA00] ${
              isFavorite
                ? 'border-[#EAAA00]/50 bg-[#EAAA00]/12 text-[#EAAA00] hover:bg-[#EAAA00]/20'
                : 'border-transparent text-[#94A3B8] hover:text-[#EAAA00] hover:bg-[#F8FAFC] dark:hover:bg-[#172236] hover:border-[#E2E8F0] dark:hover:border-[#334155]'
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={isFavorite ? '#EAAA00' : 'none'}
              strokeWidth={2}
            />
          </button>
        </div>

        {/* Título y descripción corta (máximo 2 líneas) */}
        <div className="mt-4">
          <h3 className="font-display text-[17px] font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug group-hover:text-[#910048] dark:group-hover:text-[#EAAA00] transition-colors">
            {dashboard.title}
          </h3>
          <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed line-clamp-2">
            {dashboard.description}
          </p>
        </div>
      </div>

      {/* Pie de tarjeta: Fecha de actualización + Acciones */}
      <div className="mt-5 pt-4 border-t border-[#F1F5F9] dark:border-[#1E293B]">
        <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] mb-3.5 tabular-nums">
          <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Actualizado: {formatUpdatedDate(dashboard.updatedAt)}</span>
        </div>

        {isPowerBi ? (
          <a
            href={dashboard.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenDashboard(dashboard)}
            className="w-full h-10 px-4 rounded-lg bg-[#910048] hover:bg-[#75003A] active:translate-y-0 text-white font-display font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:shadow transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#910048] dark:focus-visible:ring-offset-[#111A2B]"
          >
            <span>Abrir Dashboard</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a
              href={dashboard.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onOpenDashboard(dashboard)}
              className="h-10 px-3.5 rounded-lg bg-[#002d72] hover:bg-[#002257] text-white font-display font-semibold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#002d72] dark:focus-visible:ring-offset-[#111A2B]"
            >
              <span>Abrir en SharePoint</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
            <a
              href={downloadHref}
              target="_blank"
              rel="noopener noreferrer"
              download
              onClick={() => onOpenDashboard(dashboard)}
              className="h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0C1322] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#002d72] hover:bg-[#002d72]/5 hover:text-[#002d72] dark:hover:border-[#EAAA00] dark:hover:bg-[#EAAA00]/10 dark:hover:text-[#EAAA00] font-display font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002d72] dark:focus-visible:ring-[#EAAA00]"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Descargar</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
};
