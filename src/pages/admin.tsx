import React, { useEffect, useMemo, useState } from "react";
import { useApp, invoiceNumber } from "../store";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import {
  COMPANY, CATEGORIES, DAILY_SALES, EMPLOYEES, IMG, MONTHLY_REVENUE, ROLES, SEED_CUSTOMERS, STATUS_FLOW,
  type Order, type OrderStatus, type Product, type Quote,
} from "../data";
import { Ic, Logo } from "../icons";
import { Avatar, Empty, Field, Modal, PhotoChanger, StockBadge, StatusPill, inputCls } from "../ui";
import { MediaManager, MediaLibrarySection } from "../media";
import { downloadInvoicePDF, printInvoice, emailInvoice } from "../invoice";

const CAT_COLORS = ["#D90000", "#2C5E9E", "#F0A202", "#178F5B", "#4E5C70"];

function exportCSV(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export function AdminPage() {
  const app = useApp();
  const { user, nav, logout, t, fmt, notifs, markRead, markAllRead, avatar, setAvatar } = app;
  const [section, setSection] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileNav ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNav]);

  if (!user || user.role === "Client")
    return (
      <div className="bg-navy-950 blueprint min-h-[70vh] grid place-items-center px-4">
        <div className="text-center max-w-md">
          <span className="w-16 h-16 mx-auto grid place-items-center bg-brand-600 text-white"><Ic name="shield" size={30} /></span>
          <h1 className="font-display font-bold text-white text-3xl mt-5">Accès administrateur requis</h1>
          <p className="text-steel-400 mt-2 text-sm">Connectez-vous avec un compte disposant des permissions (RBAC) pour accéder au tableau de bord.</p>
          <button onClick={() => nav("/compte")} className="mt-6 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold px-7 py-3.5 transition-colors">{t("login")}</button>
        </div>
      </div>
    );

  const unread = notifs.filter((n) => !n.read).length;
  const menu = [
    ["overview", "dashboard", "Vue d'ensemble"],
    ["orders", "box", "Commandes"],
    ["products", "gear", "Produits"],
    ["media", "image", "Médiathèque"],
    ["stock", "warehouse", "Stock & mouvements"],
    ["invoices", "invoice", "Factures"],
    ["quotes", "clipboard", "Devis"],
    ["customers", "users", "Clients"],
    ["promos", "tag", "Promotions"],
    ["notifs", "bell", "Notifications", unread],
    ["analytics", "chart", "Analytics"],
    ["settings", "settings", "Paramètres & rôles"],
  ] as const;

  const renderNav = (compact: boolean, onPick?: () => void) =>
    menu.map(([id, ic, label, badge]) => (
      <button
        key={id}
        onClick={() => { setSection(id as string); onPick?.(); }}
        title={label as string}
        className={`w-full flex items-center gap-3 px-5 py-3 text-sm font-display font-semibold transition-all border-l-[3px] ${
          section === id ? "border-brand-600 bg-white/5 text-white" : "border-transparent text-steel-400 hover:text-white hover:bg-white/5"
        }`}
      >
        <Ic name={ic as string} size={18} className={section === id ? "text-brand-500" : ""} />
        {!compact && <span className="flex-1 text-left">{label as string}</span>}
        {!compact && badge ? <span className="bg-brand-600 text-white text-[10px] font-bold min-w-[18px] h-[18px] grid place-items-center px-1">{badge}</span> : null}
      </button>
    ));

  return (
    <div className="min-h-screen bg-navy-950 flex">
      {/* drawer mobile */}
      {mobileNav && (
        <div className="fixed inset-0 z-[75] lg:hidden no-print">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileNav(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-navy-950 border-r border-white/10 flex flex-col animate-fade-up">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <button onClick={() => nav("/")}><Logo size={28} /></button>
              <button onClick={() => setMobileNav(false)} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300"><Ic name="x" size={15} /></button>
            </div>
            <nav className="flex-1 overflow-y-auto py-3">{renderNav(false, () => setMobileNav(false))}</nav>
            <div className="p-4 border-t border-white/10">
              <button onClick={() => nav("/")} className="w-full flex items-center justify-center gap-2 border border-white/15 text-steel-300 hover:text-white py-2 text-xs font-display font-bold transition-colors"><Ic name="globe" size={14} /> Boutique</button>
            </div>
          </aside>
        </div>
      )}

      {/* sidebar desktop */}
      <aside className={`${collapsed ? "lg:w-[76px]" : "lg:w-64"} hidden lg:flex shrink-0 bg-navy-950 border-r border-white/10 flex-col sticky top-0 h-screen no-print transition-all`}>
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          {!collapsed && <button onClick={() => nav("/")}><Logo size={30} /></button>}
          <button onClick={() => setCollapsed((c) => !c)} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:text-white hover:border-brand-600 transition-colors" aria-label="Réduire">
            <Ic name={collapsed ? "chevronRight" : "chevronLeft"} size={15} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">{renderNav(collapsed)}</nav>
        <div className="p-4 border-t border-white/10">
          {!collapsed && (
            <div className="flex items-center gap-2.5 mb-3">
              <PhotoChanger compact current={avatar} name={user.name} sizeClass="w-9 h-9 text-sm" onConfirm={(d) => setAvatar(d)} />
              <div className="leading-tight">
                <div className="text-white text-xs font-bold">{user.name}</div>
                <div className="text-[10px] text-steel-400 uppercase tracking-wide font-semibold">{user.role}</div>
              </div>
            </div>
          )}
          <button onClick={() => nav("/")} className="w-full flex items-center justify-center gap-2 border border-white/15 text-steel-300 hover:text-white py-2 text-xs font-display font-bold transition-colors"><Ic name="globe" size={14} /> Boutique</button>
          <button onClick={logout} className="w-full flex items-center justify-center gap-2 text-steel-400 hover:text-brand-500 py-2 text-xs font-display font-bold transition-colors mt-1"><Ic name="logout" size={14} /> {t("logout")}</button>
        </div>
      </aside>

      {/* contenu */}
      <main className="flex-1 min-w-0">
        <div className="sticky top-0 z-30 bg-navy-900/95 backdrop-blur border-b border-white/10 px-4 md:px-6 py-3.5 md:py-4 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMobileNav(true)} className="lg:hidden w-9 h-9 shrink-0 grid place-items-center border border-white/15 text-steel-300 hover:text-white hover:border-brand-600 transition-colors" aria-label="Menu">
              <Ic name="menu" size={17} />
            </button>
            <h1 className="font-display font-bold text-white text-lg md:text-xl tracking-tight truncate">{menu.find((m) => m[0] === section)?.[2]}</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-steel-400 font-semibold">
            <span className="hidden sm:inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" /> Système opérationnel</span>
            <span className="border border-white/15 px-2.5 py-1 font-mono">{new Date().toLocaleDateString("fr-FR")}</span>
          </div>
        </div>
        <div className="p-5 md:p-7">
          {section === "overview" && <Overview goto={setSection} />}
          {section === "orders" && <OrdersSection />}
          {section === "products" && <ProductsSection />}
          {section === "media" && <MediaLibrarySection />}
          {section === "stock" && <StockSection />}
          {section === "invoices" && <InvoicesSection />}
          {section === "quotes" && <QuotesSection />}
          {section === "customers" && <CustomersSection />}
          {section === "promos" && <PromosSection />}
          {section === "notifs" && (
            <div className="max-w-3xl">
              <div className="flex justify-end mb-4">
                <button onClick={markAllRead} className="text-xs font-display font-bold text-brand-500 hover:text-brand-400 border border-brand-600/40 px-4 py-2 hover:bg-brand-600/10 transition-colors">Tout marquer lu</button>
              </div>
              <ul className="space-y-2.5">
                {notifs.map((n) => (
                  <li key={n.id} onClick={() => markRead(n.id)} className={`cursor-pointer border p-4 flex gap-4 transition-colors ${n.read ? "bg-white/[0.03] border-white/10 opacity-60" : "bg-white/[0.06] border-brand-600/50"}`}>
                    <span className={`w-10 h-10 grid place-items-center shrink-0 ${n.type === "stock" ? "bg-amber-500/15 text-amber-400" : n.type === "devis" ? "bg-navy-500/25 text-navy-300" : "bg-brand-600/15 text-brand-500"}`}>
                      <Ic name={n.type === "stock" ? "alert" : n.type === "devis" ? "clipboard" : n.type === "client" ? "users" : n.type === "paiement" ? "cash" : "box"} size={18} />
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display font-bold text-white text-sm">{n.title}</span>
                        <span className="text-[10px] text-steel-400 font-mono whitespace-nowrap">{n.date}</span>
                      </div>
                      <p className="text-sm text-steel-300 mt-0.5">{n.body}</p>
                    </div>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-brand-500 mt-2" />}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {section === "analytics" && <AnalyticsSection />}
          {section === "settings" && <SettingsSection />}
        </div>
      </main>
    </div>
  );
}

/* ================= VUE D'ENSEMBLE ================= */
function Overview({ goto }: { goto: (s: string) => void }) {
  const { orders, products, fmt } = useApp();
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => ["received", "paid", "preparing"].includes(o.status)).length;
  const soldUnits = products.reduce((s, p) => s + p.sold, 0);
  const lowStock = products.filter((p) => p.stock - p.reserved <= p.minStock && p.stock > 0);
  const outStock = products.filter((p) => p.stock - p.reserved <= 0);
  const kpis: [string, string | number, string, string][] = [
    ["cash", fmt(revenue), "Chiffre d'affaires", "+12,4% vs mois dernier"],
    ["box", orders.length, "Commandes totales", `${pending} en traitement`],
    ["users", SEED_CUSTOMERS.length, "Clients actifs", "+2 cette semaine"],
    ["zap", soldUnits.toLocaleString("fr-FR"), "Produits vendus", "Toutes catégories"],
    ["alert", lowStock.length + outStock.length, "Alertes stock", `${outStock.length} rupture(s)`],
  ];
  const byCat = CATEGORIES.filter((c) => !c.parent).map((c, i) => ({
    name: c.label,
    value: products.filter((p) => p.category.startsWith(c.id)).reduce((s, p) => s + p.sold * p.price, 0),
    fill: CAT_COLORS[i % CAT_COLORS.length],
  }));
  const top = [...products].sort((a, b) => b.sold * b.price - a.sold * a.price).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {kpis.map(([ic, v, l, sub]) => (
          <div key={l} className="bg-navy-900 border border-white/10 p-5 hover:border-brand-600/60 transition-colors group">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 grid place-items-center bg-brand-600/15 text-brand-500 group-hover:bg-brand-600 group-hover:text-white transition-colors"><Ic name={ic} size={19} /></span>
            </div>
            <div className="font-display font-bold text-white text-2xl mt-3 truncate">{v}</div>
            <div className="text-[11px] font-bold tracking-wide uppercase text-steel-400 mt-0.5">{l}</div>
            <div className="text-[11px] text-steel-500 font-semibold mt-1">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-[1.4fr_1fr] gap-6">
        <div className="bg-navy-900 border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-white">Revenus mensuels (USD)</h3>
            <span className="text-xs font-bold text-emerald-400">▲ +17% sur 6 mois</span>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={MONTHLY_REVENUE}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D90000" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#D90000" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#ffffff14" vertical={false} />
              <XAxis dataKey="m" stroke="#6E7D92" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#6E7D92" fontSize={11} tickLine={false} axisLine={false} width={52} />
              <Tooltip contentStyle={{ background: "#081B36", border: "1px solid #1C4782", fontFamily: "Manrope", fontSize: 12 }} labelStyle={{ color: "#fff" }} />
              <Area dataKey="v" stroke="#D90000" strokeWidth={2.5} fill="url(#rev)" name="Revenus" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-navy-900 border border-white/10 p-5">
          <h3 className="font-display font-bold text-white mb-4">Ventes par univers</h3>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
                {byCat.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#081B36", border: "1px solid #1C4782", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center">
            {byCat.map((c) => (
              <span key={c.name} className="flex items-center gap-1.5 text-[11px] font-semibold text-steel-300"><span className="w-2.5 h-2.5" style={{ background: c.fill }} />{c.name}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-[1fr_1fr] gap-6">
        <div className="bg-navy-900 border border-white/10">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="font-display font-bold text-white">Dernières commandes</h3>
            <button onClick={() => goto("orders")} className="text-xs font-bold text-brand-500 hover:text-brand-400">Tout voir →</button>
          </div>
          <ul className="divide-y divide-white/5">
            {orders.slice(0, 5).map((o) => (
              <li key={o.id} className="px-5 py-3.5 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-white text-sm">{o.number}</div>
                  <div className="text-[11px] text-steel-400 font-semibold">{o.customer.name} · {o.date}</div>
                </div>
                <StatusPill status={o.status} />
                <span className="font-display font-bold text-white text-sm w-24 text-right">{fmt(o.total)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-navy-900 border border-white/10">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="font-display font-bold text-white flex items-center gap-2"><Ic name="alert" size={16} className="text-amber-400" /> Alertes stock</h3>
            <button onClick={() => goto("stock")} className="text-xs font-bold text-brand-500 hover:text-brand-400">Gérer →</button>
          </div>
          {lowStock.length + outStock.length === 0 ? (
            <p className="p-6 text-sm text-steel-400">Aucune alerte — stocks sains. ✓</p>
          ) : (
            <ul className="divide-y divide-white/5 max-h-72 overflow-y-auto">
              {[...outStock, ...lowStock].slice(0, 6).map((p) => (
                <li key={p.sku} className="px-5 py-3.5 flex items-center gap-3">
                  <img src={p.images[0]} alt="" className="w-10 h-10 object-cover border border-white/10" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate">{p.name}</div>
                    <div className="text-[11px] text-steel-400 font-mono">{p.sku} · seuil {p.minStock}</div>
                  </div>
                  <span className={`font-display font-bold text-sm ${p.stock - p.reserved <= 0 ? "text-brand-500" : "text-amber-400"}`}>{Math.max(0, p.stock - p.reserved)} dispo</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= COMMANDES ================= */
function OrdersSection() {
  const { orders, setOrderStatus, fmt, nav } = useApp();
  const [filter, setFilter] = useState("all");
  const [detail, setDetail] = useState<Order | null>(null);
  const [note, setNote] = useState("");
  const list = orders.filter((o) => filter === "all" || o.status === filter);
  const d = detail ? orders.find((o) => o.id === detail.id) || detail : null;
  const nextStatus = d ? STATUS_FLOW[STATUS_FLOW.indexOf(d.status as OrderStatus) + 1] : null;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {["all", ...STATUS_FLOW, "cancelled"].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3.5 py-2 text-xs font-display font-bold transition-colors border ${filter === s ? "bg-brand-600 border-brand-600 text-white" : "border-white/15 text-steel-300 hover:border-white/40"}`}>
            {s === "all" ? `Toutes (${orders.length})` : s}
          </button>
        ))}
        <button onClick={() => exportCSV("commandes-figgy.csv", [["Numéro", "Date", "Client", "Ville", "Statut", "Total USD"], ...orders.map((o) => [o.number, o.date, o.customer.name, o.customer.city, o.status, o.total.toFixed(2)])])} className="ml-auto inline-flex items-center gap-1.5 border border-white/15 text-steel-300 hover:text-white px-3.5 py-2 text-xs font-display font-bold transition-colors"><Ic name="download" size={13} /> Export CSV</button>
      </div>
      <div className="overflow-x-auto border border-white/10 bg-navy-900">
        <table className="w-full text-sm min-w-[820px]">
          <thead>
            <tr className="text-left text-[10px] font-bold tracking-[0.15em] uppercase text-steel-400 border-b border-white/10">
              <th className="px-5 py-3.5">Commande</th><th className="py-3.5">Client</th><th className="py-3.5">Date</th><th className="py-3.5">Paiement</th><th className="py-3.5">Statut</th><th className="py-3.5 text-right">Total</th><th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} className="border-b border-white/5 hover:bg-white/[0.04] transition-colors">
                <td className="px-5 py-4 font-display font-bold text-white">{o.number}<div className="text-[10px] text-steel-500 font-mono">{o.items.length} article(s)</div></td>
                <td className="py-4 text-steel-200 font-semibold">{o.customer.name}<div className="text-[10px] text-steel-500">{o.customer.city}</div></td>
                <td className="py-4 text-steel-300 font-mono text-xs">{o.date}</td>
                <td className="py-4 text-steel-300 text-xs font-semibold">{o.payment.method}<div className="text-[10px] text-steel-500">{o.payment.status}</div></td>
                <td className="py-4"><StatusPill status={o.status} /></td>
                <td className="py-4 text-right font-display font-bold text-white">{fmt(o.total)}</td>
                <td className="px-5 py-4 text-right">
                  <button onClick={() => { setDetail(o); setNote(o.note || ""); }} className="border border-white/20 hover:border-brand-600 hover:text-brand-400 text-steel-300 text-xs font-display font-bold px-3 py-2 transition-colors">Gérer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <Empty icon="box" title="Aucune commande dans ce filtre" />}
      </div>

      <Modal open={!!d} onClose={() => setDetail(null)} title={d ? `Commande ${d.number}` : ""} wide>
        {d && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill status={d.status} />
              {nextStatus && (
                <button onClick={() => setOrderStatus(d.id, nextStatus)} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm px-5 py-2.5 transition-colors inline-flex items-center gap-2">
                  <Ic name="arrowRight" size={15} /> Passer en « {nextStatus} »
                </button>
              )}
              {d.status !== "cancelled" && d.status !== "delivered" && (
                <button onClick={() => { setOrderStatus(d.id, "cancelled", "Annulée par l'admin"); setDetail(null); }} className="border border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white font-display font-bold text-sm px-5 py-2.5 transition-colors">Annuler</button>
              )}
              <button onClick={() => window.location.hash = `/facture/${d.id}`} className="ml-auto border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold text-sm px-5 py-2.5 transition-colors inline-flex items-center gap-2"><Ic name="invoice" size={14} /> Facture</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="border border-steel-200 p-4 bg-steel-50"><div className="font-bold text-steel-500 text-[10px] tracking-widest uppercase mb-1">Client</div>{d.customer.name}<br />{d.customer.phone}<br />{d.customer.address}, {d.customer.city}</div>
              <div className="border border-steel-200 p-4 bg-steel-50"><div className="font-bold text-steel-500 text-[10px] tracking-widest uppercase mb-1">Livraison & paiement</div>{d.delivery.method}<br />{d.payment.method} — {d.payment.status}</div>
            </div>
            <ul className="border border-steel-200 divide-y divide-steel-100">
              {d.items.map((i) => (
                <li key={i.sku} className="flex justify-between gap-3 p-3.5 text-sm"><span className="font-semibold">{i.qty}× {i.name}</span><span className="font-display font-bold">{fmt(i.price * i.qty)}</span></li>
              ))}
              <li className="flex justify-between p-3.5 text-sm bg-steel-50 font-bold"><span>Total TTC</span><span className="font-display text-brand-600">{fmt(d.total)}</span></li>
            </ul>
            <div>
              <Field label="Note interne">
                <div className="flex gap-2">
                  <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Visible uniquement par l'équipe…" />
                  <button onClick={() => { setOrderStatus(d.id, d.status, note); }} className="bg-navy-950 hover:bg-brand-600 text-white font-display font-bold text-sm px-5 transition-colors">Enregistrer</button>
                </div>
              </Field>
              {d.note && <p className="text-xs text-steel-500 mt-2">Note actuelle : {d.note}</p>}
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {STATUS_FLOW.map((s) => {
                const done = d.timeline.some((x) => x.status === s);
                return <div key={s} className={`text-center p-2 text-[9px] font-bold tracking-wide uppercase ${done ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-steel-50 text-steel-400 border border-steel-200"}`}>{s}</div>;
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ================= PRODUITS ================= */
const emptyProd = (): Product => ({
  sku: "NEW-" + Math.floor(Math.random() * 9000 + 1000), name: "", brand: "", category: "auto-moteur", price: 10, cost: 6,
  stock: 10, reserved: 0, minStock: 4, warehouse: "Dépôt Kasavubu", images: [IMG.brakes], shortDesc: "",
  description: "", specs: [], rating: 4.5, reviews: [], sold: 0, isNew: true,
});

function ProductsSection() {
  const { products, updateProduct, addProduct, deleteProduct, duplicateProduct, adjustStock, toast, resetCatalog } = useApp();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Product | null>(null);
  const [isNewProd, setIsNewProd] = useState(false);
  const list = products.filter((p) => `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q.toLowerCase()));

  const save = () => {
    if (!edit) return;
    if (!edit.name.trim() || edit.price <= 0) { toast("Nom et prix valides requis.", "error"); return; }
    if (isNewProd) addProduct(edit); else updateProduct(edit);
    toast(isNewProd ? "Produit créé ✓" : "Produit mis à jour ✓");
    setEdit(null);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Ic name="search" size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher nom, SKU, marque…" className={inputCls + " !bg-navy-900 !border-white/15 !text-white pl-10"} />
        </div>
        <button onClick={() => exportCSV("produits-figgy.csv", [["SKU", "Nom", "Marque", "Catégorie", "Prix USD", "Stock", "Vendus"], ...products.map((p) => [p.sku, p.name, p.brand, p.category, p.price, p.stock, p.sold])])} className="inline-flex items-center gap-1.5 border border-white/15 text-steel-300 hover:text-white px-4 py-2 text-xs font-display font-bold transition-colors"><Ic name="download" size={13} /> Export</button>
        <button onClick={() => { if (confirm("Réinitialiser le catalogue aux données d'usine ? Vos modifications de produits seront perdues.")) resetCatalog(); }} className="inline-flex items-center gap-1.5 border border-white/15 text-steel-300 hover:border-amber-500 hover:text-amber-400 px-4 py-2 text-xs font-display font-bold transition-colors"><Ic name="refresh" size={13} /> Réinitialiser</button>
        <button onClick={() => { setEdit(emptyProd()); setIsNewProd(true); }} className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm px-5 py-2.5 transition-colors"><Ic name="plus" size={15} /> Ajouter un produit</button>
      </div>

      <div className="overflow-x-auto border border-white/10 bg-navy-900">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="text-left text-[10px] font-bold tracking-[0.15em] uppercase text-steel-400 border-b border-white/10">
              <th className="px-5 py-3.5">Produit</th><th className="py-3.5">Prix</th><th className="py-3.5">Stock</th><th className="py-3.5">Vendus</th><th className="py-3.5">Entrepôt</th><th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.sku} className="border-b border-white/5 hover:bg-white/[0.04] transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <img src={p.images[0]} alt="" className="w-11 h-11 object-cover border border-white/10" />
                    <div>
                      <div className="font-bold text-white leading-tight">{p.name.slice(0, 46)}{p.name.length > 46 ? "…" : ""}</div>
                      <div className="text-[10px] text-steel-500 font-mono">{p.sku} · {p.brand}{p.archived && <span className="ml-2 text-amber-400 font-bold">ARCHIVÉ</span>}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 font-display font-bold text-white">{p.price} $ {p.oldPrice && <span className="text-steel-500 line-through text-xs ml-1">{p.oldPrice}$</span>}</td>
                <td className="py-3.5"><span className="bg-white/10 border border-white/15 px-2 py-1 text-xs font-bold text-white">{p.stock - p.reserved}</span> <span className="text-[10px] text-steel-500">/ seuil {p.minStock}</span></td>
                <td className="py-3.5 text-steel-300 font-semibold">{p.sold}</td>
                <td className="py-3.5 text-steel-400 text-xs font-semibold">{p.warehouse}</td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1.5">
                    <button title="Éditer" onClick={() => { setEdit({ ...p }); setIsNewProd(false); }} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 transition-colors"><Ic name="edit" size={14} /></button>
                    <button title="Ajuster stock" onClick={() => adjustStock(p.sku, 10, "entree", "Entrée rapide +10")} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-emerald-500 hover:text-emerald-400 transition-colors"><Ic name="plus" size={14} /></button>
                    <button title="Dupliquer" onClick={() => duplicateProduct(p.sku)} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-navy-400 hover:text-navy-300 transition-colors"><Ic name="copy" size={14} /></button>
                    <button title="Archiver" onClick={() => { updateProduct({ ...p, archived: !p.archived }); toast(p.archived ? "Produit restauré." : "Produit archivé.", "info"); }} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-amber-500 hover:text-amber-400 transition-colors"><Ic name="archive" size={14} /></button>
                    <button title="Supprimer" onClick={() => { if (confirm(`Supprimer ${p.sku} ?`)) { deleteProduct(p.sku); toast("Produit supprimé.", "info"); } }} className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 transition-colors"><Ic name="trash" size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <Empty icon="search" title="Aucun produit trouvé" />}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={isNewProd ? "Nouveau produit" : `Modifier ${edit?.sku}`} wide>
        {edit && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><Field label="Nom du produit"><input className={inputCls} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field></div>
            <Field label="SKU / Référence"><input className={inputCls} value={edit.sku} onChange={(e) => setEdit({ ...edit, sku: e.target.value })} disabled={!isNewProd} /></Field>
            <Field label="Marque"><input className={inputCls} value={edit.brand} onChange={(e) => setEdit({ ...edit, brand: e.target.value })} /></Field>
            <Field label="Catégorie">
              <select className={inputCls} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>
                {CATEGORIES.filter((c) => c.parent).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <MediaManager
                images={edit.images}
                onChange={(imgs) => setEdit({ ...edit, images: imgs.length ? imgs : [IMG.brakes] })}
                bgImage={edit.bgImage}
                onBg={(src) => setEdit({ ...edit, bgImage: src })}
                sku={edit.sku}
              />
            </div>
            <Field label="Prix (USD)"><input type="number" className={inputCls} value={edit.price} onChange={(e) => setEdit({ ...edit, price: +e.target.value })} /></Field>
            <Field label="Ancien prix (promo)"><input type="number" className={inputCls} value={edit.oldPrice || ""} onChange={(e) => setEdit({ ...edit, oldPrice: e.target.value ? +e.target.value : undefined })} /></Field>
            <Field label="Coût d'achat"><input type="number" className={inputCls} value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: +e.target.value })} /></Field>
            <Field label="Stock"><input type="number" className={inputCls} value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: +e.target.value })} /></Field>
            <Field label="Seuil minimum"><input type="number" className={inputCls} value={edit.minStock} onChange={(e) => setEdit({ ...edit, minStock: +e.target.value })} /></Field>
            <Field label="Entrepôt">
              <select className={inputCls} value={edit.warehouse} onChange={(e) => setEdit({ ...edit, warehouse: e.target.value })}>
                <option>Dépôt Kasavubu</option><option>Entrepôt Centre-Ville</option>
              </select>
            </Field>
            <div className="sm:col-span-2"><Field label="Description courte"><textarea rows={2} className={inputCls} value={edit.shortDesc} onChange={(e) => setEdit({ ...edit, shortDesc: e.target.value })} /></Field></div>
            <div className="sm:col-span-2 flex gap-3 justify-end pt-2">
              <button onClick={() => setEdit(null)} className="border border-steel-300 text-steel-600 font-display font-bold px-6 py-3 text-sm hover:border-navy-950 hover:text-navy-950 transition-colors">Annuler</button>
              <button onClick={save} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold px-8 py-3 text-sm transition-colors">{isNewProd ? "Créer le produit" : "Enregistrer"}</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ================= STOCK ================= */
function StockSection() {
  const { products, moves, adjustStock, fmt } = useApp();
  const [adj, setAdj] = useState({ sku: products[0]?.sku || "", qty: 10, type: "entree" as "entree" | "sortie" | "ajustement" });
  const low = products.filter((p) => p.stock - p.reserved <= p.minStock);
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-navy-900 border border-white/10 p-5">
          <div className="text-[11px] font-bold tracking-widest uppercase text-steel-400">Valeur du stock</div>
          <div className="font-display font-bold text-white text-3xl mt-2">{fmt(products.reduce((s, p) => s + p.stock * p.cost, 0))}</div>
          <div className="text-xs text-steel-500 font-semibold mt-1">au coût d'achat · 2 entrepôts</div>
        </div>
        <div className="bg-navy-900 border border-amber-500/30 p-5">
          <div className="text-[11px] font-bold tracking-widest uppercase text-amber-400">Stock faible / rupture</div>
          <div className="font-display font-bold text-white text-3xl mt-2">{low.length}</div>
          <div className="text-xs text-steel-500 font-semibold mt-1">références sous le seuil minimum</div>
        </div>
        <div className="bg-navy-900 border border-white/10 p-5">
          <div className="text-[11px] font-bold tracking-widest uppercase text-steel-400">Mouvements (7 j)</div>
          <div className="font-display font-bold text-white text-3xl mt-2">{moves.length}</div>
          <div className="text-xs text-steel-500 font-semibold mt-1">entrées, sorties, ajustements</div>
        </div>
      </div>

      <div className="bg-navy-900 border border-white/10 p-5">
        <h3 className="font-display font-bold text-white mb-4">Ajustement de stock</h3>
        <div className="grid sm:grid-cols-[1fr_120px_160px_auto] gap-3">
          <select className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={adj.sku} onChange={(e) => setAdj({ ...adj, sku: e.target.value })}>
            {products.map((p) => <option key={p.sku} value={p.sku}>{p.sku} — {p.name.slice(0, 34)}</option>)}
          </select>
          <input type="number" className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={adj.qty} onChange={(e) => setAdj({ ...adj, qty: +e.target.value })} />
          <select className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={adj.type} onChange={(e) => setAdj({ ...adj, type: e.target.value as typeof adj.type })}>
            <option value="entree">Entrée (+)</option><option value="sortie">Sortie (−)</option><option value="ajustement">Ajustement (±)</option>
          </select>
          <button
            onClick={() => adjustStock(adj.sku, adj.type === "sortie" ? -Math.abs(adj.qty) : adj.type === "ajustement" ? -Math.abs(adj.qty) : Math.abs(adj.qty), adj.type, "Ajustement manuel admin")}
            className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold px-6 transition-colors"
          >
            Appliquer
          </button>
        </div>
      </div>

      <div className="grid xl:grid-cols-[1fr_1.2fr] gap-6">
        <div className="bg-navy-900 border border-white/10">
          <h3 className="font-display font-bold text-white px-5 py-4 border-b border-white/10">Références sous seuil</h3>
          <ul className="divide-y divide-white/5 max-h-96 overflow-y-auto">
            {low.map((p) => (
              <li key={p.sku} className="px-5 py-3.5 flex items-center gap-3">
                <img src={p.images[0]} alt="" className="w-10 h-10 object-cover border border-white/10" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-white truncate">{p.name}</div>
                  <div className="text-[10px] text-steel-500 font-mono">{p.sku} · {p.warehouse}</div>
                </div>
                <div className="text-right">
                  <div className={`font-display font-bold ${p.stock - p.reserved <= 0 ? "text-brand-500" : "text-amber-400"}`}>{Math.max(0, p.stock - p.reserved)} dispo</div>
                  <div className="text-[10px] text-steel-500">{p.reserved} réservé(s)</div>
                </div>
              </li>
            ))}
            {low.length === 0 && <li className="p-6 text-sm text-steel-400">Tous les stocks sont au-dessus du seuil ✓</li>}
          </ul>
        </div>
        <div className="bg-navy-900 border border-white/10">
          <h3 className="font-display font-bold text-white px-5 py-4 border-b border-white/10 flex items-center gap-2"><Ic name="history" size={16} className="text-brand-500" /> Historique des mouvements</h3>
          <ul className="divide-y divide-white/5 max-h-96 overflow-y-auto">
            {moves.map((m) => (
              <li key={m.id} className="px-5 py-3.5 flex items-center gap-3 text-sm">
                <span className={`w-9 h-9 grid place-items-center shrink-0 font-display font-bold text-xs ${m.qty > 0 ? "bg-emerald-500/15 text-emerald-400" : "bg-brand-600/15 text-brand-400"}`}>{m.qty > 0 ? "+" : ""}{m.qty}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-semibold truncate">{m.name}</div>
                  <div className="text-[10px] text-steel-500 font-mono">{m.date} · {m.by}</div>
                </div>
                <span className="text-[10px] font-bold tracking-wide uppercase text-steel-400 border border-white/15 px-2 py-1">{m.type}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ================= FACTURES ================= */
function InvoicesSection() {
  const { orders, fmt, toast } = useApp();
  const valid = orders.filter((o) => o.status !== "cancelled");
  const numFor = (o: (typeof valid)[number]) => invoiceNumber(o, orders);
  const onPrint = (o: (typeof valid)[number]) => {
    const ok = printInvoice(o, numFor(o), fmt);
    toast(ok ? "Fenêtre d'impression ouverte." : "Popup bloqué — facture HTML téléchargée.", "info");
  };
  const onMail = (o: (typeof valid)[number]) => {
    emailInvoice(o, numFor(o), fmt);
    toast(`Email préparé pour ${o.customer.email}.`, "success");
  };
  const onPDF = async (o: (typeof valid)[number]) => {
    await downloadInvoicePDF(o, numFor(o), fmt);
    toast(`Facture ${numFor(o)}.pdf téléchargée.`, "success");
  };
  return (
    <div className="overflow-x-auto border border-white/10 bg-navy-900">
      <table className="w-full text-sm min-w-[760px]">
        <thead>
          <tr className="text-left text-[10px] font-bold tracking-[0.15em] uppercase text-steel-400 border-b border-white/10">
            <th className="px-5 py-3.5">N° Facture</th><th className="py-3.5">Commande</th><th className="py-3.5">Client</th><th className="py-3.5">Date</th><th className="py-3.5 text-right">Montant TTC</th><th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {valid.map((o, i) => (
            <tr key={o.id} className="border-b border-white/5 hover:bg-white/[0.04]">
              <td className="px-5 py-4 font-mono font-bold text-brand-400">INV-FIGGY-2026-{String(valid.length - i).padStart(6, "0")}</td>
              <td className="py-4 text-steel-200 font-display font-bold">{o.number}</td>
              <td className="py-4 text-steel-300 font-semibold">{o.customer.name}</td>
              <td className="py-4 text-steel-400 font-mono text-xs">{o.date}</td>
              <td className="py-4 text-right font-display font-bold text-white">{fmt(o.total)}</td>
              <td className="px-5 py-4">
                <div className="flex justify-end gap-1.5">
                  <button onClick={() => (window.location.hash = `/facture/${o.id}`)} title="Voir la facture" className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 transition-colors"><Ic name="eye" size={14} /></button>
                  <button onClick={() => onPDF(o)} title="Télécharger le PDF" className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 transition-colors"><Ic name="download" size={14} /></button>
                  <button onClick={() => onPrint(o)} title="Imprimer" className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-brand-600 hover:text-brand-400 transition-colors"><Ic name="printer" size={14} /></button>
                  <button onClick={() => onMail(o)} title="Envoyer par email au client" className="w-8 h-8 grid place-items-center border border-white/15 text-steel-300 hover:border-emerald-500 hover:text-emerald-400 transition-colors"><Ic name="mail" size={14} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= DEVIS ================= */
function QuotesSection() {
  const { quotes, updateQuote, fmt, toast } = useApp();
  const [open, setOpen] = useState<Quote | null>(null);
  const q = open ? quotes.find((x) => x.id === open.id) || open : null;
  const total = (x: Quote) => x.items.reduce((s, i) => s + i.qty * i.unitPrice, 0) * (1 - x.discount / 100);

  return (
    <div className="space-y-4">
      {quotes.map((x) => (
        <div key={x.id} className="bg-navy-900 border border-white/10 p-5 flex flex-wrap items-center gap-4">
          <span className={`w-11 h-11 grid place-items-center ${x.status === "pending" ? "bg-amber-500/15 text-amber-400" : x.status === "sent" ? "bg-navy-500/25 text-navy-300" : "bg-emerald-500/15 text-emerald-400"}`}><Ic name="clipboard" size={20} /></span>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-white">{x.number} <span className="text-steel-400 font-body text-xs font-semibold ml-2">{x.date}</span></div>
            <div className="text-xs text-steel-400 font-semibold truncate">{x.client.company || x.client.name} — {x.items.length} ligne(s) · {x.note.slice(0, 60)}…</div>
          </div>
          <StatusPill status={x.status} />
          <span className="font-display font-bold text-white">{fmt(total(x))}</span>
          <button onClick={() => setOpen(x)} className="border border-white/20 hover:border-brand-600 hover:text-brand-400 text-steel-300 font-display font-bold text-xs px-4 py-2.5 transition-colors">{x.status === "pending" ? "Répondre" : "Voir"}</button>
        </div>
      ))}
      <Modal open={!!q} onClose={() => setOpen(null)} title={q ? `Devis ${q.number}` : ""} wide>
        {q && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="border border-steel-200 p-4 bg-steel-50"><div className="font-bold text-steel-500 text-[10px] tracking-widest uppercase mb-1">Client</div>{q.client.company && <span className="font-display font-bold">{q.client.company}<br /></span>}{q.client.name}<br />{q.client.email}<br />{q.client.phone}</div>
              <div className="border border-steel-200 p-4 bg-steel-50"><div className="font-bold text-steel-500 text-[10px] tracking-widest uppercase mb-1">Demande</div>{q.note}</div>
            </div>
            <div className="border border-steel-200 overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead><tr className="bg-navy-950 text-white text-left text-[10px] font-bold tracking-widest uppercase"><th className="px-4 py-2.5">Produit</th><th className="py-2.5">Qté</th><th className="py-2.5">PU (modifiable)</th><th className="px-4 py-2.5 text-right">Ligne</th></tr></thead>
                <tbody>
                  {q.items.map((i, idx) => (
                    <tr key={i.sku} className="border-t border-steel-100">
                      <td className="px-4 py-2.5 font-semibold">{i.name}</td>
                      <td className="py-2.5"><input type="number" className={inputCls + " !w-20 !py-1.5"} value={i.qty} onChange={(e) => { const items = q.items.map((x, j) => (j === idx ? { ...x, qty: +e.target.value } : x)); updateQuote(q.id, { items }); }} /></td>
                      <td className="py-2.5"><input type="number" step="0.1" className={inputCls + " !w-24 !py-1.5"} value={i.unitPrice} onChange={(e) => { const items = q.items.map((x, j) => (j === idx ? { ...x, unitPrice: +e.target.value } : x)); updateQuote(q.id, { items }); }} /></td>
                      <td className="px-4 py-2.5 text-right font-display font-bold">{fmt(i.qty * i.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <Field label="Remise volume (%)">
                <input type="number" className={inputCls + " !w-28"} value={q.discount} onChange={(e) => updateQuote(q.id, { discount: +e.target.value })} />
              </Field>
              <div className="flex-1 min-w-[220px]">
                <Field label="Message au client">
                  <input className={inputCls} value={q.adminNote || ""} onChange={(e) => updateQuote(q.id, { adminNote: e.target.value })} placeholder="Conditions, délais, livraison…" />
                </Field>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold tracking-widest uppercase text-steel-500">Total devis</div>
                <div className="font-display font-bold text-2xl text-brand-600">{fmt(total(q))}</div>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => { updateQuote(q.id, { status: "refused" }); setOpen(null); toast("Devis marqué refusé.", "info"); }} className="border border-steel-300 text-steel-600 font-display font-bold text-sm px-5 py-3 transition-colors">Marquer refusé</button>
              <button onClick={() => { updateQuote(q.id, { status: "accepted" }); setOpen(null); toast("Devis marqué accepté."); }} className="border border-emerald-600 text-emerald-700 font-display font-bold text-sm px-5 py-3 transition-colors">Accepté</button>
              <button onClick={() => { updateQuote(q.id, { status: "sent" }); setOpen(null); toast(`Devis ${q.number} envoyé au client par email + WhatsApp.`); }} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm px-6 py-3 transition-colors inline-flex items-center gap-2"><Ic name="send" size={15} /> Envoyer le devis</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ================= CLIENTS ================= */
function CustomersSection() {
  const { fmt } = useApp();
  return (
    <div className="overflow-x-auto border border-white/10 bg-navy-900">
      <table className="w-full text-sm min-w-[720px]">
        <thead>
          <tr className="text-left text-[10px] font-bold tracking-[0.15em] uppercase text-steel-400 border-b border-white/10">
            <th className="px-5 py-3.5">Client</th><th className="py-3.5">Contact</th><th className="py-3.5">Ville</th><th className="py-3.5">Client depuis</th><th className="py-3.5">Commandes</th><th className="px-5 py-3.5 text-right">Total dépensé</th>
          </tr>
        </thead>
        <tbody>
          {SEED_CUSTOMERS.map((c) => (
            <tr key={c.email} className="border-b border-white/5 hover:bg-white/[0.04]">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 grid place-items-center bg-navy-700 text-white font-display font-bold text-sm">{c.name[0]}</span>
                  <span className="font-bold text-white">{c.name}</span>
                </div>
              </td>
              <td className="py-4 text-steel-300 text-xs font-semibold">{c.email}<br />{c.phone}</td>
              <td className="py-4 text-steel-300 font-semibold">{c.city}</td>
              <td className="py-4 text-steel-400 font-mono text-xs">{c.since}</td>
              <td className="py-4 text-steel-200 font-bold">{c.orders}</td>
              <td className="px-5 py-4 text-right font-display font-bold text-white">{fmt(c.spent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= PROMOTIONS ================= */
function PromosSection() {
  const { coupons, addCoupon, toggleCoupon } = useApp();
  const [c, setC] = useState({ code: "", type: "percent" as "percent" | "fixed" | "freight", value: 10, expires: "2026-12-31" });
  return (
    <div className="grid xl:grid-cols-[360px_1fr] gap-6 items-start">
      <div className="bg-navy-900 border border-white/10 p-5">
        <h3 className="font-display font-bold text-white mb-4">Créer un code promo</h3>
        <div className="space-y-3">
          <Field label="Code"><input className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={c.code} onChange={(e) => setC({ ...c, code: e.target.value.toUpperCase() })} placeholder="ex. RAMADAN20" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={c.type} onChange={(e) => setC({ ...c, type: e.target.value as typeof c.type })}>
                <option value="percent">Pourcentage %</option><option value="fixed">Montant fixe $</option><option value="freight">Livraison offerte</option>
              </select>
            </Field>
            <Field label="Valeur"><input type="number" className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={c.value} onChange={(e) => setC({ ...c, value: +e.target.value })} /></Field>
          </div>
          <Field label="Expire le"><input type="date" className={inputCls + " !bg-navy-950 !border-white/15 !text-white"} value={c.expires} onChange={(e) => setC({ ...c, expires: e.target.value })} /></Field>
          <button
            onClick={() => { if (c.code.trim().length >= 3) addCoupon({ ...c, code: c.code.trim(), active: true }); }}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold py-3 transition-colors inline-flex items-center justify-center gap-2"
          >
            <Ic name="plus" size={16} /> Créer le code
          </button>
        </div>
      </div>
      <div className="bg-navy-900 border border-white/10">
        <h3 className="font-display font-bold text-white px-5 py-4 border-b border-white/10">Codes actifs & campagnes</h3>
        <ul className="divide-y divide-white/5">
          {coupons.map((cp) => (
            <li key={cp.code} className="px-5 py-4 flex flex-wrap items-center gap-4">
              <span className={`font-mono font-bold text-sm border-2 border-dashed px-3.5 py-1.5 ${cp.active ? "border-brand-600 text-brand-400" : "border-white/20 text-steel-500 line-through"}`}>{cp.code}</span>
              <span className="text-sm text-steel-200 font-semibold flex-1">
                {cp.type === "percent" ? `−${cp.value}% sur le panier` : cp.type === "fixed" ? `−${cp.value} $ fixes` : "Livraison offerte"}
                <span className="text-steel-500 text-xs ml-2">· expire {cp.expires}</span>
              </span>
              <button onClick={() => toggleCoupon(cp.code)} className={`relative w-12 h-6 transition-colors ${cp.active ? "bg-emerald-500" : "bg-white/15"}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white transition-all ${cp.active ? "left-6" : "left-0.5"}`} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ================= ANALYTICS ================= */
function AnalyticsSection() {
  const { orders, products, fmt } = useApp();
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const avg = revenue / Math.max(1, orders.filter((o) => o.status !== "cancelled").length);
  const margin = products.reduce((s, p) => s + (p.price - p.cost) * p.sold, 0);
  const topProds = [...products].sort((a, b) => b.sold - a.sold).slice(0, 6);
  const maxSold = topProds[0]?.sold || 1;
  const stats: [string, string, string][] = [
    ["Revenus (période)", fmt(revenue), "TTC, toutes commandes"],
    ["Panier moyen", fmt(avg), "Par commande validée"],
    ["Bénéfice brut estimé", fmt(margin), "Prix − coût d'achat"],
    ["Taux de conversion", "3,8%", "Sessions → commandes"],
  ];
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(([l, v, s]) => (
          <div key={l} className="bg-navy-900 border border-white/10 p-5">
            <div className="text-[11px] font-bold tracking-widest uppercase text-steel-400">{l}</div>
            <div className="font-display font-bold text-white text-2xl mt-2">{v}</div>
            <div className="text-xs text-steel-500 font-semibold mt-1">{s}</div>
          </div>
        ))}
      </div>
      <div className="bg-navy-900 border border-white/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-white">Ventes quotidiennes — 14 derniers jours (USD)</h3>
          <button onClick={() => exportCSV("ventes-14j.csv", [["Jour", "Ventes USD"], ...DAILY_SALES.map((d) => [d.d, d.v])])} className="inline-flex items-center gap-1.5 border border-white/15 text-steel-300 hover:text-white px-3.5 py-2 text-xs font-display font-bold transition-colors"><Ic name="download" size={13} /> CSV</button>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={DAILY_SALES}>
            <CartesianGrid stroke="#ffffff10" vertical={false} />
            <XAxis dataKey="d" stroke="#6E7D92" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis stroke="#6E7D92" fontSize={10} tickLine={false} axisLine={false} width={48} />
            <Tooltip contentStyle={{ background: "#081B36", border: "1px solid #1C4782", fontSize: 12 }} cursor={{ fill: "#ffffff08" }} />
            <Bar dataKey="v" name="Ventes" radius={[2, 2, 0, 0]}>
              {DAILY_SALES.map((_, i) => <Cell key={i} fill={i === DAILY_SALES.length - 3 ? "#D90000" : "#2C5E9E"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="bg-navy-900 border border-white/10 p-5">
          <h3 className="font-display font-bold text-white mb-4">Top produits (unités vendues)</h3>
          <ul className="space-y-3">
            {topProds.map((p, i) => (
              <li key={p.sku} className="flex items-center gap-3">
                <span className="font-display font-bold text-steel-500 w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-xs font-bold text-white mb-1"><span className="truncate pr-2">{p.name.slice(0, 42)}</span><span className="text-steel-400">{p.sold}</span></div>
                  <div className="h-1.5 bg-white/10"><div className="h-full bg-brand-600" style={{ width: `${(p.sold / maxSold) * 100}%` }} /></div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-navy-900 border border-white/10 p-5">
          <h3 className="font-display font-bold text-white mb-4">Clients fidèles</h3>
          <ul className="space-y-3">
            {SEED_CUSTOMERS.filter((c) => c.orders > 0).sort((a, b) => b.spent - a.spent).map((c, i) => (
              <li key={c.email} className="flex items-center gap-3 border border-white/10 p-3">
                <span className={`w-8 h-8 grid place-items-center font-display font-bold text-sm ${i === 0 ? "bg-brand-600 text-white" : "bg-white/10 text-steel-300"}`}>{c.name[0]}</span>
                <div className="flex-1"><div className="text-sm font-bold text-white">{c.name}</div><div className="text-[11px] text-steel-500">{c.city} · {c.orders} commande(s)</div></div>
                <span className="font-display font-bold text-white text-sm">{fmt(c.spent)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ================= PARAMÈTRES & RÔLES ================= */
function SettingsSection() {
  const { settings, setSettings, toast, moves } = useApp();
  return (
    <div className="grid xl:grid-cols-2 gap-6 items-start">
      <div className="space-y-6">
        <div className="bg-navy-900 border border-white/10 p-5">
          <h3 className="font-display font-bold text-white mb-4">Paramètres boutique</h3>
          {[
            ["guestCheckout", "Checkout invité autorisé", "Les visiteurs peuvent commander sans compte"],
            ["cod", "Paiement à la livraison", "Espèces ou Mobile Money à la réception"],
          ].map(([key, label, sub]) => (
            <div key={key} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
              <div className="flex-1"><div className="text-sm font-bold text-white">{label}</div><div className="text-xs text-steel-500">{sub}</div></div>
              <button
                onClick={() => { setSettings({ [key]: !(settings as unknown as Record<string, boolean>)[key] }); toast("Paramètre mis à jour."); }}
                className={`relative w-12 h-6 transition-colors ${(settings as unknown as Record<string, boolean>)[key] ? "bg-emerald-500" : "bg-white/15"}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 bg-white transition-all ${(settings as unknown as Record<string, boolean>)[key] ? "left-6" : "left-0.5"}`} />
              </button>
            </div>
          ))}
          <div className="flex items-center gap-4 py-3">
            <div className="flex-1"><div className="text-sm font-bold text-white">Devise principale</div><div className="text-xs text-steel-500">Prix de référence du catalogue</div></div>
            <select value={settings.mainCurrency} onChange={(e) => { setSettings({ mainCurrency: e.target.value }); toast("Devise principale : " + e.target.value); }} className={inputCls + " !w-28 !bg-navy-950 !border-white/15 !text-white"}>
              <option>USD</option><option>CDF</option><option>RWF</option><option>EUR</option>
            </select>
          </div>
        </div>
        <div className="bg-navy-900 border border-white/10 p-5">
          <h3 className="font-display font-bold text-white mb-4">Employés & accès</h3>
          <ul className="divide-y divide-white/5">
            {EMPLOYEES.map((e) => (
              <li key={e.email} className="py-3 flex items-center gap-3">
                <span className="w-9 h-9 grid place-items-center bg-navy-700 text-white font-display font-bold text-sm">{e.name[0]}</span>
                <div className="flex-1"><div className="text-sm font-bold text-white">{e.name}</div><div className="text-[11px] text-steel-500">{e.email}</div></div>
                <span className="text-[10px] font-bold tracking-wide uppercase border border-white/15 text-steel-300 px-2.5 py-1">{e.role}</span>
                <span className={`w-2.5 h-2.5 rounded-full ${e.active ? "bg-emerald-500" : "bg-steel-600"}`} title={e.active ? "Actif" : "Inactif"} />
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-navy-900 border border-white/10 p-5">
          <h3 className="font-display font-bold text-white mb-1 flex items-center gap-2"><Ic name="shield" size={16} className="text-brand-500" /> Journal des actions sensibles</h3>
          <p className="text-xs text-steel-500 mb-4">Traçabilité des opérations critiques — conservation 90 jours.</p>
          <ul className="divide-y divide-white/5 mb-4">
            {moves.slice(0, 5).map((m) => (
              <li key={m.id} className="py-2.5 flex items-center gap-3 text-xs">
                <span className={`font-mono font-bold ${m.qty > 0 ? "text-emerald-400" : "text-brand-400"}`}>{m.qty > 0 ? "+" : ""}{m.qty}</span>
                <span className="text-steel-300 font-semibold truncate flex-1">{m.type === "entree" ? "Entrée de stock" : m.type === "sortie" ? "Sortie de stock" : "Ajustement"} — {m.name.slice(0, 30)}</span>
                <span className="text-steel-500 font-mono whitespace-nowrap">{m.by}</span>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-steel-400">
            <span className="flex items-center gap-2 border border-white/10 px-3 py-2"><Ic name="check" size={13} className="text-emerald-400" /> Sauvegarde BDD : 02:00 daily</span>
            <span className="flex items-center gap-2 border border-white/10 px-3 py-2"><Ic name="check" size={13} className="text-emerald-400" /> Mots de passe hashés (bcrypt)</span>
            <span className="flex items-center gap-2 border border-white/10 px-3 py-2"><Ic name="check" size={13} className="text-emerald-400" /> Sessions expirantes 30 min</span>
            <span className="flex items-center gap-2 border border-white/10 px-3 py-2"><Ic name="check" size={13} className="text-emerald-400" /> Rate limiting : 100 req/min</span>
          </div>
        </div>
      </div>
      <div className="bg-navy-900 border border-white/10 p-5">
        <h3 className="font-display font-bold text-white mb-1">Matrice des rôles (RBAC)</h3>
        <p className="text-xs text-steel-500 mb-4">Permissions précises par rôle — appliquées côté serveur en production.</p>
        <div className="space-y-3">
          {ROLES.map((r) => (
            <div key={r.role} className="border border-white/10 p-4">
              <div className="flex items-center gap-2.5 mb-2">
                <Ic name="shield" size={15} className="text-brand-500" />
                <span className="font-display font-bold text-white text-sm">{r.role}</span>
                <span className="text-[11px] text-steel-500 ml-auto">{r.scope}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.perms.map((p) => <span key={p} className="text-[10px] font-bold bg-white/5 border border-white/10 text-steel-300 px-2 py-1">{p}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
