/* ============================================================
   FIGGY CHIMANUKA QUINCAILLERIE — Couche de données & i18n
   Entités : produits, catégories, commandes, devis, coupons,
   clients, mouvements de stock, notifications, traductions.
   ============================================================ */

export const IMG = {
  hero: "/img/hero.jpg",
  brakes: "/img/brakes.jpg",
  oil: "/img/oil.jpg",
  helmet: "/img/helmet.jpg",
  tire: "/img/tire.jpg",
  drill: "/img/drill.jpg",
  spark: "/img/spark.jpg",
  construction: "/img/construction.jpg",
  battery: "/img/battery.jpg",
  shock: "/img/shock.jpg",
};

export const COMPANY = {
  name: "FIGGY CHIMANUKA QUINCAILLERIE",
  short: "FIGGY",
  slogan: "La qualité, la fiabilité, votre confiance.",
  phone: "+243 976 857 910",
  whatsapp: "243976857910",
  email: "Contact.figgychimanuka@gmail.com",
  address: "Lubumbashi, Kasavubu, Coin Kambove, RDC",
  hours: "Lun – Sam : 8h00 – 18h00",
  rccm: "RCCM CD/LUB/RCCM/24-B-01276",
  idNat: "ID.NAT 7-83-N45221X",
};

export const CURRENCIES: Record<string, { label: string; symbol: string; rate: number }> = {
  USD: { label: "Dollar US", symbol: "$", rate: 1 },
  CDF: { label: "Franc congolais", symbol: "FC", rate: 2850 },
  RWF: { label: "Franc rwandais", symbol: "FRw", rate: 1330 },
  EUR: { label: "Euro", symbol: "€", rate: 0.92 },
};

export const LANGS = [
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "kin", label: "Kinyarwanda", flag: "🇷🇼" },
  { code: "sw", label: "Kiswahili", flag: "🇨🇩" },
  { code: "ln", label: "Lingala", flag: "🇨🇩" },
];

/* ---------- Types ---------- */
export type Compat = { make: string; model: string; years: string };
export type Review = { author: string; rating: number; date: string; text: string };
export type Product = {
  sku: string;
  name: string;
  brand: string;
  category: string;
  price: number; // USD (devise de base)
  oldPrice?: number;
  cost: number;
  stock: number;
  reserved: number;
  minStock: number;
  warehouse: string;
  images: string[];
  bgImage?: string; // visuel de fond de la fiche produit (défini depuis la médiathèque admin)
  shortDesc: string;
  description: string;
  specs: [string, string][];
  compatibility?: Compat[];
  rating: number;
  reviews: Review[];
  isNew?: boolean;
  featured?: boolean;
  sold: number;
  archived?: boolean;
};
export type Category = { id: string; label: string; parent?: string; img: string };
export type CartItem = { sku: string; qty: number };
export type OrderStatus = "received" | "paid" | "preparing" | "shipped" | "delivering" | "delivered" | "cancelled";
export type OrderItem = { sku: string; name: string; price: number; qty: number };
export type Order = {
  id: string;
  number: string;
  date: string;
  customer: { name: string; email: string; phone: string; address: string; city: string; country: string };
  items: OrderItem[];
  delivery: { method: string; cost: number };
  payment: { method: string; status: string };
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  coupon?: string;
  note?: string;
  timeline: { status: OrderStatus; date: string }[];
};
export type Quote = {
  id: string;
  number: string;
  date: string;
  client: { name: string; company?: string; email: string; phone: string };
  items: { sku: string; name: string; qty: number; unitPrice: number }[];
  note: string;
  discount: number;
  status: "pending" | "sent" | "accepted" | "refused" | "converted";
  adminNote?: string;
};
export type Coupon = { code: string; type: "percent" | "fixed" | "freight"; value: number; active: boolean; expires: string };
export type Notif = { id: string; type: string; title: string; body: string; date: string; read: boolean };
export type StockMove = { id: string; date: string; sku: string; name: string; type: "entree" | "sortie" | "ajustement"; qty: number; warehouse: string; by: string };
export type User = { name: string; email: string; role: string; phone?: string };

/* ---------- Catégories hiérarchiques ---------- */
export const CATEGORIES: Category[] = [
  { id: "auto", label: "Automobile", img: IMG.brakes },
  { id: "auto-moteur", label: "Moteur", parent: "auto", img: IMG.spark },
  { id: "auto-freinage", label: "Freinage", parent: "auto", img: IMG.brakes },
  { id: "auto-suspension", label: "Suspension", parent: "auto", img: IMG.shock },
  { id: "auto-electricite", label: "Électricité", parent: "auto", img: IMG.battery },
  { id: "auto-huiles", label: "Huiles & Lubrifiants", parent: "auto", img: IMG.oil },
  { id: "auto-accessoires", label: "Accessoires", parent: "auto", img: IMG.construction },
  { id: "moto", label: "Moto", img: IMG.helmet },
  { id: "moto-moteur", label: "Moteur & Transmission", parent: "moto", img: IMG.spark },
  { id: "moto-pneus", label: "Pneus", parent: "moto", img: IMG.tire },
  { id: "moto-freins", label: "Freins", parent: "moto", img: IMG.brakes },
  { id: "moto-casques", label: "Casques", parent: "moto", img: IMG.helmet },
  { id: "moto-accessoires", label: "Accessoires", parent: "moto", img: IMG.construction },
  { id: "velo", label: "Vélo", img: IMG.tire },
  { id: "velo-pneus", label: "Pneus & Chambres", parent: "velo", img: IMG.tire },
  { id: "velo-freins", label: "Freins", parent: "velo", img: IMG.brakes },
  { id: "velo-chaines", label: "Chaînes & Pignons", parent: "velo", img: IMG.spark },
  { id: "velo-accessoires", label: "Accessoires", parent: "velo", img: IMG.drill },
  { id: "construction", label: "Construction", img: IMG.construction },
  { id: "cons-outils", label: "Outils", parent: "construction", img: IMG.drill },
  { id: "cons-equipements", label: "Équipements", parent: "construction", img: IMG.construction },
  { id: "cons-materiaux", label: "Matériaux", parent: "construction", img: IMG.construction },
  { id: "cons-protection", label: "Protection (EPI)", parent: "construction", img: IMG.helmet },
  { id: "cons-machines", label: "Machines", parent: "construction", img: IMG.drill },
];

const R1: Review[] = [
  { author: "Josué K.", rating: 5, date: "2026-01-18", text: "Pièce d'origine, livrée en 24h à Lubumbashi. Montage parfait sur ma Corolla." },
  { author: "Amina S.", rating: 4, date: "2026-01-05", text: "Très bonne qualité, prix correct par rapport aux boutiques du centre-ville." },
];
const R2: Review[] = [
  { author: "Héritier M.", rating: 5, date: "2025-12-22", text: "Service client au top via WhatsApp. Je recommande vivement FIGGY." },
];

const T = { make: "Toyota", model: "Corolla", years: "2008–2019" };
const HILUX = { make: "Toyota", model: "Hilux", years: "2012–2023" };
const CIVIC = { make: "Honda", model: "Civic", years: "2012–2021" };
const SUNNY = { make: "Nissan", model: "Sunny", years: "2011–2020" };
const L200 = { make: "Mitsubishi", model: "L200", years: "2010–2022" };
const LC = { make: "Toyota", model: "Land Cruiser", years: "2008–2021" };

