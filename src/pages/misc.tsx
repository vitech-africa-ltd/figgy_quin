import React, { useMemo, useState } from "react";
import { useApp } from "../store";
import { COMPANY, IMG } from "../data";
import { Ic } from "../icons";
import { Empty, Field, QrBlock, Reveal, SectionHead, inputCls } from "../ui";

/* ================= À PROPOS ================= */
export function AboutPage() {
  const { nav, t } = useApp();
  return (
    <div className="bg-steel-50">
      <section className="bg-navy-950 blueprint">
        <div className="max-w-7xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="flex items-center gap-3 mb-3"><span className="h-[3px] w-9 bg-brand-600" /><span className="font-display font-semibold text-xs tracking-[0.22em] uppercase text-steel-300">Depuis Lubumbashi</span></div>
            <h1 className="font-display font-bold text-white text-4xl md:text-5xl tracking-tight leading-tight">Une quincaillerie d'envergure, <span className="text-brand-500">bâtie sur la confiance.</span></h1>
            <p className="text-steel-300 mt-5 leading-relaxed">
              FIGGY CHIMANUKA QUINCAILLERIE est née d'une conviction simple : les garagistes, les chantiers et les familles du Katanga méritent des pièces d'origine, disponibles immédiatement, au juste prix. Aujourd'hui, nous distribuons plus de 1 200 références automobiles, moto, vélo et construction à travers deux entrepôts et une plateforme digitale complète.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <button onClick={() => nav("/boutique")} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold px-7 py-3.5 transition-colors">{t("ctaProducts")}</button>
              <button onClick={() => nav("/contact")} className="border border-white/25 text-steel-200 hover:text-white hover:border-white font-display font-bold px-7 py-3.5 transition-colors">{t("ctaContact")}</button>
            </div>
          </div>
          <div className="relative">
            <img src={IMG.hero} alt="L'équipe FIGGY" className="clip-angle-r w-full h-[400px] object-cover" />
            <div className="absolute -bottom-5 -left-5 bg-white p-5 border-l-4 border-brand-600 shadow-lift">
              <div className="font-display font-bold text-navy-950 text-3xl">12 ans</div>
              <div className="text-xs font-bold tracking-widest uppercase text-steel-500">au service du Katanga</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20">
        <SectionHead kicker="Notre ADN" title="Ce qui nous guide" />
        <div className="grid md:grid-cols-3 gap-6">
          {[
            ["award", "Qualité sans compromis", "Uniquement des marques officielles et des pièces contrôlées. Chaque référence est traçable du fournisseur jusqu'au client."],
            ["shield", "Fiabilité opérationnelle", "Stock réel affiché en temps réel, commandes suivies étape par étape, factures conformes. Zéro mauvaise surprise."],
            ["users", "Proximité humaine", "Un conseiller technique joignable 7j/7 par téléphone et WhatsApp, en français, swahili ou lingala."],
          ].map(([ic, title, sub], i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="bg-white border border-steel-200 p-8 h-full hover:-translate-y-1 hover:shadow-lift transition-all">
                <span className="w-12 h-12 grid place-items-center bg-navy-950 text-brand-500 mb-5"><Ic name={ic} size={22} /></span>
                <h3 className="font-display font-bold text-navy-950 text-xl">{title}</h3>
                <p className="text-steel-600 text-sm mt-3 leading-relaxed">{sub}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-navy-950 blueprint py-20">
        <div className="max-w-5xl mx-auto px-4">
          <SectionHead kicker="Parcours" title="Les étapes clés" light />
          <ol className="relative border-l-2 border-white/15 ml-3 space-y-10">
            {[
              ["2014", "Ouverture du premier comptoir à Kasavubu", "Un dépôt de 40 m², des pièces auto et beaucoup d'ambition."],
              ["2017", "Extension moto & vélo", "Réponse à la demande explosive des livreurs et taxis-motos de Lubumbashi."],
              ["2020", "Pôle construction & outillage", "Partenariats Bosch, Makita et Stanley — équipement complet des chantiers."],
              ["2023", "Deuxième entrepôt Centre-Ville", "1 200 m² de stockage et une logistique de livraison sur tout le Katanga."],
              ["2026", "Plateforme digitale FIGGY", "E-commerce, devis B2B, suivi de commandes et facturation en ligne."],
            ].map(([y, title, sub], i) => (
              <Reveal key={y} delay={i * 70}>
                <li className="ml-8 relative">
                  <span className="absolute -left-[45px] top-0 w-9 h-9 grid place-items-center bg-brand-600 text-white font-display font-bold text-xs">{y.slice(2)}</span>
                  <div className="font-display font-bold text-brand-500 tracking-widest">{y}</div>
                  <h3 className="font-display font-bold text-white text-xl mt-1">{title}</h3>
                  <p className="text-steel-400 text-sm mt-1.5 max-w-xl">{sub}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

/* ================= CONTACT ================= */
export function ContactPage() {
  const { toast } = useApp();
  const [f, setF] = useState({ name: "", email: "", subject: "Demande d'information", msg: "" });
  const [sending, setSending] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || !f.email.includes("@") || f.msg.trim().length < 5) { toast("Veuillez compléter tous les champs correctement.", "error"); return; }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setF({ name: "", email: "", subject: "Demande d'information", msg: "" });
      toast("Message envoyé — réponse sous 24 h ouvrées.");
    }, 900);
  };
  return (
    <div className="bg-steel-50">
      <section className="bg-navy-950 blueprint">
        <div className="max-w-7xl mx-auto px-4 py-14">
          <h1 className="font-display font-bold text-white text-4xl md:text-5xl tracking-tight">Parlons de votre projet.</h1>
          <p className="text-steel-300 mt-3 max-w-xl">Une pièce à identifier, un chantier à équiper, un devis à établir ? Notre équipe répond vite — très vite.</p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-14 grid lg:grid-cols-[1fr_1.15fr] gap-10 items-start">
        <div className="space-y-4">
          {[
            ["phone", "Téléphone & WhatsApp", COMPANY.phone, `tel:${COMPANY.phone.replace(/\s/g, "")}`, "Appel direct"],
            ["mail", "Email", COMPANY.email, `mailto:${COMPANY.email}`, "Réponse sous 24 h"],
            ["pin", "Adresse", COMPANY.address, "", COMPANY.hours],
          ].map(([ic, title, val, href, sub]) => (
            <div key={title} className="bg-white border border-steel-200 p-5 flex items-center gap-4 hover:border-brand-600 transition-colors">
              <span className="w-12 h-12 grid place-items-center bg-navy-950 text-brand-500 shrink-0"><Ic name={ic} size={21} /></span>
              <div className="flex-1">
                <div className="text-[10px] font-bold tracking-widest uppercase text-steel-400">{title}</div>
                {href ? <a href={href as string} className="font-display font-bold text-navy-950 hover:text-brand-600 transition-colors">{val}</a> : <div className="font-display font-bold text-navy-950">{val}</div>}
                <div className="text-xs text-steel-500 font-semibold">{sub}</div>
              </div>
            </div>
          ))}
          <div className="bg-navy-950 blueprint p-6 flex items-center gap-5">
            <QrBlock size={110} />
            <div>
              <div className="font-display font-bold text-white">Scannez, enregistrez-nous</div>
              <p className="text-steel-400 text-sm mt-1.5 leading-relaxed">Ajoutez FIGGY à vos contacts WhatsApp en un scan : catalogue, photos de pièces et devis instantané.</p>
              <a href={`https://wa.me/${COMPANY.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-3 bg-[#1FAF57] hover:bg-[#178f47] text-white font-display font-bold text-sm px-5 py-2.5 transition-colors"><Ic name="whatsapp" size={17} /> Ouvrir WhatsApp</a>
            </div>
          </div>
        </div>
        <div>
          <form onSubmit={submit} className="bg-white border border-steel-200 border-t-4 border-t-brand-600 p-7">
            <h2 className="font-display font-bold text-2xl text-navy-950 mb-5">Formulaire de contact</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom complet"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Votre nom" /></Field>
              <Field label="Email"><input className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="vous@email.com" /></Field>
              <div className="sm:col-span-2">
                <Field label="Sujet">
                  <select className={inputCls} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>
                    <option>Demande d'information</option><option>Identification d'une pièce</option><option>Devis entreprise / chantier</option><option>Suivi de commande</option><option>SAV / garantie</option>
                  </select>
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Message"><textarea rows={5} className={inputCls} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} placeholder="Décrivez votre besoin — marque, modèle, année du véhicule, référence si possible…" /></Field>
              </div>
            </div>
            <button disabled={sending} className="mt-5 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-display font-bold tracking-wide px-8 py-3.5 transition-all active:scale-[0.98]">
              {sending ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Envoi…</> : <><Ic name="send" size={17} /> Envoyer le message</>}
            </button>
          </form>
          <div className="mt-5 border border-steel-200 bg-white">
            <iframe
              title="Carte — FIGGY CHIMANUKA QUINCAILLERIE, Kasavubu, Lubumbashi"
              src="https://www.openstreetmap.org/export/embed.html?bbox=27.44%2C-11.70%2C27.52%2C-11.62&layer=mapnik&marker=-11.6610%2C27.4790"
              className="w-full h-72 border-0"
              loading="lazy"
            />
            <div className="px-4 py-3 text-xs font-semibold text-steel-600 flex items-center gap-2"><Ic name="pin" size={14} className="text-brand-600" /> Kasavubu, Coin Kambove — Lubumbashi, Haut-Katanga, RDC</div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= DEMANDE DE DEVIS ================= */
export function QuotePage() {
  const { products, createQuote, route, user, toast, fmt, nav } = useApp();
  const [sel, setSel] = useState<Record<string, number>>(() => (route.query.sku ? { [route.query.sku]: 1 } : {}));
  const [f, setF] = useState({ name: user?.name || "", company: "", email: user?.email || "", phone: user?.phone || "", note: "" });
  const [sent, setSent] = useState<string | null>(null);
  const lines = useMemo(() => Object.entries(sel).map(([sku, qty]) => ({ p: products.find((x) => x.sku === sku)!, qty })).filter((l) => l.p && l.qty > 0), [sel, products]);
  const est = lines.reduce((s, l) => s + l.p.price * l.qty, 0);

  const submit = () => {
    if (lines.length === 0) { toast("Sélectionnez au moins un produit.", "error"); return; }
    if (f.name.trim().length < 2 || !f.email.includes("@")) { toast("Nom et email valides requis.", "error"); return; }
    const q = createQuote({
      client: { name: f.name, company: f.company || undefined, email: f.email, phone: f.phone },
      items: lines.map((l) => ({ sku: l.p.sku, name: l.p.name, qty: l.qty, unitPrice: l.p.price })),
      note: f.note, discount: 0,
    });
    setSent(q.number);
  };

  if (sent)
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center animate-pop">
        <div className="w-20 h-20 mx-auto grid place-items-center bg-emerald-600 text-white animate-pulse-dot"><Ic name="clipboard" size={36} /></div>
        <h1 className="font-display font-bold text-4xl text-navy-950 mt-6">Demande envoyée !</h1>
        <p className="text-steel-600 mt-3">Votre demande <span className="font-display font-bold text-brand-600">{sent}</span> est entre les mains de notre équipe commerciale. Réponse garantie sous 24 h ouvrées avec prix, remises volume et conditions de livraison.</p>
        <div className="flex justify-center gap-3 mt-8">
          <button onClick={() => nav("/boutique")} className="bg-navy-950 hover:bg-navy-800 text-white font-display font-bold px-6 py-3.5 transition-colors">{`Continuer mes achats`}</button>
          <button onClick={() => nav("/compte")} className="border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold px-6 py-3.5 transition-colors">Suivre dans mon compte</button>
        </div>
      </div>
    );

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 blueprint">
        <div className="max-w-7xl mx-auto px-4 py-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-white text-4xl tracking-tight">Demande de devis B2B</h1>
            <p className="text-steel-300 mt-2 max-w-xl">Sélectionnez vos produits, indiquez vos quantités : notre équipe revient vers vous avec les meilleurs prix dégressifs sous 24 h.</p>
          </div>
          <div className="bg-brand-600 px-5 py-3 text-white">
            <div className="text-[10px] font-bold tracking-widest uppercase opacity-80">Estimation indicative</div>
            <div className="font-display font-bold text-2xl">{fmt(est)}</div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10 grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        <div>
          <h2 className="font-display font-bold text-navy-950 text-xl mb-4">1. Choisissez vos produits</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {products.filter((p) => !p.archived).slice(0, 14).map((p) => {
              const qty = sel[p.sku] || 0;
              return (
                <div key={p.sku} className={`bg-white border-2 p-3 flex items-center gap-3 transition-all ${qty > 0 ? "border-brand-600" : "border-steel-200 hover:border-navy-300"}`}>
                  <img src={p.images[0]} alt="" className="w-14 h-14 object-cover" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold text-navy-950 leading-tight line-clamp-2">{p.name}</div>
                    <div className="text-xs font-display font-bold text-brand-600 mt-0.5">{fmt(p.price)}</div>
                  </div>
                  {qty === 0 ? (
                    <button onClick={() => setSel((s) => ({ ...s, [p.sku]: 1 }))} className="w-9 h-9 grid place-items-center border border-steel-300 text-navy-800 hover:bg-brand-600 hover:border-brand-600 hover:text-white transition-colors shrink-0"><Ic name="plus" size={16} /></button>
                  ) : (
                    <div className="flex items-center border border-brand-600 shrink-0">
                      <button onClick={() => setSel((s) => ({ ...s, [p.sku]: Math.max(0, qty - 1) }))} className="w-8 h-9 grid place-items-center hover:bg-brand-50 text-brand-600"><Ic name="minus" size={13} /></button>
                      <span className="w-9 text-center font-display font-bold text-sm">{qty}</span>
                      <button onClick={() => setSel((s) => ({ ...s, [p.sku]: qty + 1 }))} className="w-8 h-9 grid place-items-center hover:bg-brand-50 text-brand-600"><Ic name="plus" size={13} /></button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-xs text-steel-500 font-semibold mt-3">Besoin d'autres références ? Ajoutez-les dans le commentaire — nous chiffrons tout le catalogue.</p>
        </div>

        <div className="bg-white border border-steel-200 border-t-4 border-t-brand-600 p-6 lg:sticky lg:top-32">
          <h2 className="font-display font-bold text-navy-950 text-xl mb-4">2. Vos coordonnées</h2>
          <div className="space-y-3">
            <Field label="Nom complet"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Entreprise (optionnel)"><input className={inputCls} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} placeholder="ex. BTP Katanga SARL" /></Field>
            <Field label="Email"><input className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
            <Field label="Téléphone"><input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+243 …" /></Field>
            <Field label="Commentaire / précisions">
              <textarea rows={3} className={inputCls} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Autres références, délais souhaités, adresse de chantier…" />
            </Field>
          </div>
          {lines.length > 0 && (
            <div className="mt-4 border border-steel-200 divide-y divide-steel-100 text-sm max-h-44 overflow-y-auto">
              {lines.map((l) => (
                <div key={l.p.sku} className="flex justify-between gap-2 p-2.5">
                  <span className="font-semibold text-navy-900 truncate">{l.qty}× {l.p.name.slice(0, 26)}…</span>
                  <span className="font-display font-bold whitespace-nowrap">{fmt(l.p.price * l.qty)}</span>
                </div>
              ))}
            </div>
          )}
          <button onClick={submit} className="mt-5 w-full bg-brand-600 hover:bg-brand-700 text-white font-display font-bold tracking-wide py-3.5 transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2">
            <Ic name="send" size={17} /> Envoyer la demande
          </button>
          <p className="text-[11px] text-steel-500 font-semibold mt-3 text-center">Sans engagement — prix fermes valables 15 jours.</p>
        </div>
      </div>
    </div>
  );
}
