import type { CSSProperties } from "react";

/**
 * Logo de Clau dibujado como SVG (ver brand/kit/master).
 * El nombre «clau» está construido con trazados: no lo sustituyas por texto.
 */

const SYMBOL_PATH =
  "M40,224 V60 A20,20 0 0 1 60,40 H122 V90.7 A26,26 0 0 0 117,139.56 L112,196 H144 L139,139.56 A26,26 0 0 0 134,90.7 V72 H196 A20,20 0 0 1 216,92 V224 Z";

type MarkProps = {
  className?: string;
  style?: CSSProperties;
  /** Color de relleno. Por defecto, el color de texto actual. */
  color?: string;
  /** Si se da, el SVG se anuncia como imagen con este nombre. */
  title?: string;
};

function a11y(title?: string) {
  return title
    ? ({ role: "img", "aria-label": title } as const)
    : ({ "aria-hidden": true } as const);
}

export function ClauSymbol({ className, style, color = "currentColor", title }: MarkProps) {
  return (
    <svg viewBox="40 40 176 184" className={className} style={style} {...a11y(title)}>
      <path fill={color} d={SYMBOL_PATH} />
    </svg>
  );
}

export function ClauWordmark({ className, style, color = "currentColor", title }: MarkProps) {
  return (
    <svg viewBox="16 24 466 176" className={className} style={style} {...a11y(title)}>
      <g fill={color}>
        <path d="M121.96,101.43 A60,60 0 1 0 121.96,178.57 L100.51,160.57 A32,32 0 1 1 100.51,119.43 Z" />
        <rect x="160" y="24" width="28" height="176" />
        <path
          fillRule="evenodd"
          d="M212,140 A60,60 0 1 0 332,140 A60,60 0 1 0 212,140 Z M240,140 A32,32 0 1 0 304,140 A32,32 0 1 0 240,140 Z"
        />
        <rect x="304" y="80" width="28" height="120" />
        <path d="M362,80 H390 V140 A32,32 0 0 0 454,140 V80 H482 V140 A60,60 0 0 1 362,140 Z" />
        <rect x="454" y="140" width="28" height="60" />
      </g>
    </svg>
  );
}

type LogoProps = {
  /** "light" para fondos claros; "dark" para fondos pino o tinta. */
  variant?: "light" | "dark";
  /** Altura del símbolo en px; el nombre se ajusta en proporción (0,766). */
  size?: number;
  className?: string;
};

export function ClauLogo({ variant = "light", size = 30, className }: LogoProps) {
  const symbolColor = variant === "light" ? "var(--color-pino)" : "var(--color-lima)";
  const wordColor = variant === "light" ? "var(--color-tinta)" : "#FFFFFF";
  return (
    <span
      className={`inline-flex items-end ${className ?? ""}`}
      style={{ gap: Math.round(size * 0.3) }}
      role="img"
      aria-label="Clau"
    >
      <ClauSymbol color={symbolColor} style={{ height: size, width: "auto" }} />
      <ClauWordmark color={wordColor} style={{ height: size * 0.766, width: "auto" }} />
    </span>
  );
}
