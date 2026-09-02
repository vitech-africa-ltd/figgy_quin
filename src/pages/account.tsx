import React, { useMemo, useState } from "react";
import { useApp, invoiceNumber } from "../store";
import { COMPANY, type Order } from "../data";
import { Ic } from "../icons";
import { Avatar, Empty, Field, inputCls, PhotoChanger, ProductCard, StatusPill } from "../ui";
import { downloadInvoicePDF } from "../invoice";

/* ================= AUTH ================= */
export function AuthPage() {
  const { login, toast } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ name: "", email: "", pw: "" });
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = login(f.email, f.pw, f.name);
    if (!r.ok) setErr(r.error || "Erreur");
    else setErr("");
  };
  return (
    <div className="bg-navy-950 blueprint min-h-[80vh] grid place-items-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-brand-500 font-display font-bold text-xs tracking-[0.25em] uppercase"><span className="w-8 h-[3px] bg-brand-600 inline-block" /> Espace client <span className="w-8 h-[3px] bg-brand-600 inline-block" /></div>
          <h1 className="font-display font-bold text-white text-4xl mt-3 tracking-tight">{mode === "login" ? "Connexion" : "Créer un compte"}</h1>
          <p className="text-steel-400 text-sm mt-2">Commandes, factures, devis et favoris — votre espace personnel sécurisé.</p>
        </div>
        <div className="bg-white border-t-4 border-brand-600 shadow-lift p-7">
          <div className="grid grid-cols-2 mb-6 border border-steel-200">
            {(["login", "register"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`py-2.5 font-display font-bold text-sm transition-colors ${mode === m ? "bg-navy-950 text-white" : "text-steel-500 hover:text-navy-950"}`}>
                {m === "login" ? "Connexion" : "Inscription"}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && <Field label="Nom complet"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Votre nom" /></Field>}
            <Field label="Email"><input className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="vous@email.com" /></Field>
            <Field label="Mot de passe"><input type="password" className={inputCls} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} placeholder="••••••••" /></Field>
            {err && <p className="flex items-center gap-2 text-sm text-brand-600 font-semibold bg-brand-50 border border-brand-100 px-3 py-2"><Ic name="alert" size={14} /> {err}</p>}
            <button className="w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold tracking-wide py-3.5 transition-all active:scale-[0.98]">
              {mode === "login" ? "Se connecter" : "Créer mon compte"}
            </button>
          </form>
          <div className="mt-6 border-t border-dashed border-steel-300 pt-4 space-y-2">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-steel-400">Comptes de démonstration</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button onClick={() => setF({ name: "", email: "client@figgy.cd", pw: "figgy2026" })} className="border border-steel-200 hover:border-brand-600 p-2.5 text-left transition-colors">
                <span className="block font-display font-bold text-navy-950">Client</span>
                <span className="text-steel-500">client@figgy.cd<br />figgy2026</span>
              </button>
              <button onClick={() => setF({ name: "", email: "admin@figgy.cd", pw: "figgy2026" })} className="border border-steel-200 hover:border-brand-600 p-2.5 text-left transition-colors">
                <span className="block font-display font-bold text-navy-950">Admin</span>
                <span className="text-steel-500">admin@figgy.cd<br />figgy2026</span>
              </button>
            </div>
            <p className="text-[11px] text-steel-400">Sécurité : mots de passe hachés côté serveur, sessions expirantes, limitation de tentatives (production).</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= ESPACE CLIENT ================= */
type Addr = { id: string; label: string; address: string; city: string; phone: string; main: boolean };
const loadAddr = (): Addr[] => {
  try { return JSON.parse(localStorage.getItem("figgy:addr") || "[]"); } catch { return []; }
};

export function AccountPage() {
  const { user, logout, orders, quotes, wishlist, products, fmt, nav, t, toast, updateQuote, quoteToCart, avatar, setAvatar } = useApp();
  const onInvoicePDF = async (o: Order) => {
    const num = invoiceNumber(o, orders);
    await downloadInvoicePDF(o, num, fmt);
    toast(`Facture ${num}.pdf téléchargée.`, "success");
  };
  const [section, setSection] = useState("dash");
  const [addrs, setAddrs] = useState<Addr[]>(loadAddr);
  const [newAddr, setNewAddr] = useState({ label: "Domicile", address: "", city: "Lubumbashi", phone: user?.phone || "" });
  const [profile, setProfile] = useState({ name: user?.name || "", phone: user?.phone || "", email: user?.email || "" });
  const [openOrder, setOpenOrder] = useState<Order | null>(null);

  const mine = useMemo(() => orders.filter((o) => o.customer.email === user?.email), [orders, user]);
  const spent = mine.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const myQuotes = quotes.filter((q) => q.client.email === user?.email);
  const favProducts = products.filter((p) => wishlist.includes(p.sku));

  if (!user) return <AuthPage />;

  const sections = [
    ["dash", "dashboard", "Tableau de bord"],
    ["orders", "box", "Mes commandes"],
    ["invoices", "invoice", "Mes factures"],
    ["favs", "heart", "Mes favoris"],
    ["addr", "pin", "Mes adresses"],
    ["quotes", "clipboard", "Mes devis"],
    ["profile", "user", "Mon profil"],
  ] as const;

  const saveAddr = () => {
    if (newAddr.address.trim().length < 4) { toast("Adresse incomplète.", "error"); return; }
    const next = [...addrs, { ...newAddr, id: "a" + Date.now(), main: addrs.length === 0 }];
    setAddrs(next);
    localStorage.setItem("figgy:addr", JSON.stringify(next));
    setNewAddr({ label: "Domicile", address: "", city: "Lubumbashi", phone: user.phone || "" });
    toast("Adresse enregistrée.");
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      <div className="bg-navy-950 blueprint">
        <div className="max-w-7xl mx-auto px-4 py-10 flex flex-wrap items-center gap-5">
          <Avatar src={avatar} name={user.name} className="w-16 h-16 text-2xl" ring />
          <div className="flex-1">
            <h1 className="font-display font-bold text-white text-3xl tracking-tight">{user.name}</h1>
            <p className="text-steel-400 text-sm font-semibold">{user.email} · <span className="text-brand-400 uppercase text-xs tracking-widest">{user.role}</span></p>
          </div>
          {user.role !== "Client" && <button onClick={() => nav("/admin")} className="border border-brand-600 text-brand-400 hover:bg-brand-600 hover:text-white font-display font-bold text-sm px-5 py-2.5 transition-colors inline-flex items-center gap-2"><Ic name="dashboard" size={16} /> {t("admin")}</button>}
          <button onClick={logout} className="border border-white/20 text-steel-300 hover:border-white hover:text-white font-display font-bold text-sm px-5 py-2.5 transition-colors inline-flex items-center gap-2"><Ic name="logout" size={15} /> {t("logout")}</button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10 grid lg:grid-cols-[240px_1fr] gap-6 lg:gap-8">
        <aside className="bg-white border border-steel-200 h-fit lg:sticky lg:top-32">
          <nav className="flex lg:flex-col overflow-x-auto hide-scroll lg:overflow-visible">
            {sections.map(([id, ic, label]) => (
              <button key={id} onClick={() => { setSection(id); setOpenOrder(null); }} className={`shrink-0 lg:shrink lg:w-full flex items-center gap-2.5 lg:gap-3 px-4 lg:px-5 py-3 lg:py-3.5 text-sm font-display font-bold transition-all whitespace-nowrap lg:whitespace-normal border-b-2 lg:border-b-0 lg:border-l-4 ${section === id ? "border-brand-600 bg-brand-50/50 text-brand-700" : "border-transparent text-steel-600 hover:text-navy-950 hover:bg-steel-50"}`}>
                <Ic name={ic} size={17} /> {label}
              </button>
            ))}
          </nav>
          <div className="hazard-soft h-1.5 hidden lg:block" />
          <div className="hidden lg:block p-5 text-xs text-steel-500 leading-relaxed">
            <p className="font-bold text-navy-950 mb-1">Besoin d'aide ?</p>
            <a href={`https://wa.me/${COMPANY.whatsapp}`} target="_blank" rel="noreferrer" className="text-brand-600 font-semibold hover:underline">WhatsApp : {COMPANY.phone}</a>
          </div>
        </aside>

        <main className="min-w-0">
          {/* ---- tableau de bord ---- */}
          {section === "dash" && (
            <div className="space-y-8">
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  ["box", mine.length, "Commandes passées"],
                  ["cash", fmt(spent), "Total dépensé"],
                  ["heart", wishlist.length, "Produits favoris"],
                ].map(([ic, v, l]) => (
                  <div key={l as string} className="bg-white border border-steel-200 p-5 flex items-center gap-4">
                    <span className="w-12 h-12 grid place-items-center bg-navy-950 text-brand-500"><Ic name={ic as string} size={22} /></span>
                    <div><div className="font-display font-bold text-2xl text-navy-950">{v}</div><div className="text-xs font-bold tracking-wide uppercase text-steel-500">{l}</div></div>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-steel-200">
                <div className="px-5 py-4 border-b border-steel-200 flex items-center justify-between">
                  <h3 className="font-display font-bold text-navy-950">Commandes récentes</h3>
                  <button onClick={() => setSection("orders")} className="text-xs font-bold text-brand-600 hover:underline">Tout voir</button>
                </div>
                {mine.length === 0 ? (
                  <Empty icon="box" title="Aucune commande" action={<button onClick={() => nav("/boutique")} className="bg-brand-600 text-white font-display font-bold px-5 py-2.5 text-sm">{t("ctaProducts")}</button>} />
                ) : (
                  <ul className="divide-y divide-steel-100">
                    {mine.slice(0, 4).map((o) => (
                      <li key={o.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                        <div className="flex-1 min-w-0">
                          <button onClick={() => { setSection("orders"); setOpenOrder(o); }} className="font-display font-bold text-navy-950 hover:text-brand-600">{o.number}</button>
                          <div className="text-xs text-steel-500 font-semibold">{o.date} · {o.items.length} article(s)</div>
                        </div>
                        <StatusPill status={o.status} />
                        <span className="font-display font-bold text-navy-950">{fmt(o.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-navy-950 blueprint p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-display font-bold text-white text-lg">Promotions disponibles pour vous</div>
                  <p className="text-steel-400 text-sm mt-1">Code <span className="text-brand-400 font-bold">WELCOME10</span> : −10% sur votre prochaine commande.</p>
                </div>
                <button onClick={() => nav("/promotions")} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-sm px-6 py-3 transition-colors">{t("promos")} <Ic name="arrowRight" size={14} className="inline ml-1" /></button>
              </div>
            </div>
          )}

          {/* ---- commandes ---- */}
          {section === "orders" && (
            <div className="space-y-5">
              {openOrder ? (
                <div className="bg-white border border-steel-200 p-6">
                  <button onClick={() => setOpenOrder(null)} className="inline-flex items-center gap-2 text-sm font-display font-bold text-steel-600 hover:text-brand-600 mb-4"><Ic name="chevronLeft" size={15} /> Retour</button>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <h3 className="font-display font-bold text-2xl text-navy-950">{openOrder.number} <StatusPill status={openOrder.status} /></h3>
                    <button onClick={() => nav(`/facture/${openOrder.id}`)} className="inline-flex items-center gap-2 bg-navy-950 hover:bg-navy-800 text-white font-display font-bold text-sm px-4 py-2.5 transition-colors"><Ic name="invoice" size={15} /> Facture</button>
                  </div>
                  <ul className="divide-y divide-steel-100 border border-steel-200 mb-5">
                    {openOrder.items.map((i) => (
                      <li key={i.sku} className="flex justify-between gap-3 p-4 text-sm">
                        <span className="font-semibold text-navy-900">{i.qty}× {i.name}</span>
                        <span className="font-display font-bold whitespace-nowrap">{fmt(i.price * i.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                    {["received", "paid", "preparing", "shipped", "delivering", "delivered"].map((s, i) => {
                      const done = openOrder.timeline.some((x) => x.status === s);
                      return (
                        <div key={s} className={`p-3 text-center border ${done ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-steel-50 border-steel-200 text-steel-400"}`}>
                          <div className="text-[10px] font-bold tracking-wide uppercase">{t("st_" + s)}</div>
                          <div className="text-[10px] mt-1">{done ? "✓" : "—"}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-5 text-right font-display font-bold text-xl text-navy-950">Total : <span className="text-brand-600">{fmt(openOrder.total)}</span></div>
                </div>
              ) : mine.length === 0 ? (
                <div className="bg-white border border-steel-200"><Empty icon="box" title="Aucune commande pour le moment" sub="Vos commandes et leur suivi apparaîtront ici." /></div>
              ) : (
                <ul className="space-y-3">
                  {mine.map((o) => (
                    <li key={o.id} className="bg-white border border-steel-200 p-5 flex flex-wrap items-center gap-4 hover:border-navy-300 transition-colors">
                      <span className="w-11 h-11 grid place-items-center bg-navy-950 text-brand-500"><Ic name="box" size={20} /></span>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-navy-950">{o.number}</div>
                        <div className="text-xs text-steel-500 font-semibold">{o.date} · {o.items.reduce((s, i) => s + i.qty, 0)} article(s) · {o.delivery.method}</div>
                      </div>
                      <StatusPill status={o.status} />
                      <span className="font-display font-bold text-navy-950">{fmt(o.total)}</span>
                      <button onClick={() => setOpenOrder(o)} className="border border-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold text-xs px-4 py-2.5 transition-colors">Détails</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ---- factures ---- */}
          {section === "invoices" && (
            <div className="bg-white border border-steel-200">
              <div className="px-5 py-4 border-b border-steel-200"><h3 className="font-display font-bold text-navy-950">Mes factures</h3></div>
              {mine.length === 0 ? (
                <Empty icon="invoice" title="Aucune facture" sub="Les factures de vos commandes payées seront disponibles ici." />
              ) : (
                <ul className="divide-y divide-steel-100">
                  {mine.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                      <Ic name="invoice" size={20} className="text-brand-600" />
                      <div className="flex-1">
                        <div className="font-display font-bold text-navy-950 text-sm">INV-FIGGY-2026-{o.number.split("-").pop()}</div>
                        <div className="text-xs text-steel-500 font-semibold">{o.date} · {fmt(o.total)}</div>
                      </div>
                      <StatusPill status={o.status} />
                      <button onClick={() => nav(`/facture/${o.id}`)} className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-navy-800 border border-steel-300 hover:border-navy-950 hover:bg-navy-950 hover:text-white px-3.5 py-2 transition-colors"><Ic name="eye" size={13} /> Voir</button>
                      <button onClick={() => onInvoicePDF(o)} className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-2 transition-colors"><Ic name="download" size={13} /> PDF</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ---- favoris ---- */}
          {section === "favs" && (
            favProducts.length === 0 ? (
              <div className="bg-white border border-steel-200"><Empty icon="heart" title="Aucun favori" sub="Cliquez sur le cœur d'un produit pour le retrouver ici." action={<button onClick={() => nav("/boutique")} className="bg-brand-600 text-white font-display font-bold px-5 py-2.5 text-sm">{t("shop")}</button>} /></div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {favProducts.map((p, i) => <ProductCard key={p.sku} p={p} index={i} />)}
              </div>
            )
          )}

          {/* ---- adresses ---- */}
          {section === "addr" && (
            <div className="grid md:grid-cols-2 gap-5 items-start">
              <div className="bg-white border border-steel-200 p-5">
                <h3 className="font-display font-bold text-navy-950 mb-4">Nouvelle adresse</h3>
                <div className="space-y-3">
                  <Field label="Libellé"><select className={inputCls} value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}><option>Domicile</option><option>Bureau</option><option>Chantier</option><option>Garage</option></select></Field>
                  <Field label="Adresse"><input className={inputCls} value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} placeholder="N°, avenue, quartier" /></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Ville"><input className={inputCls} value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} /></Field>
                    <Field label="Téléphone"><input className={inputCls} value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} /></Field>
                  </div>
                  <button onClick={saveAddr} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold py-3 transition-colors inline-flex items-center justify-center gap-2"><Ic name="plus" size={16} /> Enregistrer</button>
                </div>
              </div>
              <div className="space-y-3">
                {addrs.length === 0 && <div className="bg-white border border-steel-200"><Empty icon="pin" title="Aucune adresse enregistrée" /></div>}
                {addrs.map((a) => (
                  <div key={a.id} className="bg-white border border-steel-200 p-5 flex items-start gap-4">
                    <span className="w-10 h-10 grid place-items-center bg-navy-950 text-brand-500 shrink-0"><Ic name="pin" size={18} /></span>
                    <div className="flex-1">
                      <div className="font-display font-bold text-navy-950">{a.label} {a.main && <span className="ml-2 text-[10px] bg-brand-600 text-white px-1.5 py-0.5 font-bold tracking-wide">PRINCIPALE</span>}</div>
                      <p className="text-sm text-steel-600 mt-1">{a.address}, {a.city}<br />{a.phone}</p>
                    </div>
                    <button
                      onClick={() => { const next = addrs.filter((x) => x.id !== a.id); setAddrs(next); localStorage.setItem("figgy:addr", JSON.stringify(next)); toast("Adresse supprimée.", "info"); }}
                      className="text-steel-400 hover:text-brand-600 transition-colors" aria-label="Supprimer"
                    >
                      <Ic name="trash" size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---- devis ---- */}
          {section === "quotes" && (
            <div className="bg-white border border-steel-200">
              <div className="px-5 py-4 border-b border-steel-200 flex items-center justify-between">
                <h3 className="font-display font-bold text-navy-950">Mes demandes de devis</h3>
                <button onClick={() => nav("/devis")} className="text-xs font-display font-bold text-brand-600 hover:underline">+ Nouvelle demande</button>
              </div>
              {myQuotes.length === 0 ? (
                <Empty icon="clipboard" title="Aucun devis" sub="Demandez un devis B2B : volumes, prix dégressifs, facturation entreprise." />
              ) : (
                <ul className="divide-y divide-steel-100">
                  {myQuotes.map((q) => (
                    <li key={q.id} className="p-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold text-navy-950">{q.number}</div>
                          <div className="text-xs text-steel-500 font-semibold">{q.date} · {q.items.length} ligne(s) — {q.items.map((i) => i.name.slice(0, 24)).join(", ")}…</div>
                        </div>
                        <StatusPill status={q.status} />
                      </div>
                      {q.adminNote && <p className="mt-3 bg-navy-50 border-l-4 border-navy-800 p-3 text-sm text-navy-800"><span className="font-bold">Réponse FIGGY :</span> {q.adminNote}</p>}
                      {q.status === "sent" && (
                        <div className="flex gap-2 mt-3">
                          <button onClick={() => { updateQuote(q.id, { status: "accepted" }); toast("Devis accepté — convertissez-le en commande quand vous voulez."); }} className="bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs px-4 py-2 transition-colors">Accepter</button>
                          <button onClick={() => { updateQuote(q.id, { status: "refused" }); toast("Devis refusé.", "info"); }} className="border border-steel-300 text-steel-600 hover:border-brand-600 hover:text-brand-600 font-display font-bold text-xs px-4 py-2 transition-colors">Refuser</button>
                        </div>
                      )}
                      {q.status === "accepted" && (
                        <button onClick={() => { quoteToCart(q.id); nav("/checkout"); }} className="mt-3 inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold text-xs px-4 py-2.5 transition-colors">
                          <Ic name="cart" size={14} /> Transformer le devis en commande
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ---- profil ---- */}
          {section === "profile" && (
            <div className="space-y-5">
              <div className="bg-white border border-steel-200 border-l-4 border-l-brand-600 p-6">
                <h3 className="font-display font-bold text-navy-950 mb-1">Photo de profil</h3>
                <p className="text-xs text-steel-500 mb-4">Sélectionnez une image depuis votre ordinateur ou votre téléphone. Elle s'affiche dans l'en-tête, le menu et l'espace administrateur.</p>
                <PhotoChanger current={avatar} name={user.name} onConfirm={(d) => setAvatar(d)} storageKey={`figgy:avatar:${user.email}`} />
              </div>
              <div className="grid md:grid-cols-2 gap-5 items-start">
              <div className="bg-white border border-steel-200 p-6">
                <h3 className="font-display font-bold text-navy-950 mb-4">Informations personnelles</h3>
                <div className="space-y-3">
                  <Field label="Nom"><input className={inputCls} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></Field>
                  <Field label="Email"><input className={inputCls} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Field>
                  <Field label="Téléphone"><input className={inputCls} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Field>
                  <button onClick={() => toast("Profil mis à jour.")} className="w-full bg-navy-950 hover:bg-brand-600 text-white font-display font-bold py-3 transition-colors">Enregistrer</button>
                </div>
              </div>
              <div className="bg-white border border-steel-200 p-6">
                <h3 className="font-display font-bold text-navy-950 mb-4">Sécurité</h3>
                <div className="space-y-3">
                  <Field label="Mot de passe actuel"><input type="password" className={inputCls} placeholder="••••••••" /></Field>
                  <Field label="Nouveau mot de passe"><input type="password" className={inputCls} placeholder="8 caractères min." /></Field>
                  <button onClick={() => toast("Mot de passe modifié (démo).")} className="w-full border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold py-3 transition-colors">Modifier le mot de passe</button>
                  <div className="flex items-start gap-2.5 text-xs text-steel-500 leading-relaxed border border-steel-200 bg-steel-50 p-3.5">
                    <Ic name="shield" size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    Sessions chiffrées, vérification email et double authentification disponibles. Journal des connexions consultable sur demande.
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
