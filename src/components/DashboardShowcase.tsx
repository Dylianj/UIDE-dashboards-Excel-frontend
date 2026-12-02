import React, { useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  LayoutGrid,
  Search,
  Star,
  X,
} from 'lucide-react';
import type {
  DashboardItem,
  DashboardTool,
  PortalUser,
  RecentViewEntry,
  ShowcaseCollection,
} from '../types/portal';
import { DashboardCard } from './DashboardCard';

interface DashboardShowcaseProps {
  currentUser: PortalUser;
  accessibleDashboards: DashboardItem[];
  favoriteIds: string[];
  recentViews: RecentViewEntry[];
  mobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
  onToggleFavorite: (dashboardId: string) => void;
  onOpenDashboard: (dashboard: DashboardItem) => void;
}

type ToolFilter = 'all' | DashboardTool;

export const DashboardShowcase: React.FC<DashboardShowcaseProps> = ({
  currentUser,
  accessibleDashboards,
  favoriteIds,
  recentViews,
  mobileSidebarOpen,
  onCloseMobileSidebar,
  onToggleFavorite,
  onOpenDashboard,
}) => {
  const [collection, setCollection] = useState<ShowcaseCollection>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [toolFilter, setToolFilter] = useState<ToolFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const accessibleMap = useMemo(() => {
    const map = new Map<string, DashboardItem>();
    for (const dash of accessibleDashboards) {
      map.set(dash.id, dash);
    }
    return map;
  }, [accessibleDashboards]);

  const validRecentDashboards = useMemo(() => {
    const ordered: DashboardItem[] = [];
    const seen = new Set<string>();
    for (const entry of recentViews) {
      if (seen.has(entry.dashboardId)) continue;
      const item = accessibleMap.get(entry.dashboardId);
      if (item) {
        seen.add(entry.dashboardId);
        ordered.push(item);
      }
    }
    return ordered;
  }, [recentViews, accessibleMap]);

  const accessibleFavoritesCount = useMemo(
    () => accessibleDashboards.filter((d) => favoriteSet.has(d.id)).length,
    [accessibleDashboards, favoriteSet]
  );

  // Facultades / Áreas visibles únicamente según los permisos del usuario
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const dash of accessibleDashboards) {
      counts.set(dash.category, (counts.get(dash.category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [accessibleDashboards]);

  // Si la categoría seleccionada deja de existir para el usuario actual, regresar a 'all'
  const effectiveCategory =
    selectedCategory === 'all' ||
    availableCategories.some((c) => c.name === selectedCategory)
      ? selectedCategory
      : 'all';

  const filteredDashboards = useMemo(() => {
    let base: DashboardItem[];
    if (collection === 'favorites') {
      base = accessibleDashboards.filter((d) => favoriteSet.has(d.id));
    } else if (collection === 'recent') {
      base = validRecentDashboards;
    } else {
      base = accessibleDashboards;
    }

    if (effectiveCategory !== 'all') {
      base = base.filter((d) => d.category === effectiveCategory);
    }

    if (toolFilter !== 'all') {
      base = base.filter((d) => d.tool === toolFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
      );
    }

    return base;
  }, [
    collection,
    accessibleDashboards,
    favoriteSet,
    validRecentDashboards,
    effectiveCategory,
    toolFilter,
    searchQuery,
  ]);

  const activeHeading = useMemo(() => {
    if (effectiveCategory !== 'all') return effectiveCategory;
    if (collection === 'favorites') return 'Favoritos';
    if (collection === 'recent') return 'Vistos recientemente';
    return 'Todos los dashboards';
  }, [collection, effectiveCategory]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    toolFilter !== 'all' ||
    effectiveCategory !== 'all' ||
    collection !== 'all';

  const resetFilters = () => {
    setCollection('all');
    setSelectedCategory('all');
    setToolFilter('all');
    setSearchQuery('');
  };

  const handleSelectCollection = (next: ShowcaseCollection) => {
    setCollection(next);
    setSelectedCategory('all');
    onCloseMobileSidebar();
  };

  const handleSelectCategory = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setCollection('all');
    onCloseMobileSidebar();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Encabezado de barra lateral en móvil */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3.5 border-b border-[#E2E8F0] dark:border-[#1E293B]">
        <span className="font-display text-sm font-bold text-[#0F172A] dark:text-white">
          Explorar portal
        </span>
        <button
          type="button"
          onClick={onCloseMobileSidebar}
          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] cursor-pointer"
          aria-label="Cerrar menú lateral"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav
        aria-label="Navegación de colecciones y facultades"
        className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6"
      >
        {/* Bloque 1: Colecciones rápidas */}
        <div>
          <p className="px-3 mb-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
            Colecciones
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleSelectCollection('all')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                collection === 'all' && effectiveCategory === 'all'
                  ? 'bg-[#910048] text-white shadow-sm'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span className="truncate">Todos los dashboards</span>
              </span>
              <span
                className={`text-xs font-mono tabular-nums ${
                  collection === 'all' && effectiveCategory === 'all'
                    ? 'text-white/90'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                {accessibleDashboards.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCollection('favorites')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                collection === 'favorites'
                  ? 'bg-[#910048] text-white shadow-sm'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Star
                  className={`w-4 h-4 shrink-0 ${
                    collection === 'favorites' ? 'text-[#EAAA00]' : 'text-[#EAAA00]'
                  }`}
                  fill={collection === 'favorites' ? '#EAAA00' : 'none'}
                />
                <span className="truncate">Favoritos</span>
              </span>
              <span
                className={`text-xs font-mono tabular-nums ${
                  collection === 'favorites'
                    ? 'text-white/90'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                {accessibleFavoritesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCollection('recent')}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                collection === 'recent'
                  ? 'bg-[#910048] text-white shadow-sm'
                  : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] hover:text-[#0F172A] dark:hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Clock className="w-4 h-4 shrink-0" />
                <span className="truncate">Vistos recientemente</span>
              </span>
              <span
                className={`text-xs font-mono tabular-nums ${
                  collection === 'recent'
                    ? 'text-white/90'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                {validRecentDashboards.length}
              </span>
            </button>
          </div>
        </div>

        {/* Divisor */}
        <div className="h-px bg-[#E2E8F0] dark:bg-[#1E293B] mx-2" />

        {/* Bloque 2: Facultades / Áreas */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Facultades y Áreas
            </p>
            <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
              {availableCategories.length}
            </span>
          </div>

          <div className="space-y-1">
            {availableCategories.map((cat) => {
              const isSelected = effectiveCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleSelectCategory(cat.name)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#002d72] text-white shadow-sm'
                      : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#172236] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Building2 className="w-4 h-4 shrink-0 opacity-80" />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isSelected
                        ? 'text-white/90'
                        : 'text-[#64748B] dark:text-[#94A3B8]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Pie informativo de alcance */}
      <div className="px-5 py-4 border-t border-[#E2E8F0] dark:border-[#1E293B] text-xs text-[#64748B] dark:text-[#94A3B8]">
        <p className="font-medium text-[#334155] dark:text-[#CBD5E1] truncate">
          {currentUser.isAdmin ? 'Vista completa (Admin BI)' : 'Vista autorizada por rol'}
        </p>
        <p className="mt-0.5 tabular-nums">
          {accessibleDashboards.length}{' '}
          {accessibleDashboards.length === 1 ? 'reporte disponible' : 'reportes disponibles'}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex min-h-[calc(100vh-4rem)]">
      {/* Barra lateral fija en escritorio */}
      <aside className="hidden lg:block w-[264px] shrink-0 bg-white dark:bg-[#0C1322] border-r border-[#E2E8F0] dark:border-[#1E293B] sticky top-16 h-[calc(100vh-4rem)]">
        {sidebarContent}
      </aside>

      {/* Cajón lateral deslizable en móvil */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#090F1A]/50 backdrop-blur-[1px]"
            onClick={onCloseMobileSidebar}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[280px] max-w-[85vw] bg-white dark:bg-[#0C1322] border-r border-[#E2E8F0] dark:border-[#1E293B] shadow-2xl h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Grilla principal de la Vitrina */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-7 max-w-[1320px] mx-auto w-full">
        {/* Encabezado contextual */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <div>
            <p className="text-xs font-semibold text-[#910048] dark:text-[#EAAA00]">
              Vitrina Institucional de BI
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {activeHeading}
            </h1>
          </div>
          <p className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
            Mostrando {filteredDashboards.length} de {accessibleDashboards.length}
          </p>
        </div>

        {/* Barra de búsqueda y filtro por tipo de herramienta */}
        <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Buscador */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar dashboard por título o descripción..."
              aria-label="Buscar dashboard por título o descripción"
              className="w-full h-11 pl-10 pr-9 rounded-xl border border-[#CBD5E1] dark:border-[#1E293B] bg-white dark:bg-[#111A2B] text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#910048]/25 focus:border-[#910048] dark:focus:ring-[#EAAA00]/30 dark:focus:border-[#EAAA00] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md inline-flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Control segmentado por herramienta (Todos / Power BI / Excel) */}
          <div
            role="group"
            aria-label="Filtrar por herramienta"
            className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] self-start md:self-auto"
          >
            {(['all', 'Power BI', 'Excel'] as ToolFilter[]).map((tool) => {
              const active = toolFilter === tool;
              const label = tool === 'all' ? 'Todos' : tool;
              return (
                <button
                  key={tool}
                  type="button"
                  onClick={() => setToolFilter(tool)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-display font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white shadow-sm'
                      : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtros rápidos de facultad en pantallas pequeñas/medianas (acceso directo complementario) */}
        {availableCategories.length > 1 && (
          <div className="lg:hidden mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                effectiveCategory === 'all'
                  ? 'bg-[#002d72] text-white border-[#002d72]'
                  : 'bg-white dark:bg-[#111A2B] text-[#334155] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B]'
              }`}
            >
              Todas las áreas
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleSelectCategory(cat.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  effectiveCategory === cat.name
                    ? 'bg-[#002d72] text-white border-[#002d72]'
                    : 'bg-white dark:bg-[#111A2B] text-[#334155] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#1E293B]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Grilla de tarjetas o estado vacío */}
        {filteredDashboards.length > 0 ? (
          <section
            aria-label="Catálogo de dashboards"
            className="mt-7 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
          >
            {filteredDashboards.map((dashboard) => (
              <DashboardCard
                key={dashboard.id}
                dashboard={dashboard}
                isFavorite={favoriteSet.has(dashboard.id)}
                onToggleFavorite={onToggleFavorite}
                onOpenDashboard={onOpenDashboard}
              />
            ))}
          </section>
        ) : (
          <section className="mt-10 bg-white dark:bg-[#111A2B] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-10 text-center max-w-lg mx-auto">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#F8FAFC] dark:bg-[#0C1322] border border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-center mb-4">
              {collection === 'favorites' ? (
                <Star className="w-5 h-5 text-[#EAAA00]" />
              ) : collection === 'recent' ? (
                <Clock className="w-5 h-5 text-[#002d72] dark:text-[#93C5FD]" />
              ) : (
                <Search className="w-5 h-5 text-[#64748B]" />
              )}
            </div>
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
              {collection === 'favorites' && !searchQuery && toolFilter === 'all'
                ? 'Aún no tienes dashboards favoritos'
                : collection === 'recent' && !searchQuery && toolFilter === 'all'
                  ? 'Sin dashboards vistos recientemente'
                  : 'No se encontraron dashboards'}
            </h2>
            <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
              {collection === 'favorites' && !searchQuery && toolFilter === 'all'
                ? 'Haz clic en la estrella de cualquier tablero para fijarlo aquí y acceder más rápido.'
                : collection === 'recent' && !searchQuery && toolFilter === 'all'
                  ? 'Cuando abras un tablero de Power BI o un archivo de Excel aparecerá automáticamente en tu historial reciente.'
                  : 'Prueba ajustando el texto de búsqueda, el tipo de herramienta o la facultad seleccionada.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#910048] hover:bg-[#75003A] text-white text-xs font-display font-semibold transition-colors cursor-pointer"
              >
                Ver todos los dashboards
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
