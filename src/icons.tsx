import React from "react";

/* Jeu d'icônes SVG inline — trait 1.8, viewBox 24 */
const P: Record<string, React.ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></>,
  cart: <><circle cx="9" cy="20" r="1.4" /><circle cx="17.5" cy="20" r="1.4" /><path d="M2.5 3.5h2.6l2.4 12h10.6l2.4-8.5H6.2" /></>,
  heart: <path d="M12 20.5s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.6a5.2 5.2 0 0 1 9.3 4.9c-1.8 4.4-9.3 9-9.3 9Z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20.5c1.4-3.6 4.4-5.5 8-5.5s6.6 1.9 8 5.5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9S14.6 18.5 12 21c-2.6-2.5-3.9-5.5-3.9-9S9.4 5.5 12 3Z" /></>,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronUp: <path d="m6 15 6-6 6 6" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  menu: <path d="M3.5 6h17M3.5 12h17M3.5 18h11" />,
  x: <path d="m5.5 5.5 13 13m0-13-13 13" />,
  phone: <path d="M5 4h4l1.5 4.5L8 10a13 13 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  mail: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></>,
  whatsapp: <><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" /><path d="M8.8 8.6c-.4 1.9 2.4 6.4 6.4 6.8l1-1.8-2.1-1.2-.9.9c-1-.5-2-1.6-2.4-2.6l.9-.9-1.2-2.1Z" /></>,
  star: <path d="m12 3.6 2.5 5.2 5.7.7-4.2 4 1.1 5.6L12 16.4 6.9 19l1.1-5.6-4.2-4 5.7-.7Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <><path d="M4 6.5h16M9.5 4h5M6.5 6.5l1 13h9l1-13" /><path d="M10 10.5v5.5M14 10.5v5.5" /></>,
  edit: <><path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17Z" /><path d="m14 8.5 3 3" /></>,
  check: <path d="m4.5 12.5 5 5L19.5 7" />,
  truck: <><path d="M2.5 6h11v10h-11zM13.5 9h4.5l3 3.5V16h-3" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="16.5" cy="17.5" r="1.8" /></>,
  box: <><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5Z" /><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" /></>,
  alert: <><path d="M12 3.5 22 20H2Z" /><path d="M12 9.5v5M12 17.2v.3" /></>,
  gauge: <><path d="M4 14a8 8 0 1 1 16 0" /><path d="M12 14 15.5 9" /><path d="M4 18h16" /></>,
  wrench: <path d="M14.5 6.5a4 4 0 0 0-5.4 4.8L3.5 17a2 2 0 0 0 3 3l5.7-5.6a4 4 0 0 0 4.8-5.4l-2.6 2.6-2.4-.6-.6-2.4Z" />,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></>,
  filter: <path d="M4 5h16l-6.2 7.4V19l-3.6-2v-4.6Z" />,
  arrowRight: <path d="M4 12h16m-6-6 6 6-6 6" />,
  download: <><path d="M12 3.5V15m0 0-4.5-4.5M12 15l4.5-4.5" /><path d="M4 18.5h16" /></>,
  printer: <><path d="M7 8V3.5h10V8" /><rect x="4" y="8" width="16" height="8" rx="1.5" /><path d="M7 13.5h10v7H7Z" /></>,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="17.5" cy="5.5" r="2.5" /><circle cx="17.5" cy="18.5" r="2.5" /><path d="m8.3 10.7 7-4M8.3 13.3l7 4" /></>,
  compare: <><path d="M8 4 4 8l4 4M4 8h12" /><path d="m16 12 4 4-4 4M20 16H8" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
  logout: <><path d="M14 4H6v16h8" /><path d="M10 12h10m-4-4 4 4-4 4" /></>,
  dashboard: <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="4.5" rx="1" /><rect x="13.5" y="11" width="7" height="9.5" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /></>,
  invoice: <><path d="M6 3.5h12v17l-2.4-1.5-2.4 1.5-2.4-1.5-2.4 1.5-2.4-1.5Z" /><path d="M9 8.5h6M9 12h6M9 15.5h3.5" /></>,
  users: <><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c1-3.3 3.4-5 6.5-5s5.5 1.7 6.5 5" /><path d="M15.5 5.5a3.5 3.5 0 0 1 0 6.6M17.5 15.4c1.9.7 3.3 2.2 4 4.6" /></>,
  tag: <><path d="m12.5 3.5 8 8L12 20l-8-8V3.5Z" transform="rotate(90 12 12)" /><circle cx="8" cy="8" r="1.4" /></>,
  bell: <><path d="M6 16v-6a6 6 0 0 1 12 0v6l1.5 2.5h-15Z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.15-1.4l2-1.55-2-3.46-2.35.95a7 7 0 0 0-2.42-1.4L13.7 2.6h-3.4l-.38 2.54a7 7 0 0 0-2.42 1.4l-2.35-.95-2 3.46 2 1.55A7 7 0 0 0 5 12c0 .48.05.95.15 1.4l-2 1.55 2 3.46 2.35-.95a7 7 0 0 0 2.42 1.4l.38 2.54h3.4l.38-2.54a7 7 0 0 0 2.42-1.4l2.35.95 2-3.46-2-1.55c.1-.45.15-.92.15-1.4Z" /></>,
  clipboard: <><rect x="5" y="5" width="14" height="16" rx="1.5" /><path d="M9 5V3.5h6V5M9 11h6M9 15h4" /></>,
  card: <><rect x="2.5" y="5.5" width="19" height="13" rx="2" /><path d="M2.5 10h19M6 14.5h4" /></>,
  cash: <><rect x="2.5" y="6.5" width="19" height="11" rx="1.5" /><circle cx="12" cy="12" r="2.6" /><path d="M5.5 9.5h.01M18.5 14.5h.01" /></>,
  bank: <><path d="m3 9 9-5.5L21 9v1.5H3Z" /><path d="M5 10.5V18M9.5 10.5V18M14.5 10.5V18M19 10.5V18M3 18h18v2.5H3Z" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="1.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></>,
  refresh: <><path d="M20 5v5h-5" /><path d="M20 10a8 8 0 1 0 1.5 5" transform="rotate(-40 12 12)" /></>,
  zap: <path d="M13 2.5 4.5 13.5H11L9.5 21.5 19 10h-6.5Z" />,
  shield: <><path d="M12 3 5 5.8v6c0 4.4 3 7.7 7 9.2 4-1.5 7-4.8 7-9.2v-6Z" /><path d="m9 11.5 2.2 2.2L15.5 9.5" /></>,
  award: <><circle cx="12" cy="9" r="5.5" /><path d="m8.8 13.5-1.6 7 4.8-2.6 4.8 2.6-1.6-7" /></>,
  headset: <><path d="M4.5 13.5v-2a7.5 7.5 0 0 1 15 0v2" /><rect x="3.5" y="13" width="4" height="6" rx="1.5" /><rect x="16.5" y="13" width="4" height="6" rx="1.5" /><path d="M19.5 19v.5a2.5 2.5 0 0 1-2.5 2.5h-3" /></>,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" /><rect x="13.5" y="4" width="6.5" height="6.5" /><rect x="4" y="13.5" width="6.5" height="6.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" /></>,
  list: <path d="M8.5 6h12M8.5 12h12M8.5 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  car: <><path d="M4 16v-3.5L6 7a2 2 0 0 1 1.8-1.2h8.4A2 2 0 0 1 18 7l2 5.5V16" /><path d="M3 12h18v4h-2.5M3 16h2.5m4 0h5" /><circle cx="7.3" cy="16" r="1.8" /><circle cx="16.7" cy="16" r="1.8" /></>,
  moto: <><circle cx="5.5" cy="16.5" r="3" /><circle cx="18.5" cy="16.5" r="3" /><path d="M5.5 16.5 9 9h4l2.5 4h3M9 9H6.5" /><path d="m11.5 13 3 3.5h4" /></>,
  bike: <><circle cx="5.5" cy="16" r="3.5" /><circle cx="18.5" cy="16" r="3.5" /><path d="M5.5 16 9 8h3l3 8M9 8 12 16M12 8h3.5" /></>,
  helmet: <><path d="M4 12a8 8 0 0 1 16 0v5h-6l-2 2.5V17H4Z" /><path d="M12 4v4" /></>,
  drill: <><path d="M3 8h12v4H7l-1 7H4l1-7H3Z" /><path d="M15 9h3l3 1-3 1h-3M6 8V5.5h6" /></>,
  oil: <><path d="M9 3h6v3l2 4v10a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V10l2-4Z" /><path d="M7 14h10" /></>,
  building: <><path d="M4 21V6.5L12 3v18M12 21h8V9l-8-2.5" /><path d="M7 9h2M7 12.5h2M7 16h2M15 12h2M15 15.5h2M2 21h20" /></>,
  file: <><path d="M6 3.5h8l4 4V20.5H6Z" /><path d="M14 3.5v4h4" /></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="1.5" /><path d="M15.5 8.5v-5h-12v12h5" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10.5h14V9M10 13h4" /></>,
  import: <><path d="M12 3v11m0 0 4-4m-4 4-4-4" /><path d="M4 17v3h16v-3" /></>,
  send: <path d="m3.5 11 17-7-4.5 16.5-4.8-6.2L3.5 11Zm7.7 3.3L20.5 4" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
  chart: <><path d="M4 4v16h16" /><path d="m7.5 14 3.5-4 3 2.5 4.5-6" /></>,
  percent: <><path d="m5 19 14-14" /><circle cx="7.5" cy="7.5" r="2.2" /><circle cx="16.5" cy="16.5" r="2.2" /></>,
  warehouse: <><path d="M3 20V9l9-5 9 5v11" /><path d="M7 20v-7h10v7M7 16.5h10" /></>,
  history: <><path d="M4 12a8 8 0 1 1 2.3 5.6" /><path d="M4 17.5V13h4.5" /><path d="M12 8v4l3 2" /></>,
  upload: <><path d="M12 15V3.5m0 0L7.5 8M12 3.5 16.5 8" /><path d="M4 17.5v3h16v-3" /></>,
  image: <><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><circle cx="9" cy="10" r="1.8" /><path d="m4.5 17.5 4.8-4.8 3.2 3.2 3-3 4 4" /></>,
  camera: <><path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.4" /></>,
};

