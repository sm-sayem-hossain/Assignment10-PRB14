# GreenBasket — Smart Grocery Marketplace & Cold-Chain Delivery

GreenBasket is an online grocery ordering and neighborhood marketplace platform connecting household shoppers with local grocers, organic farms, and artisan pantries. Customers can explore partner stores, search and filter fresh produce, manage baskets, apply promotional coupons, complete payments via SSLCommerz, Stripe, or Cash on Delivery, and receive guided recommendations from an AI Grocery Assistant. Store Managers control store-scoped inventory and live order fulfillment, while Administrators oversee partner accounts, payment transactions, and platform-wide metrics.

## Live Links

- **Live Client URL:** `https://assignment10-prb14.vercel.app`
- **Live Server API:** `https://assignment10-prb14-server.vercel.app`
- **Client Repository:** `https://github.com/sm-sayem-hossain/Assignment10-PRB14`
- **Server Repository:** `https://github.com/sm-sayem-hossain/Assignment10-PRB14-server`

## Core Features

- **Editorial Storefront & Home Experience:** 3-slide hero showcase, dynamic featured groceries, seasonal offers, interactive sticky sourcing & cold-chain story, partner grocer directory, and Framer Motion viewport animations.
- **Advanced Shop Catalogue & Pagination:** Search across product names, origins, and stores; filter by grocery aisle, partner store, availability/organic preferences, and price ceiling; switch 3/4-column grids; sort and paginate seamlessly.
- **Protected Product Details & Verified Reviews:** Authentication-guarded details view with interactive focal zoom gallery, origin/storage tabs, store attribution, stock tracking, and verified purchaser ratings and reviews.
- **Cart, Wishlist, Coupons & Checkout:** Persistent basket with quantity controls, delivery window selection, coupon code validation (`GREEN10`, `FRESH150`, `HARVEST15`), delivery address capture, and SSLCommerz / Stripe / Cash on Delivery payment callback routes (`/payment/success`, `/payment/fail`, `/payment/cancel`).
- **Role-Based Dashboards with Visual Analytics:**
  - **Admin Console:** 8 live KPIs, revenue & order charts, Store Manager activation/deactivation toggles, filterable Transaction ledger, Coupon management, and an **AI Providers** console (`/dashboard/admin/ai-settings`) for live model switching, auto-failover toggles, per-key usage/rate-limit monitoring, and latency testing.
  - **Store Manager Console:** Store-scoped product inventory with edit/delete modals, image-supported product creation, and live order status pipeline (`Pending` through `Delivered`).
  - **Customer Hub:** Order activity metrics, embedded cart view, delivery progress tracker, pending order cancellation, and profile updates.
- **AI Grocery Shopping Assistant:** Floating catalog-aware concierge wired to the live backend (`/api/ai/chat`) with multi-key Groq failover (and optional Gemini fallback), offering meal-based suggestions, weekly shopping lists, unit/quantity explanations, and in-stock alternatives with one-click basket actions.
- **Resilient UX States:** Custom loading splash screen, skeleton loaders, custom 404 & error boundaries, and bespoke vector empty states across cart, wishlist, search, orders, and transactions.

## NPM Packages Used

- `next` (`16.5.3`) — App Router framework & production compiler
- `react` & `react-dom` (`19.3.1`) — UI library
- `typescript` (`^5`) — Static type safety
- `tailwindcss` & `@tailwindcss/postcss` (`^4`) — Utility styling and design tokens
- `framer-motion` (`^15.0.3`) — Viewport reveals, shared layout pills, and micro-interactions
- `swiper` (`^14.5.0`) — Interactive hero grocery slider
- `lucide-react` (`^1.96.0`) — Minimal line iconography
- `sonner` (`^2.0.8`) — Toast notifications
- `ogl` (`^1.0.11`) — Graphics utility dependency
- `clsx` & `tailwind-merge` — Class name composition

## Environment Variables

Copy `.env.example` to `.env.local` and configure values before connecting the production backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=GreenBasket
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key_here
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Quick role preview buttons are included on `/login` (`admin@greenbasket.com`, `manager@greenbasket.com`, `customer@greenbasket.com` with password `Password1`).