/* ---------- Catalogue produits ---------- */
export const PRODUCTS: Product[] = [
  {
    sku: "AUT-FR-001", name: "Plaquettes de frein céramique Brembo P85020", brand: "Brembo", category: "auto-freinage",
    price: 48, oldPrice: 62, cost: 31, stock: 34, reserved: 4, minStock: 10, warehouse: "Dépôt Kasavubu",
    images: [IMG.brakes], shortDesc: "Plaquettes céramique haute performance, freinage progressif et faible poussière.",
    description: "Plaquettes de frein céramique Brembo de qualité première monte. Formulation céramique à faible teneur métallique pour un freinage progressif, silencieux et une usure réduite des disques. Idéales pour un usage urbain et routier intensif.",
    specs: [["Matériau", "Céramique low-metal"], ["Position", "Avant"], ["Épaisseur", "17,5 mm"], ["Capteur d'usure", "Intégré"], ["Garantie", "12 mois"]],
    compatibility: [T, CIVIC, SUNNY], rating: 4.8, reviews: R1, featured: true, sold: 214,
  },
  {
    sku: "AUT-FR-002", name: "Disques de frein ventilés (paire) Bosch BD1329", brand: "Bosch", category: "auto-freinage",
    price: 85, oldPrice: 110, cost: 58, stock: 18, reserved: 2, minStock: 8, warehouse: "Dépôt Kasavubu",
    images: [IMG.brakes], shortDesc: "Paire de disques ventilés haute résistance, équilibrage d'usine.",
    description: "Disques de frein ventilés Bosch usinés avec précision, traités anti-corrosion. Ventilation interne optimisée pour dissiper la chaleur lors des freinages répétés. Livrés par paire, prêts au montage.",
    specs: [["Diamètre", "282 mm"], ["Épaisseur", "24 mm"], ["Type", "Ventilé"], ["Traitement", "Anti-corrosion"], ["Vendus", "Par paire"]],
    compatibility: [T, HILUX, L200], rating: 4.7, reviews: R2, featured: true, sold: 156,
  },
  {
    sku: "AUT-SU-003", name: "Amortisseurs KYB Excel-G (paire avant)", brand: "KYB", category: "auto-suspension",
    price: 120, cost: 79, stock: 12, reserved: 0, minStock: 6, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.shock], shortDesc: "Amortisseurs bitubes gaz OES, tenue de route restaurée.",
    description: "Amortisseurs KYB Excel-G à gaz, qualité équipementier d'origine. Redonnent au véhicule sa tenue de route d'origine, parfaits pour les routes exigeantes du Katanga.",
    specs: [["Type", "Bitube gaz"], ["Position", "Avant"], ["Norme", "OES"], ["Garantie", "24 mois"]],
    compatibility: [T, SUNNY, CIVIC], rating: 4.9, reviews: R1, sold: 88,
  },
  {
    sku: "AUT-EL-004", name: "Batterie Varta Blue Dynamic 12V 70Ah", brand: "Varta", category: "auto-electricite",
    price: 135, oldPrice: 150, cost: 96, stock: 22, reserved: 1, minStock: 8, warehouse: "Dépôt Kasavubu",
    images: [IMG.battery], shortDesc: "Batterie sans entretien, démarrage puissant par tous les temps.",
    description: "Batterie Varta Blue Dynamic 12V 70Ah / 640A. Technologie PowerFrame pour une puissance de démarrage fiable et une longue durée de vie. Sans entretien, poignée de transport intégrée.",
    specs: [["Tension", "12 V"], ["Capacité", "70 Ah"], ["Courant démarrage", "640 A (EN)"], ["Polarité", "Droite"], ["Garantie", "18 mois"]],
    compatibility: [T, HILUX, LC], rating: 4.8, reviews: R2, featured: true, sold: 190,
  },
  {
    sku: "AUT-HU-005", name: "Huile moteur Total Quartz 9000 5W-40 — 5L", brand: "Total", category: "auto-huiles",
    price: 42, oldPrice: 55, cost: 28, stock: 56, reserved: 6, minStock: 20, warehouse: "Dépôt Kasavubu",
    images: [IMG.oil], shortDesc: "Huile 100% synthèse, protection moteur extrême, norme ACEA A3/B4.",
    description: "Huile moteur 100% synthèse Total Quartz 9000 5W-40. Protection maximale contre l'usure, excellente tenue à haute température, espacement des vidanges. Normes ACEA A3/B4, API SN.",
    specs: [["Viscosité", "5W-40"], ["Type", "100% synthèse"], ["Volume", "5 L"], ["Normes", "ACEA A3/B4 · API SN"]],
    rating: 4.9, reviews: R1, featured: true, sold: 421,
  },
  {
    sku: "AUT-MO-006", name: "Bougies d'allumage NGK Iridium IX (x4)", brand: "NGK", category: "auto-moteur",
    price: 36, cost: 22, stock: 40, reserved: 0, minStock: 16, warehouse: "Dépôt Kasavubu",
    images: [IMG.spark], shortDesc: "Électrode iridium 0,6 mm : démarrage instantané, combustion optimale.",
    description: "Jeu de 4 bougies NGK Iridium IX. Électrode centrale en iridium ultra-fine pour un allumage plus puissant, une consommation réduite et une durée de vie doublée.",
    specs: [["Électrode", "Iridium 0,6 mm"], ["Filetage", "14 mm"], ["Quantité", "4 bougies"], ["Durée de vie", "~96 000 km"]],
    compatibility: [T, CIVIC], rating: 4.7, reviews: R2, isNew: true, sold: 132,
  },
  {
    sku: "AUT-MO-007", name: "Kit d'embrayage complet Valeo 826317", brand: "Valeo", category: "auto-moteur",
    price: 180, cost: 121, stock: 7, reserved: 1, minStock: 4, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.brakes], shortDesc: "Mécanisme + disque + butée, qualité première monte.",
    description: "Kit d'embrayage Valeo complet : mécanisme, disque garni et butée hydraulique. Pédale souple, transmission progressive, durabilité renforcée pour usage intensif.",
    specs: [["Diamètre", "240 mm"], ["Composants", "Mécanisme, disque, butée"], ["Norme", "Première monte"]],
    compatibility: [T, L200], rating: 4.6, reviews: R1, sold: 64,
  },
  {
    sku: "AUT-MO-008", name: "Filtre à air moteur Bosch F026400287", brand: "Bosch", category: "auto-moteur",
    price: 18, cost: 9, stock: 74, reserved: 0, minStock: 25, warehouse: "Dépôt Kasavubu",
    images: [IMG.spark], shortDesc: "Filtration 99,9%, débit d'air optimisé pour le moteur.",
    description: "Filtre à air moteur Bosch avec média de filtration haute capacité. Protège le moteur des poussières abrasives, fréquentes sur pistes, et maintient le débit d'air optimal.",
    specs: [["Efficacité", "99,9 %"], ["Type", "Sec, plissé"], ["Entretien", "Remplacement 15 000 km"]],
    compatibility: [T, HILUX, SUNNY], rating: 4.5, reviews: R2, sold: 287,
  },
  {
    sku: "AUT-EL-009", name: "Alternateur Bosch 90A reconditionné certifié", brand: "Bosch", category: "auto-electricite",
    price: 210, cost: 138, stock: 9, reserved: 0, minStock: 4, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.battery], shortDesc: "90A testé au banc, garantie 12 mois, échange standard.",
    description: "Alternateur Bosch 90A reconditionné selon le standard échange-neuf : roulements, régulateur et bagues neufs, testé au banc de charge. Garantie 12 mois pièces et main d'œuvre.",
    specs: [["Intensité", "90 A"], ["Poulie", "Multicourroie 6PK"], ["Test", "Banc de charge"], ["Garantie", "12 mois"]],
    compatibility: [T, HILUX], rating: 4.6, reviews: R1, sold: 41,
  },
  {
    sku: "AUT-MO-010", name: "Kit de distribution complet Gates PowerGrip", brand: "Gates", category: "auto-moteur",
    price: 95, oldPrice: 118, cost: 61, stock: 15, reserved: 2, minStock: 6, warehouse: "Dépôt Kasavubu",
    images: [IMG.spark], shortDesc: "Courroie + galets + pompe à eau, kit complet moteur.",
    description: "Kit de distribution Gates PowerGrip comprenant courroie crantée, galets tendeurs et pompe à eau. Remplacement préventif recommandé tous les 90 000 km.",
    specs: [["Composants", "Courroie, 2 galets, pompe"], ["Intervalles", "90 000 km"], ["Norme", "OE"]],
    compatibility: [T, CIVIC, SUNNY], rating: 4.8, reviews: R2, isNew: true, sold: 97,
  },
  {
    sku: "MOT-CA-011", name: "Casque intégral LS2 FF353 Rapid — visière claire", brand: "LS2", category: "moto-casques",
    price: 89, oldPrice: 109, cost: 57, stock: 14, reserved: 1, minStock: 6, warehouse: "Dépôt Kasavubu",
    images: [IMG.helmet], shortDesc: "Coque HPTT, homologué ECE 22.05, ventilation multi-canaux.",
    description: "Casque intégral LS2 FF353 Rapid en HPTT (résine thermoplastique haute pression). Intérieur démontable et lavable, boucle micrométrique, visière traitée anti-rayures. Homologué ECE 22.05.",
    specs: [["Coque", "HPTT"], ["Norme", "ECE 22.05"], ["Jugulaire", "Boucle micrométrique"], ["Tailles", "M / L / XL"]],
    rating: 4.9, reviews: R1, featured: true, sold: 173,
  },
  {
    sku: "MOT-PN-012", name: "Pneu moto Michelin Pilot Street 110/70-17", brand: "Michelin", category: "moto-pneus",
    price: 52, cost: 34, stock: 26, reserved: 0, minStock: 10, warehouse: "Dépôt Kasavubu",
    images: [IMG.tire], shortDesc: "Gomme 100% silice, adhérence sur sol mouillé, longévité record.",
    description: "Pneu Michelin Pilot Street pour motos 125–250cc. Sculpture dérivée de la compétition, gomme 100% silice pour une adhérence maximale sur sol sec et mouillé.",
    specs: [["Dimension", "110/70-17 M/C 54H"], ["Type", "Tubeless"], ["Usage", "Route / urbain"]],
    rating: 4.8, reviews: R2, sold: 148,
  },
  {
    sku: "MOT-FR-013", name: "Plaquettes de frein moto EBC FA196 organiques", brand: "EBC", category: "moto-freins",
    price: 22, cost: 12, stock: 44, reserved: 0, minStock: 15, warehouse: "Dépôt Kasavubu",
    images: [IMG.brakes], shortDesc: "Mordant progressif, douceur en ville, sans plomb.",
    description: "Plaquettes organiques EBC pour scooters et motos légères. Freinage progressif et silencieux, préservation du disque, formulation écologique sans plomb.",
    specs: [["Matériau", "Organique"], ["Position", "Avant"], ["Homologation", "ECE R90"]],
    rating: 4.6, reviews: R1, sold: 205,
  },
  {
    sku: "MOT-MO-014", name: "Kit chaîne DID 428 + pignons JT Sprockets", brand: "DID", category: "moto-moteur",
    price: 45, oldPrice: 58, cost: 27, stock: 19, reserved: 0, minStock: 8, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.spark], shortDesc: "Chaîne renforcée 128 maillons + couronne + pignon de sortie de boîte.",
    description: "Kit transmission complet DID : chaîne renforcée 428 (128 maillons), couronne acier JT 43 dents et pignon de sortie de boîte 14 dents. Traitement anticorrosion pour climat humide.",
    specs: [["Chaîne", "428 · 128 maillons"], ["Couronne", "43 dents acier"], ["Pignon", "14 dents"]],
    rating: 4.7, reviews: R2, sold: 119,
  },
  {
    sku: "MOT-HU-015", name: "Huile moto Motul 5100 10W-40 Technosynthese — 1L", brand: "Motul", category: "auto-huiles",
    price: 16, cost: 9, stock: 61, reserved: 4, minStock: 24, warehouse: "Dépôt Kasavubu",
    images: [IMG.oil], shortDesc: "Technosynthese Ester, embrayage humide JASO MA2.",
    description: "Huile Motul 5100 10W-40 Technosynthese à base Ester. Changements de vitesse souples, protection de l'embrayage humide (JASO MA2), idéale motos et tricycles de livraison.",
    specs: [["Viscosité", "10W-40"], ["Base", "Technosynthese Ester"], ["Normes", "JASO MA2 · API SL"], ["Volume", "1 L"]],
    rating: 4.9, reviews: R1, featured: true, sold: 388,
  },
  {
    sku: "MOT-AC-016", name: "Gants moto cuir renforcés Knox — paumes gel", brand: "Knox", category: "moto-accessoires",
    price: 28, cost: 15, stock: 31, reserved: 0, minStock: 12, warehouse: "Dépôt Kasavubu",
    images: [IMG.helmet], shortDesc: "Cuir pleine fleur, coques de protection, serrage velcro.",
    description: "Gants moto en cuir pleine fleur avec coques de protection aux phalanges et renforts paumes en gel. Confortables pour un usage quotidien et longues distances.",
    specs: [["Matériau", "Cuir pleine fleur"], ["Protection", "Coques phalanges"], ["Tailles", "M / L / XL"]],
    rating: 4.5, reviews: R2, isNew: true, sold: 76,
  },
  {
    sku: "VEL-PN-017", name: "Pneu vélo Schwalbe Marathon Plus 26\" anti-crevaison", brand: "Schwalbe", category: "velo-pneus",
    price: 24, cost: 14, stock: 38, reserved: 0, minStock: 12, warehouse: "Dépôt Kasavubu",
    images: [IMG.tire], shortDesc: "Sous-couche SmartGuard 5 mm : le pneu increvable de référence.",
    description: "Le Schwalbe Marathon Plus est la référence anti-crevaison : sous-couche SmartGuard de 5 mm qui arrête clous, épines et morceaux de verre. Parfait pour les vélos-taxi et la livraison.",
    specs: [["Dimension", "26 × 1.75 (47-559)"], ["Protection", "SmartGuard 5 mm"], ["Tringle", "Rigide"]],
    rating: 4.8, reviews: R1, featured: true, sold: 164,
  },
  {
    sku: "VEL-FR-018", name: "Kit freins V-Brake Shimano Altus + patins", brand: "Shimano", category: "velo-freins",
    price: 19, cost: 10, stock: 27, reserved: 0, minStock: 10, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.brakes], shortDesc: "Étriers + leviers + câbles + patins, kit complet.",
    description: "Kit freinage Shimano Altus complet : paire d'étriers V-Brake, leviers 3 doigts, câbles, gaines et patins de rechange. Puissance et modulation fiables.",
    specs: [["Type", "V-Brake"], ["Contenu", "Étriers, leviers, câbles, patins"], ["Compatibilité", "26\" / 28\""]],
    rating: 4.6, reviews: R2, sold: 141,
  },
  {
    sku: "VEL-CH-019", name: "Chaîne vélo Shimano HG-53 9 vitesses", brand: "Shimano", category: "velo-chaines",
    price: 14, cost: 7, stock: 52, reserved: 2, minStock: 18, warehouse: "Dépôt Kasavubu",
    images: [IMG.spark], shortDesc: "116 maillons, traitement anti-corrosion, attache rapide incluse.",
    description: "Chaîne Shimano CN-HG53 pour transmissions 9 vitesses. Maillons traités zinc-alloy contre la corrosion, attache rapide fournie.",
    specs: [["Vitesses", "9"], ["Maillons", "116"], ["Attache rapide", "Incluse"]],
    rating: 4.7, reviews: R1, sold: 209,
  },
  {
    sku: "VEL-AC-020", name: "Pompe à pied haute pression avec manomètre", brand: "Zefal", category: "velo-accessoires",
    price: 21, cost: 11, stock: 4, reserved: 0, minStock: 8, warehouse: "Dépôt Kasavubu",
    images: [IMG.drill], shortDesc: "Jusqu'à 12 bars, manomètre précis, embout universel.",
    description: "Pompe à pied Zefal avec manomètre intégré et embout réversible Presta/Schrader. Corps acier, poignée ergonomique, pression max 12 bars.",
    specs: [["Pression max", "12 bars"], ["Manomètre", "Intégré"], ["Embout", "Presta / Schrader"]],
    rating: 4.4, reviews: R2, sold: 93,
  },
  {
    sku: "VEL-PN-021", name: "Chambre à air renforcée 26\" valve Schrader (x2)", brand: "CST", category: "velo-pneus",
    price: 6, cost: 2, stock: 90, reserved: 0, minStock: 30, warehouse: "Dépôt Kasavubu",
    images: [IMG.tire], shortDesc: "Lot de 2 chambres renforcées 0,9 mm, valve Schrader 35 mm.",
    description: "Lot de 2 chambres à air CST renforcées (épaisseur 0,9 mm) pour roues 26 pouces. Contrôle qualité individuel, vulcanisation uniforme.",
    specs: [["Dimension", "26 × 1.75/2.125"], ["Épaisseur", "0,9 mm"], ["Valve", "Schrader 35 mm"]],
    rating: 4.3, reviews: R1, sold: 342,
  },
  {
    sku: "CON-OU-022", name: "Perceuse à percussion Bosch GSB 16 RE — 750W", brand: "Bosch", category: "cons-outils",
    price: 98, oldPrice: 125, cost: 63, stock: 16, reserved: 1, minStock: 6, warehouse: "Dépôt Kasavubu",
    images: [IMG.drill], shortDesc: "750W, mandrin 13mm, percussion débrayable, coffret inclus.",
    description: "Perceuse à percussion Bosch GSB 16 RE de 750 W. Mandrin autoserrant 13 mm, molette de présélection, réversible, livrée en coffret avec poignée supplémentaire et butée de profondeur.",
    specs: [["Puissance", "750 W"], ["Mandrin", "13 mm autoserrant"], ["Cadence", "0 – 47 600 cps/min"], ["Garantie", "24 mois"]],
    rating: 4.9, reviews: R1, featured: true, sold: 127,
  },
  {
    sku: "CON-OU-023", name: "Meuleuse d'angle Makita GA4530 — 115 mm / 720W", brand: "Makita", category: "cons-outils",
    price: 75, oldPrice: 95, cost: 48, stock: 21, reserved: 0, minStock: 8, warehouse: "Dépôt Kasavubu",
    images: [IMG.drill], shortDesc: "Compacte 720W, carter renforcé, interrupteur latéral.",
    description: "Meuleuse Makita GA4530 compacte et légère : 720 W, disque 115 mm, carter de protection renforcé orientable et poignée latérale 2 positions.",
    specs: [["Puissance", "720 W"], ["Disque", "115 mm"], ["Vitesse", "11 000 tr/min"], ["Garantie", "24 mois"]],
    rating: 4.8, reviews: R2, isNew: true, sold: 104,
  },
  {
    sku: "CON-PR-024", name: "Kit EPI chantier complet — casque, gilet, gants, lunettes", brand: "3M", category: "cons-protection",
    price: 35, cost: 19, stock: 47, reserved: 5, minStock: 15, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.construction], shortDesc: "Pack sécurité normé CE : casque à jugulaire, gilet classe 2, gants, lunettes.",
    description: "Pack de protection individuelle complet et normé CE : casque de chantier avec jugulaire, gilet haute visibilité classe 2, gants enduits nitrile et lunettes anti-projections.",
    specs: [["Normes", "CE EN 397 / EN 170"], ["Casque", "Jugulaire 4 points"], ["Gilet", "Classe 2"], ["Taille", "Unique ajustable"]],
    rating: 4.7, reviews: R1, featured: true, sold: 231,
  },
  {
    sku: "CON-EQ-025", name: "Brouette de chantier renforcée 90L — roue gonflable", brand: "Haemmerlin", category: "cons-equipements",
    price: 48, cost: 28, stock: 13, reserved: 0, minStock: 5, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.construction], shortDesc: "Caisse galvanisée 90L, châssis tube Ø32, roue gonflable 400mm.",
    description: "Brouette Haemmerlin de chantier : caisse galvanisée 90 litres, châssis tube acier Ø32 mm peint, roue gonflable 400 mm sur jante métal. Charge utile 150 kg.",
    specs: [["Volume", "90 L"], ["Charge utile", "150 kg"], ["Roue", "Gonflable 400 mm"]],
    rating: 4.5, reviews: R2, sold: 58,
  },
  {
    sku: "CON-OU-026", name: "Niveau laser Bosch GLL 2-15 — lignes croisées", brand: "Bosch", category: "cons-outils",
    price: 145, cost: 94, stock: 8, reserved: 0, minStock: 4, warehouse: "Dépôt Kasavubu",
    images: [IMG.drill], shortDesc: "Portée 15 m, auto-nivelant, précision ±0,3 mm/m.",
    description: "Niveau laser Bosch GLL 2-15 à lignes croisées. Auto-nivelant (±4°), portée 15 m, précision ±0,3 mm/m. Livré avec support multifonction et piles.",
    specs: [["Portée", "15 m"], ["Précision", "±0,3 mm/m"], ["Auto-nivelant", "±4°"], ["Garantie", "24 mois"]],
    rating: 4.8, reviews: R1, isNew: true, sold: 39,
  },
  {
    sku: "CON-AC-027", name: "Caisse à outils Stanley FatMax 24\" — 2 tiroirs", brand: "Stanley", category: "cons-equipements",
    price: 55, oldPrice: 68, cost: 34, stock: 24, reserved: 0, minStock: 8, warehouse: "Dépôt Kasavubu",
    images: [IMG.construction], shortDesc: "Polypropylène haute résistance, 2 tiroirs, loquets métal.",
    description: "Caisse à outils Stanley FatMax 24 pouces en polypropylène haute résistance : 2 tiroirs coulissants, plateau amovible, loquets métalliques inoxydables.",
    specs: [["Longueur", "24\" (61 cm)"], ["Charge max", "25 kg"], ["Matériau", "PP haute résistance"]],
    rating: 4.6, reviews: R2, sold: 87,
  },
  {
    sku: "CON-MA-028", name: "Groupe électrogène Firman 3 kVA — démarrage électrique", brand: "Firman", category: "cons-machines",
    price: 390, cost: 262, stock: 6, reserved: 1, minStock: 3, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.drill], shortDesc: "3 kVA essence, AVR, démarrage électrique + lanceur, 15h d'autonomie.",
    description: "Groupe électrogène Firman 3 kVA avec régulation AVR, démarrage électrique et lanceur manuel de secours. Réservoir 15 L pour environ 15 heures d'autonomie à 50% de charge.",
    specs: [["Puissance", "3 kVA / 2,4 kW"], ["Carburant", "Essence"], ["Autonomie", "~15 h (50%)"], ["Démarrage", "Électrique + lanceur"]],
    rating: 4.7, reviews: R1, featured: true, sold: 33,
  },
  {
    sku: "CON-MA-029", name: "Ciment gris CILU 50 kg — CPJ 42,5 (le sac)", brand: "CILU", category: "cons-materiaux",
    price: 12, cost: 8, stock: 240, reserved: 20, minStock: 80, warehouse: "Entrepôt Centre-Ville",
    images: [IMG.construction], shortDesc: "Ciment composite CPJ 42,5, sac de 50 kg, livraison par palette possible.",
    description: "Ciment gris CILU CPJ 42,5 en sac de 50 kg. Idéal maçonnerie, béton armé et chapes. Livraison par palette (40 sacs) sur devis pour chantiers.",
    specs: [["Classe", "CPJ 42,5"], ["Poids", "50 kg"], ["Conditionnement", "Palette de 40 sacs"]],
    rating: 4.4, reviews: R2, sold: 1150,
  },
  {
    sku: "CON-AC-030", name: "Dégrippant multi-usages WD-40 — 400 ml", brand: "WD-40", category: "auto-accessoires",
    price: 8, cost: 4, stock: 120, reserved: 0, minStock: 40, warehouse: "Dépôt Kasavubu",
    images: [IMG.oil], shortDesc: "Dégrippe, protège, chasse l'humidité, lubrifie — le classique absolu.",
    description: "Le produit multifonction WD-40 : dégrippe les mécanismes rouillés, chasse l'humidité des circuits électriques, protège les métaux contre la corrosion et lubrifie.",
    specs: [["Volume", "400 ml"], ["Usages", "5-en-1"], ["Pulvérisation", "360°"]],
    rating: 4.9, reviews: R1, sold: 512,
  },
];

