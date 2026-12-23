# MahaLaxmi Cycles

Retail Business Website, Product Catalogue, POS Billing, Inventory, Pricing & Repair Management System for **MahaLaxmi Cycles** (Adalaj, Gandhinagar, Gujarat).

## Current Stage — Stage 1: Interactive UI/UX Prototype
Built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and **PWA** support (`manifest.webmanifest` + `sw.js`).

### Implemented Modules
- **Public Storefront:** Home Page, Arrived/In-Stock Product Catalogue (search, category/subcategory, brand, price, sort, pagination), Product Details, Services, About Us, Contact Us & Enquiry Form.
- **Admin Portal (Admin-Only):** Dashboard Overview with Global Search, Product & Dynamic Category Management, **Pricing Management** (Actual Supplier Price / Min Selling Price / Listed Price), Inventory & Stock Movement Ledger, **WhatsApp Supplier Orders** (`Draft` / `Ordered` / `Received`), Mobile-First **POS Billing** with negotiation price guide, Non-GST Invoices (Print / PDF / WhatsApp), Sales Returns, **Repair & Service Management** (with optional Advance Payment & Spare Parts consumption), Customer CRM, Payments, Expenses, Reports (CSV Export), Application Guide, and Business Settings.
- **UX Features:** Full-screen split-parts bicycle assembly intro, custom bicycle SVG loader, skeleton loaders, Dark/Light mode toggle, animated scroll-to-top progress ring, directional toast notifications, and mobile bottom navigation.

### Running Locally
Open `index.html` directly in a browser, or serve the folder over HTTP (required for PWA Service Worker & installability):

```bash
npx serve .
# or
python -m http.server 8080
```

## Planned Stage 2 — Production Stack
- **Frontend:** ReactJS (deployed on Vercel)
- **Backend:** Java 17 + Spring Boot + Spring Security (deployed on Render)
- **Database:** MongoDB Atlas
- **Email:** Brevo API
