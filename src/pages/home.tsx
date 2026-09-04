import React, { useState } from "react";
import { useApp } from "../store";
import { CATEGORIES, COMPANY, IMG } from "../data";
import { Ic } from "../icons";
import { Countdown, CountUp, ProductCard, Reveal, SectionHead } from "../ui";

export function HomePage() {
  const { t, nav, products, fmt } = useApp();
  const [hq, setHq] = useState("");
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const flash = products.filter((p) => p.oldPrice).slice(0, 5);
  const news = products.filter((p) => p.isNew).slice(0, 4);
  const roots = CATEGORIES.filter((c) => !c.parent);
  const live = products.find((p) => p.sku === "AUT-FR-001")!;

  const stats: [number, string, string][] = [
    [1200, "+", t("statProducts")], [24, "", t("statBrands")], [4800, "+", t("statClients")], [12, "", t("statYears")],
  ];

  return (
    <div>
      {/* ================= HERO ================= */}
      <section className="relative bg-navy-950 blueprint overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-1/2 bg-navy-900/60 hidden lg:block" style={{ clipPath: "polygon(18% 0, 100% 0, 100% 100%, 0 100%)" }} />
        <div className="absolute top-0 left-0 w-full"><div className="hazard-soft h-1.5" /></div>
        {/* engrenage décoratif */}
        <svg className="absolute -left-24 -bottom-24 text-white/[0.04] animate-spin-slow" width="420" height="420" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.6">
          <circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 pt-14 pb-16 lg:pt-20 lg:pb-24 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2.5 border border-white/15 bg-white/5 px-3.5 py-2 text-steel-200 text-xs font-display font-semibold tracking-[0.18em] uppercase animate-fade-up">
              <span className="w-2 h-2 bg-brand-500 animate-pulse-dot" /> {t("heroKicker")}
            </div>
            <h1 className="font-display font-bold text-white text-[42px] leading-[1.04] sm:text-6xl xl:text-[68px] mt-6 tracking-tight animate-fade-up" style={{ animationDelay: "80ms" }}>
              {t("heroTitle1")}{" "}
              <span className="relative inline-block text-brand-500">
                {t("heroTitle2")}
                <svg className="absolute -bottom-2 left-0 w-full" height="8" viewBox="0 0 200 8" preserveAspectRatio="none"><path d="M0 6 200 2" stroke="#D90000" strokeWidth="3" /></svg>
              </span>
            </h1>
            <p className="text-steel-300 text-lg mt-6 max-w-xl leading-relaxed animate-fade-up" style={{ animationDelay: "160ms" }}>{t("heroSub")}</p>

            {/* recherche intelligente */}
            <form
              onSubmit={(e) => { e.preventDefault(); if (hq.trim()) nav(`/boutique?q=${encodeURIComponent(hq.trim())}`); }}
              className="mt-8 flex items-stretch bg-white shadow-lift animate-fade-up"
              style={{ animationDelay: "240ms" }}
            >
              <span className="grid place-items-center pl-4 pr-3 text-brand-600"><Ic name="search" size={20} /></span>
              <input
                value={hq}
                onChange={(e) => setHq(e.target.value)}
                placeholder={t("searchPh")}
                className="flex-1 min-w-0 py-4 text-[15px] font-semibold text-navy-950 placeholder:text-steel-400 focus:outline-none"
              />
              <button className="bg-navy-950 hover:bg-brand-600 text-white font-display font-bold tracking-wide px-6 transition-colors text-sm">{t("shop")}</button>
            </form>
            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-steel-400 animate-fade-up" style={{ animationDelay: "300ms" }}>
              <span className="font-bold tracking-widest uppercase">{t("compatHint")}</span>
              {["Toyota Corolla 2015", "Toyota Hilux", "Bosch", "Michelin 110/70-17"].map((s) => (
                <button key={s} onClick={() => { setHq(s); }} className="border border-white/15 px-2.5 py-1 font-semibold text-steel-200 hover:border-brand-500 hover:text-white transition-colors">{s}</button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-8 animate-fade-up" style={{ animationDelay: "360ms" }}>
              <button onClick={() => nav("/boutique")} className="btn-sweep inline-flex items-center gap-2.5 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold tracking-wide px-7 py-3.5 transition-all active:scale-[0.98] shadow-[0_10px_30px_-10px_rgba(217,0,0,0.7)]">
                <Ic name="box" size={18} /> {t("ctaProducts")}
              </button>
              <button onClick={() => nav("/devis")} className="inline-flex items-center gap-2.5 border border-white/25 hover:border-brand-500 hover:text-white text-steel-200 font-display font-bold tracking-wide px-7 py-3.5 transition-colors">
                <Ic name="clipboard" size={18} /> {t("ctaQuote")}
              </button>
              <button onClick={() => nav("/contact")} className="inline-flex items-center gap-2.5 text-steel-300 hover:text-white font-display font-bold tracking-wide px-4 py-3.5 transition-colors">
                <Ic name="headset" size={18} /> {t("ctaContact")}
              </button>
            </div>

            {/* raccourcis univers — mobile */}
            <div className="mt-7 grid grid-cols-4 gap-2 lg:hidden animate-fade-up" style={{ animationDelay: "330ms" }}>
              {roots.map((c, i) => (
                <button key={c.id} onClick={() => nav(`/boutique?cat=${c.id}`)} className="bg-white/5 border border-white/15 py-3 flex flex-col items-center gap-1.5 text-steel-200 hover:border-brand-500 hover:text-white active:scale-95 transition-all">
                  <Ic name={["car", "moto", "bike", "building"][i] || "box"} size={20} className="text-brand-500" />
                  <span className="text-[11px] font-display font-bold">{c.label}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-6 mt-10 sm:mt-12 max-w-xl animate-fade-up" style={{ animationDelay: "420ms" }}>
              {stats.map(([v, s, l]) => (
                <div key={l} className="border-l-2 border-brand-600/70 pl-3">
                  <div className="font-display font-bold text-white text-2xl xl:text-3xl">
                    <CountUp to={v} suffix={s} />
                  </div>
                  <div className="text-[11px] text-steel-400 font-semibold tracking-wide uppercase mt-0.5">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* visuel */}
          <div className="relative hidden lg:block">
            <div className="corner-frame p-2">
              <div className="relative clip-angle-r overflow-hidden">
                <img src={IMG.hero} alt="Pièces professionnelles FIGGY" className="w-full h-[340px] sm:h-[440px] lg:h-[520px] object-cover animate-kenburns" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 sm:bottom-5 left-3 sm:left-5 flex items-center gap-2 sm:gap-2.5 bg-navy-950/85 border border-white/15 px-3 sm:px-4 py-2 sm:py-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot shrink-0" />
                <span className="text-white text-[10px] sm:text-xs font-display font-bold tracking-wide truncate">
                  Dépôt Kasavubu — ouvert<span className="hidden sm:inline"> · {COMPANY.hours}</span>
                </span>
              </div>              </div>
            </div>
            <div className="absolute -left-10 bottom-24 bg-white shadow-lift p-4 w-64 animate-floaty border-l-4 border-brand-600">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-dot" /> Commande en cours</div>
              <p className="font-display font-bold text-navy-950 text-sm mt-1.5">FIG-2026-000002 · Lubumbashi</p>
              <div className="mt-2 flex items-center gap-1">
                {["received", "paid", "preparing", "shipped", "delivering"].map((s, i) => (
                  <span key={s} className={`h-1.5 flex-1 ${i < 4 ? "bg-emerald-500" : "bg-brand-600 animate-pulse"}`} />
                ))}
              </div>
            </div>
            <button onClick={() => nav(`/produit/${live.sku}`)} className="absolute -right-4 top-10 bg-navy-950/95 border border-white/15 p-3 flex items-center gap-3 w-60 hover:border-brand-600 transition-colors text-left animate-floaty" style={{ animationDelay: "1.2s" }}>
              <img src={live.images[0]} alt="" className="w-12 h-12 object-cover" />
              <span>
                <span className="block text-[11px] font-bold text-white leading-tight line-clamp-2">{live.name.slice(0, 34)}…</span>
                <span className="block font-display font-bold text-brand-500 text-sm mt-1">{fmt(live.price)}</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ================= MARQUEE MARQUES ================= */}
      <div className="bg-navy-900 border-y border-white/10 py-3.5 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee gap-10 w-max">
          {[...Array(2)].map((_, r) => (
            <div key={r} className="flex items-center gap-10">
              {["BOSCH", "BREMBO", "NGK", "MICHELIN", "TOTAL", "MOTUL", "KYB", "VALEO", "LS2", "MAKITA", "SHIMANO", "GATES", "STANLEY", "VARTA", "3M", "WD-40"].map((b) => (
                <span key={b + r} className="font-display font-bold tracking-[0.25em] text-steel-400 hover:text-white transition-colors text-sm flex items-center gap-10">
                  {b} <span className="text-brand-600 text-xs">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ================= UNIVERS PRODUITS ================= */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <SectionHead kicker="Catalogue" title={t("categoriesTitle")} sub={t("categoriesSub")} right={
          <button onClick={() => nav("/boutique")} className="inline-flex items-center gap-2 font-display font-bold text-sm text-brand-600 hover:text-brand-700 border-b-2 border-brand-600 pb-1">{t("viewAll")} <Ic name="arrowRight" size={16} /></button>
        } />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {roots.map((c, i) => (
            <Reveal key={c.id} delay={i * 80} className={i === 0 ? "col-span-2 row-span-2" : ""}>
              <button
                onClick={() => nav(`/boutique?cat=${c.id}`)}
                className={`group relative w-full overflow-hidden text-left border border-steel-200 hover:border-brand-600 transition-all ${i === 0 ? "h-full min-h-[320px] lg:min-h-[456px]" : "h-52 lg:h-[220px]"}`}
              >
                <img src={c.img} alt={c.label} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 lg:p-5">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-brand-500"><Ic name={["car", "moto", "bike", "building"][i] || "box"} size={i === 0 ? 26 : 18} /></span>
                    <span className="font-display font-bold text-white tracking-wide text-lg lg:text-xl">{c.label}</span>
                  </div>
                  <span className="text-xs font-semibold text-steel-300">{products.filter((p) => p.category.startsWith(c.id.split("-")[0])).length} produits · <span className="text-brand-400 group-hover:translate-x-1 inline-flex items-center gap-1 transition-transform">{t("viewAll")} <Ic name="arrowRight" size={12} /></span></span>
                </div>
                <span className="absolute top-0 right-0 w-10 h-10 bg-brand-600 opacity-0 group-hover:opacity-100 transition-opacity" style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }} />
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= VENTE FLASH ================= */}
      <section className="bg-navy-950 blueprint relative py-16 overflow-hidden">
        <div className="absolute top-0 inset-x-0 hazard-soft h-2" />
        <svg className="absolute -right-28 -top-28 text-white/[0.045] animate-spin-slow pointer-events-none" width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.6">
          <circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" />
        </svg>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-5 mb-8">
            <div className="flex items-center gap-4">
              <span className="w-14 h-14 grid place-items-center bg-brand-600 text-white animate-pulse-dot"><Ic name="zap" size={26} /></span>
              <div>
                <h2 className="font-display font-bold text-white text-3xl md:text-4xl tracking-tight">{t("flashSale")}</h2>
                <p className="text-steel-400 text-sm mt-1">Jusqu'à −30% sur une sélection — stock réel, premier arrivé, premier servi.</p>
              </div>
            </div>
            <Countdown target="2026-02-28T23:59:59" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {flash.map((p, i) => <ProductCard key={p.sku} p={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* ================= VEDETTES ================= */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <SectionHead kicker="Sélection FIGGY" title={t("featured")} right={
          <button onClick={() => nav("/boutique")} className="inline-flex items-center gap-2 border border-navy-950 hover:bg-navy-950 hover:text-white px-5 py-2.5 font-display font-bold text-sm transition-colors">{t("viewAll")} <Ic name="arrowRight" size={15} /></button>
        } />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((p, i) => <ProductCard key={p.sku} p={p} index={i} />)}
        </div>
      </section>

      {/* ================= POURQUOI FIGGY ================= */}
      <section className="bg-navy-900 blueprint relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-20 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 items-center">
          <Reveal>
            <div className="flex items-center gap-3 mb-3"><span className="h-[3px] w-9 bg-brand-600" /><span className="font-display font-semibold text-xs tracking-[0.22em] uppercase text-steel-300">{COMPANY.short}</span></div>
            <h2 className="font-display font-bold text-white text-4xl md:text-5xl tracking-tight leading-tight">{t("whyTitle")}</h2>
            <p className="text-steel-300 mt-5 leading-relaxed">
              Depuis Lubumbashi, nous équipons garages, chantiers, ateliers et particuliers avec des pièces d'origine et du matériel professionnel. Chaque référence est contrôlée, chaque stock est réel.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <div className="hazard-soft h-14 w-14 shrink-0" />
              <p className="font-display font-bold text-white text-xl leading-snug">« {COMPANY.slogan} »</p>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["shield", "Pièces d'origine garanties", "Distributeurs officiels Bosch, NGK, Total, Michelin… Traçabilité complète de chaque référence."],
              ["warehouse", "Stock réel, multi-entrepôts", "Disponibilité en temps réel sur nos dépôts Kasavubu et Centre-Ville, mise à jour continue."],
              ["truck", "Livraison express Katanga", "Lubumbashi en 24–48 h, Kolwezi, Likasi, Kipushi en 3–5 jours. Retrait gratuit au dépôt."],
              ["headset", "Support technique 7j/7", "Nos conseillers identifient la bonne pièce par téléphone ou WhatsApp, photo à l'appui."],
            ].map(([ic, title, sub], i) => (
              <Reveal key={title} delay={i * 90}>
                <div className="bg-navy-950/70 border border-white/10 hover:border-brand-600 p-6 h-full transition-all group hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-11 h-11 grid place-items-center bg-brand-600/15 text-brand-500 border border-brand-600/40 group-hover:bg-brand-600 group-hover:text-white transition-colors"><Ic name={ic} size={21} /></span>
                    <span className="font-display font-bold text-white/15 text-3xl">0{i + 1}</span>
                  </div>
                  <h3 className="font-display font-bold text-white text-lg">{title}</h3>
                  <p className="text-steel-400 text-sm mt-2 leading-relaxed">{sub}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SERVICES & ATELIER ================= */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-12">
          <div className="lg:sticky lg:top-32 self-start">
            <div className="flex items-center gap-3 mb-3"><span className="h-[3px] w-9 bg-brand-600" /><span className="font-display font-semibold text-xs tracking-[0.22em] uppercase text-steel-500">Services & atelier</span></div>
            <h2 className="font-display font-bold text-navy-950 text-3xl md:text-4xl tracking-tight leading-tight">Bien plus qu'un comptoir de pièces.</h2>
            <p className="text-steel-600 mt-4 leading-relaxed max-w-md">
              De l'identification d'une pièce par photo à la pose en atelier, FIGGY vous accompagne à chaque étape. Un interlocuteur unique, du devis à la facture.
            </p>
            <a href={`https://wa.me/${COMPANY.whatsapp}`} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2.5 bg-navy-950 hover:bg-brand-600 text-white font-display font-bold tracking-wide px-7 py-3.5 transition-colors">
              <Ic name="whatsapp" size={18} /> Envoyer une photo de la pièce
            </a>
          </div>
          <div>
            {[
              ["01", "Identification de pièce en 2 h", "Photo WhatsApp + marque/modèle/année : notre cellule technique retrouve la référence exacte et sa disponibilité réelle."],
              ["02", "Montage en atelier partenaire", "Réseau de garages agréés à Lubumbashi : pose garantie, couple de serrage contrôlé, anciens pièces reprises."],
              ["03", "Approvisionnement chantiers & flottes", "Livraisons programmées, prix dégressifs volumes, bon de commande entreprise et facturation mensuelle."],
              ["04", "Garantie & SAV 12 mois", "Échange standard sur les pièces reconditionnées certifiées, suivi dossier par dossier, zéro mauvaise surprise."],
            ].map(([n, title, sub], i) => (
              <Reveal key={n} delay={i * 80}>
                <div className="group border-t border-steel-200 last:border-b py-7 flex items-start gap-6 hover:bg-white transition-colors px-2 -mx-2">
                  <span className="font-display font-bold text-4xl text-steel-200 group-hover:text-brand-600 transition-colors leading-none pt-1">{n}</span>
                  <div className="flex-1">
                    <h3 className="font-display font-bold text-navy-950 text-xl group-hover:translate-x-1 transition-transform">{title}</h3>
                    <p className="text-steel-600 text-sm mt-2 leading-relaxed max-w-xl">{sub}</p>
                  </div>
                  <span className="mt-2 text-steel-300 group-hover:text-brand-600 group-hover:translate-x-1.5 transition-all"><Ic name="arrowRight" size={20} /></span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= B2B BANNER ================= */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <Reveal>
          <div className="relative bg-navy-950 overflow-hidden">
            <div className="absolute inset-0 blueprint" />
            <div className="absolute right-0 top-0 bottom-0 w-40 hazard opacity-90 hidden md:block" style={{ clipPath: "polygon(40% 0, 100% 0, 100% 100%, 0 100%)" }} />
            <div className="relative px-7 md:px-12 py-12 md:py-14 flex flex-col md:flex-row md:items-center gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-2 text-brand-500 font-display font-bold text-xs tracking-[0.22em] uppercase mb-3"><Ic name="building" size={16} /> B2B · Chantiers · Garages</div>
                <h2 className="font-display font-bold text-white text-3xl md:text-4xl tracking-tight">{t("b2bTitle")}</h2>
                <p className="text-steel-300 mt-3 max-w-xl">{t("b2bSub")}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 md:pr-24">
                <button onClick={() => nav("/devis")} className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold tracking-wide px-8 py-4 transition-colors active:scale-[0.98]">
                  <Ic name="clipboard" size={18} /> {t("ctaQuote")}
                </button>
                <a href={`https://wa.me/${COMPANY.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 border border-white/25 hover:border-white text-white font-display font-bold tracking-wide px-8 py-4 transition-colors">
                  <Ic name="whatsapp" size={18} /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= NOUVEAUTÉS ================= */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <SectionHead kicker="Fraîchement arrivés" title={t("newArrivals")} right={
          <button onClick={() => nav("/nouveautes")} className="inline-flex items-center gap-2 font-display font-bold text-sm text-brand-600 hover:text-brand-700 border-b-2 border-brand-600 pb-1">{t("viewAll")} <Ic name="arrowRight" size={16} /></button>
        } />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {news.map((p, i) => <ProductCard key={p.sku} p={p} index={i} />)}
        </div>
      </section>

      {/* ================= TÉMOIGNAGES ================= */}
      <section className="bg-steel-100 border-y border-steel-200 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <SectionHead kicker="Preuves" title={t("testimonials")} />
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ["Patrick M.", "Garagiste — Lubumbashi", "J'ai commandé disques et plaquettes Brembo un mardi matin, livrés mercredi. Pièces d'origine, facture propre. FIGGY est devenu mon fournisseur principal.", 5, 0],
              ["Didier I.", "Chef de chantier — Kolwezi", "Devis reçu en 6 heures pour 40 kits EPI et 200 sacs de ciment. Prix dégressifs respectés, livraison sur chantier. Sérieux et carré.", 5, 70],
              ["Sarah M.", "Livreuse à moto — Likasi", "Le casque LS2 et les gants Knox tiennent la route, littéralement. Le paiement Airtel Money à la commande, c'est simple et sécurisé.", 4.5, 140],
            ].map(([name, role, text, stars, off], i) => (
              <Reveal key={name as string} delay={i * 100}>
                <figure className="bg-white border border-steel-200 p-7 h-full relative" style={{ marginTop: (off as number) / 4 }}>
                  <span className="absolute -top-4 left-7 bg-brand-600 text-white font-display font-bold text-2xl w-9 h-9 grid place-items-center">“</span>
                  <blockquote className="text-navy-800 leading-relaxed mt-2">{text as string}</blockquote>
                  <figcaption className="mt-5 pt-4 border-t border-steel-200 flex items-center gap-3">
                    <span className="w-10 h-10 grid place-items-center bg-navy-950 text-white font-display font-bold">{(name as string)[0]}</span>
                    <span>
                      <span className="block font-display font-bold text-sm text-navy-950">{name as string}</span>
                      <span className="block text-xs text-steel-500 font-semibold">{role as string}</span>
                    </span>
                    <span className="ml-auto text-amber-500 font-display font-bold">{String(stars)}★</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= BANDE DE CONFIANCE ================= */}
      <section className="bg-navy-950 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            ["shield", "Pièces d'origine certifiées", "Traçabilité fournisseur complète"],
            ["card", "Paiement chiffré SSL", "Mobile Money · Visa · Mastercard"],
            ["invoice", "Facturation conforme", `${COMPANY.rccm.split("/").pop()}`],
            ["headset", "SAV 7j/7 — FR · SW · LN", "Conseil technique photo à l'appui"],
          ].map(([ic, title, sub]) => (
            <div key={title} className="flex items-center gap-3.5 group">
              <span className="w-11 h-11 grid place-items-center border border-white/15 text-brand-500 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-colors shrink-0">
                <Ic name={ic} size={19} />
              </span>
              <div>
                <div className="text-white text-[13px] font-display font-bold leading-tight">{title}</div>
                <div className="text-steel-400 text-[11px] font-semibold mt-0.5">{sub}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="hazard-soft h-1.5" />
      </section>
    </div>
  );
}