/* ---------- Semences métier ---------- */
export const SEED_ORDERS: Order[] = [
  {
    id: "o1", number: "FIG-2026-000001", date: "2026-02-02",
    customer: { name: "Patrick Mwamba", email: "client@figgy.cd", phone: "+243 999 123 456", address: "12, av. des Usines", city: "Lubumbashi", country: "RDC" },
    items: [
      { sku: "AUT-HU-005", name: "Huile moteur Total Quartz 9000 5W-40 — 5L", price: 42, qty: 2 },
      { sku: "AUT-MO-008", name: "Filtre à air moteur Bosch F026400287", price: 18, qty: 1 },
      { sku: "CON-AC-030", name: "Dégrippant multi-usages WD-40 — 400 ml", price: 8, qty: 3 },
    ],
    delivery: { method: "Retrait au dépôt — Kasavubu", cost: 0 },
    payment: { method: "M-Pesa", status: "Payé" },
    subtotal: 126, discount: 12.6, tax: 18.1, shipping: 0, total: 131.5,
    status: "delivered", coupon: "WELCOME10",
    timeline: [
      { status: "received", date: "2026-02-02 09:14" }, { status: "paid", date: "2026-02-02 09:22" },
      { status: "preparing", date: "2026-02-02 10:05" }, { status: "shipped", date: "2026-02-03 08:30" },
      { status: "delivering", date: "2026-02-03 14:10" }, { status: "delivered", date: "2026-02-03 16:42" },
    ],
  },
  {
    id: "o2", number: "FIG-2026-000002", date: "2026-02-08",
    customer: { name: "Patrick Mwamba", email: "client@figgy.cd", phone: "+243 999 123 456", address: "12, av. des Usines", city: "Lubumbashi", country: "RDC" },
    items: [{ sku: "AUT-FR-001", name: "Plaquettes de frein céramique Brembo P85020", price: 48, qty: 1 }, { sku: "AUT-FR-002", name: "Disques de frein ventilés (paire) Bosch BD1329", price: 85, qty: 1 }],
    delivery: { method: "Livraison à domicile — Lubumbashi", cost: 5 },
    payment: { method: "Orange Money", status: "Payé" },
    subtotal: 133, discount: 0, tax: 21.3, shipping: 5, total: 159.3,
    status: "delivering",
    timeline: [
      { status: "received", date: "2026-02-08 11:40" }, { status: "paid", date: "2026-02-08 11:51" },
      { status: "preparing", date: "2026-02-08 13:20" }, { status: "shipped", date: "2026-02-09 09:00" },
      { status: "delivering", date: "2026-02-09 15:30" },
    ],
  },
  {
    id: "o3", number: "FIG-2026-000003", date: "2026-02-11",
    customer: { name: "Grace Kabongo", email: "grace.k@gmail.com", phone: "+243 812 555 210", address: "Q. Golf, av. Kilela Balanda 45", city: "Lubumbashi", country: "RDC" },
    items: [{ sku: "CON-OU-022", name: "Perceuse à percussion Bosch GSB 16 RE — 750W", price: 98, qty: 1 }],
    delivery: { method: "Retrait au dépôt — Kasavubu", cost: 0 },
    payment: { method: "Paiement à la livraison", status: "En attente" },
    subtotal: 98, discount: 0, tax: 15.7, shipping: 0, total: 113.7,
    status: "preparing",
    timeline: [{ status: "received", date: "2026-02-11 16:02" }, { status: "preparing", date: "2026-02-12 09:15" }],
  },
  {
    id: "o4", number: "FIG-2026-000004", date: "2026-02-12",
    customer: { name: "Didier Ilunga", email: "d.ilunga@btp-katanga.cd", phone: "+243 997 004 118", address: "Base vie chantier, RN1 km 12", city: "Kolwezi", country: "RDC" },
    items: [
      { sku: "CON-PR-024", name: "Kit EPI chantier complet — casque, gilet, gants, lunettes", price: 35, qty: 12 },
      { sku: "CON-EQ-025", name: "Brouette de chantier renforcée 90L — roue gonflable", price: 48, qty: 6 },
    ],
    delivery: { method: "Livraison régionale — Katanga", cost: 12 },
    payment: { method: "Virement bancaire", status: "En attente" },
    subtotal: 708, discount: 35.4, tax: 107.6, shipping: 12, total: 792.2,
    status: "received", coupon: "BTP5",
    timeline: [{ status: "received", date: "2026-02-12 08:47" }],
  },
  {
    id: "o5", number: "FIG-2026-000005", date: "2026-01-28",
    customer: { name: "Sarah Mutombo", email: "sarah.m@outlook.com", phone: "+243 899 320 741", address: "3, av. Mzee L.D. Kabila", city: "Likasi", country: "RDC" },
    items: [{ sku: "MOT-CA-011", name: "Casque intégral LS2 FF353 Rapid — visière claire", price: 89, qty: 1 }, { sku: "MOT-AC-016", name: "Gants moto cuir renforcés Knox — paumes gel", price: 28, qty: 1 }],
    delivery: { method: "Livraison régionale — Katanga", cost: 12 },
    payment: { method: "Airtel Money", status: "Payé" },
    subtotal: 117, discount: 0, tax: 18.7, shipping: 12, total: 147.7,
    status: "shipped",
    timeline: [
      { status: "received", date: "2026-01-28 10:11" }, { status: "paid", date: "2026-01-28 10:30" },
      { status: "preparing", date: "2026-01-28 14:02" }, { status: "shipped", date: "2026-01-29 09:45" },
    ],
  },
  {
    id: "o6", number: "FIG-2026-000006", date: "2026-02-13",
    customer: { name: "Patrick Mwamba", email: "client@figgy.cd", phone: "+243 999 123 456", address: "12, av. des Usines", city: "Lubumbashi", country: "RDC" },
    items: [{ sku: "MOT-HU-015", name: "Huile moto Motul 5100 10W-40 Technosynthese — 1L", price: 16, qty: 4 }],
    delivery: { method: "Retrait au dépôt — Kasavubu", cost: 0 },
    payment: { method: "M-Pesa", status: "Payé" },
    subtotal: 64, discount: 0, tax: 10.2, shipping: 0, total: 74.2,
    status: "paid",
    timeline: [{ status: "received", date: "2026-02-13 07:58" }, { status: "paid", date: "2026-02-13 08:12" }],
  },
];

