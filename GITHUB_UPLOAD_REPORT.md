# GitHub Upload Report

Audit scope: the complete NovaCart project before its first GitHub push. Paths are relative to the repository root.

## Files and folders to upload

| File/Folder | Upload? | Reason |
|---|---|---|
| `.gitignore` | YES | Excludes credentials, dependencies, generated output, uploads, and local tooling. |
| `API_DOCS.md` | YES | Project API documentation. |
| `GITHUB_UPLOAD_REPORT.md` | YES | Requested file-by-file upload and exclusion report. |
| `README.md` | YES | Setup, feature, and deployment documentation. |
| `package.json` | YES | Root scripts and dependency configuration. |
| `package-lock.json` | YES | Root reproducible dependency installation. |
| `vercel.json` | YES | Full-stack Vercel build, API function, and SPA routing configuration. |
| `api/index.js` | YES | Vercel serverless API entry point. |
| `client/.env.example` | YES | Safe local frontend API URL template; contains no secret. |
| `client/index.html` | YES | Vite HTML entry point. |
| `client/package.json` | YES | Frontend dependencies and build scripts. |
| `client/package-lock.json` | YES | Reproducible frontend dependency installation. |
| `client/postcss.config.js` | YES | Frontend CSS build configuration. |
| `client/tailwind.config.js` | YES | Tailwind theme and content configuration. |
| `client/vite.config.js` | YES | Frontend build and local API proxy configuration. |
| `client/src/App.jsx` | YES | Frontend application root. |
| `client/src/index.css` | YES | Global frontend styles. |
| `client/src/main.jsx` | YES | React application entry point. |
| `client/src/components/admin/AdminLayout.jsx` | YES | Admin dashboard layout. |
| `client/src/components/common/EmptyState.jsx` | YES | Shared empty-state component. |
| `client/src/components/common/Footer.jsx` | YES | Shared storefront footer. |
| `client/src/components/common/Navbar.jsx` | YES | Shared navigation, search, cart, and account controls. |
| `client/src/components/common/ProductCard.jsx` | YES | Shared product listing card. |
| `client/src/components/common/ProtectedRoute.jsx` | YES | Authentication and admin route guards. |
| `client/src/components/common/SkeletonCard.jsx` | YES | Shared product loading placeholder. |
| `client/src/components/common/StarRating.jsx` | YES | Shared rating component. |
| `client/src/components/common/StatusBadge.jsx` | YES | Shared order/payment status component. |
| `client/src/context/AuthContext.jsx` | YES | Frontend authentication/session state. |
| `client/src/context/CartContext.jsx` | YES | Frontend guest and signed-in cart state. |
| `client/src/context/ThemeContext.jsx` | YES | Frontend theme state. |
| `client/src/hooks/useDebounce.js` | YES | Shared search debounce hook. |
| `client/src/layouts/MainLayout.jsx` | YES | Storefront page layout. |
| `client/src/pages/CartPage.jsx` | YES | Shopping cart page. |
| `client/src/pages/CategoriesPage.jsx` | YES | Category listing page. |
| `client/src/pages/CheckoutPage.jsx` | YES | Checkout and payment selection page. |
| `client/src/pages/ForgotPasswordPage.jsx` | YES | Password reset request page. |
| `client/src/pages/HomePage.jsx` | YES | Storefront home page. |
| `client/src/pages/LoginPage.jsx` | YES | Sign-in page. |
| `client/src/pages/MyOrdersPage.jsx` | YES | Customer order history page. |
| `client/src/pages/NotFoundPage.jsx` | YES | Frontend 404 page. |
| `client/src/pages/OrderConfirmationPage.jsx` | YES | Order confirmation page. |
| `client/src/pages/OrderTrackingPage.jsx` | YES | Customer order tracking page. |
| `client/src/pages/ProductDetailsPage.jsx` | YES | Product detail and review page. |
| `client/src/pages/ProfilePage.jsx` | YES | Customer profile and address page. |
| `client/src/pages/RegisterPage.jsx` | YES | Registration page. |
| `client/src/pages/ResetPasswordPage.jsx` | YES | Password reset page. |
| `client/src/pages/ShopPage.jsx` | YES | Product search and catalog page. |
| `client/src/pages/admin/AdminCategoriesPage.jsx` | YES | Admin category management page. |
| `client/src/pages/admin/AdminDashboardPage.jsx` | YES | Admin analytics dashboard. |
| `client/src/pages/admin/AdminOrdersPage.jsx` | YES | Admin order management page. |
| `client/src/pages/admin/AdminProductsPage.jsx` | YES | Admin product and image management page. |
| `client/src/pages/admin/AdminUsersPage.jsx` | YES | Admin user management page. |
| `client/src/routes/AppRoutes.jsx` | YES | Frontend route definitions. |
| `client/src/services/adminService.js` | YES | Admin API client methods. |
| `client/src/services/api.js` | YES | Shared API client and authentication header handling. |
| `client/src/services/authService.js` | YES | Authentication API client methods. |
| `client/src/services/cartService.js` | YES | Cart API client methods. |
| `client/src/services/categoryService.js` | YES | Category API client methods. |
| `client/src/services/orderService.js` | YES | Order and payment API client methods. |
| `client/src/services/productService.js` | YES | Product and review API client methods. |
| `client/src/utils/formatCurrency.js` | YES | Shared currency and date formatting. |
| `server/.env.example` | YES | Safe backend environment template; secrets are blank/placeholders. |
| `server/package.json` | YES | Backend dependencies and scripts. |
| `server/package-lock.json` | YES | Reproducible backend dependency installation. |
| `server/server.js` | YES | Express application, middleware, health route, and API route mounting. |
| `server/config/cloudinary.js` | YES | Cloudinary image storage configuration. |
| `server/config/db.js` | YES | MongoDB connection configuration. |
| `server/controllers/adminController.js` | YES | Admin operations and analytics. |
| `server/controllers/authController.js` | YES | Authentication, profiles, addresses, and password reset. |
| `server/controllers/cartController.js` | YES | Shopping cart operations. |
| `server/controllers/categoryController.js` | YES | Category operations. |
| `server/controllers/orderController.js` | YES | Order creation, retrieval, and cancellation. |
| `server/controllers/paymentController.js` | YES | Razorpay order creation and signature verification. |
| `server/controllers/productController.js` | YES | Product catalog and image handling. |
| `server/controllers/reviewController.js` | YES | Product review operations. |
| `server/middleware/authMiddleware.js` | YES | JWT authentication and admin authorization. |
| `server/middleware/errorMiddleware.js` | YES | API error and not-found handling. |
| `server/middleware/uploadMiddleware.js` | YES | Image upload validation and in-memory multipart handling. |
| `server/middleware/validateMiddleware.js` | YES | Request validation response handling. |
| `server/models/Cart.js` | YES | MongoDB cart model. |
| `server/models/Category.js` | YES | MongoDB category model. |
| `server/models/Order.js` | YES | MongoDB order and payment model. |
| `server/models/Product.js` | YES | MongoDB product model. |
| `server/models/Review.js` | YES | MongoDB review model. |
| `server/models/User.js` | YES | MongoDB user and address model. |
| `server/routes/adminRoutes.js` | YES | Admin API routes. |
| `server/routes/authRoutes.js` | YES | Authentication API routes. |
| `server/routes/cartRoutes.js` | YES | Cart API routes. |
| `server/routes/categoryRoutes.js` | YES | Category API routes. |
| `server/routes/orderRoutes.js` | YES | Order API routes. |
| `server/routes/paymentRoutes.js` | YES | Payment API routes. |
| `server/routes/productRoutes.js` | YES | Product API routes. |
| `server/routes/reviewRoutes.js` | YES | Review API routes. |
| `server/services/emailService.js` | YES | SMTP email delivery service. |
| `server/uploads/.gitkeep` | YES | Preserves the empty local uploads directory; uploaded files are excluded. |
| `server/utils/generateOrderId.js` | YES | Order ID generation helper. |
| `server/utils/generateToken.js` | YES | JWT generation helper. |
| `server/utils/seedData.js` | YES | Optional local seed script; protected against production and requires explicit destructive confirmation. |
| `server/utils/slugify.js` | YES | Shared slug generation helper. |

