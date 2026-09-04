# 🚀 Hébergement — FIGGY CHIMANUKA QUINCAILLERIE

L'application est **100 % statique** après le build : le dossier `dist/` contient tout
(HTML, JS, CSS, images). Aucun serveur Node n'est nécessaire en production.

```bash
npm install
npm run build      # → génère le dossier dist/
```

---

## Option 1 — Netlify (recommandé · gratuit · 2 minutes)

**Sans compte Git :**
1. Allez sur **https://app.netlify.com/drop**
2. Glissez-déposez le dossier `dist/` dans la fenêtre
3. ✅ En ligne immédiatement (ex. `figgy-chimanuka.netlify.app`)

**Avec GitHub :**
1. Poussez le projet sur GitHub
2. Netlify → *Add new site → Import an existing project*
3. Build command : `npm run build` · Publish directory : `dist`
   (déjà configuré dans `netlify.toml`)

**Domaine personnalisé (figgy-chimanuka.cd) :**
*Domain settings → Add a domain* → suivez les instructions DNS (enregistrement A ou CNAME).
HTTPS automatique et gratuit.

---

## Option 2 — Vercel (gratuit)

```bash
npx vercel --prod
```
ou sur **vercel.com** → *New Project* → importez le repo GitHub.
Le framework **Vite** est détecté automatiquement (`vercel.json` fourni).

---

## Option 3 — Cloudflare Pages (gratuit · idéal RDC/Afrique)

Le CDN Cloudflare a des points de présence proches de l'Afrique centrale → chargement
plus rapide pour vos clients de Lubumbashi.

1. **pages.cloudflare.com** → *Create a project* → connectez GitHub
2. Build command : `npm run build`
3. Build output directory : `dist`

---

## Option 4 — Hébergeur classique (Hostinger, cPanel, OVH, LWS…)

Parfait si vous avez déjà le domaine **.cd** chez un registrar local.

1. Lancez `npm run build` sur votre machine
2. Ouvrez le **gestionnaire de fichiers** ou un client FTP (FileZilla)
3. Copiez **le contenu** de `dist/` dans le dossier `public_html/`
4. ✅ Le fichier `.htaccess` (copié automatiquement) gère compression, cache et sécurité

---

## Option 5 — GitHub Pages (gratuit)

Fonctionne si le site est servi à la racine (`https://votre-pseudo.github.io`).
Pour un sous-chemin (`/nom-du-repo`), il faut ajouter `base: '/nom-du-repo/'`
dans `vite.config.ts` avant le build.

---

## Après la mise en ligne — checklist

- [ ] Vérifier les pages : boutique, fiche produit, panier, commande, compte, admin
- [ ] Tester sur téléphone Android (menu, panier, paiement)
- [ ] Connecter le domaine **figgy-chimanuka.cd** (le `sitemap.xml` et `robots.txt` le référencent déjà)
- [ ] Soumettre le sitemap à Google : **search.google.com/search-console** → *Sitemaps* → `sitemap.xml`
- [ ] Activer le HTTPS (automatique sur Netlify/Vercel/Cloudflare)

## Notes d'architecture

- **Routage par hash** (`#/boutique`, `#/compte`…) → fonctionne sur tous les hébergeurs,
  même sans configuration serveur.
- **Données** : catalogue, panier, commandes et comptes sont gérés côté navigateur
  (localStorage). Pour un déploiement multi-appareils avec vraie base de données,
  brancher **Supabase** ou **Firebase** sur le store existant (`src/store.tsx`).
- **Paiements réels** : intégrer les API Mobile Money locales (M-Pesa/Orange/Airtel)
  côté serveur — l'architecture de paiement modulaire est déjà prête dans le checkout.
