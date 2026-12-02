import React, { useEffect, useMemo, useState } from 'react';
import { Eye, ShieldCheck, X } from 'lucide-react';
import {
  getAccessibleDashboards,
  isValidInstitutionalEmail,
  normalizeEmail,
} from '../../data/seedData';
import type { DashboardItem, PortalUser } from '../../types/portal';

interface UserFormModalProps {
  isOpen: boolean;
  editingUser: PortalUser | null;
  existingUsers: PortalUser[];
  dashboards: DashboardItem[];
  categories: string[];
  onClose: () => void;
  onSave: (data: Omit<PortalUser, 'id'>, editingId?: string) => void;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  editingUser,
  existingUsers,
  dashboards,
  categories,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleLabel, setRoleLabel] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [allowedCategories, setAllowedCategories] = useState<string[]>([]);
  const [allowedDashboardIds, setAllowedDashboardIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingUser) {
      setName(editingUser.name);
      setEmail(editingUser.email);
      setRoleLabel(editingUser.roleLabel ?? '');
      setIsAdmin(editingUser.isAdmin);
      setAllowedCategories(editingUser.allowedCategories);
      setAllowedDashboardIds(editingUser.allowedDashboardIds);
    } else {
      setName('');
      setEmail('');
      setRoleLabel('');
      setIsAdmin(false);
      setAllowedCategories([]);
      setAllowedDashboardIds([]);
    }
  }, [isOpen, editingUser]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const dash of dashboards) {
      map.set(dash.category, (map.get(dash.category) ?? 0) + 1);
    }
    return map;
  }, [dashboards]);

  const previewVisibleCount = useMemo(() => {
    const draftUser: PortalUser = {
      id: editingUser?.id ?? 'draft',
      name,
      email,
      isAdmin,
      allowedCategories,
      allowedDashboardIds,
    };
    return getAccessibleDashboards(draftUser, dashboards).length;
  }, [
    editingUser?.id,
    name,
    email,
    isAdmin,
    allowedCategories,
    allowedDashboardIds,
    dashboards,
  ]);

  if (!isOpen) return null;

  const toggleCategory = (category: string) => {
    setAllowedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
  };

  const toggleDashboard = (dashboardId: string) => {
    setAllowedDashboardIds((prev) =>
      prev.includes(dashboardId)
        ? prev.filter((item) => item !== dashboardId)
        : [...prev, dashboardId]
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);

    if (!cleanName) {
      setError('El nombre del usuario es obligatorio.');
      return;
    }
    if (!isValidInstitutionalEmail(cleanEmail)) {
      setError('Solo se permiten correos institucionales de la UIDE.');
      return;
    }

    const duplicate = existingUsers.find(
      (u) => normalizeEmail(u.email) === cleanEmail && u.id !== editingUser?.id
    );
    if (duplicate) {
      setError('Ya existe un usuario registrado con ese correo institucional.');
      return;
    }

    onSave(
      {
        name: cleanName,
        email: cleanEmail,
        roleLabel: roleLabel.trim() || undefined,
        isAdmin,
        allowedCategories: isAdmin ? [] : allowedCategories,
        allowedDashboardIds: isAdmin ? [] : allowedDashboardIds,
      },
      editingUser?.id
    );
  };

  const allowedCategoryLowerSet = new Set(
    allowedCategories.map((c) => c.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090F1A]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl shadow-2xl overflow-hidden">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-4">
          <div>
            <h2
              id="user-modal-title"
              className="font-display text-lg font-bold text-[#0F172A] dark:text-white"
            >
              {editingUser ? 'Editar usuario y permisos' : 'Nuevo usuario'}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Define el rol y combina acceso por áreas/facultades o tableros específicos.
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

        {/* Cuerpo */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-[#910048]/10 border border-[#910048]/30 text-xs font-medium text-[#910048] dark:text-[#FCA5A5]"
            >
              {error}
            </div>
          )}

          {/* Datos básicos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="user-name"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
              >
                Nombre completo
              </label>
              <input
                id="user-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Dra. Sofía Zambrano"
                className="w-full h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
              />
            </div>

            <div>
              <label
                htmlFor="user-email"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
              >
                Correo institucional
              </label>
              <input
                id="user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre.apellido@uide.edu.ec"
                className="w-full h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm font-mono text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="user-role-label"
              className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1.5"
            >
              Cargo o área de referencia{' '}
              <span className="font-normal text-[#64748B]">(opcional)</span>
            </label>
            <input
              id="user-role-label"
              type="text"
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              placeholder="Ej. Dirección Financiera, Decanato de Ingeniería..."
              className="w-full h-10 px-3.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#090F1A] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00]"
            />
          </div>

          {/* Toggle Rol Administrador */}
          <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0C1322] flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#910048]/10 dark:bg-[#910048]/30 text-[#910048] dark:text-[#EAAA00] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-display font-semibold text-[#0F172A] dark:text-white">
                  Rol de Administrador (Jefe BI)
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                  Otorga acceso total a todos los dashboards presentes y futuros, más el
                  Panel de Administrador.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isAdmin}
              onClick={() => setIsAdmin((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#910048] dark:focus-visible:ring-[#EAAA00] ${
                isAdmin ? 'bg-[#910048]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition duration-200 ${
                  isAdmin ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Permisos mixtos (solo cuando no es Administrador) */}
          {!isAdmin && (
            <div className="space-y-5">
              {/* 1. Áreas / Facultades */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    Permisos por Facultad / Área
                  </h3>
                  <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Incluye automáticamente todos los tableros del área
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {categories.map((cat) => {
                    const checked = allowedCategories.includes(cat);
                    const count = categoryCounts.get(cat) ?? 0;
                    return (
                      <label
                        key={cat}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#002d72] bg-[#002d72]/6 dark:border-[#EAAA00] dark:bg-[#EAAA00]/10 text-[#0F172A] dark:text-white'
                            : 'border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#090F1A] text-[#334155] dark:text-[#CBD5E1] hover:border-[#94A3B8]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCategory(cat)}
                            className="w-4 h-4 rounded accent-[#002d72] dark:accent-[#EAAA00]"
                          />
                          <span className="font-medium truncate">{cat}</span>
                        </span>
                        <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                          {count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 2. Dashboards individuales específicos */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                    Permisos granulares a dashboards individuales{' '}
                    <span className="font-normal text-[#64748B]">(opcional)</span>
                  </h3>
                </div>
                <div className="max-h-48 overflow-y-auto rounded-xl border border-[#E2E8F0] dark:border-[#1E293B] divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
                  {dashboards.map((dash) => {
                    const coveredByArea = allowedCategoryLowerSet.has(
                      dash.category.toLowerCase()
                    );
                    const checked = allowedDashboardIds.includes(dash.id);
                    return (
                      <label
                        key={dash.id}
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                          checked || coveredByArea
                            ? 'bg-[#F8FAFC] dark:bg-[#0C1322]'
                            : 'bg-white dark:bg-[#090F1A] hover:bg-[#F8FAFC] dark:hover:bg-[#0C1322]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDashboard(dash.id)}
                            className="w-4 h-4 rounded accent-[#910048] shrink-0"
                          />
                          <span className="min-w-0">
                            <span className="block font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                              {dash.title}
                            </span>
                            <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              {dash.category} · {dash.tool}
                            </span>
                          </span>
                        </span>
                        {coveredByArea && (
                          <span className="text-[11px] font-medium text-[#002d72] dark:text-[#EAAA00] whitespace-nowrap shrink-0">
                            Incluido por área
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Puedes dejar todas las casillas sin marcar para crear un usuario sin
                  permisos y probar la pantalla de acceso restringido.
                </p>
              </div>
            </div>
          )}

          {/* Vista previa en vivo del alcance + botones */}
          <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
              <Eye className="w-4 h-4 text-[#002d72] dark:text-[#EAAA00] shrink-0" />
              <span className="tabular-nums">
                Vista previa:{' '}
                <strong className="font-semibold text-[#0F172A] dark:text-white">
                  {previewVisibleCount} de {dashboards.length}
                </strong>{' '}
                {previewVisibleCount === 1
                  ? 'dashboard visible'
                  : 'dashboards visibles'}
                {previewVisibleCount === 0 && !isAdmin ? ' (Sin acceso)' : ''}
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 shrink-0">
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
                {editingUser ? 'Guardar permisos' : 'Crear usuario'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
