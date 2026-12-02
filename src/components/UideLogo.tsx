import React from 'react';

interface UideIsotipoProps {
  height?: number;
  variant?: 'auto' | 'light' | 'dark';
  className?: string;
}

/**
 * Isotipo oficial de la UIDE (conformado por la «u» y la «i»).
 * Trazado vectorial fiel al Manual de Lineamientos de Marca UIDE:
 * - Sobre fondo claro (positivo): «u» en Vino UIDE (#910048) + «i» en Dorado UIDE (#EAAA00)
 * - Sobre fondo oscuro (negativo): «u» en Blanco (#FFFFFF) + «i» en Dorado UIDE (#EAAA00)
 * Nunca deformar ni invertir los colores del isotipo.
 */
export const UideIsotipo: React.FC<UideIsotipoProps> = ({
  height = 36,
  variant = 'auto',
  className = '',
}) => {
  // Relación de aspecto exacta del manual oficial: 215.83 x 318.57
  const width = Number(((height * 215.83) / 318.57).toFixed(2));

  const uFillClass =
    variant === 'light'
      ? 'fill-[#910048]'
      : variant === 'dark'
        ? 'fill-white'
        : 'fill-[#910048] dark:fill-white';

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 216 319"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Trazo exterior «u» */}
      <path
        d="M214.08 215.98 C213.63 215.98 213.25 216.30 213.16 216.73 L213.16 216.73 C205.36 240.98 182.59 258.74 155.93 258.86 C122.73 259.01 95.75 232.03 95.60 198.55 L95.61 38.46 L0.00 0.00 L0.08 204.95 C0.26 245.61 22.58 280.99 55.47 299.50 L55.47 299.51 L57.55 300.70 C88.93 318.57 127.42 318.47 158.70 300.44 L158.71 300.44 L158.70 300.43 C189.20 283.96 210.89 253.13 214.99 216.97 C215.00 216.94 215.00 216.91 215.00 216.89 C214.98 216.39 214.58 215.98 214.08 215.98 Z"
        className={`${uFillClass} transition-colors duration-200`}
      />
      {/* Pilar interior «i» siempre en Dorado UIDE (#EAAA00) */}
      <path
        d="M120.16 48.34 L120.16 190.84 C120.27 217.37 141.70 238.93 168.14 238.81 C194.47 238.70 215.83 216.95 215.71 190.42 L215.71 86.77 Z"
        fill="#EAAA00"
      />
    </svg>
  );
};

interface UideLogoProps {
  size?: 'sm' | 'md' | 'lg';
  compact?: boolean;
  variant?: 'auto' | 'light' | 'dark';
  className?: string;
}

/**
 * Logotipo institucional horizontal oficial UIDE + afiliación ASU.
 * Respeta la estructura exacta del manual (Secciones 02, 04, 05 y 06):
 * - Isotipo a la izquierda + UIDE en negrita a la derecha
 * - «Powered by» y «Arizona State University®» alineados debajo de UIDE
 * - Positivo (fondo claro): Vino UIDE (#910048) y Dorado (#EAAA00)
 * - Negativo (fondo oscuro): Blanco (#FFFFFF) y Dorado (#EAAA00)
 */
export const UideLogo: React.FC<UideLogoProps> = ({
  size = 'md',
  compact = false,
  variant = 'auto',
  className = '',
}) => {
  const isotipoHeight = size === 'sm' ? 36 : size === 'lg' ? 54 : 44;

  const textColorClass =
    variant === 'light'
      ? 'text-[#910048]'
      : variant === 'dark'
        ? 'text-white'
        : 'text-[#910048] dark:text-white';

  const gapClass = size === 'sm' ? 'gap-2.5' : size === 'lg' ? 'gap-3.5' : 'gap-3';

  const wordmarkClass =
    size === 'sm'
      ? 'text-[22px] leading-[0.9] tracking-[-0.02em]'
      : size === 'lg'
        ? 'text-[34px] leading-[0.9] tracking-[-0.02em]'
        : 'text-[27px] leading-[0.9] tracking-[-0.02em]';

  const poweredByClass =
    size === 'sm'
      ? 'text-[8.5px] leading-[1.15] mt-1'
      : size === 'lg'
        ? 'text-[11px] leading-[1.15] mt-1.5'
        : 'text-[9.5px] leading-[1.15] mt-1';

  const asuClass =
    size === 'sm'
      ? 'text-[10.5px] leading-[1.1]'
      : size === 'lg'
        ? 'text-[14px] leading-[1.1]'
        : 'text-[12px] leading-[1.1]';

  return (
    <div
      className={`inline-flex items-center ${gapClass} select-none shrink-0 ${className}`}
      aria-label="UIDE — Powered by Arizona State University"
    >
      <UideIsotipo height={isotipoHeight} variant={variant} />

      <div className="flex flex-col justify-center">
        <span
          className={`font-display font-extrabold whitespace-nowrap transition-colors duration-200 ${textColorClass} ${wordmarkClass}`}
        >
          UIDE
        </span>

        {!compact && (
          <div className="flex flex-col">
            <span
              className={`font-display font-bold whitespace-nowrap transition-colors duration-200 ${textColorClass} ${poweredByClass}`}
            >
              Powered by
            </span>
            <span
              className={`font-display font-bold whitespace-nowrap transition-colors duration-200 ${textColorClass} ${asuClass}`}
            >
              Arizona State University
              <sup className="text-[0.65em] font-semibold ml-0.5">®</sup>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