export const SEED_QUOTES: Quote[] = [
  {
    id: "q1", number: "QT-FIGGY-2026-0001", date: "2026-02-10",
    client: { name: "Didier Ilunga", company: "BTP Katanga SARL", email: "d.ilunga@btp-katanga.cd", phone: "+243 997 004 118" },
    items: [
      { sku: "CON-PR-024", name: "Kit EPI chantier complet — casque, gilet, gants, lunettes", qty: 40, unitPrice: 32 },
      { sku: "CON-MA-029", name: "Ciment gris CILU 50 kg — CPJ 42,5 (le sac)", qty: 200, unitPrice: 11.2 },
      { sku: "CON-EQ-025", name: "Brouette de chantier renforcée 90L — roue gonflable", qty: 15, unitPrice: 45 },
    ],
    note: "Chantier RN39 — livraison souhaitée avant fin février. Facturation à l'entreprise.",
    discount: 5, status: "sent", adminNote: "Remise volume 5% appliquée, livraison incluse si commande avant le 20/02.",
  },
  {
    id: "q2", number: "QT-FIGGY-2026-0002", date: "2026-02-12",
    client: { name: "Éric Nsimba", company: "Garage Nsimba & Fils", email: "garage.nsimba@gmail.com", phone: "+243 815 774 002" },
    items: [
      { sku: "AUT-FR-002", name: "Disques de frein ventilés (paire) Bosch BD1329", qty: 10, unitPrice: 85 },
      { sku: "AUT-FR-001", name: "Plaquettes de frein céramique Brembo P85020", qty: 20, unitPrice: 48 },
    ],
    note: "Approvisionnement mensuel pour notre atelier. Prix revendeur possibles ?",
    discount: 0, status: "pending",
  },
];

