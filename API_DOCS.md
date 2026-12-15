# NovaCart REST API Documentation

Base URL: `http://localhost:5050/api`

Protected endpoints require header:
`Authorization: Bearer <jwt_token>`

## Authentication (`/api/auth`)
- `POST /auth/register` — Register a new user
- `POST /auth/login` — Authenticate and receive JWT
- `POST /auth/forgot-password` — Request password reset token
- `PUT /auth/reset-password/:token` — Reset password with token
- `GET /auth/profile` *(Private)* — Get current user profile
- `PUT /auth/profile` *(Private)* — Update name, email, phone, avatar
- `PUT /auth/password` *(Private)* — Change password
- `POST /auth/addresses` *(Private)* — Add shipping address
- `DELETE /auth/addresses/:addressId` *(Private)* — Delete shipping address

## Categories (`/api/categories`)
- `GET /categories` — List active categories with product counts
- `GET /categories/:idOrSlug` — Get single category
- `POST /categories` *(Admin)* — Create category
- `PUT /categories/:id` *(Admin)* — Update category
- `DELETE /categories/:id` *(Admin)* — Delete category (if no products linked)

## Products (`/api/products`)
- `GET /products` — Query params: `search`, `category`, `subcategory`, `minPrice`, `maxPrice`, `inStock`, `featured`, `sort` (`newest`, `popular`, `price_asc`, `price_desc`, `rating`), `page`, `limit`
- `GET /products/:idOrSlug` — Get product details
- `POST /products` *(Admin, multipart/form-data)* — Create product with up to 5 images
- `PUT /products/:id` *(Admin, multipart/form-data)* — Update product
- `DELETE /products/:id` *(Admin)* — Delete product

## Reviews (`/api/reviews`)
- `GET /reviews/:productId` — List product reviews
- `POST /reviews/:productId` *(Private)* — Create or update review
- `DELETE /reviews/item/:reviewId` *(Private)* — Delete review

## Shopping Cart (`/api/cart`)
- `GET /cart` *(Private)* — Get user's cart & calculated subtotal
- `POST /cart/items` *(Private)* — Add item `{ productId, quantity }`
- `PUT /cart/items/:productId` *(Private)* — Update quantity
- `DELETE /cart/items/:productId` *(Private)* — Remove item
- `DELETE /cart` *(Private)* — Clear cart
- `POST /cart/merge` *(Private)* — Merge guest cart items on login

## Orders & Payments (`/api/orders`, `/api/payments`)
- `POST /orders` *(Private)* — Place order (COD) with server-side price & stock checks
- `GET /orders/my-orders` *(Private)* — List logged-in user's orders
- `GET /orders/:id` *(Private)* — Get order by `_id` or `orderId`
- `PUT /orders/:id/cancel` *(Private)* — Cancel order (when `Order Placed`, `Confirmed`, or `Processing`)
- `POST /payments/razorpay/create-order` *(Private)* — Create Razorpay order
- `POST /payments/razorpay/verify` *(Private)* — Verify HMAC-SHA256 signature and create paid order

## Admin (`/api/admin`)
- `GET /admin/analytics` *(Admin)* — Revenue, orders, customers, products, recent orders, best sellers, low-stock alerts
- `GET /admin/orders` *(Admin)* — Paginated orders with status/search filters
- `PUT /admin/orders/:id/status` *(Admin)* — Update order status & append timeline entry
- `GET /admin/users` *(Admin)* — List users
- `PUT /admin/users/:id` *(Admin)* — Update user `role` or `isActive`
