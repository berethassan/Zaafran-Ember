# Zaafran & Ember — Pakistani Restaurant & Online Ordering Platform (Lahore)

A production-oriented Pakistani restaurant website, online food ordering platform, and role-protected Admin Dashboard built with React, TypeScript, Tailwind CSS v4, Motion, and Firebase (Firestore & Google Authentication).

> **Note on Temporary Brand Identity:** **Zaafran & Ember** (`زعفران اینڈ ایمبر`) is a temporary working brand identity. Restaurant name, logo, colors, contact details, Lahore address, opening hours, and payment methods are centralized so the final business identity can replace it cleanly.

---

## Centralized Brand Replacement

1. **Code defaults:** Edit `DEFAULT_BRAND_CONFIG` in `src/config/brandConfig.ts` and logo mark in `src/components/ui/BrandLogo.tsx`.
2. **Live storefront settings (no code changes):** Sign into `/admin` -> **Brand & Settings** tab to update the restaurant name, tagline, Lahore address, phone/WhatsApp, opening hours, tax rate, and uncheck the temporary brand placeholder banner.
3. **HTML & SEO metadata:** Update `<title>`, meta tags, and Schema.org `Restaurant` JSON-LD in `index.html`, plus `public/sitemap.xml` once your final domain is bound.

---

## Key Features

- **Editorial Brand Storefront:** Home page, Story/About, Experience & Kitchen Craft gallery with lightbox, Catering & Events inquiry form, Contact, FAQ, and Legal policy pages (`/legal/privacy-policy`, `/legal/terms`, `/legal/refund-policy`).
- **Interactive Menu & Ordering:** Category navigation (Biryani, Pulao, Charcoal BBQ, Chicken Specials, Drinks, Desserts, Raita & Extras), dietary/spice filters, dish customization modal (portion sizes, spice preference, add-ons, notes), and persistent slide-over Order Bag.
- **Lahore Checkout & Live Tracking:** Delivery (with configurable Lahore locality fees & minimums) or self-pickup, Pakistani mobile validation (`03XX` / `+92`), promo code validation (`LAHORE10` after seeding), server-validated catalog price recomputation, and secure guest order tracking via Order Reference + phone lookup (`/track-order`).
- **Protected Admin Console (`/admin`):** Google Authentication with role verification against `firestore.rules`. Includes one-click default catalog seeding, order status/payment queue management, Menu CRUD with auto-compressed image upload, Categories, Lahore Delivery Zones, Discounts, Inquiries, and Brand Settings.
- **Interactive Motion & Custom Mouse Arrow:** Hardware-accelerated Motion animations (`prefers-reduced-motion` aware) and a custom interactive SVG mouse arrow with trailing saffron orbital halo and contextual dish/inspect hints on desktop fine pointers.

---

## Deploying to Hostinger Shared Hosting (Custom Domain)

1. **Create your own Firebase project (for Google Sign-In on your custom domain):**
   - Go to the Firebase Console, create a project, and enable **Firestore Database** and **Authentication -> Sign-in method -> Google**.
   - Under **Authentication -> Settings -> Authorized domains**, add your custom domain (e.g., `yourdomain.com` and `www.yourdomain.com`).
   - Copy your Firebase Web App config values into `firebase-applet-config.json` (set `"firestoreDatabaseId": "(default)"` or leave it blank if using the default Firestore database), and publish `firestore.rules` to your project.
2. **Build the static bundle:**
   - Run `npm install` and `npm run build` locally (or download the project and build).
   - This generates the complete static site inside `dist/` (including `.htaccess` for Hostinger LiteSpeed/Apache route rewrites and `src/assets/images/`).
3. **Upload to Hostinger:**
   - Open Hostinger **hPanel -> File Manager -> `public_html`** (or the subfolder for your addon domain).
   - Upload all contents **inside** `dist/` directly into `public_html` (making sure `.htaccess` is visible/uploaded — enable "Show Hidden Files" if needed).

---

## Firebase & Security Review Before Launch

- Firestore rules live in `firestore.rules` (linted via `npx eslint firestore.rules`).
- Before public launch, review `firestore.rules`, update legal policy placeholders in `src/pages/LegalPage.tsx`, and verify authorized admin emails in `src/context/AuthContext.tsx` and `firestore.rules`.