export const SEED_COUPONS: Coupon[] = [
  { code: "WELCOME10", type: "percent", value: 10, active: true, expires: "2026-12-31" },
  { code: "FLASH15", type: "percent", value: 15, active: true, expires: "2026-02-28" },
  { code: "LIVGRATUIT", type: "freight", value: 0, active: true, expires: "2026-06-30" },
  { code: "BTP5", type: "fixed", value: 35, active: true, expires: "2026-03-31" },
];

export const SEED_NOTIFS: Notif[] = [
  { id: "n1", type: "commande", title: "Nouvelle commande FIG-2026-000006", body: "Patrick Mwamba — 4 × Motul 5100 10W-40 (M-Pesa confirmé).", date: "2026-02-13 08:12", read: false },
  { id: "n2", type: "stock", title: "Stock faible : Pompe à pied Zefal", body: "4 unités restantes au Dépôt Kasavubu (seuil : 8).", date: "2026-02-13 07:40", read: false },
  { id: "n3", type: "devis", title: "Nouvelle demande de devis QT-FIGGY-2026-0002", body: "Garage Nsimba & Fils — disques et plaquettes en volume.", date: "2026-02-12 15:03", read: false },
  { id: "n4", type: "client", title: "Nouveau client inscrit", body: "Sarah Mutombo (Likasi) a créé un compte.", date: "2026-02-12 11:20", read: true },
  { id: "n5", type: "commande", title: "Commande FIG-2026-000005 expédiée", body: "Colis remis au transporteur pour Likasi.", date: "2026-01-29 09:45", read: true },
  { id: "n6", type: "paiement", title: "Paiement confirmé FIG-2026-000002", body: "Orange Money — 159,30 $ reçus.", date: "2026-02-08 11:51", read: true },
];

