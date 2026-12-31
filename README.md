# Bechedaw.com — Community Buy & Sell Marketplace

Bechedaw.com is a full-stack community marketplace for buying and selling pre-owned products. It provides a structured and user-friendly platform where buyers can discover affordable products and approved sellers can publish listings after admin moderation.

## Live Links

- **Live Website:** https://bechedaw-client-psi-nine.vercel.app/
- **Backend API:** https://bechedaw-three.vercel.app/
- **Client Repository:** https://github.com/kmnayeem/Bechedaw-PH-B14-A10-Client
- **Server Repository:** https://github.com/kmnayeem/Bechedaw-PH-B14-A10-Server

## Project Purpose

The purpose of Bechedaw.com is to make buying and selling pre-owned products more organized, accessible, and trustworthy. The platform provides product discovery, seller verification, listing moderation, role-based dashboards, secure payment integration, and an AI-powered shopping assistant.

## Key Features

- Responsive and user-friendly marketplace interface.
- Browse approved product listings and categories.
- Search, filter, sort, and paginate product listings.
- Product details with images, descriptions, prices, conditions, and locations.
- User registration and login using Better Auth.
- Role-based experiences for Admin, User (Buyer), and Seller.
- Seller application and admin approval workflow.
- Product listing creation and admin moderation.
- Seller dashboard for managing listings and sales.
- Buyer dashboard for managing orders, wishlist, profile, and reviews where implemented.
- Stripe checkout integration through the backend.
- Bechedaw Assistant for AI-powered shopping assistance.
- Loading indicators, error handling, empty states, and notifications where implemented.
- Responsive navigation and dashboard layouts.
- Light and dark theme support.

## Technology Stack

- Next.js App Router
- React
- TypeScript and JavaScript
- Tailwind CSS
- HeroUI
- Better Auth
- Better Auth JWT client plugin
- MongoDB-related authentication packages, where configured
- Lucide React
- React Icons
- Motion
- React Hot Toast
- React Toastify
- Google GenAI SDK, where used by the frontend
- Vercel

See `package.json` and `package-lock.json` for the exact installed dependencies and versions.

## User Roles

### Admin
- Manage users and sellers.
- Review seller applications.
- Approve or reject product listings.
- Manage marketplace resources and monitor transactions where implemented.

### User (Buyer)
- Browse and search approved listings.
- Purchase products through the available checkout flow.
- Manage orders and wishlist.
- Submit reviews for eligible completed orders.

### Seller
- Apply for seller access.
- Create listings after seller approval.
- Manage products and sales through the seller dashboard.
- Track order status and sales information where implemented.

## Environment Variables

Create a `.env.local` file in the project root.

Example configuration:

```env
NEXT_PUBLIC_API_URL=https://bechedaw-three.vercel.app
NEXT_PUBLIC_BETTER_AUTH_URL=https://bechedaw-client-psi-nine.vercel.app
```

Add any other variables required by the actual frontend source code.

**Security notes:**
- Never expose private API keys or database credentials through `NEXT_PUBLIC_*` variables.
- Keep MongoDB credentials, Stripe secret keys, and Gemini API keys on the server.
- Configure authentication origins and Google OAuth redirect URLs correctly if Google sign-in is enabled.
- Never commit `.env.local` or other files containing secrets.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kmnayeem/Bechedaw-PH-B14-A10-Client.git
```

### 2. Navigate to the project directory

```bash
cd Bechedaw-PH-B14-A10-Client
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create `.env.local` and add the required environment variables.

### 5. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 6. Build for production

```bash
npm run build
npm run start
```

Use the scripts defined in `package.json` if they differ from these examples.

## Authentication and Authorization

The application uses Better Auth for authentication and supports role-based user experiences.

- Users can register and log in.
- Seller accounts require admin approval before selling.
- Protected pages should remain accessible after a valid session is refreshed.
- Role restrictions must also be enforced by the backend API.
- Unauthorized users should not be able to access protected resources by modifying frontend routes.

## Payment Integration

The frontend communicates with the backend to initiate checkout.

- Purchase amounts must be calculated and verified by the backend.
- Payment status must be confirmed server-side.
- Duplicate successful payments must be prevented.
- Private payment credentials must never be exposed in frontend code.

## AI Shopping Assistant

Bechedaw Assistant is designed to help users discover suitable products, understand product conditions, and learn about marketplace features.

AI requests should be processed by the backend. The assistant must use actual marketplace data and must not invent product listings, prices, or availability.

## Test Credentials

Replace the following placeholders with working demo credentials before submitting the assignment.

| Role | Email | Password |
|---|---|---|
| Admin | ADD_ADMIN_EMAIL | ADD_ADMIN_PASSWORD |
| Approved Seller | ADD_APPROVED_SELLER_EMAIL | ADD_APPROVED_SELLER_PASSWORD |
| Buyer | ADD_BUYER_EMAIL | ADD_BUYER_PASSWORD |

Use dedicated test accounts and verify that all three roles can log in successfully.

## Deployment Checklist

- [ ] The live website loads successfully.
- [ ] Registration and login work in production.
- [ ] Sessions persist after refreshing private routes.
- [ ] Backend CORS and authentication origins are configured correctly.
- [ ] Buyer, seller, and admin permissions work correctly.
- [ ] Seller applications and listing approvals work correctly.
- [ ] Payment processing and server-side verification work correctly.
- [ ] All required environment variables are configured.
- [ ] No private keys or credentials are committed to GitHub.
- [ ] The website works on mobile, tablet, and desktop devices.

## Related Repository

**Backend Repository:** https://github.com/kmnayeem/Bechedaw-PH-B14-A10-Server

## Author

Developed as part of Assignment 10 — Bechedaw.com Community Buy & Sell Marketplace.