## Files and folders not to upload

| File/Folder | Upload? | Reason |
|---|---|---|
| `node_modules/` | NO | Installed from the lockfiles during deployment. |
| `server/node_modules/` | NO | Installed from the backend lockfile during deployment. |
| `client/node_modules/` | NO | Installed from the frontend lockfile during deployment. |
| `.env`, `server/.env`, `client/.env` | NO | May contain private credentials; no such files were present during this audit. |
| Other `.env.*` files (except `.env.example` templates) | NO | Local or environment-specific secrets/configuration. |
| `client/dist/` | NO | Generated build output; recreated by `npm run build`. |
| `.vercel/` | NO | Local Vercel project/link metadata; excluded by `.gitignore`. |
| `server/uploads/*` (except `.gitkeep`) | NO | Runtime-uploaded images; local files are not durable deployment assets. |
| `*.log`, `npm-debug.log*` | NO | Debug and runtime logs. |
| `.DS_Store`, `Thumbs.db` | NO | Operating-system metadata. |
| `.vscode/`, `.idea/` | NO | IDE-specific local configuration. |
| Local database files, temporary files, backups, and build caches | NO | Not application source; none were identified in the project inventory. |

## Project-specific handling

- Both lockfiles and all three package manifests are retained; the root Vercel install command installs root, server, and client dependencies.
- `.env.example` files are included because they are templates only. Never copy real `.env` files into Git.
- `client/.env.example` points to localhost for local development. Do not set `VITE_API_URL` in the same-origin Vercel deployment.
- The backend uses in-memory uploads and streams them to Cloudinary on Vercel. Cloudinary credentials are required for persistent production image uploads.
- `server/uploads/.gitkeep` is retained; actual uploaded images are excluded.
- The local seed script is source code, not a deployment hook. It refuses to run in production/Vercel and requires `--allow-destructive` plus separately configured local seed passwords. It must not be run against production data.
- The Vercel project currently has an environment variable named `MONGODB_URI`; the application accepts that as a backward-compatible alias for `MONGO_URI`. Do not expose its value.
