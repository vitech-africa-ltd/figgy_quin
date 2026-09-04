/* ============================================================
   Facturation — génération PDF réelle (jsPDF), impression
   fenêtre dédiée, envoi par email (mailto).
   ============================================================ */
import { COMPANY, type Order } from "./data";

/* Nettoie les espaces insécables pour l'encodage PDF (WinAnsi) */
const clean = (s: string) => s.replace(/[\u202F\u00A0]/g, " ");
const money = (fmt: (n: number) => string, v: number) => clean(fmt(v));

/* ---------- 1. Téléchargement PDF réel ---------- */
export async function downloadInvoicePDF(order: Order, num: string, fmt: (n: number) => string) {
  const [{ jsPDF }, autoTableMod] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const autoTable = autoTableMod.default;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const NAVY: [number, number, number] = [6, 21, 43];
  const RED: [number, number, number] = [217, 0, 0];
  const STEEL: [number, number, number] = [110, 125, 146];

  /* Bandeau */
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, W, 42, "F");
  /* Liseré hazard rouge / navy */
  for (let i = 0; i < Math.ceil(W / 7); i++) {
    doc.setFillColor(...(i % 2 === 0 ? RED : NAVY));
    doc.rect(i * 7, 42, 7, 2.4, "F");
  }
  /* Logo hexagonal */
  doc.setDrawColor(...RED);
  doc.setLineWidth(1);
  doc.lines(
    [[-4, 6.93], [-8, 0], [-4, -6.93], [4, -6.93], [8, 0]],
    27, 21, [1, 1], "S", true
  );
  doc.setFillColor(...RED);
  doc.circle(21, 15.5, 1.1, "F");
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.setCharSpace(0.8);
  doc.text("FIGGY", 32, 20.5);
  doc.setCharSpace(0.35);
  doc.setFontSize(6.6);
  doc.setTextColor(154, 167, 185);
  doc.text("CHIMANUKA QUINCAILLERIE", 32, 26);
  doc.setCharSpace(0);
  /* Bloc FACTURE */
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(21);
  doc.text("FACTURE", W - 14, 17, { align: "right" });
  doc.setTextColor(255, 77, 77);
  doc.setFontSize(12);
  doc.text(num, W - 14, 25, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(154, 167, 185);
  doc.text(`Commande : ${order.number}`, W - 14, 31.5, { align: "right" });
  doc.text(`Emise le : ${order.date}`, W - 14, 36.5, { align: "right" });

  /* Parties */
  let y = 56;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...STEEL);
  doc.setCharSpace(0.5);
  doc.text("EMETTEUR", 14, y);
  doc.text("FACTURE A", 118, y);
  doc.setCharSpace(0);
  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text(COMPANY.name, 14, y);
  doc.text(clean(order.customer.name), 118, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(78, 92, 112);
  const left = [COMPANY.address, `Tel / WhatsApp : ${COMPANY.phone}`, COMPANY.email, `${COMPANY.rccm}  -  ${COMPANY.idNat}`];
  const right = [
    clean(order.customer.address),
    `${clean(order.customer.city)}, ${clean(order.customer.country)}`,
    `${clean(order.customer.email)}  -  ${clean(order.customer.phone)}`,
    `Paiement : ${clean(order.payment.method)} (${clean(order.payment.status)})`,
  ];
  left.forEach((l, i) => doc.text(clean(l), 14, y + 6 + i * 5));
  right.forEach((l, i) => doc.text(l, 118, y + 6 + i * 5));

  /* Tableau des articles */
  autoTable(doc, {
    startY: 88,
    margin: { left: 14, right: 14 },
    head: [["Ref.", "Designation", "Qte", "P.U.", "Total"]],
    body: order.items.map((i) => [
      i.sku,
      clean(i.name),
      String(i.qty),
      money(fmt, i.price),
      money(fmt, i.price * i.qty),
    ]),
    styles: { font: "helvetica", fontSize: 9, cellPadding: 3, textColor: [23, 32, 47] },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.5, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { cellWidth: 26, textColor: STEEL, fontSize: 7.5 },
      2: { halign: "center", cellWidth: 14 },
      3: { halign: "right", cellWidth: 28 },
      4: { halign: "right", cellWidth: 32, fontStyle: "bold" },
    },
  });

  /* Totaux */
  const endY = ((doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable?.finalY ?? 120) + 8;
  const bx = 114;
  const bw = W - 14 - bx;
  const rows: [string, string, boolean?][] = [
    ["Sous-total HT", money(fmt, order.subtotal)],
    ...(order.discount > 0 ? [[`Remise${order.coupon ? ` (${order.coupon})` : ""}`, "-" + money(fmt, order.discount)] as [string, string, boolean?]] : []),
    ["Livraison", order.shipping === 0 ? "Offerte" : money(fmt, order.shipping)],
    ["TVA 16%", money(fmt, order.tax)],
  ];
  doc.setFontSize(9);
  rows.forEach(([l, v], i) => {
    const ry = endY + i * 7;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(78, 92, 112);
    doc.text(l, bx + 4, ry + 4.5);
    doc.text(v, W - 18, ry + 4.5, { align: "right" });
    doc.setDrawColor(221, 227, 236);
    doc.line(bx, ry + 6.4, W - 14, ry + 6.4);
  });
  const ty = endY + rows.length * 7 + 2;
  doc.setFillColor(...NAVY);
  doc.rect(bx, ty, bw, 11, "F");
  doc.setFillColor(...RED);
  doc.rect(bx, ty, 2.2, 11, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("TOTAL TTC", bx + 6, ty + 7);
  doc.setTextColor(255, 107, 107);
  doc.text(money(fmt, order.total), W - 18, ty + 7, { align: "right" });

  /* Pied de page */
  doc.setDrawColor(221, 227, 236);
  doc.line(14, 276, W - 14, 276);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(...STEEL);
  doc.text(`Merci de votre confiance - ${COMPANY.slogan}`, 14, 282);
  doc.setFont("helvetica", "normal");
  doc.text("Facture generee electroniquement, valable sans signature.", W - 14, 282, { align: "right" });
  doc.setFontSize(7.5);
  doc.text(`${COMPANY.name}  -  ${COMPANY.address}  -  ${COMPANY.phone}`, W / 2, 288, { align: "center" });

  doc.save(`${num}.pdf`);
}

/* ---------- 2. Impression (fenêtre dédiée + repli HTML) ---------- */
function invoiceHTML(order: Order, num: string, fmt: (n: number) => string): string {
  const m = (v: number) => fmt(v);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${num} — ${COMPANY.name}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#17202f;background:#fff}
  .hd{background:#06152B;color:#fff;padding:26px 34px;display:flex;justify-content:space-between;align-items:center;gap:20px}
  .brand b{font-size:22px;letter-spacing:2px}.brand span{display:block;font-size:10px;letter-spacing:3px;color:#9aa7b9}
  .mark{display:inline-block;width:15px;height:15px;background:#D90000;margin-right:9px;transform:rotate(45deg) scale(.9)}
  .inv{text-align:right}.inv h1{font-size:26px;letter-spacing:4px}.inv .n{color:#ff6b6b;font-weight:bold;font-size:14px;font-family:monospace}
  .inv small{display:block;color:#9aa7b9;font-size:11px;margin-top:3px}
  .hz{height:9px;background:repeating-linear-gradient(-45deg,#D90000 0 12px,#06152B 12px 24px)}
  .parties{display:flex;gap:30px;padding:26px 34px;font-size:12.5px}
  .parties>div{flex:1}.lbl{font-size:9.5px;letter-spacing:2.5px;color:#6e7d92;font-weight:bold;text-transform:uppercase;margin-bottom:7px}
  .parties b{font-size:14px}
  table{width:calc(100% - 68px);margin:0 34px;border-collapse:collapse;font-size:12.5px}
  th{background:#06152B;color:#fff;text-align:left;padding:9px 12px;font-size:11px;letter-spacing:1px;text-transform:uppercase}
  td{padding:9px 12px;border-bottom:1px solid #dde3ec}tr:nth-child(even) td{background:#f5f7fa}
  .r{text-align:right}.c{text-align:center}.sku{font-family:monospace;font-size:10.5px;color:#6e7d92}
  .sum{margin:22px 34px 0 0;width:330px;margin-left:auto;font-size:13px}
  .sum div{display:flex;justify-content:space-between;padding:6px 12px;color:#4e5c70}
  .sum .tot{background:#06152B;color:#fff;font-weight:bold;font-size:16px;border-left:5px solid #D90000}
  .sum .tot span:last-child{color:#ff6b6b}
  .ft{margin:30px 34px 40px;border-top:1px solid #dde3ec;padding-top:14px;font-size:11px;color:#6e7d92;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}
</style></head><body>
<div class="hd">
  <div class="brand"><span class="mark"></span><b>FIGGY</b><span>CHIMANUKA &middot; QUINCAILLERIE</span></div>
  <div class="inv"><h1>FACTURE</h1><div class="n">${num}</div><small>Commande : ${order.number} &nbsp;&bull;&nbsp; &Eacute;mise le : ${order.date}</small></div>
</div>
<div class="hz"></div>
<div class="parties">
  <div><div class="lbl">&Eacute;metteur</div><b>${COMPANY.name}</b><br>${COMPANY.address}<br>T&eacute;l / WhatsApp : ${COMPANY.phone}<br>${COMPANY.email}<br><span style="color:#6e7d92">${COMPANY.rccm} &mdash; ${COMPANY.idNat}</span></div>
  <div><div class="lbl">Factur&eacute; &agrave;</div><b>${order.customer.name}</b><br>${order.customer.address}<br>${order.customer.city}, ${order.customer.country}<br>${order.customer.email} &mdash; ${order.customer.phone}<br><span style="color:#6e7d92">Paiement : ${order.payment.method} (${order.payment.status})</span></div>
</div>
<table>
  <thead><tr><th>R&eacute;f.</th><th>D&eacute;signation</th><th class="c">Qt&eacute;</th><th class="r">P.U.</th><th class="r">Total</th></tr></thead>
  <tbody>${order.items.map((i) => `<tr><td class="sku">${i.sku}</td><td>${i.name}</td><td class="c">${i.qty}</td><td class="r">${m(i.price)}</td><td class="r"><b>${m(i.price * i.qty)}</b></td></tr>`).join("")}</tbody>
</table>
<div class="sum">
  <div><span>Sous-total HT</span><span>${m(order.subtotal)}</span></div>
  ${order.discount > 0 ? `<div><span>Remise${order.coupon ? ` (${order.coupon})` : ""}</span><span>&minus;${m(order.discount)}</span></div>` : ""}
  <div><span>Livraison</span><span>${order.shipping === 0 ? "Offerte" : m(order.shipping)}</span></div>
  <div><span>TVA 16%</span><span>${m(order.tax)}</span></div>
  <div class="tot"><span>TOTAL TTC</span><span>${m(order.total)}</span></div>
</div>
<div class="ft">
  <span>Merci de votre confiance &mdash; ${COMPANY.slogan}</span>
  <span>Facture g&eacute;n&eacute;r&eacute;e &eacute;lectroniquement, valable sans signature. &nbsp; ${COMPANY.rccm}</span>
</div>
<script>window.addEventListener("load",function(){setTimeout(function(){window.print()},350)});</script>
</body></html>`;
}

/** Ouvre la facture dans une fenêtre dédiée et lance l'impression.
 *  Si le popup est bloqué → télécharge la facture en HTML. Renvoie false si repli. */
export function printInvoice(order: Order, num: string, fmt: (n: number) => string): boolean {
  const html = invoiceHTML(order, num, fmt);
  const w = window.open("", "_blank", "width=920,height=760");
  if (!w) {
    downloadInvoiceHTML(order, num, fmt);
    return false;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  return true;
}

export function downloadInvoiceHTML(order: Order, num: string, fmt: (n: number) => string) {
  const blob = new Blob([invoiceHTML(order, num, fmt)], { type: "text/html;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${num}.html`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- 3. Envoi par email ---------- */
export function emailInvoice(order: Order, num: string, fmt: (n: number) => string) {
  const lines = order.items.map((i) => `- ${i.qty} x ${i.name} : ${fmt(i.price * i.qty)}`).join("\n");
  const body =
    `Bonjour ${order.customer.name},\n\n` +
    `Veuillez trouver votre facture ${num} (commande ${order.number}) du ${order.date} :\n\n` +
    `${lines}\n\n` +
    `Sous-total : ${fmt(order.subtotal)}\n` +
    (order.discount > 0 ? `Remise : -${fmt(order.discount)}\n` : "") +
    `Livraison : ${order.shipping === 0 ? "Offerte" : fmt(order.shipping)}\n` +
    `TVA 16% : ${fmt(order.tax)}\n` +
    `TOTAL TTC : ${fmt(order.total)}\n\n` +
    `${COMPANY.name}\n${COMPANY.address}\nTel / WhatsApp : ${COMPANY.phone}\n${COMPANY.email}`;
  window.location.href =
    `mailto:${order.customer.email}?subject=${encodeURIComponent(`Facture ${num} - ${COMPANY.name}`)}&body=${encodeURIComponent(body)}`;
}
