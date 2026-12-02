import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  LayoutGrid,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  formatUpdatedDate,
  getAccessibleDashboards,
  normalizeEmail,
} from '../../data/seedData';
import type { DashboardItem, PortalUser } from '../../types/portal';
import { ExcelIcon, PowerBiIcon } from '../ToolIcons';
import { DashboardFormModal } from './DashboardFormModal';
import { UserFormModal } from './UserFormModal';

interface AdminPanelProps {
  currentUserEmail: string;
  dashboards: DashboardItem[];
  users: PortalUser[];
  categories: string[];
  onSaveDashboard: (
    data: Omit<DashboardItem, 'id'>,
    editingId?: string,
    newCategoryName?: string
  ) => void;
  onDeleteDashboard: (dashboardId: string) => void;
  onSaveUser: (data: Omit<PortalUser, 'id'>, editingId?: string) => void;
  onDeleteUser: (userId: string) => void;
  onRestoreDemoData: () => void;
}

type AdminTab = 'dashboards' | 'users';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUserEmail,
  dashboards,
  users,
  categories,
  onSaveDashboard,
  onDeleteDashboard,
  onSaveUser,
  onDeleteUser,
  onRestoreDemoData,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboards');
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [editingDashboard, setEditingDashboard] = useState<DashboardItem | null>(
    null
  );
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PortalUser | null>(null);

  const [confirmState, setConfirmState] = useState<
    | null
    | { type: 'delete-dashboard'; item: DashboardItem }
    | { type: 'delete-user'; item: PortalUser }
    | { type: 'restore-demo' }
  >(null);

  const powerBiCount = useMemo(
    () => dashboards.filter((d) => d.tool === 'Power BI').length,
    [dashboards]
  );
  const excelCount = dashboards.length - powerBiCount;
  const adminCount = useMemo(
    () => users.filter((u) => u.isAdmin).length,
    [users]
  );

  const handleConfirmAction = () => {
    if (!confirmState) return;
    if (confirmState.type === 'delete-dashboard') {
      onDeleteDashboard(confirmState.item.id);
    } else if (confirmState.type === 'delete-user') {
      onDeleteUser(confirmState.item.id);
    } else if (confirmState.type === 'restore-demo') {
      onRestoreDemoData();
    }
    setConfirmState(null);
  };

  return (
    <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-8 py-8">
      {/* Encabezado del Panel de Administrador */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0] dark:border-[#1E293B]">
        <div>
          <p className="text-xs font-semibold text-[#910048] dark:text-[#EAAA00]">
            Consola Exclusiva de Business Intelligence
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Panel de Administrador
          </h1>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
            Administra el catálogo oficial de reportes y asigna permisos por facultad
            o tablero individual.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmState({ type: 'restore-demo' })}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#111A2B] text-xs font-display font-semibold text-[#334155] dark:text-[#CBD5E1] hover:border-[#910048] hover:text-[#910048] dark:hover:border-[#EAAA00] dark:hover:text-[#EAAA00] transition-colors self-start md:self-auto whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restaurar datos de demostración</span>
        </button>
      </div>

      {/* Resumen limpio en una sola franja */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Total dashboards
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {dashboards.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Power BI / Excel
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#002d72] dark:text-[#EAAA00] tabular-nums">
            {powerBiCount} / {excelCount}
          </p>
        </div>
        <div className="bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Facultades activas
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {categories.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl p-4">
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Usuarios registrados
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
            {users.length}{' '}
            <span className="text-xs font-sans font-normal text-[#64748B] dark:text-[#94A3B8]">
              ({adminCount} admin)
            </span>
          </p>
        </div>
      </div>

      {/* Pestañas + Botón CTA contextual */}
      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Secciones de administración"
          className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dashboards'}
            onClick={() => setActiveTab('dashboards')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-display font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'dashboards'
                ? 'bg-white dark:bg-[#1E293B] text-[#910048] dark:text-white shadow-sm'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" />
            <span>Gestión de Dashboards</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-display font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-white dark:bg-[#1E293B] text-[#910048] dark:text-white shadow-sm'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Gestión de Usuarios y Permisos</span>
          </button>
        </div>

        {activeTab === 'dashboards' ? (
          <button
            type="button"
            onClick={() => {
              setEditingDashboard(null);
              setDashboardModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#910048] hover:bg-[#75003A] hover:-translate-y-0.5 text-white text-xs sm:text-sm font-display font-semibold shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nuevo Dashboard</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingUser(null);
              setUserModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#910048] hover:bg-[#75003A] hover:-translate-y-0.5 text-white text-xs sm:text-sm font-display font-semibold shadow-sm transition-all whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Nuevo Usuario</span>
          </button>
        )}
      </div>

      {/* Contenido de Pestaña 1: Dashboards */}
      {activeTab === 'dashboards' && (
        <section className="mt-5 bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl overflow-hidden">
          {dashboards.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                No hay dashboards registrados
              </p>
              <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                Crea el primer reporte de Power BI o Excel para poblar la vitrina.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0C1322] text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    <th className="py-3.5 px-5">Dashboard</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Facultad / Área</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Herramienta</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Actualización</th>
                    <th className="py-3.5 px-5 text-right whitespace-nowrap">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B] text-sm">
                  {dashboards.map((dash) => (
                    <tr
                      key={dash.id}
                      className="hover:bg-[#F8FAFC]/80 dark:hover:bg-[#172236]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5 max-w-md">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] dark:bg-[#0C1322] border border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-center shrink-0 mt-0.5">
                            {dash.tool === 'Power BI' ? (
                              <PowerBiIcon className="w-5 h-5" />
                            ) : (
                              <ExcelIcon className="w-5 h-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                              {dash.title}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-1 mt-0.5">
                              {dash.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-xs font-semibold text-[#002d72] dark:text-[#EAAA00]">
                          {dash.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#334155] dark:text-[#CBD5E1]">
                        {dash.tool}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                        {formatUpdatedDate(dash.updatedAt)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={dash.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Abrir enlace"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#002d72] dark:hover:text-[#EAAA00] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                            aria-label={`Abrir ${dash.title}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDashboard(dash);
                              setDashboardModalOpen(true);
                            }}
                            title="Editar dashboard"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#002d72] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                            aria-label={`Editar ${dash.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({ type: 'delete-dashboard', item: dash })
                            }
                            title="Eliminar dashboard"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#910048] dark:hover:text-[#FCA5A5] hover:bg-[#910048]/10 transition-colors cursor-pointer"
                            aria-label={`Eliminar ${dash.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Contenido de Pestaña 2: Usuarios y Permisos */}
      {activeTab === 'users' && (
        <section className="mt-5 bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0C1322] text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  <th className="py-3.5 px-5">Usuario</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Rol</th>
                  <th className="py-3.5 px-4">Permisos asignados</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Vista previa acceso</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B] text-sm">
                {users.map((user) => {
                  const visibleCount = getAccessibleDashboards(user, dashboards).length;
                  const isCurrentSession =
                    normalizeEmail(user.email) === normalizeEmail(currentUserEmail);

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-[#F8FAFC]/80 dark:hover:bg-[#172236]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-display font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                              {user.name}
                            </p>
                            {isCurrentSession && (
                              <span className="text-[11px] font-medium text-[#910048] dark:text-[#EAAA00]">
                                · Tu sesión
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                            {user.email}
                          </p>
                          {user.roleLabel && (
                            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              {user.roleLabel}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {user.isAdmin ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#910048] dark:text-[#EAAA00]">
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                            <span>Administrador</span>
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
                            Usuario estándar
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        {user.isAdmin ? (
                          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                            Acceso total + Panel Admin
                          </span>
                        ) : user.allowedCategories.length === 0 &&
                          user.allowedDashboardIds.length === 0 ? (
                          <span className="text-xs text-[#910048] dark:text-[#FCA5A5] font-medium">
                            Sin permisos asignados
                          </span>
                        ) : (
                          <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-0.5">
                            {user.allowedCategories.length > 0 && (
                              <p>
                                <span className="text-[#64748B] dark:text-[#94A3B8]">
                                  Áreas:{' '}
                                </span>
                                <span className="font-medium">
                                  {user.allowedCategories.join(', ')}
                                </span>
                              </p>
                            )}
                            {user.allowedDashboardIds.length > 0 && (
                              <p className="tabular-nums">
                                <span className="text-[#64748B] dark:text-[#94A3B8]">
                                  Individuales:{' '}
                                </span>
                                <span className="font-medium">
                                  +{user.allowedDashboardIds.length}{' '}
                                  {user.allowedDashboardIds.length === 1
                                    ? 'tablero'
                                    : 'tableros'}
                                </span>
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-mono tabular-nums font-semibold ${
                            visibleCount === 0
                              ? 'text-[#910048] dark:text-[#FCA5A5]'
                              : 'text-[#002d72] dark:text-[#EAAA00]'
                          }`}
                        >
                          {visibleCount} / {dashboards.length} visibles
                        </span>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(user);
                              setUserModalOpen(true);
                            }}
                            title="Editar usuario y permisos"
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#002d72] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
                            aria-label={`Editar permisos de ${user.name}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isCurrentSession}
                            onClick={() =>
                              setConfirmState({ type: 'delete-user', item: user })
                            }
                            title={
                              isCurrentSession
                                ? 'No puedes eliminar tu sesión activa'
                                : 'Eliminar usuario'
                            }
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#910048] dark:hover:text-[#FCA5A5] hover:bg-[#910048]/10 transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                            aria-label={`Eliminar usuario ${user.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal CRUD Dashboard */}
      <DashboardFormModal
        isOpen={dashboardModalOpen}
        editingDashboard={editingDashboard}
        categories={categories}
        onClose={() => {
          setDashboardModalOpen(false);
          setEditingDashboard(null);
        }}
        onSave={(data, editingId, newCategoryName) => {
          onSaveDashboard(data, editingId, newCategoryName);
          setDashboardModalOpen(false);
          setEditingDashboard(null);
        }}
      />

      {/* Modal CRUD Usuario y Permisos */}
      <UserFormModal
        isOpen={userModalOpen}
        editingUser={editingUser}
        existingUsers={users}
        dashboards={dashboards}
        categories={categories}
        onClose={() => {
          setUserModalOpen(false);
          setEditingUser(null);
        }}
        onSave={(data, editingId) => {
          onSaveUser(data, editingId);
          setUserModalOpen(false);
          setEditingUser(null);
        }}
      />

      {/* Diálogo de confirmación seguro (sin window.confirm) */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090F1A]/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
              {confirmState.type === 'delete-dashboard'
                ? '¿Eliminar dashboard?'
                : confirmState.type === 'delete-user'
                  ? '¿Eliminar usuario?'
                  : '¿Restaurar datos de demostración?'}
            </h3>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              {confirmState.type === 'delete-dashboard'
                ? `Se eliminará «${confirmState.item.title}» del catálogo y se retirará de los permisos y favoritos asociados.`
                : confirmState.type === 'delete-user'
                  ? `Se eliminará a ${confirmState.item.name} (${confirmState.item.email}) de la lista de permisos.`
                  : 'Se restablecerán los 8 dashboards iniciales, los perfiles de demostración, favoritos y vistos recientemente en este navegador.'}
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-xs font-display font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#172236] transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className="px-4 py-2 rounded-lg bg-[#910048] hover:bg-[#75003A] text-white text-xs font-display font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {confirmState.type === 'restore-demo'
                  ? 'Sí, restaurar'
                  : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
