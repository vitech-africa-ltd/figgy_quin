import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  CURRENCIES, I18N, PRODUCTS, SEED_COUPONS, SEED_MOVES, SEED_NOTIFS, SEED_ORDERS, SEED_QUOTES,
  type CartItem, type Coupon, type Notif, type Order, type OrderStatus, type Product, type Quote,
  type StockMove, type User,
} from "./data";

/* ---------- petit routeur par hash ---------- */
export type Route = { path: string; parts: string[]; query: Record<string, string> };
export function parseHash(): Route {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const query: Record<string, string> = {};
  if (queryPart) new URLSearchParams(queryPart).forEach((v, k) => (query[k] = v));
  const path = pathPart.startsWith("/") ? pathPart : "/" + pathPart;
  return { path, parts: path.split("/").filter(Boolean), query };
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem("figgy:" + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem("figgy:" + key, JSON.stringify(value));
  } catch {
    /* quota */
  }
}

export type Toast = { id: number; msg: string; kind: "success" | "error" | "info" };

type Ctx = {
  route: Route;
  nav: (to: string) => void;
  lang: string;
  setLang: (l: string) => void;
  currency: string;
  setCurrency: (c: string) => void;
  t: (k: string) => string;
  fmt: (usd: number) => string;
  user: User | null;
  avatar: string | undefined;
  setAvatar: (dataUrl: string) => void;
  login: (email: string, pw: string, name?: string) => { ok: boolean; error?: string };
  logout: () => void;
  products: Product[];
  cart: CartItem[];
  later: CartItem[];
  cartCount: number;
  addToCart: (sku: string, qty?: number, silent?: boolean) => void;
  setCartQty: (sku: string, qty: number) => void;
  removeFromCart: (sku: string) => void;
  saveForLater: (sku: string) => void;
  moveLaterToCart: (sku: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWish: (sku: string) => void;
  compare: string[];
  toggleCompare: (sku: string) => void;
  orders: Order[];
  placeOrder: (p: {
    customer: Order["customer"];
    delivery: Order["delivery"];
    paymentMethod: string;
    coupon?: Coupon | null;
    discount: number;
  }) => Order;
  setOrderStatus: (id: string, status: OrderStatus, note?: string) => void;
  quotes: Quote[];
  createQuote: (q: Omit<Quote, "id" | "number" | "date" | "status">) => Quote;
  updateQuote: (id: string, patch: Partial<Quote>) => void;
  quoteToCart: (id: string) => void;
  coupons: Coupon[];
  addCoupon: (c: Coupon) => void;
  toggleCoupon: (code: string) => void;
  notifs: Notif[];
  markRead: (id: string) => void;
  markAllRead: () => void;
  moves: StockMove[];
  adjustStock: (sku: string, qty: number, type: StockMove["type"], note: string) => void;
  updateProduct: (p: Product) => void;
  addProduct: (p: Product) => void;
  deleteProduct: (sku: string) => void;
  duplicateProduct: (sku: string) => void;
  resetCatalog: () => void;
  toasts: Toast[];
  toast: (msg: string, kind?: Toast["kind"]) => void;
  settings: { guestCheckout: boolean; cod: boolean; mainCurrency: string };
  setSettings: (s: Partial<Ctx["settings"]>) => void;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
};

const pad = (n: number, w = 6) => String(n).padStart(w, "0");

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<Route>(parseHash());
  const [lang, setLangState] = useState<string>(() => load("lang", "fr"));
  const [currency, setCurrencyState] = useState<string>(() => load("currency", "USD"));
  const [user, setUser] = useState<User | null>(() => load("user", null));
  /* photos de profil persistées par email (survivent au refresh ET à la reconnexion) */
  const [avatars, setAvatars] = useState<Record<string, string>>(() => load("avatars", {}));
  const [cart, setCart] = useState<CartItem[]>(() => load("cart", []));
  const [later, setLater] = useState<CartItem[]>(() => load("later", []));
  const [wishlist, setWishlist] = useState<string[]>(() => load("wishlist", []));
  const [compare, setCompare] = useState<string[]>([]);
  /* catalogue persistant : overrides + ajouts + suppressions vs base */
  const [products, setProducts] = useState<Product[]>(() => {
    const s = load<{ ov: Record<string, Product>; added: Product[]; removed: string[] }>("prodStore", { ov: {}, added: [], removed: [] });
    const base = PRODUCTS.filter((p) => !s.removed.includes(p.sku)).map((p) => s.ov[p.sku] || p);
    return [...s.added, ...base];
  });
  const persistProducts = useCallback((next: Product[]) => {
    setProducts(next);
    const ov: Record<string, Product> = {};
    const added: Product[] = [];
    const removed: string[] = [];
    const baseMap = new Map(PRODUCTS.map((p) => [p.sku, p] as const));
    for (const p of next) {
      const b = baseMap.get(p.sku);
      if (!b) added.push(p);
      else if (JSON.stringify(p) !== JSON.stringify(b)) ov[p.sku] = p;
    }
    for (const b of PRODUCTS) if (!next.some((p) => p.sku === b.sku)) removed.push(b.sku);
    save("prodStore", { ov, added, removed });
  }, []);
  const [orders, setOrders] = useState<Order[]>(() => load("orders", SEED_ORDERS));
  const [quotes, setQuotes] = useState<Quote[]>(() => load("quotes", SEED_QUOTES));
  const [coupons, setCoupons] = useState<Coupon[]>(SEED_COUPONS);
  const [notifs, setNotifs] = useState<Notif[]>(() => load("notifs", SEED_NOTIFS));
  const [moves, setMoves] = useState<StockMove[]>(SEED_MOVES);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [settings, setSettingsState] = useState(() => load("settings", { guestCheckout: true, cod: true, mainCurrency: "USD" }));

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const nav = useCallback((to: string) => {
    if (window.location.hash === "#" + to) setRoute(parseHash());
    else window.location.hash = to;
  }, []);

  useEffect(() => save("lang", lang), [lang]);
  useEffect(() => save("currency", currency), [currency]);
  useEffect(() => save("user", user), [user]);
  useEffect(() => save("avatars", avatars), [avatars]);

  const avatar = user ? avatars[user.email] : undefined;
  const setAvatar = (dataUrl: string) => {
    if (!user) return;
    setAvatars((a) => ({ ...a, [user.email]: dataUrl }));
  };
  useEffect(() => save("cart", cart), [cart]);
  useEffect(() => save("later", later), [later]);
  useEffect(() => save("wishlist", wishlist), [wishlist]);
  useEffect(() => save("orders", orders), [orders]);
  useEffect(() => save("quotes", quotes), [quotes]);
  useEffect(() => save("notifs", notifs), [notifs]);
  useEffect(() => save("settings", settings), [settings]);

  const t = useCallback((k: string) => (I18N[lang] && I18N[lang][k]) || I18N.fr[k] || k, [lang]);

  const fmt = useCallback(
    (usd: number) => {
      const c = CURRENCIES[currency] || CURRENCIES.USD;
      const v = usd * c.rate;
      const opts: Intl.NumberFormatOptions =
        c.rate > 100 ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
      return `${new Intl.NumberFormat(currency === "EUR" ? "fr-FR" : "en-US", opts).format(v)} ${c.symbol}`;
    },
    [currency]
  );

  const toast = useCallback((msg: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((ts) => [...ts, { id, msg, kind }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3600);
  }, []);

  const pushNotif = useCallback((n: Omit<Notif, "id" | "date" | "read">) => {
    setNotifs((ns) => [
      { ...n, id: "n" + Date.now(), date: new Date().toISOString().slice(0, 16).replace("T", " "), read: false },
      ...ns,
    ]);
  }, []);

  /* ----- panier ----- */
  const addToCart = useCallback(
    (sku: string, qty = 1, silent = false) => {
      const p = products.find((x) => x.sku === sku);
      if (!p) return;
      const avail = p.stock - p.reserved;
      if (avail <= 0) {
        toast(`« ${p.name.slice(0, 40)} » est en rupture de stock.`, "error");
        return;
      }
      setCart((c) => {
        const ex = c.find((i) => i.sku === sku);
        const next = ex ? ex.qty + qty : qty;
        const clamped = Math.max(1, Math.min(next, avail));
        return ex ? c.map((i) => (i.sku === sku ? { ...i, qty: clamped } : i)) : [...c, { sku, qty: clamped }];
      });
      if (!silent) toast(t("addedCart") + " — " + p.name.slice(0, 42) + "…");
    },
    [products, toast, t]
  );
  const setCartQty = (sku: string, qty: number) =>
    setCart((c) => (qty <= 0 ? c.filter((i) => i.sku !== sku) : c.map((i) => (i.sku === sku ? { ...i, qty } : i))));
  const removeFromCart = (sku: string) => setCart((c) => c.filter((i) => i.sku !== sku));
  const saveForLater = (sku: string) => {
    const it = cart.find((i) => i.sku === sku);
    if (it) setLater((l) => [...l.filter((x) => x.sku !== sku), it]);
    setCart((c) => c.filter((i) => i.sku !== sku));
  };
  const moveLaterToCart = (sku: string) => {
    const it = later.find((i) => i.sku === sku);
    if (it) addToCart(sku, it.qty, true);
    setLater((l) => l.filter((i) => i.sku !== sku));
  };
  const clearCart = () => setCart([]);
  const toggleWish = (sku: string) => {
    setWishlist((w) => (w.includes(sku) ? w.filter((x) => x !== sku) : [...w, sku]));
    if (!wishlist.includes(sku)) toast(t("addedFav"));
  };
  const toggleCompare = (sku: string) =>
    setCompare((c) => (c.includes(sku) ? c.filter((x) => x !== sku) : c.length >= 4 ? c : [...c, sku]));

  /* ----- commandes ----- */
  const nextOrderNumber = () => {
    const max = orders.reduce((m, o) => {
      const n = parseInt(o.number.split("-").pop() || "0", 10);
      return Math.max(m, n);
    }, 0);
    return `FIG-2026-${pad(max + 1)}`;
  };

  const placeOrder: Ctx["placeOrder"] = ({ customer, delivery, paymentMethod, coupon, discount }) => {
    const items = cart
      .map((i) => {
        const p = products.find((x) => x.sku === i.sku);
        return p ? { sku: i.sku, name: p.name, price: p.price, qty: i.qty } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const tax = (subtotal - discount) * 0.16;
    const total = subtotal - discount + tax + delivery.cost;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const order: Order = {
      id: "o" + Date.now(),
      number: nextOrderNumber(),
      date: now.slice(0, 10),
      customer,
      items,
      delivery,
      payment: { method: paymentMethod, status: paymentMethod.includes("livraison") ? "En attente" : "Payé" },
      subtotal,
      discount,
      tax,
      shipping: delivery.cost,
      total,
      status: "received",
      coupon: coupon?.code,
      timeline: [{ status: "received", date: now }],
    };
    setOrders((os) => [order, ...os]);
    // décrémenter le stock + mouvement
    persistProducts(
      products.map((p) => {
        const it = items.find((i) => i.sku === p.sku);
        return it ? { ...p, stock: Math.max(0, p.stock - it.qty), sold: p.sold + it.qty } : p;
      })
    );
    setMoves((ms) => [
      ...items.map((i) => ({
        id: "m" + Date.now() + i.sku,
        date: now,
        sku: i.sku,
        name: i.name,
        type: "sortie" as const,
        qty: -i.qty,
        warehouse: products.find((p) => p.sku === i.sku)?.warehouse || "—",
        by: `Commande ${order.number}`,
      })),
      ...ms,
    ]);
    pushNotif({ type: "commande", title: `Nouvelle commande ${order.number}`, body: `${customer.name} — ${fmt(total)}` });
    clearCart();
    return order;
  };

  const setOrderStatus = (id: string, status: OrderStatus, note?: string) => {
    setOrders((os) =>
      os.map((o) => {
        if (o.id !== id) return o;
        const now = new Date().toISOString().slice(0, 16).replace("T", " ");
        const has = o.timeline.some((x) => x.status === status);
        return {
          ...o,
          status,
          note: note || o.note,
          payment: status === "paid" ? { ...o.payment, status: "Payé" } : o.payment,
          timeline: has ? o.timeline : [...o.timeline, { status, date: now }],
        };
      })
    );
    const o = orders.find((x) => x.id === id);
    if (o && status !== "cancelled")
      pushNotif({ type: "commande", title: `Commande ${o.number} → ${t("st_" + status)}`, body: `${o.customer.name}` });
  };

  /* ----- devis ----- */
  const createQuote: Ctx["createQuote"] = (q) => {
    const max = quotes.reduce((m, x) => Math.max(m, parseInt(x.number.split("-").pop() || "0", 10)), 0);
    const quote: Quote = { ...q, id: "q" + Date.now(), number: `QT-FIGGY-2026-${pad(max + 1, 4)}`, date: new Date().toISOString().slice(0, 10), status: "pending" };
    setQuotes((qs) => [quote, ...qs]);
    pushNotif({ type: "devis", title: `Nouvelle demande de devis ${quote.number}`, body: `${q.client.company || q.client.name}` });
    return quote;
  };
  const updateQuote = (id: string, patch: Partial<Quote>) =>
    setQuotes((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  const quoteToCart = (id: string) => {
    const q = quotes.find((x) => x.id === id);
    if (!q) return;
    q.items.forEach((i) => addToCart(i.sku, i.qty, true));
    updateQuote(id, { status: "converted" });
    toast("Devis converti en panier — vérifiez puis commandez.");
  };

  /* ----- coupons ----- */
  const addCoupon = (c: Coupon) => setCoupons((cs) => [c, ...cs.filter((x) => x.code !== c.code)]);
  const toggleCoupon = (code: string) => setCoupons((cs) => cs.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));

  /* ----- notifications ----- */
  const markRead = (id: string) => setNotifs((ns) => ns.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAllRead = () => setNotifs((ns) => ns.map((n) => ({ ...n, read: true })));

  /* ----- stock & produits (admin) ----- */
  const adjustStock = (sku: string, qty: number, type: StockMove["type"], note: string) => {
    persistProducts(products.map((p) => (p.sku === sku ? { ...p, stock: Math.max(0, p.stock + qty) } : p)));
    const p = products.find((x) => x.sku === sku);
    setMoves((ms) => [
      { id: "m" + Date.now(), date: new Date().toISOString().slice(0, 16).replace("T", " "), sku, name: p?.name || sku, type, qty, warehouse: p?.warehouse || "—", by: note || (user?.name ?? "Admin") },
      ...ms,
    ]);
    toast(`Stock mis à jour : ${p?.sku} (${qty > 0 ? "+" : ""}${qty})`);
  };
  const updateProduct = (p: Product) => persistProducts(products.map((x) => (x.sku === p.sku ? p : x)));
  const addProduct = (p: Product) => persistProducts([p, ...products]);
  const deleteProduct = (sku: string) => persistProducts(products.filter((x) => x.sku !== sku));
  const duplicateProduct = (sku: string) => {
    const p = products.find((x) => x.sku === sku);
    if (!p) return;
    const copy = { ...p, sku: p.sku + "-B", name: p.name + " (copie)", stock: 0, sold: 0, isNew: true };
    persistProducts([copy, ...products]);
    toast("Produit dupliqué : " + copy.sku);
  };
  const resetCatalog = () => {
    try {
      localStorage.removeItem("figgy:prodStore");
    } catch { /* noop */ }
    setProducts(PRODUCTS);
    toast("Catalogue réinitialisé aux données d'usine.", "info");
  };

  /* ----- auth (démo sécurisée côté serveur en production) ----- */
  const login: Ctx["login"] = (email, pw, name) => {
    const e = email.trim().toLowerCase();
    if (!e.includes("@") || pw.length < 4) return { ok: false, error: "Email ou mot de passe invalide." };
    if (e === "admin@figgy.cd") {
      if (pw !== "figgy2026") return { ok: false, error: "Mot de passe incorrect (démo : figgy2026)." };
      setUser({ name: "Figgy Chimanuka", email: e, role: "Super Administrateur", phone: "+243 976 857 910" });
      toast("Bienvenue, Figgy — accès administrateur.");
      return { ok: true };
    }
    if (e === "client@figgy.cd") {
      if (pw !== "figgy2026") return { ok: false, error: "Mot de passe incorrect (démo : figgy2026)." };
      setUser({ name: "Patrick Mwamba", email: e, role: "Client", phone: "+243 999 123 456" });
      toast("Bienvenue, Patrick !");
      return { ok: true };
    }
    setUser({ name: name || e.split("@")[0], email: e, role: "Client" });
    toast("Compte créé — bienvenue !");
    return { ok: true };
  };
  const logout = () => {
    setUser(null);
    nav("/");
    toast("Vous êtes déconnecté.", "info");
  };

  const setSettings = (s: Partial<Ctx["settings"]>) => setSettingsState((prev: Ctx["settings"]) => ({ ...prev, ...s }));

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  const value: Ctx = {
    route, nav, lang, setLang: setLangState, currency, setCurrency: setCurrencyState, t, fmt,
    user, avatar, setAvatar, login, logout, products, cart, later, cartCount, addToCart, setCartQty, removeFromCart,
    saveForLater, moveLaterToCart, clearCart, wishlist, toggleWish, compare, toggleCompare,
    orders, placeOrder, setOrderStatus, quotes, createQuote, updateQuote, quoteToCart,
    coupons, addCoupon, toggleCoupon, notifs, markRead, markAllRead, moves, adjustStock,
    updateProduct, addProduct, deleteProduct, duplicateProduct, resetCatalog, toasts, toast, settings, setSettings,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

/* ---------- utilitaires partagés ---------- */
export function cartTotals(
  cart: CartItem[],
  products: Product[],
  coupon: Coupon | null,
  shipping: number
) {
  const items = cart
    .map((i) => ({ item: i, p: products.find((x) => x.sku === i.sku)! }))
    .filter((x) => x.p);
  const subtotal = items.reduce((s, x) => s + x.p.price * x.item.qty, 0);
  let discount = 0;
  if (coupon?.type === "percent") discount = (subtotal * coupon.value) / 100;
  if (coupon?.type === "fixed") discount = Math.min(coupon.value, subtotal);
  const ship = coupon?.type === "freight" ? 0 : shipping;
  const tax = (subtotal - discount) * 0.16;
  return { items, subtotal, discount, tax, shipping: ship, total: subtotal - discount + tax + ship };
}

export function useCountdown(target: string) {
  const calc = () => {
    const diff = Math.max(0, new Date(target).getTime() - Date.now());
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff / 3600000) % 24),
      m: Math.floor((diff / 60000) % 60),
      s: Math.floor((diff / 1000) % 60),
    };
  };
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setLeft(calc()), 1000);
    return () => clearInterval(id);
  }, [target]);
  return left;
}

export const invoiceNumber = (order: Order, all: Order[]) => {
  const eligible = all.filter((o) => o.status !== "cancelled").sort((a, b) => a.number.localeCompare(b.number));
  const idx = eligible.findIndex((o) => o.id === order.id);
  const n = idx === -1 ? all.findIndex((o) => o.id === order.id) + 1 : idx + 1;
  return `INV-FIGGY-2026-${pad(Math.max(1, n))}`;
};