export const SEED_MOVES: StockMove[] = [
  { id: "m1", date: "2026-02-13 08:20", sku: "MOT-HU-015", name: "Huile moto Motul 5100 10W-40", type: "sortie", qty: -4, warehouse: "Dépôt Kasavubu", by: "Système (FIG-2026-000006)" },
  { id: "m2", date: "2026-02-12 10:00", sku: "CON-PR-024", name: "Kit EPI chantier complet", type: "sortie", qty: -5, warehouse: "Entrepôt Centre-Ville", by: "Réservation commande o4" },
  { id: "m3", date: "2026-02-10 09:30", sku: "AUT-HU-005", name: "Total Quartz 9000 5W-40 5L", type: "entree", qty: 48, warehouse: "Dépôt Kasavubu", by: "Réception fournisseur TOTAL" },
  { id: "m4", date: "2026-02-09 14:12", sku: "VEL-AC-020", name: "Pompe à pied Zefal", type: "sortie", qty: -3, warehouse: "Dépôt Kasavubu", by: "Vente comptoir" },
  { id: "m5", date: "2026-02-07 11:00", sku: "AUT-FR-002", name: "Disques ventilés Bosch BD1329", type: "ajustement", qty: -2, warehouse: "Dépôt Kasavubu", by: "Inventaire — casse manutention" },
  { id: "m6", date: "2026-02-05 08:45", sku: "CON-MA-029", name: "Ciment gris CILU 50 kg", type: "entree", qty: 200, warehouse: "Entrepôt Centre-Ville", by: "Réception CILU" },
];

export const SEED_CUSTOMERS = [
  { name: "Patrick Mwamba", email: "client@figgy.cd", phone: "+243 999 123 456", city: "Lubumbashi", orders: 3, spent: 365.0, since: "2025-11-04" },
  { name: "Grace Kabongo", email: "grace.k@gmail.com", phone: "+243 812 555 210", city: "Lubumbashi", orders: 1, spent: 113.7, since: "2026-02-11" },
  { name: "Didier Ilunga", email: "d.ilunga@btp-katanga.cd", phone: "+243 997 004 118", city: "Kolwezi", orders: 1, spent: 792.2, since: "2026-02-12" },
  { name: "Sarah Mutombo", email: "sarah.m@outlook.com", phone: "+243 899 320 741", city: "Likasi", orders: 1, spent: 147.7, since: "2026-01-28" },
  { name: "Éric Nsimba", email: "garage.nsimba@gmail.com", phone: "+243 815 774 002", city: "Lubumbashi", orders: 0, spent: 0, since: "2026-02-12" },
];

export const EMPLOYEES = [
  { name: "Figgy Chimanuka", email: "admin@figgy.cd", role: "Super Administrateur", active: true },
  { name: "Nadine Kabemba", email: "n.kabemba@figgy.cd", role: "Gestionnaire de stock", active: true },
  { name: "Jean-Paul Mwansa", email: "jp.mwansa@figgy.cd", role: "Gestionnaire des commandes", active: true },
  { name: "Clarisse Tshimanga", email: "c.tshimanga@figgy.cd", role: "Comptable", active: true },
  { name: "Blaise Kasongo", email: "b.kasongo@figgy.cd", role: "Employé", active: false },
];

export const ROLES: { role: string; scope: string; perms: string[] }[] = [
  { role: "Super Administrateur", scope: "Accès complet à la plateforme", perms: ["Produits", "Commandes", "Stock", "Factures", "Devis", "Clients", "Promotions", "Employés", "Paramètres", "Analytics"] },
  { role: "Administrateur", scope: "Gestion globale selon permissions", perms: ["Produits", "Commandes", "Stock", "Factures", "Devis", "Clients", "Promotions"] },
  { role: "Gestionnaire de stock", scope: "Inventaire uniquement", perms: ["Produits (lecture)", "Stock", "Mouvements", "Alertes"] },
  { role: "Gestionnaire des commandes", scope: "Commandes et clients", perms: ["Commandes", "Livraisons", "Clients", "Devis"] },
  { role: "Comptable", scope: "Finances et rapports", perms: ["Factures", "Paiements", "Rapports", "Export"] },
  { role: "Employé", scope: "Accès limité caisse/catalogue", perms: ["Catalogue (lecture)", "Panier", "Vente comptoir"] },
  { role: "Client", scope: "Espace personnel", perms: ["Commandes", "Factures", "Favoris", "Devis", "Profil"] },
];

