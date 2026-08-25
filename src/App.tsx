import React from "react";
import { AppProvider, useApp } from "./store";
import { FloatingWidgets, Footer, Header } from "./layout";
import { Toasts } from "./ui";
import { HomePage } from "./pages/home";
import { ShopPage, ProductPage, ComparePage } from "./pages/shop";
import { CheckoutPage, TrackPage, InvoicePage } from "./pages/checkout";
import { AccountPage } from "./pages/account";
import { AdminPage } from "./pages/admin";
import { AboutPage, ContactPage, QuotePage } from "./pages/misc";

function Router() {
  const { route } = useApp();
  const [p0, p1] = route.parts;

  React.useEffect(() => {
    const titles: Record<string, string> = {
      boutique: "Boutique", promotions: "Promotions", nouveautes: "Nouveautés", checkout: "Commande",
      suivi: "Suivi de commande", facture: "Facture", compte: "Espace client", admin: "Administration",
      apropos: "À propos", contact: "Contact", devis: "Demande de devis", comparateur: "Comparateur",
    };
    document.title = (titles[p0 || ""] ? titles[p0] + " — " : "") + "FIGGY CHIMANUKA QUINCAILLERIE";
  }, [p0, p1]);

  let page: React.ReactNode;
  if (!p0) page = <HomePage />;
  else if (p0 === "boutique") page = <ShopPage key={JSON.stringify(route.query)} />;
  else if (p0 === "produit" && p1) page = <ProductPage key={p1} sku={decodeURIComponent(p1)} />;
  else if (p0 === "comparateur") page = <ComparePage />;
  else if (p0 === "promotions") page = <ShopPage key="promo" />;
  else if (p0 === "nouveautes") page = <ShopPage key="new" />;
  else if (p0 === "checkout") page = <CheckoutPage key={JSON.stringify(route.query)} />;
  else if (p0 === "suivi") page = <TrackPage key={JSON.stringify(route.query)} />;
  else if (p0 === "facture" && p1) page = <InvoicePage id={p1} />;
  else if (p0 === "compte") page = <AccountPage />;
  else if (p0 === "admin") page = <AdminPage />;
  else if (p0 === "apropos") page = <AboutPage />;
  else if (p0 === "contact") page = <ContactPage />;
  else if (p0 === "devis") page = <QuotePage key={JSON.stringify(route.query)} />;
  else page = <HomePage />;

  // l'admin vit dans son propre shell (sidebar fixe)
  if (p0 === "admin")
    return (
      <>
        {page}
        <Toasts />
      </>
    );

  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{page}</main>
      <Footer />
      <FloatingWidgets />
      <Toasts />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}
