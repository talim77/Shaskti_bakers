# Shakti Bakers (शक्ति बेकर्स) — Mobile-First Bakery Storefront & WhatsApp Ordering

A mobile-first online bakery presentation, WhatsApp order booking experience, and owner admin panel built for **Shakti Bakers** (`Fazilnagar Baghauch Ghat Road, in front of Jitendra Smarak Inter College, Kothi, Narayanpur, Semri, UP 274404`).

## Features

- **Mobile-First Storefront (PC Responsive Secondary)**:
  - Thumb-friendly navigation, horizontal category filters, Eggless-only quick toggle, search, and sorting.
  - Product cards displaying weight options (`g` / `kg` / `pc` / `pack`), flavors, prep time, and dietary badges.
  - Slide-up Bottom Sheet Customizer to select exact weight, flavor, Eggless/With Egg preference, custom message on cake, and quantity.
  - Custom & Theme Cake enquiry modal for multi-tier, photo, or custom weight cakes.
- **Pre-Filled WhatsApp Order Booking**:
  - Multi-item Order Bag & Checkout supporting **Self Pickup** (with **Home Delivery** marked as Coming Soon), date & time slots, and special notes.
  - Generates a structured WhatsApp order message (`Order ID`, customer details, itemized weights, flavors, cake messages, unit/line totals) and opens `https://wa.me/919839439045?text=...` so the customer simply taps **Send**.
  - Includes confirmation message preview and copy-to-clipboard fallback.
- **Owner Admin Panel (`#admin`)**:
  - Protected by Owner PIN (default: `1234`, editable in Shop Settings).
  - Add, edit, duplicate, delete, or toggle Stock & Featured status for cakes and bakery items.
  - Multi-weight pricing matrix (`g`, `kg`, `pc`, `pack`, `ml`, `L`), multi-flavor tags, Eggless/Egg options, prep time, shape, photo upload (compressed client-side) or preset gallery.
  - Orders Log with status tracking and one-tap customer WhatsApp status updates.
  - Export/Import Catalog JSON backup & Shop/WhatsApp configuration.

## Development

```bash
npm install
npm run dev
npm run build
```