export function Ic({ name, size = 20, className = "", sw = 1.8 }: { name: keyof typeof P | string; size?: number; className?: string; sw?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {P[name as string] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}

/* Logo FIGGY — hexagone engrenage + F rouge */
export function Logo({ size = 40, light = true, compact = false }: { size?: number; light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
        <path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" fill="#0B2244" stroke="#D90000" strokeWidth="2" />
        <path d="M24 8.2 37.5 16v16L24 39.8 10.5 32V16Z" fill="#06152B" />
        <path d="M17 14h14v4.6h-8.6v4.2h7.2v4.6h-7.2V34H17Z" fill="#D90000" />
        <circle cx="35.5" cy="13" r="2.2" fill="#D90000" />
      </svg>
      <span className="leading-none min-w-0">
        <span className={`font-display font-bold tracking-wide block ${light ? "text-white" : "text-navy-950"}`} style={{ fontSize: size * (compact ? 0.5 : 0.42) }}>
          FIGGY
        </span>
        {!compact && (
          <span className={`font-display block tracking-[0.18em] ${light ? "text-steel-300" : "text-steel-500"}`} style={{ fontSize: size * 0.16 }}>
            CHIMANUKA · QUINCAILLERIE
          </span>
        )}
      </span>
    </span>
  );
}
