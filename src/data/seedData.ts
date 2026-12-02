import type { ActivityByEmail, DashboardItem, PortalUser } from '../types/portal';

export const ADMIN_EMAIL = 'dylanalcivar20@gmail.com';
export const BI_SUPPORT_EMAIL = 'pasante.bi@uide.edu.ec';
export const INSTITUTIONAL_EMAIL_DOMAIN = '@uide.edu.ec';
export const BI_REQUEST_MAILTO = `mailto:${BI_SUPPORT_EMAIL}?subject=${encodeURIComponent(
  'Solicitud de acceso al Portal BI UIDE'
)}`;

/**
 * Valida que el correo tenga formato válido y termine en @uide.edu.ec.
 * Se mantiene como única excepción controlada el correo del Super Admin configurado.
 */
export function isValidInstitutionalEmail(rawEmail: string): boolean {
  const email = rawEmail.trim().toLowerCase();
  if (!email) return false;
  if (email === ADMIN_EMAIL.toLowerCase()) return true;
  return /^[^\s@]+@uide\.edu\.ec$/i.test(email);
}

export const INITIAL_DASHBOARDS: DashboardItem[] = [
  {
    id: 'dash-med-01',
    title: 'Rendimiento Clínico y Rotaciones Hospitalarias',
    description:
      'Seguimiento de cupos en hospitales convenio, evaluaciones de internado rotativo y avance curricular de la Facultad de Medicina.',
    category: 'Medicina',
    tool: 'Power BI',
    url: 'https://app.powerbi.com/groups/uide-bi/reports/medicina-rotaciones-clinicas',
    updatedAt: '2026-11-28',
  },
  {
    id: 'dash-med-02',
    title: 'Matriz Operativa de Laboratorios de Simulación',
    description:
      'Control mensual de ocupación de salas de simulación clínica, insumos biomédicos y reservas docentes por semestre.',
    category: 'Medicina',
    tool: 'Excel',
    url: 'https://uideedu.sharepoint.com/sites/BI/Documentos/Medicina/Ocupacion_Laboratorios_2026.xlsx',
    downloadUrl:
      'https://uideedu.sharepoint.com/sites/BI/Documentos/Medicina/Ocupacion_Laboratorios_2026.xlsx?download=1',
    updatedAt: '2026-11-22',
  },
  {
    id: 'dash-fin-01',
    title: 'Ejecución Presupuestaria y Flujo de Caja',
    description:
      'Comparativo de presupuesto aprobado frente a devengado por centro de costos, sedes Quito, Guayaquil y Loja.',
    category: 'Finanzas',
    tool: 'Power BI',
    url: 'https://app.powerbi.com/groups/uide-bi/reports/finanzas-ejecucion-presupuestaria',
    updatedAt: '2026-11-30',
  },
  {
    id: 'dash-fin-02',
    title: 'Cartera de Becas, Descuentos y Recaudación',
    description:
      'Detalle descargable de morosidad por periodo académico, becas ASU vigentes y proyección de cobranza mensual.',
    category: 'Finanzas',
    tool: 'Excel',
    url: 'https://uideedu.sharepoint.com/sites/BI/Documentos/Finanzas/Cartera_Becas_2026.xlsx',
    updatedAt: '2026-11-19',
  },
  {
    id: 'dash-adm-01',
    title: 'Embudo de Admisiones y Matrícula Nueva',
    description:
      'Conversión de prospectos a matriculados por carrera, canal digital, campus y comparativa histórica interanual.',
    category: 'Admisiones',
    tool: 'Power BI',
    url: 'https://app.powerbi.com/groups/uide-bi/reports/admisiones-embudo-matricula',
    updatedAt: '2026-12-01',
  },
  {
    id: 'dash-ing-01',
    title: 'Retención Estudiantil y Titulación — Ingeniería',
    description:
      'Indicadores de permanencia por cohorte, materias críticas de primeros semestres y tasa de graduación oportuna.',
    category: 'Ingeniería',
    tool: 'Power BI',
    url: 'https://app.powerbi.com/groups/uide-bi/reports/ingenieria-retencion-titulacion',
    updatedAt: '2026-11-15',
  },
  {
    id: 'dash-ing-02',
    title: 'Inventario de Equipamiento y Licencias STEM',
    description:
      'Registro consolidado de licencias CAD/CAE, servidores de cómputo y cronograma de mantenimiento de laboratorios.',
    category: 'Ingeniería',
    tool: 'Excel',
    url: 'https://uideedu.sharepoint.com/sites/BI/Documentos/Ingenieria/Licencias_STEM_UIDE.xlsx',
    updatedAt: '2026-11-10',
  },
  {
    id: 'dash-rec-01',
    title: 'Tablero Estratégico de Rectorado y Alianza ASU',
    description:
      'KPIs ejecutivos de acreditación institucional, movilidad internacional, investigación indexada y satisfacción estudiantil.',
    category: 'Rectorado',
    tool: 'Power BI',
    url: 'https://app.powerbi.com/groups/uide-bi/reports/rectorado-estrategico-asu',
    updatedAt: '2026-12-01',
  },
];

