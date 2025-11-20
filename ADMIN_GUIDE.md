# 🎉 Admin Guide for Maison de Silk

## 🔐 **NEW: Secure Admin Access (Updated!)**

Your admin panel now uses **secure authentication** instead of passwords. This is much safer!

---

## 🚀 How to Access Admin Panel

### **Step 1: Register Your Account** (First Time Only)
1. Go to: **http://localhost:3000/register** (or `/register` on your live site)
2. Fill in your details:
   - **Name:** Your full name
   - **Email:** Your email address
   - **Phone:** Your phone number
   - **Password:** Create a strong password
3. Accept Terms & Conditions
4. Click "Create Account"

### **Step 2: Set Up Admin Access** (First Time Only)
1. After registration, go to: **http://localhost:3000/admin** or **http://localhost:3000/admin/login**
2. You'll see "First-Time Admin Setup" screen
3. Click **"Set Up Admin Access"**
4. Review your account details
5. Click **"Grant Admin Access"**
6. You're now an admin! 🎉

### **Step 3: Login to Admin Panel** (Every Time)
1. Go to: **http://localhost:3000/admin**
2. If not logged in, click "Sign In to Continue"
3. Login with your email and password
4. You'll be automatically taken to the admin dashboard

---

## 🌐 Admin Panel URL

**Local Development:**
- http://localhost:3000/admin

**After Deployment:**
- Vercel: `https://your-site.vercel.app/admin`
- Netlify: `https://your-site.netlify.app/admin`
- Custom domain: `https://maisondesilk.com/admin`

---

## 🔒 Security Features

✅ **Role-Based Access** - Only users with admin role can access the panel
✅ **Session Management** - Secure authentication using better-auth
✅ **First-User Protection** - Only the first registered user can become admin
✅ **No More Passwords** - No hardcoded passwords in code files

**Why is this better?**
- Your old system used localStorage which anyone could bypass
- New system uses database roles and secure sessions
- Can't be hacked by typing commands in browser console
- Industry-standard security practices

---

## 💳 How to Update Your Bank Account & Contact Info

### Step 1: Go to Settings
After logging in to admin, click **"Settings"** in the top navigation bar.

### Step 2: Update Your Information
You'll see a simple form with these fields:

**Bank Account Details:**
- **Bank Name** - e.g., "First Bank of Nigeria", "GTBank", "Access Bank"
- **Account Name** - The name on your bank account (e.g., "Maison de Silk")
- **Account Number** - Your bank account number (e.g., "0123456789")

**Contact Information:**
- **Phone Number** - Your business phone (e.g., "+234 XXX XXX XXXX")
- **Email Address** - Your business email (e.g., "contact@maisondesilk.com")

### Step 3: Click "Save Settings"
After filling in your information, click the **"Save Settings"** button.

**✅ Done!** Your bank details will now automatically show up on the checkout page when customers buy from your store.

---

## 🛒 How the Payment System Works

### For You (Store Owner):
1. Customer places an order on your website
2. Customer sees YOUR bank account details on the checkout page
3. Customer transfers money to YOUR bank account
4. Customer uploads screenshot of the bank transfer receipt
5. You check your bank account to confirm you received the money
6. You go to **Admin → Orders** and mark the payment as verified
7. Ship the product!

### For Customers:
1. Add products to cart
2. Go to checkout
3. See your bank details
4. Transfer money to your account
5. Upload payment receipt
6. Wait for confirmation

**Super Simple!** No complicated payment processors needed.

---

## 🎯 What You Can Do in Admin Panel

### Dashboard (Home)
- See total revenue
- View total orders
- Check total products
- See customer count
- View recent orders
- Get low stock alerts

### Orders Page
- View all orders
- Search orders by order number, customer name, or email
- Filter orders by status (Pending, Payment Submitted, Verified, etc.)
- Click on an order to see details
- Update order status
- Mark payments as verified after you receive the money
- View customer information and delivery address

