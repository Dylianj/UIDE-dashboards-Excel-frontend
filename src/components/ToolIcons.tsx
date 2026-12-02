import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Ícono SVG limpio de Microsoft Power BI armonizado con Dorado UIDE (#EAAA00).
 * Mantiene la silueta oficial de 3 barras ascendentes redondeadas.
 */
export const PowerBiIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Barra trasera derecha (más alta) */}
    <rect x="16.5" y="3.5" width="7" height="21" rx="1.8" fill="#C48B00" />
    {/* Barra intermedia */}
    <rect x="10.5" y="8.5" width="7" height="16" rx="1.8" fill="#EAAA00" />
    {/* Barra frontal izquierda (más baja) */}
    <rect
      x="4.5"
      y="14"
      width="7"
      height="10.5"
      rx="1.8"
      fill="#F5C94C"
    />
  </svg>
);

/**
 * Ícono SVG limpio de Microsoft Excel / SharePoint en Azul Marino UIDE (#002d72)
 * respetando la paleta estricta de 3 colores institucionales + neutros.
 */
export const ExcelIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Libro / Hoja base */}
    <rect
      x="9"
      y="3.5"
      width="15.5"
      height="21"
      rx="2.2"
      className="fill-[#002d72]/10 stroke-[#002d72] dark:fill-[#60A5FA]/15 dark:stroke-[#93C5FD]"
      strokeWidth="1.5"
    />
    {/* División de celdas */}
    <path
      d="M16.5 4.2V23.8M9.8 10H23.7M9.8 14H23.7M9.8 18H23.7"
      className="stroke-[#002d72]/45 dark:stroke-[#93C5FD]/55"
      strokeWidth="1.2"
    />
    {/* Placa frontal X */}
    <rect
      x="3"
      y="7.5"
      width="12.5"
      height="13"
      rx="2"
      className="fill-[#002d72] dark:fill-[#1E40AF]"
    />
    <path
      d="M6.8 11.1L11.7 16.9M11.7 11.1L6.8 16.9"
      stroke="#FFFFFF"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
  </svg>
);

/** Marca oficial de 4 mosaicos para el botón de acceso corporativo Microsoft Entra ID */
export const MicrosoftLogoIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 21 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="1" width="9" height="9" fill="#F25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
    <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
    <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
  </svg>
);