export const INITIAL_USERS: PortalUser[] = [
  {
    id: 'user-admin-01',
    name: 'Dylan Alcívar',
    email: ADMIN_EMAIL,
    roleLabel: 'Jefe de Business Intelligence',
    isAdmin: true,
    allowedCategories: [],
    allowedDashboardIds: [],
  },
  {
    id: 'user-decano-01',
    name: 'Dr. Esteban Morales',
    email: 'decano.salud@uide.edu.ec',
    roleLabel: 'Decano — Ciencias de la Salud',
    isAdmin: false,
    allowedCategories: ['Medicina', 'Finanzas'],
    allowedDashboardIds: [],
  },
  {
    id: 'user-basic-01',
    name: 'Camila Paredes',
    email: 'nuevo.usuario@uide.edu.ec',
    roleLabel: 'Colaboradora Institucional',
    isAdmin: false,
    allowedCategories: [],
    allowedDashboardIds: [],
  },
];

export const INITIAL_ACTIVITY: ActivityByEmail = {
  [ADMIN_EMAIL]: {
    favoriteIds: ['dash-rec-01', 'dash-fin-01', 'dash-adm-01'],
    recentViews: [
      { dashboardId: 'dash-rec-01', viewedAt: '2026-12-01T15:20:00Z' },
      { dashboardId: 'dash-adm-01', viewedAt: '2026-12-01T11:10:00Z' },
    ],
  },
  'decano.salud@uide.edu.ec': {
    favoriteIds: ['dash-med-01'],
    recentViews: [{ dashboardId: 'dash-med-01', viewedAt: '2026-11-29T14:00:00Z' }],
  },
};

const SPANISH_MONTHS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export function formatUpdatedDate(isoDate: string): string {
  if (!isoDate) return 'Sin fecha';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = SPANISH_MONTHS[monthIdx] ?? match[2];
  return `${day} ${monthLabel} ${year}`;
}

export function resolveExcelDownloadUrl(dashboard: DashboardItem): string {
  if (dashboard.downloadUrl && dashboard.downloadUrl.trim().length > 0) {
    return dashboard.downloadUrl.trim();
  }
  const base = dashboard.url.trim();
  if (!base) return '#';
  if (/[?&]download=1(&|$)/i.test(base)) {
    return base;
  }
  return base.includes('?') ? `${base}&download=1` : `${base}?download=1`;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getAccessibleDashboards(
  user: PortalUser | null,
  allDashboards: DashboardItem[]
): DashboardItem[] {
  if (!user) return [];
  if (user.isAdmin) return allDashboards;

  const allowedCategorySet = new Set(
    user.allowedCategories.map((cat) => cat.trim().toLowerCase())
  );
  const allowedIdSet = new Set(user.allowedDashboardIds);

  return allDashboards.filter(
    (dash) =>
      allowedCategorySet.has(dash.category.trim().toLowerCase()) ||
      allowedIdSet.has(dash.id)
  );
}

export function getAllCategories(
  dashboards: DashboardItem[],
  extraCategories: string[] = []
): string[] {
  const map = new Map<string, string>();
  for (const dash of dashboards) {
    const clean = dash.category.trim();
    if (clean && !map.has(clean.toLowerCase())) {
      map.set(clean.toLowerCase(), clean);
    }
  }
  for (const cat of extraCategories) {
    const clean = cat.trim();
    if (clean && !map.has(clean.toLowerCase())) {
      map.set(clean.toLowerCase(), clean);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'es'));
}
