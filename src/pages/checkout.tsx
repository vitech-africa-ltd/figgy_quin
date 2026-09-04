import React, { useMemo, useState } from "react";
import { useApp, cartTotals, invoiceNumber } from "../store";
import { COMPANY, DELIVERY_OPTIONS, PAYMENT_METHODS, STATUS_FLOW, type Order } from "../data";
import { downloadInvoicePDF, downloadInvoiceHTML, printInvoice, emailInvoice } from "../invoice";
import { Ic, Logo } from "../icons";
import { Empty, Field, inputCls, StatusPill } from "../ui";

const STEPS = ["Informations", "Adresse", "Livraison", "Paiement", "Vérification", "Confirmation"];

export function CheckoutPage() {
  const { t, cart, products, nav, user, settings, placeOrder, coupons, fmt, toast } = useApp();
  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [info, setInfo] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
  const [addr, setAddr] = useState({ address: "", city: "Lubumbashi", country: "RDC", landmark: "" });
  const [deliveryId, setDeliveryId] = useState("pickup");
  const [payId, setPayId] = useState("mpesa");
  const [mobileNum, setMobileNum] = useState("");
  const [card, setCard] = useState({ num: "", exp: "", cvv: "" });
  const [code, setCode] = useState("");
  const [couponErr, setCouponErr] = useState("");
  const [applied, setApplied] = useState<typeof coupons[number] | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});

  const delivery = DELIVERY_OPTIONS.find((d) => d.id === deliveryId)!;
  const totals = useMemo(() => cartTotals(cart, products, applied, delivery.cost), [cart, products, applied, delivery.cost]);
  const methods = PAYMENT_METHODS.filter((m) => (m.id !== "cod" || settings.cod));

  if (cart.length === 0 && !placed)
    return (
      <div className="max-w-3xl mx-auto px-4 py-24">
        <Empty icon="cart" title={t("emptyCart")} sub="Parcourez le catalogue et ajoutez vos pièces avant de commander." action={
          <button onClick={() => nav("/boutique")} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold px-6 py-3 transition-colors">{t("ctaProducts")}</button>
        } />
      </div>
    );

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (info.name.trim().length < 2) e.name = "Nom requis";
      if (!info.email.includes("@")) e.email = "Email invalide";
      if (info.phone.replace(/\D/g, "").length < 9) e.phone = "Téléphone requis (min. 9 chiffres)";
    }
    if (step === 1 && addr.address.trim().length < 4) e.address = "Adresse requise";
    if (step === 3) {
      const m = methods.find((x) => x.id === payId)!;
      if (m.kind === "mobile" && mobileNum.replace(/\D/g, "").length < 9) e.pay = "Numéro Mobile Money requis";
      if (m.kind === "card" && (card.num.replace(/\s/g, "").length < 12 || card.cvv.length < 3)) e.pay = "Informations carte incomplètes";
    }
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step < 4 && validate()) setStep((s) => s + 1);
    if (step === 4) {
      const order = placeOrder({
        customer: { ...info, ...addr },
        delivery: { method: delivery.label, cost: totals.shipping },
        paymentMethod: methods.find((m) => m.id === payId)!.label,
        coupon: applied,
        discount: totals.discount,
      });
      setPlaced(order);
      setStep(5);
      window.scrollTo({ top: 0 });
    }
  };

  const applyCode = () => {
    const c = coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
    if (!c || !c.active) { setCouponErr("Code invalide ou inactif."); setApplied(null); return; }
    if (new Date(c.expires) < new Date()) { setCouponErr("Code expiré."); setApplied(null); return; }
    setApplied(c); setCouponErr("");
    toast(`Code ${c.code} appliqué ✓`);
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* stepper */}
        <div className="flex items-center gap-1 overflow-x-auto hide-scroll pb-1 mb-8 -mx-1 px-1">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <button
                onClick={() => i < step && setStep(i)}
                className={`flex items-center gap-2 px-3.5 py-2.5 font-display font-bold text-xs tracking-wide whitespace-nowrap transition-all ${
                  i === step ? "bg-navy-950 text-white" : i < step ? "text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-steel-400 bg-white border border-steel-200"
                }`}
              >
                <span className={`w-5 h-5 grid place-items-center text-[10px] ${i === step ? "bg-brand-600 text-white" : i < step ? "bg-emerald-600 text-white" : "bg-steel-200 text-steel-500"}`}>
                  {i < step ? <Ic name="check" size={11} sw={3} /> : i + 1}
                </span>
                {s}
              </button>
              {i < 5 && <span className={`w-6 h-0.5 shrink-0 ${i < step ? "bg-emerald-500" : "bg-steel-200"}`} />}
            </React.Fragment>
          ))}
        </div>

        {placed ? (
          /* ============ CONFIRMATION ============ */
          <div className="max-w-2xl mx-auto text-center animate-pop">
            <div className="w-20 h-20 mx-auto grid place-items-center bg-emerald-600 text-white animate-pulse-dot"><Ic name="check" size={38} sw={2.4} /></div>
            <h1 className="font-display font-bold text-4xl text-navy-950 mt-6">{t("orderPlaced")}</h1>
            <p className="text-steel-600 mt-3">{t("orderThanks")}</p>
            <div className="bg-white border border-steel-200 border-t-4 border-t-brand-600 mt-8 p-7 text-left">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold tracking-widest uppercase text-steel-500">Numéro de commande</div>
                  <div className="font-display font-bold text-2xl text-navy-950">{placed.number}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold tracking-widest uppercase text-steel-500">Total</div>
                  <div className="font-display font-bold text-2xl text-brand-600">{fmt(placed.total)}</div>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-1.5">
                {STATUS_FLOW.map((s, i) => (
                  <span key={s} className={`h-2 flex-1 ${i === 0 ? "bg-emerald-500" : "bg-steel-200"}`} title={t("st_" + s)} />
                ))}
              </div>
              <p className="text-xs text-steel-500 font-semibold mt-2">Une confirmation a été envoyée par email & WhatsApp au {placed.customer.phone}.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <button onClick={() => nav(`/suivi?num=${placed.number}`)} className="bg-navy-950 hover:bg-navy-800 text-white font-display font-bold px-6 py-3.5 transition-colors inline-flex items-center gap-2"><Ic name="truck" size={17} /> {t("trackOrder")}</button>
              <button onClick={() => nav(`/facture/${placed.id}`)} className="border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold px-6 py-3.5 transition-colors inline-flex items-center gap-2"><Ic name="invoice" size={17} /> Facture</button>
              <button onClick={() => nav("/boutique")} className="text-navy-800 hover:text-brand-600 font-display font-bold px-4 py-3.5">{t("continueShopping")}</button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
            <div className="bg-white border border-steel-200 p-6 md:p-8">
              <h2 className="font-display font-bold text-2xl text-navy-950 mb-1">{t("step")} {step + 1} — {STEPS[step]}</h2>
              <p className="text-sm text-steel-500 mb-6">
                {step === 0 && (!user ? "Commande en tant qu'invité autorisée — créez un compte à la fin pour suivre vos commandes." : `Commande au nom de ${user.name}.`)}
              </p>

              {step === 0 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2"><Field label="Nom complet" error={errs.name}><input className={inputCls} value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} placeholder="ex. Patrick Mwamba" /></Field></div>
                  <Field label="Email" error={errs.email}><input className={inputCls} value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} placeholder="vous@email.com" /></Field>
                  <Field label="Téléphone / WhatsApp" error={errs.phone}><input className={inputCls} value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} placeholder="+243 …" /></Field>
                </div>
              )}
              {step === 1 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2"><Field label="Adresse" error={errs.address}><input className={inputCls} value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} placeholder="N°, avenue, quartier" /></Field></div>
                  <Field label="Ville"><input className={inputCls} value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} /></Field>
                  <Field label="Pays"><input className={inputCls} value={addr.country} onChange={(e) => setAddr({ ...addr, country: e.target.value })} /></Field>
                  <div className="sm:col-span-2"><Field label="Repère / instructions (optionnel)"><input className={inputCls} value={addr.landmark} onChange={(e) => setAddr({ ...addr, landmark: e.target.value })} placeholder="ex. près de la pharmacie, portail bleu…" /></Field></div>
                </div>
              )}
              {step === 2 && (
                <div className="space-y-3">
                  {DELIVERY_OPTIONS.map((d) => (
                    <button key={d.id} onClick={() => setDeliveryId(d.id)} className={`w-full flex items-center gap-4 border-2 p-4 text-left transition-all ${deliveryId === d.id ? "border-brand-600 bg-brand-50/40" : "border-steel-200 hover:border-navy-300"}`}>
                      <span className={`w-11 h-11 grid place-items-center ${deliveryId === d.id ? "bg-brand-600 text-white" : "bg-steel-100 text-steel-500"}`}><Ic name={d.id === "pickup" ? "warehouse" : "truck"} size={20} /></span>
                      <span className="flex-1">
                        <span className="block font-display font-bold text-navy-950 text-sm">{d.label}</span>
                        <span className="block text-xs text-steel-500 font-semibold mt-0.5">Délai : {d.delay}</span>
                      </span>
                      <span className="font-display font-bold text-navy-950">{d.cost === 0 ? <span className="text-emerald-600">{t("free")}</span> : fmt(d.cost)}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 3 && (
                <div className="space-y-3">
                  {methods.map((m) => (
                    <button key={m.id} onClick={() => setPayId(m.id)} className={`w-full flex items-center gap-4 border-2 p-4 text-left transition-all ${payId === m.id ? "border-brand-600 bg-brand-50/40" : "border-steel-200 hover:border-navy-300"}`}>
                      <span className={`w-11 h-11 grid place-items-center ${payId === m.id ? "bg-brand-600 text-white" : "bg-steel-100 text-steel-500"}`}><Ic name={m.kind === "mobile" ? "phone" : m.kind === "card" ? "card" : m.kind === "bank" ? "bank" : "cash"} size={19} /></span>
                      <span className="flex-1">
                        <span className="block font-display font-bold text-navy-950 text-sm">{m.label}</span>
                        <span className="block text-xs text-steel-500 font-semibold mt-0.5">{m.detail}</span>
                      </span>
                      <span className={`w-4 h-4 border-2 grid place-items-center ${payId === m.id ? "border-brand-600" : "border-steel-300"}`}>{payId === m.id && <span className="w-2 h-2 bg-brand-600" />}</span>
                    </button>
                  ))}
                  {methods.find((m) => m.id === payId)?.kind === "mobile" && (
                    <Field label="Numéro Mobile Money" error={errs.pay}><input className={inputCls} value={mobileNum} onChange={(e) => setMobileNum(e.target.value)} placeholder="+243 9XX XXX XXX" /></Field>
                  )}
                  {methods.find((m) => m.id === payId)?.kind === "card" && (
                    <div className="grid sm:grid-cols-[1fr_110px_90px] gap-3">
                      <Field label="Numéro de carte" error={errs.pay}><input className={inputCls} value={card.num} onChange={(e) => setCard({ ...card, num: e.target.value })} placeholder="4242 4242 4242 4242" /></Field>
                      <Field label="Exp."><input className={inputCls} value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} placeholder="MM/AA" /></Field>
                      <Field label="CVV"><input className={inputCls} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} placeholder="123" /></Field>
                    </div>
                  )}
                  <p className="flex items-center gap-2 text-xs text-steel-500 font-semibold"><Ic name="shield" size={14} className="text-emerald-600" /> Paiement chiffré SSL — aucune donnée bancaire stockée (démo : aucune transaction réelle).</p>
                </div>
              )}
              {step === 4 && (
                <div>
                  <ul className="divide-y divide-steel-100 border border-steel-200">
                    {totals.items.map(({ item, p }) => (
                      <li key={p.sku} className="flex items-center gap-4 p-4">
                        <img src={p.images[0]} alt="" className="w-14 h-14 object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-navy-950 truncate">{p.name}</p>
                          <p className="text-xs text-steel-500 font-semibold">{item.qty} × {fmt(p.price)}</p>
                        </div>
                        <span className="font-display font-bold text-navy-950">{fmt(p.price * item.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="grid sm:grid-cols-2 gap-4 mt-6 text-sm">
                    <div className="border border-steel-200 p-4"><div className="font-bold text-steel-500 text-[11px] tracking-widest uppercase mb-1">Client</div>{info.name}<br />{info.email} · {info.phone}</div>
                    <div className="border border-steel-200 p-4"><div className="font-bold text-steel-500 text-[11px] tracking-widest uppercase mb-1">Livraison</div>{addr.address}, {addr.city}<br />{delivery.label}</div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-8 pt-5 border-t border-steel-200">
                <button onClick={() => (step === 0 ? nav("/boutique") : setStep((s) => s - 1))} className="inline-flex items-center gap-2 text-steel-600 hover:text-navy-950 font-display font-bold text-sm transition-colors"><Ic name="chevronLeft" size={16} /> {step === 0 ? t("continueShopping") : t("back")}</button>
                <button onClick={next} className="inline-flex items-center gap-2.5 bg-brand-600 hover:bg-brand-700 text-white font-display font-bold tracking-wide px-8 py-3.5 transition-all active:scale-[0.98]">
                  {step === 4 ? `Confirmer — ${fmt(totals.total)}` : t("next")} <Ic name="arrowRight" size={17} />
                </button>
              </div>
            </div>

            {/* récapitulatif */}
            <aside className="bg-navy-950 blueprint text-white p-6 lg:sticky lg:top-32">
              <h3 className="font-display font-bold text-lg flex items-center gap-2"><Ic name="cart" size={18} className="text-brand-500" /> {t("yourCart")}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {totals.items.map(({ item, p }) => (
                  <li key={p.sku} className="flex justify-between gap-3 text-steel-200">
                    <span className="truncate">{item.qty}× {p.name.slice(0, 28)}…</span>
                    <span className="font-semibold whitespace-nowrap">{fmt(p.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("promoCode")} className="flex-1 min-w-0 bg-white/10 border border-white/20 px-3 py-2 text-sm placeholder:text-steel-400 focus:outline-none focus:border-brand-500" />
                <button onClick={applyCode} className="bg-white/10 border border-white/20 hover:bg-brand-600 hover:border-brand-600 px-4 text-sm font-display font-bold transition-colors">{t("apply")}</button>
              </div>
              {couponErr && <p className="text-xs text-brand-400 font-semibold mt-1.5">{couponErr}</p>}
              {applied && <p className="text-xs text-emerald-400 font-semibold mt-1.5">✓ {applied.code} appliqué</p>}
              <div className="mt-5 space-y-2 text-sm border-t border-white/15 pt-4">
                <div className="flex justify-between text-steel-300"><span>{t("subtotal")}</span><span>{fmt(totals.subtotal)}</span></div>
                {totals.discount > 0 && <div className="flex justify-between text-emerald-400 font-semibold"><span>{t("discount")}</span><span>−{fmt(totals.discount)}</span></div>}
                <div className="flex justify-between text-steel-300"><span>{t("delivery")}</span><span>{totals.shipping === 0 ? t("free") : fmt(totals.shipping)}</span></div>
                <div className="flex justify-between text-steel-300"><span>{t("tax")}</span><span>{fmt(totals.tax)}</span></div>
                <div className="flex justify-between items-center border-t border-white/15 pt-3 mt-2">
                  <span className="font-display font-bold">{t("total")}</span>
                  <span className="font-display font-bold text-2xl text-brand-500">{fmt(totals.total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= SUIVI DE COMMANDE ================= */
export function TrackPage() {
  const { t, orders, route, user, fmt, toast } = useApp();
  const [num, setNum] = useState(route.query.num || "");
  const order = orders.find((o) => o.number.toLowerCase() === num.trim().toLowerCase());
  const mine = user ? orders.filter((o) => o.customer.email === user.email) : [];
  const submit = () => {
    const v = num.trim();
    setNum(v);
    if (!v) { toast("Entrez un numéro de commande (ex. FIG-2026-000002).", "info"); return; }
    const found = orders.some((o) => o.number.toLowerCase() === v.toLowerCase());
    if (found) toast(`Commande ${v.toUpperCase()} trouvée.`, "success");
    else toast(`Aucune commande « ${v} » — vérifiez le numéro.`, "error");
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      <div className="bg-navy-950 blueprint">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <h1 className="font-display font-bold text-white text-4xl tracking-tight">{t("trackOrder")}</h1>
          <p className="text-steel-300 mt-2">Entrez votre numéro de commande (ex. FIG-2026-000002).</p>
          <div className="mt-6 flex max-w-xl">
            <input value={num} onChange={(e) => setNum(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="FIG-2026-…" className="flex-1 min-w-0 px-4 py-3.5 text-navy-950 font-display font-bold tracking-wide focus:outline-none" />
            <button onClick={submit} className="bg-brand-600 hover:bg-brand-700 text-white font-display font-bold px-6 transition-colors">Suivre</button>
          </div>
          {mine.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {mine.map((o) => (
                <button key={o.id} onClick={() => setNum(o.number)} className="border border-white/20 text-steel-200 hover:border-brand-500 px-3 py-1.5 text-xs font-display font-bold transition-colors">{o.number}</button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        {num.trim() && !order && <Empty icon="search" title="Commande introuvable" sub={`Aucune commande « ${num} » dans notre système. Vérifiez le numéro ou contactez-nous sur WhatsApp.`} />}
        {order && (
          <div className="bg-white border border-steel-200 p-7 md:p-9 animate-pop">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div>
                <div className="text-[11px] font-bold tracking-widest uppercase text-steel-500">Commande</div>
                <div className="font-display font-bold text-2xl text-navy-950">{order.number} <span className="ml-2 align-middle"><StatusPill status={order.status} /></span></div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-bold tracking-widest uppercase text-steel-500">Total</div>
                <div className="font-display font-bold text-2xl text-brand-600">{fmt(order.total)}</div>
              </div>
            </div>
            {/* timeline */}
            <ol className="relative">
              {STATUS_FLOW.map((s, i) => {
                const done = order.timeline.some((x) => x.status === s);
                const entry = order.timeline.find((x) => x.status === s);
                const isCurrent = order.status === s;
                return (
                  <li key={s} className="relative pl-14 pb-8 last:pb-0">
                    {i < STATUS_FLOW.length - 1 && <span className={`absolute left-[19px] top-10 bottom-0 w-0.5 ${done && order.timeline.some((x) => x.status === STATUS_FLOW[i + 1]) ? "bg-emerald-500" : "bg-steel-200"}`} />}
                    <span className={`absolute left-0 top-0 w-10 h-10 grid place-items-center border-2 ${done ? (isCurrent ? "bg-brand-600 border-brand-600 text-white animate-pulse-dot" : "bg-emerald-600 border-emerald-600 text-white") : "bg-white border-steel-300 text-steel-400"}`}>
                      <Ic name={["clipboard", "cash", "box", "truck", "truck", "check"][i]} size={17} />
                    </span>
                    <div className={`font-display font-bold ${done ? "text-navy-950" : "text-steel-400"}`}>{t("st_" + s)}</div>
                    <div className="text-xs text-steel-500 font-semibold mt-0.5">{entry ? entry.date : "En attente"}</div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-8 border-t border-steel-200 pt-5 grid sm:grid-cols-2 gap-4 text-sm">
              <div><span className="font-bold text-steel-500 text-[11px] tracking-widest uppercase block mb-1">Livraison</span>{order.delivery.method}</div>
              <div><span className="font-bold text-steel-500 text-[11px] tracking-widest uppercase block mb-1">Paiement</span>{order.payment.method} — {order.payment.status}</div>
              <div><span className="font-bold text-steel-500 text-[11px] tracking-widest uppercase block mb-1">Articles</span>{order.items.map((i) => `${i.qty}× ${i.name.slice(0, 30)}…`).join(" · ")}</div>
              <div><span className="font-bold text-steel-500 text-[11px] tracking-widest uppercase block mb-1">Destinataire</span>{order.customer.name} — {order.customer.address}, {order.customer.city}</div>
            </div>
            <p className="flex items-center gap-2 text-xs text-steel-500 font-semibold mt-5"><Ic name="bell" size={14} className="text-brand-600" /> Vous recevrez une notification à chaque changement d'étape (email + WhatsApp).</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= FACTURE IMPRIMABLE ================= */
export function InvoicePage({ id }: { id: string }) {
  const { orders, fmt, nav, toast } = useApp();
  const [busy, setBusy] = useState(false);
  const order = orders.find((o) => o.id === id);
  if (!order) return <div className="max-w-3xl mx-auto px-4 py-24"><Empty icon="invoice" title="Facture introuvable" action={<button className="bg-brand-600 text-white px-5 py-2.5 font-display font-bold" onClick={() => nav("/compte")}>Mon compte</button>} /></div>;
  const num = invoiceNumber(order, orders);

  const onPDF = async () => {
    setBusy(true);
    try {
      await downloadInvoicePDF(order, num, fmt);
      toast(`Facture ${num}.pdf téléchargée.`);
    } catch {
      downloadInvoiceHTML(order, num, fmt);
      toast("PDF indisponible — facture HTML téléchargée.", "info");
    } finally {
      setBusy(false);
    }
  };
  const onPrint = () => {
    const ok = printInvoice(order, num, fmt);
    if (ok) toast("Fenêtre d'impression ouverte.", "info");
    else toast("Popup bloqué — facture HTML téléchargée : ouvrez-la puis Ctrl+P.", "info");
  };
  const onMail = () => {
    emailInvoice(order, num, fmt);
    toast("Votre messagerie s'ouvre avec la facture prête à envoyer.");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 no-print">
        <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 font-display font-bold text-sm text-navy-800 hover:text-brand-600"><Ic name="chevronLeft" size={15} /> Retour</button>
        <div className="flex flex-wrap gap-2">
          <button onClick={onPrint} className="inline-flex items-center gap-2 bg-navy-950 hover:bg-navy-800 text-white font-display font-bold text-sm px-5 py-2.5 transition-colors"><Ic name="printer" size={15} /> Imprimer</button>
          <button onClick={onPDF} disabled={busy} className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-display font-bold text-sm px-5 py-2.5 transition-colors">
            {busy ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Ic name="download" size={15} />} Télécharger PDF
          </button>
          <button onClick={onMail} className="inline-flex items-center gap-2 border border-navy-950 text-navy-950 hover:bg-navy-950 hover:text-white font-display font-bold text-sm px-5 py-2.5 transition-colors"><Ic name="mail" size={15} /> Envoyer par email</button>
        </div>
      </div>

      <div className="print-area bg-white border border-steel-200 shadow-card">
        <div className="bg-navy-950 px-8 py-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo size={44} />
          </div>
          <div className="text-right text-steel-300 text-xs leading-relaxed">
            <div className="font-display font-bold text-white text-2xl tracking-wide">FACTURE</div>
            <div className="font-mono text-brand-400 font-bold">{num}</div>
            <div>Commande : {order.number}</div>
            <div>Émise le : {order.date}</div>
          </div>
        </div>
        <div className="hazard-soft h-2" />
        <div className="grid sm:grid-cols-2 gap-6 px-8 py-7 text-sm">
          <div>
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-steel-400 mb-2">Émetteur</div>
            <p className="font-display font-bold text-navy-950">{COMPANY.name}</p>
            <p className="text-steel-600">{COMPANY.address}</p>
            <p className="text-steel-600">Tél / WhatsApp : {COMPANY.phone}</p>
            <p className="text-steel-600">{COMPANY.email}</p>
            <p className="text-steel-500 text-xs mt-2">{COMPANY.rccm}<br />{COMPANY.idNat}</p>
          </div>
          <div>
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-steel-400 mb-2">Facturé à</div>
            <p className="font-display font-bold text-navy-950">{order.customer.name}</p>
            <p className="text-steel-600">{order.customer.address}</p>
            <p className="text-steel-600">{order.customer.city}, {order.customer.country}</p>
            <p className="text-steel-600">{order.customer.email} · {order.customer.phone}</p>
            <div className="mt-3 text-xs"><span className="font-bold text-steel-500">Paiement :</span> {order.payment.method} — {order.payment.status}</div>
          </div>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="bg-navy-950 text-white text-left">
              <th className="px-8 py-3 font-display tracking-wide">Réf.</th>
              <th className="py-3 font-display tracking-wide">Désignation</th>
              <th className="py-3 font-display tracking-wide text-center">Qté</th>
              <th className="py-3 font-display tracking-wide text-right">PU</th>
              <th className="px-8 py-3 font-display tracking-wide text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.sku} className="border-b border-steel-100">
                <td className="px-8 py-3.5 font-mono text-xs text-steel-500">{i.sku}</td>
                <td className="py-3.5 font-semibold text-navy-900">{i.name}</td>
                <td className="py-3.5 text-center tabular-nums">{i.qty}</td>
                <td className="py-3.5 text-right tabular-nums">{fmt(i.price)}</td>
                <td className="px-8 py-3.5 text-right font-bold tabular-nums">{fmt(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <div className="px-4 sm:px-8 py-7 flex flex-col items-end gap-1.5 text-sm">
          <div className="w-full max-w-xs space-y-1.5">
            <div className="flex justify-between text-steel-600"><span>Sous-total HT</span><span className="tabular-nums">{fmt(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Remise {order.coupon && `(${order.coupon})`}</span><span className="tabular-nums">−{fmt(order.discount)}</span></div>}
            <div className="flex justify-between text-steel-600"><span>Livraison</span><span className="tabular-nums">{order.shipping === 0 ? "Offerte" : fmt(order.shipping)}</span></div>
            <div className="flex justify-between text-steel-600"><span>TVA 16%</span><span className="tabular-nums">{fmt(order.tax)}</span></div>
            <div className="flex justify-between bg-navy-950 text-white font-display font-bold text-lg px-4 py-3 mt-2"><span>TOTAL TTC</span><span className="tabular-nums">{fmt(order.total)}</span></div>
          </div>
        </div>
        <div className="border-t border-steel-200 px-8 py-5 text-[11px] text-steel-500 flex flex-wrap gap-x-8 gap-y-1">
          <span>Merci de votre confiance — {COMPANY.slogan}</span>
          <span>Facture générée électroniquement, valable sans signature.</span>
        </div>
      </div>
    </div>
  );
}