### Products Page
- View all your products
- See product details
- Delete products (if needed)

### Settings Page
- Update your bank account details
- Update your phone number
- Update your email address
- Changes take effect immediately!

---

## 🔐 Managing Admin Access

### Who Can Be Admin?
**Only the first registered user can become admin through the setup process.**

This is a security feature to prevent unauthorized users from gaining admin access.

### What If I Need Multiple Admins?
If you need to add more admins later, you'll need to manually update the database:
1. Click "Database Studio" tab at the top right
2. Go to the `user` table
3. Find the user you want to make admin
4. Change their `role` from `customer` to `admin`
5. That user now has admin access!

### How to Remove Admin Access?
1. Go to "Database Studio"
2. Find the user in the `user` table
3. Change their `role` from `admin` to `customer`
4. They no longer have admin access

---

## 📱 How to Add New Products

**Option 1: Use the Database Studio** (Current Method)
1. Look at the top right of your screen
2. Click the "Database Studio" tab (next to Analytics)
3. You can add, edit, and manage products directly there

**Option 2: Product Management UI** (Coming Soon!)
We're building a user-friendly form in the admin panel where you can:
- Add new products with a simple form
- Upload images with drag-and-drop
- Create product variants (sizes, colors, etc.)
- Set prices and stock
- Publish/unpublish products

**Want this now?** Just ask: "Add product management to admin panel"

---

## ❓ Common Questions

**Q: Where is my admin panel?**
A: Go to http://localhost:3000/admin (or `/admin` on your live site)

**Q: How do I become admin?**
A: 
1. Register an account at `/register`
2. Go to `/admin/login`
3. Click "Set Up Admin Access"
4. Follow the prompts

**Q: I already have an account. How do I get admin access?**
A: Go to `/admin/login`. If you're the first user, you'll see the setup option. If not, an admin already exists.

**Q: Can I change my admin password?**
A: Yes! Your admin account uses the same login as your regular account. To change password, you'll need to use the "forgot password" feature (coming soon) or update it directly in the database.

**Q: How do I change my bank account?**
A: Admin Panel → Settings → Update Bank Account Details → Save

**Q: Can customers see my bank details?**
A: Yes, but ONLY when they're checking out. This is how they know where to send payment.

**Q: How do I confirm a payment?**
A: 
1. Check your actual bank account to confirm you received the money
2. Go to Admin → Orders
3. Find the order
4. Change status to "PAYMENT_VERIFIED"
5. Then change to "PROCESSING" → "SHIPPED" → "DELIVERED"

**Q: What if I forget I'm logged in as admin?**
A: Look at the top right of any page. If you see the admin menu or your name, you're logged in.

**Q: How do I log out?**
A: Click your name/user icon in the top right → "Sign Out"

---

## 🔄 Logging In and Out

### To Log In:
1. Go to `/admin`
2. If not logged in, click "Sign In to Continue"
3. Enter your email and password
4. You'll be taken to the admin dashboard

### To Log Out:
1. Click the **"Logout"** button in the top right of the admin panel
2. Or go to the main site header and click your user menu → "Sign Out"

### Staying Logged In:
- Your session will stay active for 7 days
- You can close the browser and come back later
- You'll stay logged in automatically

---

## 🎊 You're All Set!

Your admin panel is ready to use! Here's what to do next:

1. ✅ Register your account at `/register`
2. ✅ Set up admin access at `/admin/login`
3. ✅ Update your bank details in Settings
4. ✅ Add products (via Database Studio or wait for Product Management UI)
5. ✅ Start selling!

**Need help?** Just ask! We're here to make this super simple for you. 😊

---

## 📞 Quick Links

- **Admin Panel:** http://localhost:3000/admin
- **Register Account:** http://localhost:3000/register
- **Login:** http://localhost:3000/login
- **Store Homepage:** http://localhost:3000
- **Database Studio:** Click tab at top right of this page

**Happy Selling! 🎉**