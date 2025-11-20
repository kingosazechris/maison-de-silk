# Deployment Guide - MAISON DE SILK

This guide covers deploying the MAISON DE SILK e-commerce platform to various hosting providers.

## 🚀 Quick Deploy Options

### Option 1: Vercel (Recommended)

Vercel provides the easiest deployment for Next.js applications.

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Configure environment variables (see below)
   - Click "Deploy"

3. **Environment Variables**
Add these in Vercel dashboard under Settings > Environment Variables:

```
TURSO_CONNECTION_URL=your_turso_url
TURSO_AUTH_TOKEN=your_turso_token
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_S3_BUCKET=your_bucket_name
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

### Option 2: Docker Deployment

Deploy using Docker on any platform (AWS, DigitalOcean, etc.)

1. **Build Docker Image**
```bash
docker build -t maison-de-silk .
```

2. **Run Container**
```bash
docker run -d \
  -p 3000:3000 \
  -e TURSO_CONNECTION_URL="your_url" \
  -e TURSO_AUTH_TOKEN="your_token" \
  -e NEXT_PUBLIC_APP_URL="https://yourdomain.com" \
  --name maison-de-silk \
  maison-de-silk
```

3. **Using Docker Compose**

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env.production
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

### Option 3: AWS EC2

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS
   - t3.small or larger
   - Open ports 22, 80, 443

2. **Install Dependencies**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2
```

3. **Deploy Application**
```bash
# Clone repository
git clone <your-repo> /var/www/maison-de-silk
cd /var/www/maison-de-silk

# Install dependencies
npm install

# Build application
npm run build

# Start with PM2
pm2 start npm --name "maison-de-silk" -- start
pm2 save
pm2 startup
```

4. **Setup Nginx Reverse Proxy**
```bash
sudo apt install nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/maison-de-silk
```

Add:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/maison-de-silk /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

5. **Setup SSL with Certbot**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 🗄️ Database Setup

### Using Turso (Recommended)

The project is already configured with Turso. No additional setup needed.

### Using PostgreSQL

If you prefer PostgreSQL:

1. **Update dependencies**
```bash
npm install @neondatabase/serverless
# or for regular PostgreSQL
npm install pg
```

2. **Update drizzle.config.ts**
```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

3. **Update DATABASE_URL in .env**
```
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

## 📦 S3 File Upload Setup

### AWS S3

1. **Create S3 Bucket**
   - Go to AWS S3 Console
   - Create new bucket
   - Enable public access for uploaded files
   - Set CORS policy:

```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
        "AllowedOrigins": ["*"],
        "ExposeHeaders": ["ETag"]
    }
]
```

2. **Create IAM User**
   - Create user with programmatic access
   - Attach policy: `AmazonS3FullAccess`
   - Save access key and secret

3. **Update Environment Variables**
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name
```

## 📧 Email Setup (Optional)

### Using Resend

1. **Install Resend**
```bash
npm install resend
```

2. **Get API Key**
   - Sign up at [resend.com](https://resend.com)
   - Get API key from dashboard

3. **Add to Environment**
```env
RESEND_API_KEY=re_xxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com
```

4. **Create Email Service**
Create `src/lib/email.ts`:
```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmation(
  to: string,
  orderNumber: string,
  orderDetails: any
) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to,
    subject: `Order Confirmation - ${orderNumber}`,
    html: `<p>Your order ${orderNumber} has been received...</p>`,
  });
}
```

## 🔐 Security Checklist

Before going to production:

- [ ] Change all default credentials
- [ ] Enable HTTPS/SSL
- [ ] Set secure environment variables
- [ ] Enable CORS restrictions
- [ ] Add rate limiting
- [ ] Implement proper authentication
- [ ] Enable database backups
- [ ] Set up monitoring and logging
- [ ] Review and restrict S3 bucket permissions
- [ ] Add Content Security Policy headers

## 📊 Monitoring

### Basic Health Check

Add to `src/app/api/health/route.ts`:
```typescript
export async function GET() {
  return Response.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}
```

### Recommended Tools
- **Vercel Analytics** - Built-in for Vercel deployments
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Uptime Robot** - Uptime monitoring

## 🔄 CI/CD Pipeline

Example GitHub Actions workflow (`.github/workflows/deploy.yml`):

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🆘 Troubleshooting

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Clear node modules
rm -rf node_modules package-lock.json
npm install
```

### Database Connection Issues
- Verify connection URL format
- Check firewall rules
- Ensure database is running
- Verify credentials

### Environment Variables Not Loading
- Check variable names (case-sensitive)
- Restart server after changes
- Use NEXT_PUBLIC_ prefix for client-side variables

## 📞 Support

For deployment issues:
- Check Next.js documentation
- Review Vercel/AWS documentation
- Open GitHub issue
- Contact support@maisondesilk.com

---

**Production Checklist:**
- [ ] Environment variables configured
- [ ] Database migrated and seeded
- [ ] SSL certificate installed
- [ ] Custom domain configured
- [ ] Email service setup
- [ ] File upload working
- [ ] Admin panel accessible
- [ ] Test complete checkout flow
- [ ] Monitor error logs
- [ ] Set up backups
