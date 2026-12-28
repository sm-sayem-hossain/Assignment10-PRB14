# GreenBasket Client

GreenBasket is an online grocery marketplace and neighborhood delivery platform built with Next.js App Router, TypeScript, Tailwind CSS v4, Framer Motion, and Lenis smooth scrolling. The platform connects household shoppers with verified local grocers, organic farms, and artisan pantries while giving Store Managers and Administrators full operational visibility through dedicated dashboards and a role aware AI copilot.

## Live Deployments and Repositories

| Resource | URL |
| :--- | :--- |
| Live Client Application | https://assignment10-prb14.vercel.app |
| Live Backend API | https://assignment10-prb14-server.vercel.app |
| API Health Check | https://assignment10-prb14-server.vercel.app/api/health |
| Client Repository | https://github.com/sm-sayem-hossain/Assignment10-PRB14 |
| Server Repository | https://github.com/sm-sayem-hossain/Assignment10-PRB14-server |

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin@greenbasket.com` | `Password1` |
| Store Manager | `manager@greenbasket.com` | `Password1` |
| Customer | `customer@greenbasket.com` | `Password1` |

## Design System and User Experience

The entire application uses a consistent Taza Bazar inspired dark botanical theme with deep forest surfaces (`#0c1812` canvas, `#15261d` cards), soft mint typography (`#eaf5ee` primary ink, `#9bb0a3` muted labels), emerald action buttons (`#14653f`), and vibrant lime highlights (`#b8f26a`). Layouts avoid unnecessary borders and visual clutter across the storefront, shop catalogue, wishlist, authentication views, error screens, loading splash, and all three dashboards.

Smooth scrolling is handled globally through Lenis, paired with shared Framer Motion primitives for staggered reveals, word by word headings, subtle hover depth, and navbar scroll behavior. Custom dark mode dropdown menus replace native browser selects throughout filters and dashboard forms.

## Core Features

1. **Editorial Storefront:** A three slide hero showcase backed by live MongoDB store and product counts, a six column category grid, freshness and trust narrative banners with custom vector illustrations, tall special offer cards, dynamic partner store cards, and a newsletter signup connected directly to the backend.
2. **Advanced Shop Catalogue and Pagination:** Real time search across names, origins, and stores paired with category pills, partner store dropdown filtering, price ceiling slider, availability toggles, sorting options, three or four column grid switching, and ellipsis pagination.
3. **Protected Product Details and Verified Reviews:** Unauthenticated visitors attempting to view `/shop/[id]` are redirected to `/login` and returned automatically after signing in. Authenticated shoppers inspect zoomed imagery, origin notes, storage advice, store metadata, live stock counts, and verified buyer ratings.
4. **Cart, Wishlist, Coupons, and Checkout:** Persistent basket management with live navbar counter, dark mode wishlist with discount badges, coupon code validation (`GREEN10`, `FRESH150`, `HARVEST15`), delivery address selection, and full payment flows for SSLCommerz, Stripe, and Cash on Delivery across `/payment/success`, `/payment/fail`, and `/payment/cancel`.
5. **Role Based Dashboards:**
   1. **Administrator Console:** Displays live platform metrics, revenue and order charts, store manager activation toggles, filterable transaction ledger, coupon management, newsletter subscriber directory with search, copy all, CSV export, and deletion, plus the live AI provider console.
   2. **Store Manager Console:** Strictly scoped to the assigned store with product creation (ImgBB image upload supported), inline editing and deletion, inventory alerts, and order lifecycle transitions from Pending through Delivered.
   3. **Customer Hub:** Tracks active and completed orders, embedded basket controls, pending order cancellation, saved delivery addresses, and profile editing.
6. **Resilient UI States:** Themed loading screen, skeleton placeholders during API fetches, custom 404 and error boundary pages, and bespoke vector empty states across empty carts, wishlists, searches, orders, and transactions.

## AI Grocery Assistant and Role Aware Copilot

GreenBasket includes a docked, collapsible right side AI panel built directly into the application shell. Instead of overlapping page content as a modal popup, opening the assistant on desktop smoothly shifts the main canvas aside so users can browse products, inspect orders, or review metrics while chatting.

### How Role Awareness Works

The frontend forwards the authenticated JWT bearer token with every prompt. The backend verifies the token independently and never trusts a role sent by the client. Based on the verified account role, the assistant adjusts its title, prompt suggestions, welcome text, and live MongoDB context:

| Account Role | Panel Title | What the AI Can Access | Proactive 2s Greeting |
| :--- | :--- | :--- | :--- |
| Administrator | Admin Copilot | Platform wide revenue, customer count, manager count, store totals, order statuses, low stock alerts, and subscriber count | Disabled |
| Store Manager | Store Copilot | Only their assigned store inventory, low stock items, and store specific orders | Enabled with store tailored copy |
| Customer | Shopping Assistant | Live in stock grocery catalogue, pricing, discounts, meal planning, and alternatives | Enabled with shopping copy |
| Guest | Shopping Assistant | Public in stock grocery catalogue, pricing, and general grocery guidance | Enabled with discovery copy |

### Key Engineering Details

1. **Session Security and Account Isolation:** Logging out or switching between accounts (for example from Admin to Customer) immediately clears the previous chat history, resets the input and reply state, closes the docked panel, and aborts any in flight network request via `AbortController` so private metrics can never leak between sessions.
2. **Proactive Greeting Rules:** Two seconds after landing, non admin users see a dismissible greeting bubble tailored to their role (guest, customer, or store manager). Dismiss state is stored per session key so dismissing as a guest does not suppress a newly signed in customer or seller greeting.
3. **Bangla, Banglish, and English Support:** Product matching includes a Banglish synonym dictionary covering everyday terms such as milk, oil, rice, fish, spices, and vegetables, enabling shoppers to ask naturally in English or romanized Bangla.
4. **Telegram Style Message Replies:** Users can right click any message to quote and reply directly to a specific suggestion or answer, keeping long grocery planning conversations organized.
5. **Admin Live Groq Quota Monitor:** Inside `/dashboard/admin/ai-settings`, administrators can inspect masked primary and backup Groq API keys, switch active models (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, `openai/gpt-oss-20b`), toggle automatic failover, inspect and copy full truncated errors, test latency, and view live remaining **Requests** and **Tokens** quota bars with reset timers and one click `Sync quota` controls.

## Key NPM Packages

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `next` | `16.5.3` | App Router framework and production compiler |
| `react` / `react-dom` | `19.3.1` | Core UI runtime |
| `typescript` | `^5` | Static type checking |
| `tailwindcss` | `^4` | Utility styling and CSS custom property theming |
| `framer-motion` | `^15.0.3` | Viewport reveals, hover depth, and animated transitions |
| `lenis` | `^1.3.32` | Global smooth scrolling provider |
| `lucide-react` | `^1.96.0` | Consistent vector iconography |
| `recharts` | Included | Interactive dashboard analytics charts |
| `sonner` | `^2.0.8` | Toast notifications for actions and feedback |
| `swiper` | `^14.5.0` | Slider utilities |

## Environment Variables

Create a `.env.local` file based on `.env.example` before running locally:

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

Visit `http://localhost:3000` in your browser. Run `npm run build` to verify TypeScript compilation and static route generation before deploying.
