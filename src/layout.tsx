import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, cartTotals } from "./store";
import { CATEGORIES, COMPANY, CURRENCIES, LANGS, type Product } from "./data";
import { Ic, Logo } from "./icons";
import { Avatar, Empty, QrBlock, inputCls } from "./ui";

/* ---------- Recherche intelligente (nom, SKU, marque, compatibilité) ---------- */
export function matchCompat(p: Product, tokens: string[]) {
  if (!p.compatibility || tokens.length === 0) return false;
  return p.compatibility.some((c) => {
    const hay = `${c.make} ${c.model} ${c.years}`.toLowerCase();
    return tokens.every((tk) => {
      if (/^\d{4}$/.test(tk)) {
        const y = parseInt(tk, 10);
        const [a, b] = c.years.split("–").map((s) => parseInt(s.trim(), 10));
        return y >= a && y <= b;
      }
      return hay.includes(tk);
    });
  });
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, products, nav, fmt } = useApp();
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) setTimeout(() => ref.current?.focus(), 60);
  }, [open]);
  const tokens = useMemo(() => q.toLowerCase().split(/[\s,+]+/).filter((x) => x.length > 1), [q]);
  const hits = useMemo((): { compat: Product[]; direct: Product[] } => {
    if (!q.trim()) return { compat: [], direct: [] };
    const compat = products.filter((p) => matchCompat(p, tokens));
    const direct = products.filter(
      (p) =>
        !compat.includes(p) &&
        (p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.brand.toLowerCase().includes(q.toLowerCase()) ||
          p.sku.toLowerCase().includes(q.toLowerCase()) ||
          CATEGORIES.some((c) => c.id === p.category && c.label.toLowerCase().includes(q.toLowerCase())))
    );
    return { compat, direct: direct.slice(0, 6 - Math.min(compat.length, 3)) };
  }, [q, products, tokens]);
  if (!open) return null;
  const go = (sku?: string) => {
    onClose();
    nav(sku ? `/produit/${sku}` : `/boutique?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-w-3xl mx-auto mt-20 md:mt-28 px-4 animate-fade-up">
        <div className="bg-white border-t-4 border-brand-600 shadow-lift">
          <div className="flex items-center gap-3 px-4 py-4 border-b border-steel-200">
            <Ic name="search" size={20} className="text-brand-600" />
            <input
              ref={ref}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && q.trim() && go()}
              placeholder={t("searchPh")}
              className="flex-1 text-lg font-semibold text-navy-950 placeholder:text-steel-400 focus:outline-none"
            />
            <button onClick={onClose} className="text-steel-400 hover:text-navy-950"><Ic name="x" size={20} /></button>
          </div>
          <div className="p-4">
            {q.trim() && (
              <div className="space-y-3 max-h-[52vh] overflow-y-auto">
                {hits.compat.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase text-emerald-700 mb-2">
                      <Ic name="check" size={13} /> {hits.compat.length} pièce(s) compatible(s) {tokens.join(" · ")}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {hits.compat.slice(0, 6).map((p) => (
                        <button key={p.sku} onClick={() => go(p.sku)} className="flex items-center gap-3 border border-steel-200 hover:border-brand-600 p-2 text-left transition-colors bg-steel-50 hover:bg-white">
                          <img src={p.images[0]} alt="" className="w-12 h-12 object-cover" />
                          <span>
                            <span className="block text-xs font-bold text-navy-950 line-clamp-2">{p.name}</span>
                            <span className="block text-xs font-display font-bold text-brand-600">{fmt(p.price)}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {hits.direct.length > 0 && (
                  <div className="divide-y divide-steel-100">
                    {hits.direct.map((p) => (
                      <button key={p.sku} onClick={() => go(p.sku)} className="w-full flex items-center gap-3 py-2.5 hover:bg-steel-50 px-2 text-left transition-colors">
                        <img src={p.images[0]} alt="" className="w-11 h-11 object-cover" />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-semibold text-navy-950 truncate">{p.name}</span>
                          <span className="block text-[11px] text-steel-500 font-mono">{p.sku} · {p.brand}</span>
                        </span>
                        <span className="font-display font-bold text-sm text-navy-950">{fmt(p.price)}</span>
                      </button>
                    ))}
                  </div>
                )}
                {hits.compat.length === 0 && hits.direct.length === 0 && (
                  <p className="text-sm text-steel-500 py-4 text-center">{t("noResults")}</p>
                )}
              </div>
            )}
            {!q.trim() && (
              <div>
                <div className="text-[11px] font-bold tracking-widest uppercase text-steel-500 mb-2">{t("compatHint")}</div>
                <div className="flex flex-wrap gap-2">
                  {["Toyota Corolla 2015", "Bosch", "Casque LS2", "Toyota Hilux", "Huile 5W-40", "Perceuse"].map((s) => (
                    <button key={s} onClick={() => setQ(s)} className="border border-steel-300 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:border-brand-600 hover:text-brand-600 transition-colors">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tiroir panier ---------- */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, cart, products, setCartQty, removeFromCart, saveForLater, nav, fmt } = useApp();
  const { items, subtotal } = cartTotals(cart, products, null, 0);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75] no-print">
      <div className="absolute inset-0 bg-navy-950/70" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-lift flex flex-col animate-fade-up">
        <div className="flex items-center justify-between px-5 py-4 bg-navy-950 text-white">
          <div className="flex items-center gap-2.5 font-display font-bold text-lg">
            <Ic name="cart" size={20} className="text-brand-500" /> {t("yourCart")}
            <span className="text-sm text-steel-300 font-body font-semibold">({items.reduce((s, x) => s + x.item.qty, 0)})</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 grid place-items-center border border-white/20 hover:bg-brand-600 hover:border-brand-600 transition-colors"><Ic name="x" size={15} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <Empty icon="cart" title={t("emptyCart")} sub={t("heroSub")} action={
              <button onClick={() => { onClose(); nav("/boutique"); }} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-semibold px-5 py-2.5 text-sm tracking-wide transition-colors">
                {t("ctaProducts")}
              </button>
            } />
          ) : (
            <ul className="space-y-4">
              {items.map(({ item, p }) => (
                <li key={p.sku} className="flex gap-3 border border-steel-200 p-3">
                  <img src={p.images[0]} alt="" className="w-[68px] h-[68px] sm:w-[72px] sm:h-[72px] object-cover cursor-pointer shrink-0" onClick={() => { onClose(); nav(`/produit/${p.sku}`); }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-navy-950 line-clamp-2 leading-snug">{p.name}</p>
                    <p className="text-[11px] text-steel-500 font-mono mt-0.5">{p.sku}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-steel-300">
                        <button onClick={() => setCartQty(p.sku, item.qty - 1)} className="w-7 h-7 grid place-items-center hover:bg-steel-100"><Ic name="minus" size={13} /></button>
                        <span className="w-8 text-center text-sm font-bold tabular-nums">{item.qty}</span>
                        <button onClick={() => setCartQty(p.sku, item.qty + 1)} className="w-7 h-7 grid place-items-center hover:bg-steel-100"><Ic name="plus" size={13} /></button>
                      </div>
                      <span className="font-display font-bold text-sm">{fmt(p.price * item.qty)}</span>
                    </div>
                    <div className="flex gap-3 mt-2 text-[11px] font-semibold text-steel-500">
                      <button onClick={() => saveForLater(p.sku)} className="hover:text-navy-800">Garder pour plus tard</button>
                      <button onClick={() => removeFromCart(p.sku)} className="hover:text-brand-600 inline-flex items-center gap-1"><Ic name="trash" size={12} /> Retirer</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-steel-200 p-5 space-y-3 bg-steel-50">
            <div className="flex justify-between text-sm font-semibold text-steel-600"><span>{t("subtotal")}</span><span>{fmt(subtotal)}</span></div>
            <p className="text-[11px] text-steel-500">Livraison et TVA calculées à l'étape suivante.</p>
            <button onClick={() => { onClose(); nav("/checkout"); }} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold tracking-wide py-3.5 transition-colors inline-flex items-center justify-center gap-2">
              {t("checkout")} <Ic name="arrowRight" size={17} />
            </button>
            <button onClick={() => { onClose(); nav("/boutique"); }} className="w-full text-sm font-semibold text-navy-800 hover:text-brand-600 py-1">{t("continueShopping")}</button>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ---------- En-tête ---------- */
export function Header() {
  const { t, nav, route, cartCount, wishlist, user, avatar, logout, lang, setLang, currency, setCurrency, notifs, toast, products } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [moreLang, setMoreLang] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 8);
      setCompact(window.scrollY > 160);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // verrouillage du scroll quand le drawer est ouvert
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const [catOpen, setCatOpen] = useState(false);
  const roots = CATEGORIES.filter((c) => !c.parent);
  const catIcon: Record<string, string> = { auto: "car", moto: "moto", velo: "bike", construction: "building" };
  const mainNav = [
    { to: "/", label: t("home") },
    { to: "/boutique", label: t("shop") },
    { to: "/promotions", label: t("promos") },
    { to: "/nouveautes", label: t("newArrivals") },
    { to: "/devis", label: t("quote") },
  ];
  const unread = notifs.filter((n) => !n.read).length;
  const iconBtn = "relative w-9 h-9 sm:w-10 sm:h-10 grid place-items-center border border-white/15 text-steel-200 hover:text-white hover:border-brand-600 hover:bg-brand-600/20 transition-all active:scale-95";

  return (
    <header className={`sticky top-0 z-[60] no-print ${scrolled ? "shadow-lift" : ""}`}>
      {/* bandeau vente flash — se replie au scroll sur mobile */}
      <div className={`overflow-hidden transition-[max-height] duration-300 ease-out ${compact ? "max-h-0 lg:max-h-9" : "max-h-9 lg:max-h-9"}`}>
      <div className="bg-brand-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "repeating-linear-gradient(-45deg,#fff 0 2px,transparent 2px 16px)" }} />
        <div className="relative max-w-7xl mx-auto px-4 h-9 flex items-center justify-center sm:justify-between gap-4">
          <p className="flex items-center gap-2 text-xs font-display font-bold tracking-wide truncate">
            <Ic name="zap" size={13} className="shrink-0" />
            <span className="truncate">VENTE FLASH −15% sur le catalogue avec le code</span>
            <button
              onClick={() => { try { navigator.clipboard?.writeText("FLASH15"); } catch { /* ignore */ } toast("Code FLASH15 copié ✓"); }}
              className="bg-navy-950 hover:bg-navy-800 px-2.5 py-0.5 tracking-[0.18em] transition-colors shrink-0"
            >
              FLASH15
            </button>
          </p>
          <span className="hidden md:inline-flex items-center gap-2 text-xs font-semibold shrink-0"><Ic name="clock" size={13} /> {COMPANY.hours} · Livraison 24–48 h Lubumbashi</span>
        </div>
      </div>
      </div>
      {/* barre utilitaire (desktop & tablette large) */}
      <div className="bg-navy-950 border-b border-white/10 text-steel-300 text-xs hidden lg:block">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between">
          <div className="flex items-center gap-5 min-w-0">
            <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-white transition-colors shrink-0"><Ic name="phone" size={13} className="text-brand-500" /> {COMPANY.phone}</a>
            <a href={`mailto:${COMPANY.email}`} className="hidden xl:inline-flex items-center gap-1.5 hover:text-white transition-colors shrink-0"><Ic name="mail" size={13} className="text-brand-500" /> {COMPANY.email}</a>
            <span className="hidden 2xl:inline-flex items-center gap-1.5 text-steel-400 shrink-0"><Ic name="pin" size={13} className="text-brand-500" /> {COMPANY.address}</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => nav("/apropos")} className="hidden xl:block hover:text-white transition-colors font-semibold">{t("about")}</button>
            <button onClick={() => nav("/contact")} className="hidden xl:block hover:text-white transition-colors font-semibold">{t("contact")}</button>
            <button onClick={() => nav("/suivi")} className="hover:text-white transition-colors font-semibold inline-flex items-center gap-1.5"><Ic name="truck" size={13} className="text-brand-500" /> {t("trackOrder")}</button>
            {/* langue */}
            <div className="relative">
              <button onClick={() => setMoreLang((v) => !v)} className="inline-flex items-center gap-1.5 hover:text-white transition-colors font-semibold">
                <Ic name="globe" size={13} className="text-brand-500" />
                {LANGS.find((l) => l.code === lang)?.flag} {lang.toUpperCase()} <Ic name="chevronDown" size={12} />
              </button>
              {moreLang && (
                <div className="absolute right-0 top-8 bg-white border border-steel-200 shadow-lift py-1 w-44 z-50 animate-pop">
                  {LANGS.map((l) => (
                    <button key={l.code} onClick={() => { setLang(l.code); setMoreLang(false); }} className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-steel-50 ${l.code === lang ? "text-brand-600" : "text-navy-950"}`}>
                      <span>{l.flag}</span> {l.label} {l.code === lang && <Ic name="check" size={12} className="ml-auto" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* devise */}
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="bg-transparent font-semibold text-steel-300 hover:text-white focus:outline-none cursor-pointer [&>option]:text-navy-950" aria-label="Devise">
              {Object.keys(CURRENCIES).map((c) => (
                <option key={c} value={c}>{c} ({CURRENCIES[c].symbol})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* barre principale */}
      <div className={`bg-navy-900/95 backdrop-blur transition-colors ${scrolled ? "bg-navy-950" : ""} border-b border-white/10`}>
        <div className={`max-w-7xl mx-auto px-3 sm:px-4 flex items-center gap-1.5 sm:gap-2.5 md:gap-5 transition-[height] duration-300 ${compact ? "h-[52px] sm:h-14 md:h-14" : "h-14 sm:h-[62px] md:h-[68px]"}`}>
          <button onClick={() => nav("/")} aria-label="Accueil" className="shrink-0 transition-transform active:scale-95">
            <span className="sm:hidden"><Logo size={compact ? 28 : 32} compact /></span>
            <span className="hidden sm:block"><Logo size={compact ? 34 : 38} /></span>
          </button>
          <nav className="hidden xl:flex items-center gap-5 ml-4 text-[13px] font-display font-semibold tracking-wide text-steel-200">
            {mainNav.map((n) => (
              <React.Fragment key={n.to}>
                <button onClick={() => nav(n.to)} className={`nav-link py-1 transition-colors hover:text-white ${route.path + (Object.keys(route.query).length ? "?" + new URLSearchParams(route.query).toString() : "") === n.to ? "active text-white" : ""}`}>
                  {n.label}
                </button>
                {n.to === "/boutique" && (
                  <div className="relative" onMouseEnter={() => setCatOpen(true)} onMouseLeave={() => setCatOpen(false)}>
                    <button onClick={() => nav("/boutique")} className={`nav-link py-1 inline-flex items-center gap-1 transition-colors hover:text-white ${catOpen ? "active text-white" : ""}`}>
                      {t("categories")} <Ic name="chevronDown" size={12} className={`transition-transform ${catOpen ? "rotate-180" : ""}`} />
                    </button>
                    {catOpen && (
                      <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                        <div className="bg-white border border-steel-200 border-t-4 border-t-brand-600 shadow-lift w-[620px] p-5 animate-pop">
                          <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                            {roots.map((c) => {
                              const kids = CATEGORIES.filter((k) => k.parent === c.id);
                              return (
                                <div key={c.id}>
                                  <button
                                    onClick={() => { setCatOpen(false); nav(`/boutique?cat=${c.id}`); }}
                                    className="flex items-center gap-2.5 w-full font-display font-bold text-navy-950 hover:text-brand-600 transition-colors pb-2 border-b border-steel-100"
                                  >
                                    <span className="w-8 h-8 grid place-items-center bg-navy-950 text-brand-500"><Ic name={catIcon[c.id]} size={16} /></span>
                                    {c.label}
                                    <span className="ml-auto text-[10px] font-bold text-steel-400">{products.filter((p) => p.category.startsWith(c.id)).length} réf.</span>
                                  </button>
                                  <div className="grid grid-cols-2 pt-2">
                                    {kids.map((k) => (
                                      <button key={k.id} onClick={() => { setCatOpen(false); nav(`/boutique?cat=${k.id}`); }} className="text-left text-xs font-semibold text-steel-600 hover:text-brand-600 py-1 transition-colors inline-flex items-center gap-1.5">
                                        <span className="w-1 h-1 bg-brand-600" /> {k.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-5 pt-4 border-t border-steel-100 flex items-center justify-between">
                            <span className="text-[11px] font-bold tracking-widest uppercase text-steel-400">1 200+ références · 2 entrepôts</span>
                            <button onClick={() => { setCatOpen(false); nav("/devis"); }} className="text-xs font-display font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1.5">{t("ctaQuote")} <Ic name="arrowRight" size={13} /></button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setSearchOpen(true)} className={iconBtn} aria-label="Recherche"><Ic name="search" size={18} /></button>
            <button onClick={() => nav("/boutique?fav=1")} className={`${iconBtn} hidden sm:grid`} aria-label={t("favorites")}>
              <Ic name="heart" size={18} />
              {wishlist.length > 0 && <span className="absolute -top-1.5 -right-1.5 bg-navy-800 border border-white/30 text-white text-[10px] font-bold w-4.5 h-4.5 min-w-[18px] min-h-[18px] grid place-items-center px-1">{wishlist.length}</span>}
            </button>
            <button onClick={() => setCartOpen(true)} className={`${iconBtn} !border-brand-600 !text-white !bg-brand-600 hover:!bg-brand-700`} aria-label={t("cart")}>
              <Ic name="cart" size={18} />
              {cartCount > 0 && <span key={cartCount} className="absolute -top-1.5 -right-1.5 bg-white text-brand-600 text-[10px] font-bold min-w-[18px] h-[18px] grid place-items-center px-1 animate-pop">{cartCount}</span>}
            </button>
            {user ? (
              <>
                {/* mobile : avatar seul */}
                <button
                  onClick={() => nav(user.role === "Client" ? "/compte" : "/admin")}
                  className="md:hidden relative shrink-0 active:scale-95 transition-transform"
                  aria-label={t("account")}
                >
                  <Avatar src={avatar} name={user.name} className="w-9 h-9 text-xs ring-1 ring-white/25" />
                  {user.role !== "Client" && unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 grid place-items-center bg-brand-600 border border-navy-950 text-white text-[8px] font-bold rounded-full">{unread}</span>
                  )}
                </button>
                {/* desktop : bloc complet */}
                <div className="hidden md:flex items-center gap-2">
                  <button onClick={() => nav(user.role === "Client" ? "/compte" : "/admin")} className="flex items-center gap-2 border border-white/15 pl-1.5 pr-3 py-1.5 hover:border-brand-600 transition-colors">
                    <Avatar src={avatar} name={user.name} className="w-7 h-7 text-[10px]" />
                    <span className="text-left leading-tight">
                      <span className="block text-[11px] font-bold text-white">{user.name.split(" ")[0]}</span>
                      <span className="block text-[9px] text-steel-400 font-semibold tracking-wide uppercase">{user.role}</span>
                    </span>
                  </button>
                  <button onClick={logout} className={iconBtn} aria-label={t("logout")}><Ic name="logout" size={17} /></button>
                </div>
              </>
            ) : (
              <>
                <button onClick={() => nav("/compte")} className={`${iconBtn} md:hidden`} aria-label={t("login")}><Ic name="user" size={17} /></button>
                <button onClick={() => nav("/compte")} className="hidden md:inline-flex items-center gap-2 border border-white/15 px-3.5 h-10 text-[13px] font-display font-semibold text-steel-200 hover:border-brand-600 hover:text-white transition-colors">
                  <Ic name="user" size={16} /> {t("login")}
                </button>
              </>
            )}
            {user && user.role !== "Client" && (
              <button onClick={() => nav("/admin")} className={`${iconBtn} hidden sm:grid`} aria-label={t("admin")} title={t("admin")}>
                <Ic name="dashboard" size={17} />
                {unread > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 grid place-items-center bg-brand-600 text-white text-[9px] font-bold">{unread}</span>}
              </button>
            )}
            {/* burger animé */}
            <button
              onClick={() => setMobileOpen(true)}
              className={`${iconBtn} lg:hidden`}
              aria-label="Ouvrir le menu"
              aria-expanded={mobileOpen}
            >
              <span className="relative block w-[18px] h-[13px]">
                <span className="absolute left-0 top-0 h-[2px] w-full bg-current transition-all" />
                <span className="absolute left-0 top-[5.5px] h-[2px] w-[70%] bg-brand-500 transition-all" />
                <span className="absolute left-0 top-[11px] h-[2px] w-full bg-current transition-all" />
              </span>
            </button>
          </div>
        </div>
        {/* bandeau catégories — tablette (lg → xl) */}
        <div className="hidden lg:block xl:hidden relative border-t border-white/10 bg-navy-900/95 backdrop-blur">
          <span aria-hidden className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-navy-950/90 to-transparent z-10" />
          <span aria-hidden className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-navy-950/90 to-transparent z-10" />
          <div className="flex items-center overflow-x-auto no-scrollbar">
          <div className="flex items-center min-w-max mx-auto max-w-7xl px-6">
            {[
              { to: "/", label: t("home") },
              { to: "/boutique", label: t("shop") },
              { to: "/boutique?cat=auto", label: "Automobile" },
              { to: "/boutique?cat=moto", label: "Moto" },
              { to: "/boutique?cat=velo", label: "Vélo" },
              { to: "/boutique?cat=construction", label: "Construction" },
              { to: "/promotions", label: t("promos") },
              { to: "/nouveautes", label: t("newArrivals") },
              { to: "/devis", label: t("quote") },
              { to: "/apropos", label: t("about") },
              { to: "/contact", label: t("contact") },
            ].map((n) => {
              const active = route.path + (Object.keys(route.query).length ? "?" + new URLSearchParams(route.query).toString() : "") === n.to;
              return (
                <button
                  key={n.to}
                  onClick={() => nav(n.to)}
                  className={`nav-link px-3.5 py-2.5 font-display font-semibold text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors ${active ? "active text-white" : "text-steel-300 hover:text-white"}`}
                >
                  {n.label}
                </button>
              );
            })}
          </div>
          </div>
        </div>

        {/* fil mobile : langue/devise (sous lg) — se replie au scroll */}
        <div className={`lg:hidden overflow-hidden transition-all duration-300 ${compact ? "max-h-0 opacity-0" : "max-h-12 opacity-100"}`}>
        <div className="border-t border-white/10 px-4 py-2 flex items-center gap-2.5 text-xs text-steel-300">
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="bg-navy-900 border border-white/15 px-2 py-1 font-semibold focus:outline-none" aria-label="Langue">
            {LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
          </select>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="bg-navy-900 border border-white/15 px-2 py-1 font-semibold focus:outline-none" aria-label="Devise">
            {Object.keys(CURRENCIES).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={() => nav("/suivi")} className="ml-auto inline-flex items-center gap-1.5 font-semibold hover:text-white"><Ic name="truck" size={13} className="text-brand-500" /> {t("trackOrder")}</button>
        </div>
        </div>
      </div>

      {/* menu mobile & tablette (drawer) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[78] lg:hidden">
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-[320px] max-w-[88vw] bg-navy-950 blueprint text-white flex flex-col animate-fade-up shadow-lift">
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <Logo size={30} compact />
              <button onClick={() => setMobileOpen(false)} className="w-9 h-9 grid place-items-center border border-white/20 hover:border-brand-600 hover:text-brand-400 transition-colors" aria-label="Fermer le menu">
                <Ic name="x" size={16} />
              </button>
            </div>

            {/* bloc compte */}
            <div className="p-4 border-b border-white/10">
              {user ? (
                <div className="flex items-center gap-3">
                  <Avatar src={avatar} name={user.name} className="w-11 h-11 text-lg shrink-0" ring />
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-sm truncate">{user.name}</div>
                    <div className="text-[10px] text-steel-400 uppercase tracking-widest font-bold">{user.role}</div>
                  </div>
                  <button
                    onClick={() => { setMobileOpen(false); nav(user.role === "Client" ? "/compte" : "/admin"); }}
                    className="text-[11px] font-display font-bold border border-brand-600 text-brand-400 hover:bg-brand-600 hover:text-white px-3 py-2 transition-colors whitespace-nowrap"
                  >
                    {user.role === "Client" ? "Espace client" : "Admin"}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setMobileOpen(false); nav("/compte"); }}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm py-3 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Ic name="user" size={16} /> {t("login")} / Créer un compte
                </button>
              )}
            </div>

            <nav className="flex-1 overflow-y-auto py-2">
              <button onClick={() => { setMobileOpen(false); setSearchOpen(true); }} className="w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold text-steel-300 hover:text-white transition-colors border-b border-white/5">
                <Ic name="search" size={16} className="text-brand-500" /> Recherche intelligente…
              </button>
              {cartCount > 0 && (
                <button onClick={() => { setMobileOpen(false); setCartOpen(true); }} className="w-full flex items-center gap-3 px-5 py-3 bg-brand-600/15 border-l-2 border-brand-600 text-white transition-colors hover:bg-brand-600/25">
                  <Ic name="cart" size={16} className="text-brand-500" />
                  <span className="flex-1 text-left font-display font-semibold text-sm">{t("yourCart")} · {cartCount} article{cartCount > 1 ? "s" : ""}</span>
                  <span className="text-[11px] font-bold bg-brand-600 min-w-[20px] h-5 grid place-items-center px-1">{cartCount}</span>
                </button>
              )}
              {mainNav.map((n) => {
                const active = route.path === n.to && !Object.keys(route.query).length;
                return (
                  <button key={n.to} onClick={() => { setMobileOpen(false); nav(n.to); }} className={`w-full text-left px-5 py-3 font-display font-semibold text-[15px] transition-all border-l-2 ${active ? "border-brand-600 bg-white/5 text-white" : "border-transparent text-steel-200 hover:bg-white/5 hover:text-white hover:border-brand-600"}`}>
                    {n.label}
                  </button>
                );
              })}
              <div className="px-5 pt-3 pb-1 text-[10px] font-bold tracking-[0.22em] uppercase text-steel-500">{t("categories")}</div>
              {roots.map((c) => (
                <button key={c.id} onClick={() => { setMobileOpen(false); nav(`/boutique?cat=${c.id}`); }} className="w-full text-left px-5 py-2.5 flex items-center gap-3 text-[14px] font-semibold text-steel-300 hover:bg-white/5 hover:text-white transition-all">
                  <Ic name={catIcon[c.id]} size={16} className="text-brand-500" /> {c.label}
                  <span className="ml-auto text-[10px] text-steel-500 font-mono">{products.filter((p) => p.category.startsWith(c.id)).length}</span>
                </button>
              ))}
              <div className="hazard-soft h-1.5 my-3" />
              {[
                { label: t("trackOrder"), to: "/suivi", ic: "truck" },
                { label: t("about"), to: "/apropos", ic: "award" },
                { label: t("contact"), to: "/contact", ic: "headset" },
              ].map((n) => (
                <button key={n.to} onClick={() => { setMobileOpen(false); nav(n.to); }} className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-steel-400 hover:text-white transition-colors">
                  <Ic name={n.ic} size={15} className="text-steel-500" /> {n.label}
                </button>
              ))}
            </nav>

            {/* langue, devise & contact */}
            <div className="border-t border-white/10 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select value={lang} onChange={(e) => setLang(e.target.value)} className="bg-navy-900 border border-white/15 px-2.5 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-600" aria-label="Langue">
                  {LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
                </select>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="bg-navy-900 border border-white/15 px-2.5 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-600" aria-label="Devise">
                  {Object.keys(CURRENCIES).map((c) => <option key={c} value={c}>{c} · {CURRENCIES[c].symbol}</option>)}
                </select>
              </div>
              <div className="space-y-1.5 text-xs text-steel-300">
                <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-white transition-colors"><Ic name="phone" size={13} className="text-brand-500" /> {COMPANY.phone}</a>
                <a href={`https://wa.me/${COMPANY.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white transition-colors"><Ic name="whatsapp" size={13} className="text-brand-500" /> WhatsApp direct</a>
                <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-2 hover:text-white transition-colors break-all"><Ic name="mail" size={13} className="text-brand-500" /> {COMPANY.email}</a>
                <p className="flex items-start gap-2 text-steel-500 pt-1"><Ic name="pin" size={13} className="text-brand-500 shrink-0 mt-0.5" /> {COMPANY.address}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}

/* ---------- Pied de page ---------- */
export function Footer() {
  const { t, nav, toast } = useApp();
  const [email, setEmail] = useState("");
  const cats = CATEGORIES.filter((c) => !c.parent);
  return (
    <footer className="bg-navy-950 text-steel-300 no-print">
      <div className="hazard h-2" />
      <div className="max-w-7xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo size={36} />
          <p className="mt-4 text-sm leading-relaxed text-steel-400">{t("footerTag")}</p>
          <div className="flex gap-2 mt-5">
            {["whatsapp", "mail", "phone", "pin"].map((ic, i) => (
              <a
                key={ic}
                href={i === 0 ? `https://wa.me/${COMPANY.whatsapp}` : i === 1 ? `mailto:${COMPANY.email}` : i === 2 ? `tel:${COMPANY.phone.replace(/\s/g, "")}` : "#/contact"}
                target={i === 0 ? "_blank" : undefined}
                rel="noreferrer"
                className="w-9 h-9 grid place-items-center border border-white/15 text-steel-300 hover:bg-brand-600 hover:border-brand-600 hover:text-white transition-all"
                aria-label={ic}
              >
                <Ic name={ic} size={16} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold text-white tracking-wide mb-4 flex items-center gap-2"><span className="w-5 h-[3px] bg-brand-600 inline-block" />{t("categories")}</h4>
          <ul className="space-y-2.5 text-sm">
            {cats.map((c) => (
              <li key={c.id}><button onClick={() => nav(`/boutique?cat=${c.id}`)} className="hover:text-white transition-colors inline-flex items-center gap-2"><Ic name="chevronRight" size={12} className="text-brand-500" />{c.label}</button></li>
            ))}
            <li><button onClick={() => nav("/promotions")} className="hover:text-white transition-colors inline-flex items-center gap-2 text-brand-400"><Ic name="zap" size={12} />{t("promos")}</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold text-white tracking-wide mb-4 flex items-center gap-2"><span className="w-5 h-[3px] bg-brand-600 inline-block" />{COMPANY.short}</h4>
          <ul className="space-y-2.5 text-sm">
            {[
              [t("about"), "/apropos"], [t("contact"), "/contact"], [t("quote"), "/devis"], [t("trackOrder"), "/suivi"], [t("myAccount"), "/compte"],
            ].map(([label, to]) => (
              <li key={to}><button onClick={() => nav(to)} className="hover:text-white transition-colors inline-flex items-center gap-2"><Ic name="chevronRight" size={12} className="text-brand-500" />{label}</button></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold text-white tracking-wide mb-4 flex items-center gap-2"><span className="w-5 h-[3px] bg-brand-600 inline-block" />{t("contact")}</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2.5"><Ic name="pin" size={15} className="text-brand-500 shrink-0 mt-0.5" />{COMPANY.address}</li>
            <li className="flex gap-2.5"><Ic name="phone" size={15} className="text-brand-500 shrink-0 mt-0.5" />{COMPANY.phone} (WhatsApp)</li>
            <li className="flex gap-2.5"><Ic name="mail" size={15} className="text-brand-500 shrink-0 mt-0.5" />{COMPANY.email}</li>
            <li className="flex gap-2.5"><Ic name="clock" size={15} className="text-brand-500 shrink-0 mt-0.5" />{COMPANY.hours}</li>
          </ul>
          <div className="mt-5">
            <p className="text-xs font-bold tracking-widest uppercase text-steel-400 mb-2">{t("newsletter")}</p>
            <form className="flex" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) { toast("Inscription confirmée — à très vite !"); setEmail(""); } }}>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("emailPh")} className="flex-1 min-w-0 bg-white/10 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-steel-400 focus:outline-none focus:border-brand-600" />
              <button className="bg-brand-600 hover:bg-brand-700 px-3.5 text-white transition-colors" aria-label={t("subscribe")}><Ic name="send" size={16} /></button>
            </form>
            <div className="mt-5 flex items-center gap-3">
              <QrBlock size={86} />
              <p className="text-[11px] text-steel-400 leading-relaxed">
                <span className="block font-bold text-steel-300 tracking-widest uppercase text-[9px] mb-1">QR Code — WhatsApp direct</span>
                Scannez pour ouvrir une conversation immédiate avec notre équipe commerciale.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-steel-500">
          <span>© 2026 {COMPANY.name} — {t("rights")} · {COMPANY.rccm}</span>
          <div className="flex items-center gap-2 text-steel-400">
            <span className="font-semibold">Paiements :</span>
            {["M-Pesa", "Orange Money", "Airtel", "Visa", "Mastercard"].map((p) => (
              <span key={p} className="border border-white/15 px-2 py-0.5 font-display font-semibold text-[10px] tracking-wide">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------- WhatsApp flottant + barre comparateur ---------- */
export function FloatingWidgets() {
  const { compare, toggleCompare, products, nav } = useApp();
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 700);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const items = compare.map((s) => products.find((p) => p.sku === s)!).filter(Boolean);
  return (
    <>
      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Retour en haut de page"
          className="no-print fixed bottom-[150px] sm:bottom-[78px] right-4 sm:right-5 z-[64] w-11 h-11 grid place-items-center bg-navy-950 border border-white/25 text-white hover:bg-brand-600 hover:border-brand-600 transition-all animate-pop shadow-lift"
        >
          <Ic name="chevronUp" size={18} />
        </button>
      )}
      <a
        href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent("Bonjour FIGGY CHIMANUKA QUINCAILLERIE, je souhaite des informations.")}`}
        target="_blank"
        rel="noreferrer"
        className="no-print fixed bottom-5 right-5 z-[65] flex items-center gap-2 bg-[#1FAF57] hover:bg-[#178f47] text-white pl-3.5 pr-4 py-3 shadow-lift font-display font-bold text-sm transition-all hover:scale-[1.03] active:scale-95"
        aria-label="WhatsApp"
      >
        <Ic name="whatsapp" size={20} /> <span className="hidden sm:inline">WhatsApp</span>
      </a>
      {items.length > 0 && (
        <div className="no-print fixed bottom-[86px] sm:bottom-5 left-1/2 -translate-x-1/2 z-[64] bg-navy-950 border border-white/15 shadow-lift px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 animate-pop max-w-[calc(100vw-1.5rem)]">
          <span className="text-white text-xs font-display font-bold tracking-wide whitespace-nowrap"><Ic name="compare" size={14} className="inline mr-1.5 text-brand-500" />Comparateur ({items.length}/4)</span>
          <div className="flex gap-1.5">
            {items.map((p) => (
              <span key={p.sku} className="relative group">
                <img src={p.images[0]} alt="" className="w-10 h-10 object-cover border border-white/20" />
                <button onClick={() => toggleCompare(p.sku)} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-brand-600 text-white grid place-items-center text-[9px] font-bold">×</button>
              </span>
            ))}
          </div>
          <button onClick={() => nav("/comparateur")} className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-display font-bold px-3 py-2 transition-colors whitespace-nowrap">Comparer</button>
        </div>
      )}
    </>
  );
}
