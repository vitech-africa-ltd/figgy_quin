import React, { useMemo, useState } from "react";
import { useApp, cartTotals } from "../store";
import { matchCompat } from "../layout";
import { CATEGORIES, type Product } from "../data";
import { Ic } from "../icons";
import { Empty, Price, ProductCard, Reveal, SectionHead, Stars, StockBadge, inputCls } from "../ui";

/* ================= CATALOGUE ================= */
export function ShopPage() {
  const { t, products, route, nav, wishlist } = useApp();
  const q = (route.query.q || "").toLowerCase();
  const catQ = route.query.cat || "";
  const favOnly = route.query.fav === "1";
  const promoOnly = route.query.promo === "1" || route.path === "/promotions";
  const newOnly = route.query.new === "1" || route.path === "/nouveautes";

  const [selCats, setSelCats] = useState<string[]>(catQ ? [catQ] : []);
  const [brands, setBrands] = useState<string[]>([]);
  const [stockOnly, setStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(400);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string[]>(catQ && CATEGORIES.find((c) => c.id === catQ)?.parent ? [CATEGORIES.find((c) => c.id === catQ)!.parent!] : catQ ? [catQ] : []);
  const [showFilters, setShowFilters] = useState(false);
  const activeCount = selCats.length + brands.length + (stockOnly ? 1 : 0) + (maxPrice < 400 ? 1 : 0);

  // synchro quand l'URL change (menu)
  React.useEffect(() => {
    setSelCats(catQ ? [catQ] : []);
    setPage(1);
  }, [catQ, favOnly, promoOnly, newOnly]);

  const tokens = useMemo(() => q.split(/[\s,+]+/).filter((x) => x.length > 1), [q]);

  const list = useMemo(() => {
    let l = products.filter((p) => !p.archived);
    if (favOnly) l = l.filter((p) => wishlist.includes(p.sku));
    if (promoOnly) l = l.filter((p) => p.oldPrice);
    if (newOnly) l = l.filter((p) => p.isNew);
    if (selCats.length) l = l.filter((p) => selCats.some((c) => p.category === c || p.category.startsWith(c.split("-")[0]) && (c === p.category.split("-")[0] || c === p.category)));
    if (brands.length) l = l.filter((p) => brands.includes(p.brand));
    if (stockOnly) l = l.filter((p) => p.stock - p.reserved > 0);
    l = l.filter((p) => p.price <= maxPrice);
    if (q) l = l.filter((p) => matchCompat(p, tokens) || `${p.name} ${p.brand} ${p.sku} ${CATEGORIES.find((c) => c.id === p.category)?.label || ""}`.toLowerCase().includes(q) || tokens.every((tk) => `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(tk)));
    switch (sort) {
      case "priceAsc": l = [...l].sort((a, b) => a.price - b.price); break;
      case "priceDesc": l = [...l].sort((a, b) => b.price - a.price); break;
      case "new": l = [...l].sort((a, b) => Number(b.isNew) - Number(a.isNew)); break;
      case "best": l = [...l].sort((a, b) => b.sold - a.sold); break;
      default: l = [...l].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return l;
  }, [products, selCats, brands, stockOnly, maxPrice, q, sort, favOnly, promoOnly, newOnly, wishlist, tokens]);

  const perPage = 12;
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const shown = list.slice((page - 1) * perPage, page * perPage);
  const allBrands = [...new Set(products.map((p) => p.brand))].sort();
  const roots = CATEGORIES.filter((c) => !c.parent);
  const compatCount = list.filter((p) => matchCompat(p, tokens)).length;

  const toggle = (arr: string[], v: string, set: (x: string[]) => void) => {
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    setPage(1);
  };

  const title = favOnly ? t("favorites") : promoOnly ? t("promos") : newOnly ? t("newArrivals") : t("shop");

  return (
    <div className="bg-steel-50 min-h-screen">
      {/* bandeau */}
      <div className="bg-navy-950 blueprint">
        <div className="max-w-7xl mx-auto px-4 py-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase text-steel-400 mb-2">
              <button onClick={() => nav("/")} className="hover:text-white">FIGGY</button> <Ic name="chevronRight" size={11} /> <span className="text-brand-500">{title}</span>
            </div>
            <h1 className="font-display font-bold text-white text-4xl tracking-tight">{title}</h1>
            {q && compatCount > 0 && (
              <div className="mt-3 inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 text-xs font-bold">
                <Ic name="check" size={13} /> {compatCount} pièce(s) compatible(s) « {route.query.q} »
                <button onClick={() => nav("/boutique")} className="ml-1 hover:text-white">✕</button>
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="font-display font-bold text-white text-2xl">{list.length}</div>
            <div className="text-[11px] tracking-widest uppercase text-steel-400 font-bold">{t("results")}</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10 grid lg:grid-cols-[260px_1fr] gap-8">
        {/* ---- filtres ---- */}
        <aside className={`space-y-6 ${showFilters ? "fixed inset-0 z-[70] bg-steel-50 overflow-y-auto p-4 lg:static lg:p-0 lg:bg-transparent" : "hidden lg:block"}`}>
          {showFilters && (
            <div className="flex items-center justify-between mb-3 lg:hidden sticky top-0 bg-steel-50 pb-2 border-b border-steel-200">
              <span className="font-display font-bold text-navy-950 text-lg inline-flex items-center gap-2"><Ic name="filter" size={17} className="text-brand-600" /> {t("filters")}</span>
              <button onClick={() => setShowFilters(false)} className="w-9 h-9 grid place-items-center border border-steel-300 hover:bg-navy-950 hover:text-white transition-colors"><Ic name="x" size={16} /></button>
            </div>
          )}
          <div className="bg-white border border-steel-200 p-5">
            <h3 className="font-display font-bold text-navy-950 flex items-center gap-2 mb-4"><Ic name="filter" size={16} className="text-brand-600" /> {t("categories")}</h3>
            <ul className="space-y-1">
              {roots.map((r) => {
                const kids = CATEGORIES.filter((c) => c.parent === r.id);
                const open = expanded.includes(r.id);
                return (
                  <li key={r.id}>
                    <div className="flex items-center">
                      <button
                        onClick={() => toggle(selCats, r.id, setSelCats)}
                        className={`flex-1 text-left py-1.5 text-sm font-semibold flex items-center gap-2 transition-colors ${selCats.includes(r.id) ? "text-brand-600" : "text-navy-800 hover:text-brand-600"}`}
                      >
                        <span className={`w-3.5 h-3.5 border grid place-items-center ${selCats.includes(r.id) ? "bg-brand-600 border-brand-600 text-white" : "border-steel-300"}`}>{selCats.includes(r.id) && <Ic name="check" size={9} sw={3} />}</span>
                        {r.label}
                      </button>
                      <button onClick={() => setExpanded((e) => (open ? e.filter((x) => x !== r.id) : [...e, r.id]))} className="p-1 text-steel-400 hover:text-navy-950">
                        <Ic name={open ? "chevronUp" : "chevronDown"} size={14} />
                      </button>
                    </div>
                    {open && (
                      <ul className="ml-5 border-l border-steel-200 pl-3 space-y-0.5">
                        {kids.map((k) => (
                          <li key={k.id}>
                            <button onClick={() => toggle(selCats, k.id, setSelCats)} className={`text-left py-1 text-[13px] flex items-center gap-2 transition-colors ${selCats.includes(k.id) ? "text-brand-600 font-bold" : "text-steel-600 hover:text-navy-950"}`}>
                              <span className={`w-3 h-3 border grid place-items-center ${selCats.includes(k.id) ? "bg-brand-600 border-brand-600 text-white" : "border-steel-300"}`}>{selCats.includes(k.id) && <Ic name="check" size={8} sw={3.5} />}</span>
                              {k.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bg-white border border-steel-200 p-5">
            <h3 className="font-display font-bold text-navy-950 mb-4">{t("brand")}</h3>
            <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {allBrands.map((b) => (
                <li key={b}>
                  <button onClick={() => toggle(brands, b, setBrands)} className={`text-sm flex items-center gap-2 transition-colors ${brands.includes(b) ? "text-brand-600 font-bold" : "text-steel-600 hover:text-navy-950"}`}>
                    <span className={`w-3.5 h-3.5 border grid place-items-center ${brands.includes(b) ? "bg-brand-600 border-brand-600 text-white" : "border-steel-300"}`}>{brands.includes(b) && <Ic name="check" size={9} sw={3} />}</span>
                    {b} <span className="text-[10px] text-steel-400">({products.filter((p) => p.brand === b).length})</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-steel-200 p-5">
            <h3 className="font-display font-bold text-navy-950 mb-4">{t("price")} max</h3>
            <input type="range" min={5} max={400} value={maxPrice} onChange={(e) => { setMaxPrice(+e.target.value); setPage(1); }} className="w-full" />
            <div className="flex justify-between text-xs font-bold text-steel-600 mt-1"><span>5 $</span><span className="text-brand-600">{maxPrice} $</span></div>
            <label className="flex items-center gap-2.5 mt-4 cursor-pointer text-sm font-semibold text-navy-800">
              <input type="checkbox" checked={stockOnly} onChange={(e) => { setStockOnly(e.target.checked); setPage(1); }} className="w-4 h-4 accent-[#D90000]" />
              {t("inStock")} uniquement
            </label>
          </div>

          <button
            onClick={() => { setSelCats([]); setBrands([]); setStockOnly(false); setMaxPrice(400); setShowFilters(false); nav("/boutique"); }}
            className="w-full border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold text-sm py-3 transition-colors"
          >
            {t("clearFilters")}
          </button>
          {showFilters && (
            <button onClick={() => setShowFilters(false)} className="lg:hidden w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold py-3.5 transition-colors">
              Voir {list.length} {t("results")}
            </button>
          )}
        </aside>

        {/* ---- grille ---- */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white border border-steel-200 px-4 py-3">
            <div className="flex items-center gap-3">
              <button onClick={() => setShowFilters(true)} className="lg:hidden inline-flex items-center gap-2 border border-navy-950 px-3.5 py-2 font-display font-bold text-xs tracking-wide hover:bg-navy-950 hover:text-white transition-colors">
                <Ic name="filter" size={14} /> {t("filters")}
                {activeCount > 0 && <span className="bg-brand-600 text-white text-[10px] font-bold min-w-[18px] h-[18px] grid place-items-center px-1">{activeCount}</span>}
              </button>
              <div className="text-sm font-semibold text-steel-600">{list.length} {t("results")}{q && <> · « <span className="text-brand-600">{route.query.q}</span> »</>}</div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold tracking-wide uppercase text-steel-500">{t("sort")} :</label>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className={inputCls + " !w-auto !py-2 text-sm font-semibold"}>
                <option value="featured">Vedettes</option>
                <option value="best">Meilleures ventes</option>
                <option value="new">Nouveautés</option>
                <option value="priceAsc">Prix croissant</option>
                <option value="priceDesc">Prix décroissant</option>
              </select>
            </div>
          </div>
          {shown.length === 0 ? (
            <div className="bg-white border border-steel-200">
              <Empty icon="search" title={t("noResults")} sub="Modifiez vos filtres ou contactez-nous sur WhatsApp : nous trouvons la pièce pour vous." />
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {shown.map((p, i) => <ProductCard key={p.sku} p={p} index={i} />)}
            </div>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="w-10 h-10 grid place-items-center border border-steel-300 disabled:opacity-40 hover:bg-navy-950 hover:text-white transition-colors"><Ic name="chevronLeft" size={16} /></button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => setPage(n)} className={`w-10 h-10 grid place-items-center font-display font-bold transition-colors ${n === page ? "bg-brand-600 text-white" : "border border-steel-300 hover:bg-navy-950 hover:text-white"}`}>{n}</button>
              ))}
              <button disabled={page === pages} onClick={() => setPage((p) => p + 1)} className="w-10 h-10 grid place-items-center border border-steel-300 disabled:opacity-40 hover:bg-navy-950 hover:text-white transition-colors"><Ic name="chevronRight" size={16} /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= FICHE PRODUIT ================= */
export function ProductPage({ sku }: { sku: string }) {
  const { t, products, nav, addToCart, toggleWish, wishlist, compare, toggleCompare, fmt } = useApp();
  const p = products.find((x) => x.sku === sku);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);
  const [rv, setRv] = useState({ author: "", rating: 5, text: "" });
  const [localReviews, setLocalReviews] = useState<Record<string, { author: string; rating: number; date: string; text: string }[]>>({});
  if (!p) return <div className="max-w-4xl mx-auto px-4 py-20"><Empty icon="box" title="Produit introuvable" action={<button className="bg-brand-600 text-white px-5 py-2.5 font-display font-bold" onClick={() => nav("/boutique")}>{t("shop")}</button>} /></div>;

  const cat = CATEGORIES.find((c) => c.id === p.category);
  const parent = cat?.parent ? CATEGORIES.find((c) => c.id === cat.parent) : null;
  const similar = products.filter((x) => x.sku !== p.sku && (x.category === p.category || x.brand === p.brand)).slice(0, 4);
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const avail = p.stock - p.reserved;
  const allReviews = [...(localReviews[p.sku] || []), ...p.reviews];
  const doShare = () => {
    const url = `${location.origin}${location.pathname}#/produit/${p.sku}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    window.open(`https://wa.me/?text=${encodeURIComponent(p.name + " — " + url)}`, "_blank");
  };

  return (
    <div className="bg-steel-50 pb-24 lg:pb-0">
      {p.bgImage && (
        <div className="relative overflow-hidden border-b-4 border-brand-600">
          <img src={p.bgImage} alt="" className="w-full h-44 md:h-60 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/70 to-navy-950/25" />
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-4 w-full">
              <div className="text-[11px] font-mono text-brand-400 tracking-[0.25em] mb-1">{p.sku} · {p.brand}</div>
              <div className="font-display font-bold text-white text-2xl md:text-4xl tracking-tight max-w-2xl leading-tight">{p.name}</div>
            </div>
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <nav className="flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase text-steel-500 mb-6 flex-wrap">
          <button onClick={() => nav("/")} className="hover:text-brand-600">FIGGY</button><Ic name="chevronRight" size={11} />
          {parent && <><button onClick={() => nav(`/boutique?cat=${parent.id}`)} className="hover:text-brand-600">{parent.label}</button><Ic name="chevronRight" size={11} /></>}
          <button onClick={() => nav(`/boutique?cat=${p.category}`)} className="hover:text-brand-600">{cat?.label}</button><Ic name="chevronRight" size={11} />
          <span className="text-navy-950 truncate max-w-[220px]">{p.sku}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* galerie */}
          <div>
            <div className="relative bg-navy-950 clip-angle overflow-hidden group">
              <img src={p.images[0]} alt={p.name} className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-105" />
              {off > 0 && <span className="absolute top-4 left-4 clip-tag bg-brand-600 text-white font-display font-bold px-3 py-1.5 tracking-wider">-{off}%</span>}
              <span className="absolute bottom-4 right-4 bg-navy-950/85 border border-white/20 text-steel-200 text-[11px] font-mono px-2.5 py-1.5">SKU {p.sku}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {[p.images[0], ...products.filter((x) => x.category === p.category && x.sku !== p.sku).slice(0, 3).map((x) => x.images[0])].map((img, i) => (
                <div key={i} className={`aspect-square border-2 overflow-hidden cursor-pointer ${i === 0 ? "border-brand-600" : "border-steel-200 hover:border-navy-400"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* infos */}
          <div>
            <div className="flex items-center gap-3 text-xs font-bold tracking-widest uppercase">
              <span className="bg-navy-950 text-white px-2.5 py-1 font-display">{p.brand}</span>
              <span className="text-steel-500">{cat?.label}</span>
            </div>
            <h1 className="font-display font-bold text-navy-950 text-3xl xl:text-4xl tracking-tight mt-3 leading-tight">{p.name}</h1>
            <div className="flex items-center gap-3 mt-3">
              <Stars rating={p.rating} size={16} />
              <span className="text-sm font-semibold text-steel-600">{p.rating}/5 · {allReviews.length} avis</span>
              <span className="text-steel-300">|</span>
              <span className="text-sm font-semibold text-steel-600">{p.sold} vendus</span>
              <button onClick={doShare} title="Partager sur WhatsApp" className="ml-auto w-9 h-9 grid place-items-center border border-steel-300 text-navy-800 hover:bg-navy-950 hover:text-white hover:border-navy-950 transition-colors">
                <Ic name="share" size={16} />
              </button>
            </div>
            <p className="text-steel-600 mt-4 leading-relaxed">{p.shortDesc}</p>

            <div className="bg-white border border-steel-200 p-5 mt-6">
              <Price p={p} size="lg" />
              <div className="mt-2"><StockBadge p={p} verbose /></div>
              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-bold text-steel-500 mb-1.5">
                  <span className="inline-flex items-center gap-1.5"><Ic name="warehouse" size={12} className="text-brand-600" /> {p.warehouse} · {Math.max(avail, 0)} dispo</span>
                  <span className="tabular-nums">{Math.round((Math.max(avail, 0) / Math.max(p.stock, 1)) * 100)}%</span>
                </div>
                <div className="h-1.5 bg-steel-200 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ${avail <= 0 ? "bg-brand-600" : avail <= p.minStock ? "bg-amber-500" : "bg-emerald-500"}`}
                    style={{ width: `${Math.max(3, Math.round((Math.max(avail, 0) / Math.max(p.stock, 1)) * 100))}%` }}
                  />
                </div>
              </div>
              {p.compatibility && (
                <div className="mt-4">
                  <div className="text-[11px] font-bold tracking-widest uppercase text-steel-500 mb-2">Compatibilité</div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.compatibility.map((c, i) => (
                      <span key={i} className="border border-navy-200 bg-navy-50 text-navy-800 text-xs font-bold px-2.5 py-1">{c.make} {c.model} · {c.years}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 mt-5">
                <div className="flex items-center border border-steel-300">
                  <button onClick={() => setQty((v) => Math.max(1, v - 1))} className="w-10 h-11 grid place-items-center hover:bg-steel-100"><Ic name="minus" size={15} /></button>
                  <span className="w-12 text-center font-display font-bold text-lg tabular-nums">{qty}</span>
                  <button onClick={() => setQty((v) => Math.min(Math.max(avail, 1), v + 1))} className="w-10 h-11 grid place-items-center hover:bg-steel-100"><Ic name="plus" size={15} /></button>
                </div>
                <button
                  disabled={avail <= 0}
                  onClick={() => addToCart(p.sku, qty)}
                  className="flex-1 inline-flex items-center justify-center gap-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-steel-300 text-white font-display font-bold tracking-wide py-3.5 transition-all active:scale-[0.98]"
                >
                  <Ic name="cart" size={18} /> {avail <= 0 ? t("outOfStock") : t("addToCart")}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 mt-3">
                <button onClick={() => { addToCart(p.sku, qty, true); nav("/checkout"); }} className="border-2 border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold text-sm py-3 transition-colors inline-flex items-center justify-center gap-2"><Ic name="zap" size={16} /> {t("buyNow")}</button>
                <button onClick={() => toggleWish(p.sku)} className={`border-2 font-display font-bold text-sm py-3 transition-colors inline-flex items-center justify-center gap-2 ${wishlist.includes(p.sku) ? "bg-brand-600 border-brand-600 text-white" : "border-steel-300 text-steel-600 hover:border-brand-600 hover:text-brand-600"}`}><Ic name="heart" size={16} /> {t("favorites")}</button>
                <button onClick={() => nav(`/devis?sku=${p.sku}`)} className="border border-steel-300 text-navy-800 hover:border-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold text-sm py-3 transition-colors inline-flex items-center justify-center gap-2"><Ic name="clipboard" size={16} /> Devis</button>
                <button
                  onClick={() => toggleCompare(p.sku)}
                  className={`font-display font-bold text-sm py-3 transition-colors inline-flex items-center justify-center gap-2 border ${
                    compare.includes(p.sku)
                      ? "bg-navy-950 border-navy-950 text-white"
                      : "border-steel-300 text-navy-800 hover:border-navy-950 hover:bg-navy-950 hover:text-white"
                  }`}
                >
                  <Ic name="compare" size={16} /> {compare.includes(p.sku) ? "Dans le comparateur" : "Comparer"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mt-5 text-center">
              {[["truck", "Livraison 24–48h Lubumbashi"], ["shield", "Pièce d'origine garantie"], ["whatsapp", "Conseil technique WhatsApp"]].map(([ic, l]) => (
                <div key={l} className="bg-white border border-steel-200 p-3">
                  <Ic name={ic} size={20} className="mx-auto text-brand-600" />
                  <p className="text-[11px] font-bold text-steel-600 mt-1.5 leading-snug">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* onglets */}
        <div className="mt-14 bg-white border border-steel-200">
          <div className="flex border-b border-steel-200 overflow-x-auto hide-scroll">
            {["Description", "Caractéristiques", "Compatibilité", `Avis (${allReviews.length})`].map((label, i) => (
              <button key={label} onClick={() => setTab(i)} className={`px-4 sm:px-6 py-3.5 sm:py-4 font-display font-bold text-xs sm:text-sm tracking-wide whitespace-nowrap transition-colors border-b-2 -mb-px ${tab === i ? "border-brand-600 text-brand-600" : "border-transparent text-steel-500 hover:text-navy-950"}`}>{label}</button>
            ))}
          </div>
          <div className="p-6 md:p-8">
            {tab === 0 && <p className="text-steel-700 leading-relaxed max-w-3xl">{p.description}</p>}
            {tab === 1 && (
              <table className="w-full max-w-2xl text-sm">
                <tbody>
                  {p.specs.map(([k, v]) => (
                    <tr key={k} className="border-b border-steel-100">
                      <td className="py-2.5 pr-6 font-bold text-navy-950 w-44">{k}</td>
                      <td className="py-2.5 text-steel-600">{v}</td>
                    </tr>
                  ))}
                  <tr><td className="py-2.5 pr-6 font-bold text-navy-950">Entrepôt</td><td className="py-2.5 text-steel-600">{p.warehouse}</td></tr>
                </tbody>
              </table>
            )}
            {tab === 2 && (
              p.compatibility ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-3xl">
                  {p.compatibility.map((c, i) => (
                    <div key={i} className="border border-steel-200 p-4 flex items-center gap-3">
                      <span className="w-10 h-10 grid place-items-center bg-navy-950 text-white"><Ic name="car" size={18} /></span>
                      <div><div className="font-display font-bold text-navy-950 text-sm">{c.make} {c.model}</div><div className="text-xs text-steel-500 font-semibold">Années {c.years}</div></div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-steel-500">Compatibilité universelle — convient à tous les modèles standards. Contactez-nous pour vérification.</p>
            )}
            {tab === 3 && (
              <div className="grid lg:grid-cols-[1fr_340px] gap-10">
                <ul className="space-y-5">
                  {allReviews.map((r, i) => (
                    <li key={i} className="border border-steel-200 p-5">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 grid place-items-center bg-navy-950 text-white font-display font-bold text-sm">{r.author[0]}</span>
                        <div><div className="font-display font-bold text-sm text-navy-950">{r.author}</div><div className="text-[11px] text-steel-500 font-semibold">{r.date}</div></div>
                        <span className="ml-auto"><Stars rating={r.rating} /></span>
                      </div>
                      <p className="text-sm text-steel-600 mt-3 leading-relaxed">{r.text}</p>
                    </li>
                  ))}
                </ul>
                <div className="bg-steel-50 border border-steel-200 p-5 h-fit">
                  <h4 className="font-display font-bold text-navy-950 mb-4">Laisser un avis</h4>
                  <div className="space-y-3">
                    <input value={rv.author} onChange={(e) => setRv({ ...rv, author: e.target.value })} placeholder="Votre nom" className={inputCls} />
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button key={i} onClick={() => setRv({ ...rv, rating: i })} className={`text-xl ${i <= rv.rating ? "text-amber-500" : "text-steel-300"}`}>★</button>
                      ))}
                    </div>
                    <textarea value={rv.text} onChange={(e) => setRv({ ...rv, text: e.target.value })} placeholder="Votre expérience…" rows={3} className={inputCls} />
                    <button
                      onClick={() => {
                        if (rv.author.trim() && rv.text.trim()) {
                          setLocalReviews((l) => ({ ...l, [p.sku]: [{ author: rv.author, rating: rv.rating, date: new Date().toISOString().slice(0, 10), text: rv.text }, ...(l[p.sku] || [])] }));
                          setRv({ author: "", rating: 5, text: "" });
                        }
                      }}
                      className="w-full bg-navy-950 hover:bg-brand-600 text-white font-display font-bold text-sm py-3 transition-colors"
                    >
                      Publier mon avis
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* similaires */}
        {similar.length > 0 && (
          <div className="mt-16">
            <SectionHead kicker="À découvrir" title="Produits similaires" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similar.map((sp, i) => <ProductCard key={sp.sku} p={sp} index={i} />)}
            </div>
          </div>
        )}
      </div>

      {/* barre d'achat sticky mobile */}
      {avail > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-[60] lg:hidden bg-navy-950 border-t-2 border-brand-600 pl-4 pr-20 py-3 flex items-center gap-3 no-print shadow-lift">
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-white text-lg leading-none">{fmt(p.price)}</div>
            <div className="text-[10px] text-steel-400 font-mono mt-0.5 truncate">{p.sku}</div>
          </div>
          <button onClick={() => addToCart(p.sku, qty)} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm px-3.5 py-3 inline-flex items-center gap-2 active:scale-[0.98] shrink-0">
            <Ic name="cart" size={16} /> Ajouter
          </button>
          <button onClick={() => { addToCart(p.sku, qty, true); nav("/checkout"); }} className="bg-white text-navy-950 font-display font-bold text-sm px-3.5 py-3 inline-flex items-center gap-2 active:scale-[0.98] shrink-0">
            <Ic name="zap" size={15} /> Acheter
          </button>
        </div>
      )}
    </div>
  );
}

/* ================= COMPARATEUR ================= */
export function ComparePage() {
  const { compare, products, nav, fmt, addToCart, t } = useApp();
  const items = compare.map((s) => products.find((p) => p.sku === s)!).filter(Boolean);
  if (items.length === 0) return <div className="max-w-4xl mx-auto px-4 py-24"><Empty icon="compare" title="Aucun produit à comparer" sub="Ajoutez jusqu'à 4 produits depuis les cartes de la boutique." action={<button onClick={() => nav("/boutique")} className="bg-brand-600 text-white px-6 py-3 font-display font-bold">{t("shop")}</button>} /></div>;
  const rows: [string, (p: Product) => React.ReactNode][] = [
    ["Prix", (p) => <span className="font-display font-bold text-lg text-brand-600">{fmt(p.price)}</span>],
    ["Marque", (p) => p.brand],
    ["Note", (p) => <Stars rating={p.rating} />],
    ["Disponibilité", (p) => <StockBadge p={p} />],
    ...Array.from({ length: Math.max(...items.map((p) => p.specs.length)) }, (_, i): [string, (p: Product) => React.ReactNode] => [
      items.find((p) => p.specs[i])?.specs[i][0] || "—",
      (p) => p.specs[i]?.[1] || "—",
    ]),
    ["", (p) => <button onClick={() => addToCart(p.sku)} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-xs px-4 py-2.5 transition-colors w-full">{t("addToCart")}</button>],
  ];
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <SectionHead kicker="Face à face" title="Comparateur" />
      <div className="overflow-x-auto bg-white border border-steel-200">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr>
              <th className="w-40 p-4" />
              {items.map((p) => (
                <th key={p.sku} className="p-4 text-left align-bottom">
                  <img src={p.images[0]} alt="" className="w-full aspect-[4/3] object-cover mb-3" />
                  <button onClick={() => nav(`/produit/${p.sku}`)} className="font-display font-bold text-navy-950 hover:text-brand-600 leading-snug text-sm">{p.name}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn], ri) => (
              <tr key={ri} className={ri % 2 ? "bg-steel-50" : ""}>
                <td className="p-4 font-bold text-steel-600 text-xs tracking-wide uppercase">{label}</td>
                {items.map((p) => <td key={p.sku} className="p-4 text-navy-900 font-semibold">{fn(p)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