/* ---------- Données analytiques ---------- */
export const MONTHLY_REVENUE = [
  { m: "Août", v: 8420 }, { m: "Sept", v: 9180 }, { m: "Oct", v: 10350 },
  { m: "Nov", v: 11890 }, { m: "Déc", v: 14260 }, { m: "Jan", v: 12480 }, { m: "Fév", v: 9840 },
];
export const DAILY_SALES = [
  { d: "31/01", v: 512 }, { d: "01/02", v: 340 }, { d: "02/02", v: 618 }, { d: "03/02", v: 275 },
  { d: "04/02", v: 890 }, { d: "05/02", v: 431 }, { d: "06/02", v: 1120 }, { d: "07/02", v: 655 },
  { d: "08/02", v: 159 }, { d: "09/02", v: 742 }, { d: "10/02", v: 980 }, { d: "11/02", v: 113.7 },
  { d: "12/02", v: 792.2 }, { d: "13/02", v: 74.2 },
];

/* ============================================================
   i18n — 5 langues. FR & EN complets ; KIN / SW / LN couvrent
   l'interface publique. Toute clé absente retombe sur le FR.
   ============================================================ */
export const I18N: Record<string, Record<string, string>> = {
  fr: {
    home: "Accueil", shop: "Boutique", categories: "Catégories", promos: "Promotions", newArrivals: "Nouveautés",
    quote: "Demande de devis", about: "À propos", contact: "Contact", searchPh: "Rechercher une pièce, une marque, « Toyota Corolla 2015 »…",
    favorites: "Favoris", cart: "Panier", login: "Connexion", account: "Mon compte", logout: "Déconnexion", admin: "Administration",
    heroKicker: "Pièces auto · moto · vélo — outillage & construction",
    heroTitle1: "Votre partenaire de confiance pour les pièces et matériels",
    heroTitle2: "professionnels.",
    heroSub: "Stock réel, pièces d'origine garanties, livraison à Lubumbashi et dans tout le Katanga. Devis B2B sous 24 h.",
    ctaProducts: "Voir les produits", ctaQuote: "Demander un devis", ctaContact: "Nous contacter",
    statProducts: "Références en stock", statBrands: "Marques officielles", statClients: "Clients satisfaits", statYears: "Ans d'expérience",
    searchTitle: "Recherche intelligente", compatHint: "Essayez :",
    flashSale: "Vente flash", endsIn: "Se termine dans", featured: "Produits vedettes", viewAll: "Tout voir",
    categoriesTitle: "Univers produits", categoriesSub: "Quatre pôles d'expertise, un seul interlocuteur.",
    whyTitle: "Pourquoi FIGGY ?", b2bTitle: "Entreprises & chantiers : obtenez un devis en 24 h",
    b2bSub: "Volumes, prix dégressifs, facturation entreprise et livraison sur chantier dans tout le Katanga.",
    testimonials: "Ils nous font confiance", addToCart: "Ajouter au panier", buyNow: "Acheter maintenant",
    inStock: "En stock", lowStock: "Stock limité", outOfStock: "Rupture de stock",
    filters: "Filtres", price: "Prix", brand: "Marque", availability: "Disponibilité", sort: "Trier",
    results: "résultats", noResults: "Aucun produit ne correspond à votre recherche.", clearFilters: "Réinitialiser les filtres",
    yourCart: "Votre panier", subtotal: "Sous-total", discount: "Réduction", delivery: "Livraison", tax: "TVA (16%)", total: "Total",
    promoCode: "Code promo", apply: "Appliquer", continueShopping: "Continuer mes achats", checkout: "Passer la commande",
    emptyCart: "Votre panier est vide", free: "Gratuit", step: "Étape",
    st_received: "Commande reçue", st_paid: "Paiement confirmé", st_preparing: "En préparation", st_shipped: "Expédiée",
    st_delivering: "En livraison", st_delivered: "Livrée", st_cancelled: "Annulée",
    st_pending: "En attente", st_sent: "Devis envoyé", st_accepted: "Accepté", st_refused: "Refusé", st_converted: "Converti en commande",
    footerTag: "La qualité, la fiabilité, votre confiance. Distribution de pièces et matériels professionnels depuis Lubumbashi.",
    newsletter: "Recevez nos offres & nouveautés", subscribe: "S'abonner", emailPh: "Votre adresse email",
    rights: "Tous droits réservés", myAccount: "Espace client", trackOrder: "Suivre ma commande",
    qty: "Quantité", addedCart: "Ajouté au panier", removedCart: "Retiré du panier", addedFav: "Ajouté aux favoris",
    orderPlaced: "Commande confirmée !", orderThanks: "Merci pour votre confiance. Vous recevrez une confirmation par email et WhatsApp.",
    downloadInvoice: "Télécharger la facture (PDF)", print: "Imprimer", back: "Retour", next: "Continuer",
  },
  en: {
    home: "Home", shop: "Shop", categories: "Categories", promos: "Deals", newArrivals: "New arrivals",
    quote: "Request a quote", about: "About", contact: "Contact", searchPh: "Search a part, a brand, “Toyota Corolla 2015”…",
    favorites: "Wishlist", cart: "Cart", login: "Sign in", account: "My account", logout: "Sign out", admin: "Admin panel",
    heroKicker: "Auto · motorcycle · bicycle parts — tools & construction",
    heroTitle1: "Your trusted partner for professional parts",
    heroTitle2: "& equipment.",
    heroSub: "Real stock, guaranteed genuine parts, delivery in Lubumbashi and across Katanga. B2B quotes within 24h.",
    ctaProducts: "Browse products", ctaQuote: "Request a quote", ctaContact: "Contact us",
    statProducts: "Parts in stock", statBrands: "Official brands", statClients: "Happy customers", statYears: "Years of expertise",
    searchTitle: "Smart search", compatHint: "Try:",
    flashSale: "Flash sale", endsIn: "Ends in", featured: "Featured products", viewAll: "View all",
    categoriesTitle: "Product universe", categoriesSub: "Four centres of expertise, one single partner.",
    whyTitle: "Why FIGGY?", b2bTitle: "Companies & sites: get a quote within 24h",
    b2bSub: "Volumes, decreasing prices, corporate invoicing and on-site delivery across Katanga.",
    testimonials: "They trust us", addToCart: "Add to cart", buyNow: "Buy now",
    inStock: "In stock", lowStock: "Low stock", outOfStock: "Out of stock",
    filters: "Filters", price: "Price", brand: "Brand", availability: "Availability", sort: "Sort",
    results: "results", noResults: "No product matches your search.", clearFilters: "Reset filters",
    yourCart: "Your cart", subtotal: "Subtotal", discount: "Discount", delivery: "Delivery", tax: "VAT (16%)", total: "Total",
    promoCode: "Promo code", apply: "Apply", continueShopping: "Continue shopping", checkout: "Checkout",
    emptyCart: "Your cart is empty", free: "Free", step: "Step",
    st_received: "Order received", st_paid: "Payment confirmed", st_preparing: "Preparing", st_shipped: "Shipped",
    st_delivering: "Out for delivery", st_delivered: "Delivered", st_cancelled: "Cancelled",
    st_pending: "Pending", st_sent: "Quote sent", st_accepted: "Accepted", st_refused: "Refused", st_converted: "Converted to order",
    footerTag: "Quality, reliability, your trust. Professional parts & equipment distribution from Lubumbashi.",
    newsletter: "Get our offers & new products", subscribe: "Subscribe", emailPh: "Your email address",
    rights: "All rights reserved", myAccount: "Customer area", trackOrder: "Track my order",
    qty: "Quantity", addedCart: "Added to cart", removedCart: "Removed from cart", addedFav: "Added to wishlist",
    orderPlaced: "Order confirmed!", orderThanks: "Thank you for your trust. You will receive a confirmation by email and WhatsApp.",
    downloadInvoice: "Download invoice (PDF)", print: "Print", back: "Back", next: "Continue",
  },
  kin: {
    home: "Ahabanza", shop: "Iduka", categories: "Ibyiciro", promos: "Igabanywa", newArrivals: "Ibishya",
    quote: "Gusaba igiciro", about: "Twandikire", contact: "Twandikire", searchPh: "Shakisha igice, ikirango…",
    favorites: "Ibyo ukunda", cart: "Agatebo", login: "Injira", account: "Konti yanjye", logout: "Sohoka", admin: "Ubuyobozi",
    heroKicker: "Ibice by'imodoka · moto · igare — ibikoresho n'ubwubatsi",
    heroTitle1: "Umunyamuryango wawe wizewe ku bice n'ibikoresho",
    heroTitle2: "by'umwuga.",
    heroSub: "Ububiko nyabwo, ibice by'umwimerere, kohereza i Lubumbashi no muri Katanga yose.",
    ctaProducts: "Reba ibicuruzwa", ctaQuote: "Saba igiciro", ctaContact: "Twandikire",
    addToCart: "Shyira mu gatebo", buyNow: "Gura ubu", inStock: "Iriho", lowStock: "Nkeya", outOfStock: "Yashize",
    yourCart: "Agatebo kawe", subtotal: "Igiteranyo", total: "Byose hamwe", checkout: "Komeza kugura",
    st_received: "Yakiriwe", st_paid: "Yishyuwe", st_preparing: "Itegurwa", st_shipped: "Yoherejwe",
    st_delivering: "Iri mu nzira", st_delivered: "Yageze", st_cancelled: "Yahagaritswe",
    newsletter: "Akira amakuru yacu", subscribe: "Iyandikishe", rights: "Uburenganzira bwose burarinzwe",
  },
  sw: {
    home: "Nyumbani", shop: "Duka", categories: "Kategoria", promos: "Punguzo", newArrivals: "Vipya",
    quote: "Ombi la bei", about: "Kuhusu sisi", contact: "Wasiliana nasi", searchPh: "Tafuta sehemu, chapa, “Toyota Corolla 2015”…",
    favorites: "Vipendwa", cart: "Kikapu", login: "Ingia", account: "Akaunti yangu", logout: "Toka", admin: "Usimamizi",
    heroKicker: "Vipande vya gari · pikipiki · baiskeli — zana na ujenzi",
    heroTitle1: "Mshirika wako wa kuaminika kwa vipande na vifaa",
    heroTitle2: "vya kitaaluma.",
    heroSub: "Hisabati halisi, vipande asili, usafirishaji Lubumbashi na Katanga nzima. Nukuu za B2B ndani ya saa 24.",
    ctaProducts: "Angalia bidhaa", ctaQuote: "Omba nukuu", ctaContact: "Wasiliana nasi",
    statProducts: "Bidhaa stoo", statBrands: "Chapa rasmi", statClients: "Wateja waliyoridhika", statYears: "Miaka ya uzoefu",
    flashSale: "Bei ya moto", endsIn: "Inaisha baada ya", featured: "Bidhaa bora", viewAll: "Ona zote",
    categoriesTitle: "Ulimwengu wa bidhaa", addToCart: "Ongeza kikapuni", buyNow: "Nunua sasa",
    inStock: "Ipo stoo", lowStock: "Zimebaki chache", outOfStock: "Imeisha",
    filters: "Vichujio", price: "Bei", brand: "Chapa", availability: "Upatikanaji", sort: "Panga",
    yourCart: "Kikapu chako", subtotal: "Jumla ndogo", discount: "Punguzo", delivery: "Usafirishaji", tax: "Kodi (16%)", total: "Jumla",
    promoCode: "Kodi ya punguzo", apply: "Tumia", continueShopping: "Endelea kununua", checkout: "Lipa agizo",
    emptyCart: "Kikapu chako ni tupu", free: "Bure", step: "Hatua",
    st_received: "Imepokelewa", st_paid: "Malipo yamethibitishwa", st_preparing: "Inaandaliwa", st_shipped: "Imetumwa",
    st_delivering: "Inaletwa", st_delivered: "Imefika", st_cancelled: "Imefutwa",
    footerTag: "Ubora, uaminifu, imani yako. Usambazaji wa vipande vya kitaaluma kutoka Lubumbashi.",
    newsletter: "Pokea ofa zetu", subscribe: "Jiandikishe", rights: "Haki zote zimehifadhiwa",
    trackOrder: "Fuatilia agizo langu", addedCart: "Imeongezwa kikapuni", qty: "Idadi",
  },
  ln: {
    home: "Ndako", shop: "Zando", categories: "Biteni", promos: "Kitunga", newArrivals: "Ya sika",
    quote: "Senga motuya", about: "Mpo na biso", contact: "Benga biso", searchPh: "Luka eloko, marque, “Toyota Corolla 2015”…",
    favorites: "Balingi", cart: "Kitunga", login: "Kota", account: "Konti na ngai", logout: "Bima", admin: "Bokambi",
    heroKicker: "Biteni ya motuka · moto · velo — bisaleli mpe construction",
    heroTitle1: "Motosa na yo ya kondima mpo na biteni mpe bisaleli",
    heroTitle2: "ya mosala.",
    heroSub: "Stock ya solo, biteni ya solosolo, kolivré na Lubumbashi mpe na Katanga mobimba.",
    ctaProducts: "Tala biloko", ctaQuote: "Senga devis", ctaContact: "Benga biso",
    addToCart: "Bakisa na kitunga", buyNow: "Somba sikoyo", inStock: "Ezali", lowStock: "Etikali moke", outOfStock: "Esili",
    yourCart: "Kitunga na yo", subtotal: "Motuya", total: "Nyonso", checkout: "Kende kolivré",
    st_received: "Ezwami", st_paid: "Efutama", st_preparing: "Babongisi", st_shipped: "Etindami",
    st_delivering: "Ezali kokende", st_delivered: "Ekomi", st_cancelled: "Elongoli",
    newsletter: "Zwa ba offres na biso", subscribe: "Komisa nkombo", rights: "Makoki nyonso ebatelami",
  },
};

