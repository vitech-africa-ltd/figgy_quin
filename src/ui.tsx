import React, { useEffect, useRef, useState } from "react";
import { useApp, useCountdown } from "./store";
import { Ic } from "./icons";
import type { Product } from "./data";
import { bytesLabel, compressImage, validateImageFile, ACCEPTED_TYPES } from "./files";

/* ---------- Révélation au scroll ---------- */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (el.classList.add("is-in"), io.disconnect())),
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------- Compteur animé ---------- */
export function CountUp({ to, suffix = "", duration = 1500 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / duration);
          setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {val.toLocaleString("fr-FR")}
      {suffix}
    </span>
  );
}

/* ---------- Image avec skeleton de chargement ---------- */
export function Img({ src, alt, className = "", imgClassName = "" }: { src: string; alt: string; className?: string; imgClassName?: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      {!loaded && <span className="absolute inset-0 skeleton" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-all duration-700 ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
      />
    </span>
  );
}

/* ---------- Initiales ---------- */
export const initials = (name: string) =>
  name.trim().split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "?";

/* ---------- Avatar (photo ou initiales) ---------- */
export function Avatar({ src, name, className = "w-9 h-9 text-sm", ring = false }: { src?: string; name: string; className?: string; ring?: boolean }) {
  return src ? (
    <img src={src} alt={name} className={`${className} rounded-full object-cover ${ring ? "ring-2 ring-brand-600 ring-offset-2 ring-offset-navy-950" : ""}`} />
  ) : (
    <span className={`${className} rounded-full grid place-items-center bg-brand-600 text-white font-display font-bold`}>{initials(name)}</span>
  );
}

/* ---------- Sélecteur de photo depuis la machine (aperçu + confirmation) ---------- */
export function PhotoChanger({
  current, name, onConfirm, label = "Changer la photo", sizeClass = "w-24 h-24", compact = false,
}: {
  current?: string; name: string; onConfirm: (dataUrl: string) => void; label?: string; sizeClass?: string; compact?: boolean;
}) {
  const { toast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ name: string; size: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const onFile = async (f: File | undefined) => {
    setError("");
    const err = validateImageFile(f);
    if (err) { setError(err); return; }
    setBusy(true);
    try {
      const dataUrl = await compressImage(f!, 800, 0.86);
      setPending(dataUrl);
      setMeta({ name: f!.name, size: bytesLabel(f!.size) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de traiter cette image.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const confirm = () => {
    if (!pending) return;
    onConfirm(pending);
    toast("Photo mise à jour — elle sera conservée après reconnexion.");
    setPending(null);
    setMeta(null);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      <div className="flex items-center gap-4">
        <div className="relative group shrink-0">
          {current ? (
            <img src={current} alt={name} className={`${sizeClass} rounded-full object-cover ring-2 ring-steel-200`} />
          ) : (
            <span className={`${sizeClass} rounded-full grid place-items-center bg-navy-950 text-white font-display font-bold text-2xl`}>{initials(name)}</span>
          )}
          <button
            type="button"
            onClick={openPicker}
            aria-label={label}
            title={label}
            className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full grid place-items-center bg-brand-600 text-white border-2 border-white shadow-lift hover:bg-brand-700 hover:scale-105 active:scale-95 transition-all"
          >
            {busy ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Ic name="camera" size={16} />}
          </button>
        </div>
        {!compact && (
          <div className="min-w-0">
            <button type="button" onClick={openPicker} className="font-display font-bold text-sm text-navy-950 hover:text-brand-600 transition-colors inline-flex items-center gap-2">
              <Ic name="camera" size={15} className="text-brand-600" /> {label}
            </button>
            <p className="text-[11px] text-steel-500 mt-1 leading-snug">JPG, PNG ou WEBP · 8 Mo max. La photo est compressée puis stockée sur cet appareil.</p>
            {error && <p className="flex items-center gap-1.5 text-xs text-brand-600 font-semibold mt-1.5"><Ic name="alert" size={13} /> {error}</p>}
          </div>
        )}
      </div>

      <Modal open={!!pending} onClose={() => { setPending(null); setMeta(null); setError(""); }} title="Aperçu de la nouvelle photo">
        {pending && (
          <div>
            <div className="flex flex-col items-center">
              <img src={pending} alt="Aperçu" className="w-40 h-40 rounded-full object-cover ring-4 ring-navy-950/10" />
              {meta && <p className="text-xs text-steel-500 mt-3 font-mono">{meta.name} · {meta.size}</p>}
            </div>
            <p className="text-xs text-steel-500 text-center mt-3">Vérifiez l'aperçu avant de valider. L'ancienne photo sera remplacée uniquement après confirmation.</p>
            <div className="flex gap-2.5 mt-5">
              <button onClick={() => { setPending(null); setMeta(null); }} className="flex-1 border border-steel-300 text-steel-600 hover:border-navy-950 hover:text-navy-950 font-display font-bold text-sm py-3 transition-colors">Annuler</button>
              <button onClick={confirm} className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm py-3 transition-colors inline-flex items-center justify-center gap-2">
                <Ic name="check" size={16} /> Mettre à jour
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------- Toasts ---------- */
export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="fixed z-[90] top-20 left-1/2 -translate-x-1/2 flex flex-col gap-2 items-center pointer-events-none no-print px-4 w-full sm:w-auto">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-pop flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold shadow-lift border ${
            t.kind === "error"
              ? "bg-brand-600 border-brand-700 text-white"
              : t.kind === "info"
              ? "bg-navy-800 border-navy-700 text-white"
              : "bg-navy-950 border-brand-600 text-white"
          }`}
        >
          <Ic name={t.kind === "error" ? "alert" : t.kind === "info" ? "bell" : "check"} size={17} />
          {t.msg}
        </div>
      ))}
    </div>
  );
}

/* ---------- Badges stock ---------- */
export function StockBadge({ p, verbose = false }: { p: Product; verbose?: boolean }) {
  const { t } = useApp();
  const avail = p.stock - p.reserved;
  if (avail <= 0)
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand-600">
        <span className="w-2 h-2 rounded-full bg-brand-600" /> {t("outOfStock")}
      </span>
    );
  if (avail <= p.minStock)
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-amber-600">
        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse-dot" /> {t("lowStock")}
        {verbose && <span className="font-semibold text-steel-500">({avail} dispo)</span>}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-emerald-600">
      <span className="w-2 h-2 rounded-full bg-emerald-500" /> {t("inStock")}
      {verbose && <span className="font-semibold text-steel-500">({avail} dispo)</span>}
    </span>
  );
}

/* ---------- Prix ---------- */
export function Price({ p, size = "md" }: { p: Product; size?: "sm" | "md" | "lg" }) {
  const { fmt } = useApp();
  const cls = size === "lg" ? "text-3xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <div className="flex items-baseline gap-2 flex-wrap">
      <span className={`font-display font-bold ${cls} ${p.oldPrice ? "text-brand-600" : "text-navy-950"}`}>{fmt(p.price)}</span>
      {p.oldPrice && <span className="text-sm text-steel-400 line-through font-semibold">{fmt(p.oldPrice)}</span>}
    </div>
  );
}

/* ---------- Étoiles ---------- */
export function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= Math.round(rating) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6">
          <path d="m12 3.6 2.5 5.2 5.7.7-4.2 4 1.1 5.6L12 16.4 6.9 19l1.1-5.6-4.2-4 5.7-.7Z" />
        </svg>
      ))}
    </span>
  );
}

/* ---------- Carte produit ---------- */
export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { fmt, addToCart, toggleWish, wishlist, nav, t, toggleCompare, compare } = useApp();
  const avail = p.stock - p.reserved;
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const wished = wishlist.includes(p.sku);
  return (
    <Reveal delay={(index % 4) * 70}>
      <article className="group card-lift bg-white border border-steel-200 hover:border-navy-300 shadow-card flex flex-col h-full">
        <div className="relative overflow-hidden cursor-pointer" onClick={() => nav(`/produit/${p.sku}`)}>
          <Img src={p.images[0]} alt={p.name} className="aspect-[4/3] bg-navy-950" imgClassName="group-hover:scale-105" />
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            {off > 0 && (
              <span className="clip-tag bg-brand-600 text-white font-display font-bold text-xs px-2.5 py-1 tracking-wider">-{off}%</span>
            )}
            {p.isNew && <span className="clip-tag bg-navy-800 text-white font-display font-bold text-xs px-2.5 py-1 tracking-wider border border-navy-600">NEW</span>}
          </div>
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            <button
              aria-label="Favori"
              onClick={(e) => { e.stopPropagation(); toggleWish(p.sku); }}
              className={`w-8 h-8 grid place-items-center border transition-all ${wished ? "bg-brand-600 border-brand-600 text-white" : "bg-white/95 border-steel-200 text-navy-950 hover:text-brand-600"}`}
            >
              <Ic name="heart" size={15} />
            </button>
            <button
              aria-label="Comparer"
              onClick={(e) => { e.stopPropagation(); toggleCompare(p.sku); }}
              className={`w-8 h-8 grid place-items-center border transition-all ${compare.includes(p.sku) ? "bg-navy-800 border-navy-800 text-white" : "bg-white/95 border-steel-200 text-navy-950 hover:text-navy-600"}`}
            >
              <Ic name="compare" size={15} />
            </button>
          </div>
        </div>
        <div className="p-4 flex flex-col gap-2 flex-1">
          <div className="flex items-center justify-between text-[11px] font-bold tracking-widest text-steel-400 uppercase">
            <span>{p.brand}</span>
            <span className="font-mono">{p.sku}</span>
          </div>
          <h3
            className="font-display font-semibold text-[15px] leading-snug text-navy-950 cursor-pointer hover:text-brand-600 transition-colors line-clamp-2"
            onClick={() => nav(`/produit/${p.sku}`)}
          >
            {p.name}
          </h3>
          <div className="flex items-center gap-2">
            <Stars rating={p.rating} />
            <span className="text-xs text-steel-500 font-semibold">{p.rating} · {p.reviews.length} avis</span>
          </div>
          <div className="mt-auto flex items-end justify-between gap-2 pt-1">
            <div>
              <Price p={p} />
              <div className="mt-1"><StockBadge p={p} /></div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              disabled={avail <= 0}
              onClick={() => addToCart(p.sku)}
              className="btn-sweep flex-1 inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:bg-steel-300 disabled:cursor-not-allowed text-white font-display font-semibold text-sm tracking-wide px-3 py-2.5 transition-colors active:scale-[0.98]"
            >
              <Ic name="cart" size={16} /> {avail <= 0 ? t("outOfStock") : t("addToCart")}
            </button>
            <button
              aria-label={t("buyNow")}
              title={t("buyNow")}
              onClick={() => { addToCart(p.sku, 1, true); nav("/checkout"); }}
              className="px-3 border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white transition-colors"
            >
              <Ic name="zap" size={16} />
            </button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/* ---------- Titre de section ---------- */
export function SectionHead({ kicker, title, sub, light = false, right }: { kicker: string; title: string; sub?: string; light?: boolean; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className="h-[3px] w-9 bg-brand-600 inline-block" />
          <span className={`font-display font-semibold text-xs tracking-[0.22em] uppercase ${light ? "text-steel-300" : "text-steel-500"}`}>{kicker}</span>
        </div>
        <h2 className={`font-display font-bold text-3xl md:text-4xl tracking-tight ${light ? "text-white" : "text-navy-950"}`}>{title}</h2>
        {sub && <p className={`mt-2 max-w-xl ${light ? "text-steel-300" : "text-steel-600"}`}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/* ---------- Compte à rebours ---------- */
export function Countdown({ target, light = true }: { target: string; light?: boolean }) {
  const { t } = useApp();
  const left = useCountdown(target);
  const cell = `${light ? "bg-white/10 border-white/15 text-white" : "bg-navy-950 border-navy-800 text-white"}`;
  const lab = `${light ? "text-steel-300" : "text-steel-500"}`;
  const units = [
    [left.d, "J"],
    [left.h, "H"],
    [left.m, "MIN"],
    [left.s, "SEC"],
  ] as const;
  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      <span className={`hidden sm:inline text-xs font-display font-semibold tracking-widest uppercase mr-1 ${lab}`}>{t("endsIn")}</span>
      {units.map(([v, l], i) => (
        <React.Fragment key={l}>
          <div className={`border px-1.5 sm:px-2.5 py-1.5 min-w-[44px] sm:min-w-[52px] text-center ${cell}`}>
            <div className="font-display font-bold text-base sm:text-xl leading-none tabular-nums">{String(v).padStart(2, "0")}</div>
            <div className={`text-[8px] sm:text-[9px] tracking-[0.2em] mt-0.5 ${lab}`}>{l}</div>
          </div>
          {i < 3 && <span className="font-display font-bold text-brand-500 text-base sm:text-lg -mt-4">:</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ---------- Modale ---------- */
export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/70 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative animate-pop bg-white border-t-4 border-brand-600 shadow-lift w-full ${wide ? "max-w-3xl" : "max-w-lg"} max-h-[88vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-steel-200 sticky top-0 bg-white z-10">
          <h3 className="font-display font-bold text-lg text-navy-950">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 grid place-items-center border border-steel-300 hover:bg-navy-950 hover:text-white transition-colors">
            <Ic name="x" size={15} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------- État vide ---------- */
export function Empty({ icon = "box", title, sub, action }: { icon?: string; title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 grid place-items-center border-2 border-dashed border-steel-300 text-steel-400 mb-4 rotate-3">
        <Ic name={icon} size={28} />
      </div>
      <p className="font-display font-bold text-lg text-navy-950">{title}</p>
      {sub && <p className="text-sm text-steel-500 mt-1 max-w-sm">{sub}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------- Champ formulaire ---------- */
export function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold tracking-wide uppercase text-steel-600 mb-1.5">{label}</span>
      {children}
      {error && (
        <span className="flex items-center gap-1 text-xs text-brand-600 font-semibold mt-1">
          <Ic name="alert" size={12} /> {error}
        </span>
      )}
    </label>
  );
}
export const inputCls =
  "w-full border border-steel-300 bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-steel-400 focus:outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-800/15 transition-shadow";

/* ---------- QR décoratif déterministe ---------- */
export function QrBlock({ size = 120 }: { size?: number }) {
  const cells: React.ReactNode[] = [];
  const n = 21;
  let seed = 20260214;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const finder = (x < 7 && y < 7) || (x > n - 8 && y < 7) || (x < 7 && y > n - 8);
      if (finder) continue;
      if (rnd() > 0.52) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#06152B" />);
    }
  const finder = (cx: number, cy: number) => (
    <g key={cx + "-" + cy}>
      <rect x={cx} y={cy} width="7" height="7" fill="#06152B" />
      <rect x={cx + 1} y={cy + 1} width="5" height="5" fill="#fff" />
      <rect x={cx + 2} y={cy + 2} width="3" height="3" fill="#D90000" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} shapeRendering="crispEdges" className="bg-white p-2 border border-steel-200">
      {cells}
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
    </svg>
  );
}

/* ---------- Statut commande (badge) ---------- */
export function StatusPill({ status }: { status: string }) {
  const { t } = useApp();
  const map: Record<string, string> = {
    received: "bg-steel-100 text-steel-700 border-steel-300",
    paid: "bg-navy-100 text-navy-700 border-navy-300",
    preparing: "bg-amber-50 text-amber-700 border-amber-300",
    shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
    delivering: "bg-sky-50 text-sky-700 border-sky-200",
    delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelled: "bg-brand-50 text-brand-700 border-brand-100",
    pending: "bg-amber-50 text-amber-700 border-amber-300",
    sent: "bg-navy-100 text-navy-700 border-navy-300",
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    refused: "bg-brand-50 text-brand-700 border-brand-100",
    converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ${map[status] || map.received}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {t("st_" + status) !== "st_" + status ? t("st_" + status) : status}
    </span>
  );
}
