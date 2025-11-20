# MAISON DE SILK - Full-Stack E-Commerce Platform

A luxury silk products e-commerce platform built with Next.js 15, featuring product catalog, shopping cart, bank transfer checkout, order tracking, and admin panel.

## 🚀 Features

### Customer Features
- ✅ Beautiful homepage with featured products
- ✅ Product catalog with category filtering
- ✅ Detailed product pages with image gallery
- ✅ SKU/variant selection (sizes, colors)
- ✅ Shopping cart with quantity management
- ✅ Bank transfer checkout flow
- ✅ Receipt upload functionality
- ✅ Order tracking by order number
- ✅ Responsive mobile-first design

### Admin Features
- ✅ Dashboard with sales statistics
- ✅ Order management with status updates
- ✅ Product listing and management
- ✅ Low stock alerts
- ✅ Revenue tracking
- ✅ Real-time order status updates

### Technical Features
- ✅ PostgreSQL database with Drizzle ORM
- ✅ RESTful API endpoints
- ✅ S3-compatible file storage setup
- ✅ Type-safe with TypeScript
- ✅ Modern UI with Shadcn/UI components
- ✅ Form validation with Zod
- ✅ Toast notifications

## 📋 Prerequisites

- Node.js 18+ or Bun
- PostgreSQL database (or Turso for SQLite)
- AWS S3 bucket (optional, for file uploads)

## 🛠️ Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd maison-de-silk
```

2. **Install dependencies**
```bash
npm install
# or
bun install
```

3. **Set up environment variables**

The `.env` file is already configured with Turso database credentials:

```env
# Database (Turso/SQLite)
TURSO_CONNECTION_URL=libsql://db-21a512fa-a7bc-44ac-bd15-ad7d640ba367-orchids.aws-us-west-2.turso.io
TURSO_AUTH_TOKEN=<your_token_here>

# AWS S3 (Optional - for file uploads)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Start the development server**
```bash
npm run dev
# or
bun dev
```

5. **Open your browser**
```
http://localhost:3000
```

## 📁 Project Structure

```
maison-de-silk/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── admin/               # Admin panel pages
│   │   ├── cart/               # Shopping cart
│   │   ├── category/[slug]/    # Category pages
│   │   ├── checkout/           # Checkout flow
│   │   ├── order-confirmation/ # Order confirmation
│   │   ├── products/[slug]/    # Product detail pages
│   │   ├── track-order/        # Order tracking
│   │   └── api/                # API routes
│   ├── components/             # React components
│   ├── db/                     # Database & seeds
│   ├── hooks/                  # Custom React hooks
│   └── lib/                    # Utility libraries
└── public/                     # Static assets
```

## 🗄️ Database Schema

- **users** - Customer and admin accounts
- **categories** - Product categories
- **products** - Product information
- **productMedia** - Product images/videos
- **skus** - Product variants (sizes, colors, prices)
- **orders** - Customer orders
- **orderItems** - Individual items in orders
- **orderReceipts** - Payment receipt uploads

## 🔌 Key API Endpoints

- `GET /api/products` - List products
- `GET /api/products/[slug]` - Product details
- `GET /api/categories` - List categories
- `POST /api/orders` - Create order
- `GET /api/orders?orderNumber=[number]` - Track order
- `PATCH /api/orders/[id]/status` - Update order status
- `GET /api/admin/stats` - Dashboard statistics

## 🧪 Sample Data

Pre-seeded with:
- 5 product categories
- 18 luxury silk products
- 70+ product variants (SKUs)
- 12 sample orders
- 8 sample users (2 admins, 6 customers)

## 🚢 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

## 📧 Future Enhancements

- Email notifications (Resend/Nodemailer)
- Authentication (NextAuth.js/Clerk)
- File upload to S3
- CSV export functionality
- Advanced product filtering

---

Built with Next.js 15, Shadcn/UI, and Drizzle ORM