export const STATUS_FLOW: OrderStatus[] = ["received", "paid", "preparing", "shipped", "delivering", "delivered"];
export const DELIVERY_OPTIONS = [
  { id: "pickup", label: "Retrait au dépôt — Kasavubu (Coin Kambove)", cost: 0, delay: "Aujourd'hui" },
  { id: "lbb", label: "Livraison à domicile — Lubumbashi", cost: 5, delay: "24 – 48 h" },
  { id: "regional", label: "Livraison régionale — Katanga (Kolwezi, Likasi, Kipushi…)", cost: 12, delay: "3 – 5 jours" },
];
export const PAYMENT_METHODS = [
  { id: "mpesa", label: "M-Pesa (Vodacom)", kind: "mobile", detail: "Paiement mobile sécurisé — confirmation par SMS." },
  { id: "orange", label: "Orange Money", kind: "mobile", detail: "Paiement mobile sécurisé — confirmation par SMS." },
  { id: "airtel", label: "Airtel Money", kind: "mobile", detail: "Paiement mobile sécurisé — confirmation par SMS." },
  { id: "card", label: "Carte bancaire — Visa / Mastercard", kind: "card", detail: "Paiement chiffré SSL, 3-D Secure." },
  { id: "bank", label: "Virement bancaire", kind: "bank", detail: "Coordonnées bancaires envoyées après validation." },
  { id: "cod", label: "Paiement à la livraison", kind: "cod", detail: "Réglez en espèces ou Mobile Money à la réception." },
];
