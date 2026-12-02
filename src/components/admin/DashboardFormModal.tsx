import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { DashboardItem, DashboardTool } from '../../types/portal';
import { ExcelIcon, PowerBiIcon } from '../ToolIcons';

interface DashboardFormModalProps {
  isOpen: boolean;
  editingDashboard: DashboardItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (
    data: Omit<DashboardItem, 'id'>,
    editingId?: string,
    newCategoryName?: string
  ) => void;
}

const CREATE_NEW_CATEGORY_VALUE = '__new_category__';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DashboardFormModal: React.FC<DashboardFormModalProps> = ({
  isOpen,
  editingDashboard,
  categories,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [tool, setTool] = useState<DashboardTool>('Power BI');
  const [url, setUrl] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [updatedAt, setUpdatedAt] = useState(getTodayIso());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingDashboard) {
      setTitle(editingDashboard.title);
      setDescription(editingDashboard.description);
      setSelectedCategory(editingDashboard.category);
      setCustomCategory('');
      setTool(editingDashboard.tool);
      setUrl(editingDashboard.url);
      setDownloadUrl(editingDashboard.downloadUrl ?? '');
      setUpdatedAt(editingDashboard.updatedAt || getTodayIso());
    } else {
      setTitle('');
      setDescription('');
      setSelectedCategory(categories[0] ?? CREATE_NEW_CATEGORY_VALUE);
      setCustomCategory('');
      setTool('Power BI');
      setUrl('');
      setDownloadUrl('');
      setUpdatedAt(getTodayIso());
    }
  }, [isOpen, editingDashboard, categories]);

  if (!isOpen) return null;

  const isCreatingCategory = selectedCategory === CREATE_NEW_CATEGORY_VALUE;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanUrl = url.trim();
    const resolvedCategory = isCreatingCategory
      ? customCategory.trim()
      : selectedCategory.trim();

    if (!cleanTitle) {
      setError('El título del dashboard es obligatorio.');
      return;
    }
    if (!cleanDesc) {
      setError('Ingresa una descripción corta para orientar a los usuarios.');
      return;
    }
    if (!resolvedCategory) {
      setError('Selecciona o crea una categoría / facultad.');
      return;
    }
    if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
      setError('Ingresa una URL principal válida que comience con https:// o http://.');
      return;
    }
    if (
      tool === 'Excel' &&
      downloadUrl.trim().length > 0 &&
      !/^https?:\/\//i.test(downloadUrl.trim())
    ) {
      setError('La URL de descarga opcional debe comenzar con https:// o http://.');
      return;
    }

    onSave(
      {
        title: cleanTitle,
        description: cleanDesc,
        category: resolvedCategory,
        tool,
        url: cleanUrl,
        downloadUrl:
          tool === 'Excel' && downloadUrl.trim().length > 0
            ? downloadUrl.trim()
            : undefined,
        updatedAt: updatedAt || getTodayIso(),
      },
      editingDashboard?.id,
      isCreatingCategory ? resolvedCategory : undefined
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090F1A]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dashboard-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-4">
          <div>
            <h2
              id="dashboard-modal-title"
              className="font-display text-lg font-bold text-[#0F172A] dark:text-white"
            >
              {editingDashboard ? 'Editar dashboard' : 'Nuevo dashboard'}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Completa los metadatos y enlaces del tablero institucional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
            aria-label="Cerrar ventana"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-[#910048]/10 border border-[#910048]/30 text-xs font-medium text-[#910048] dark:text-[#FCA5A5]"
            >
              {error}
            </div>
          )}

          {/* Tipo de herramienta */}
          <div>
            <label className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-2">
              Herramienta
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['Power BI', 'Excel'] as DashboardTool[]).map((option) => {
                const selected = tool === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTool(option)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer ${
                      selected
                        ? 'border-[#910048] bg-[#910048]/6 dark:border-[#EAAA00] dark:bg-[#EAAA00]/10'
                        : 'border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0C1322] hover:border-[#94A3B8]'
                    }`}
                  >
                    {option === 'Power BI' ? (
                      <PowerBiIcon className="w-6 h-6 shrink-0" />
                    ) : (
                      <ExcelIcon className="w-6 h-6 shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-display font-semibold text-[#0F172A] dark:text-white">
                        {option}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {option === 'Power BI'
                          ? 'Enlace directo al servicio Power BI'
                          : 'Archivo corporativo en SharePoint'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Título */}
          <div>
            <label
              htmlFor="dash-title"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Título del dashboard
            </label>
            <input
              id="dash-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Indicadores de Retención Estudiantil 2026"
              className="w-full h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
            />
          </div>

          {/* Descripción corta */}
          <div>
            <label
              htmlFor="dash-desc"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Descripción corta
            </label>
            <textarea
              id="dash-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Resumen breve de las métricas principales y alcance del reporte."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00] resize-none"
            />
          </div>

          {/* Categoría / Facultad + Fecha de última actualización */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="dash-category"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
              >
                Categoría / Facultad
              </label>
              <select
                id="dash-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={CREATE_NEW_CATEGORY_VALUE}>
                  + Crear nueva categoría / facultad...
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="dash-updated"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
              >
                Fecha de última actualización
              </label>
              <input
                id="dash-updated"
                type="date"
                value={updatedAt}
                onChange={(e) => setUpdatedAt(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
              />
            </div>
          </div>

          {isCreatingCategory && (
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0C1322] border border-[#E2E8F0] dark:border-[#1E293B]">
              <label
                htmlFor="dash-new-category"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#002d72] dark:text-[#EAAA00] mb-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nombre de la nueva facultad o área</span>
              </label>
              <input
                id="dash-new-category"
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Ej. Arquitectura, Derecho, Talento Humano..."
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#002d72]/25 focus:border-[#002d72] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
              />
            </div>
          )}

          {/* URL principal */}
          <div>
            <label
              htmlFor="dash-url"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              {tool === 'Power BI'
                ? 'URL principal del Dashboard (Power BI)'
                : 'URL principal en SharePoint (Excel)'}
            </label>
            <input
              id="dash-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={
                tool === 'Power BI'
                  ? 'https://app.powerbi.com/groups/...'
                  : 'https://uideedu.sharepoint.com/sites/BI/...'
              }
              className="w-full h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
            />
          </div>

          {/* URL de descarga opcional para Excel */}
          {tool === 'Excel' && (
            <div>
              <label
                htmlFor="dash-download-url"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
              >
                URL de descarga directa{' '}
                <span className="font-normal text-[#64748B]">(opcional)</span>
              </label>
              <input
                id="dash-download-url"
                type="url"
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
                placeholder="https://uideedu.sharepoint.com/.../archivo.xlsx?download=1"
                className="w-full h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#002d72]/25 focus:border-[#002d72] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
              />
              <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Si se deja en blanco, el botón «Descargar» agregará automáticamente{' '}
                <code className="font-mono text-[#002d72] dark:text-[#EAAA00]">
                  ?download=1
                </code>{' '}
                a la URL de SharePoint.
              </p>
            </div>
          )}

          {/* Botones de acción */}
          <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-xs font-display font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#172236] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#910048] hover:bg-[#75003A] text-white text-xs font-display font-semibold shadow-sm transition-all cursor-pointer"
            >
              {editingDashboard ? 'Guardar cambios' : 'Crear dashboard'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
