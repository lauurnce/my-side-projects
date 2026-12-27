# Ukay Shop

Online ukay-ukay shop ordering system. Final project for COMP 018, Database Administration, by Group 14.

**Live site: https://web-production-8fb936b4.up.railway.app**

![The shop page with the category chips and the first row of pieces](docs/screenshots/shop.jpeg)

Customers browse secondhand pieces, fill a cart and check out. Admins manage products, confirm payments and move orders through their statuses. The MySQL database in `database/ukay_shop_db.sql` is the source of truth: the app is scaffolded from it and uses its views, stored procedures and triggers as they are.

## The pieces

Seventy pieces across seven categories, most with a single one in stock.

<table>
  <tr>
    <td><img src="src/UkayShop.Api/wwwroot/images/p01.jpg" width="200" alt="Camel Suede Jacket"></td>
    <td><img src="src/UkayShop.Api/wwwroot/images/p02.jpg" width="200" alt="Brown Knit Polo"></td>
    <td><img src="src/UkayShop.Api/wwwroot/images/p06.jpg" width="200" alt="Grey Wool Mini Skirt"></td>
    <td><img src="src/UkayShop.Api/wwwroot/images/p09.jpg" width="200" alt="Black Leather Knee Boots"></td>
  </tr>
  <tr>
    <td>Camel Suede Jacket<br>₱450.00</td>
    <td>Brown Knit Polo<br>₱120.00</td>
    <td>Grey Wool Mini Skirt<br>₱320.00</td>
    <td>Black Leather Knee Boots<br>₱650.00</td>
  </tr>
  <tr>
    <td><img src="src/UkayShop.Api/wwwroot/images/p13.jpg" width="200" alt="Brown Canvas Tote Bag"></td>
    <td><img src="src/UkayShop.Api/wwwroot/images/p23.jpg" width="200" alt="Plaid Wool Scarf"></td>
    <td><img src="src/UkayShop.Api/wwwroot/images/p46.jpg" width="200" alt="Cream Court Sneakers"></td>
    <td><img src="src/UkayShop.Api/wwwroot/images/p58.jpg" width="200" alt="Olive Corduroy Jacket"></td>
  </tr>
  <tr>
    <td>Brown Canvas Tote Bag<br>₱90.00</td>
    <td>Plaid Wool Scarf<br>₱180.00</td>
    <td>Cream Court Sneakers<br>₱450.00</td>
    <td>Olive Corduroy Jacket<br>₱480.00</td>
  </tr>
</table>

| Tops | Bottoms | Dresses | Outerwear | Shoes | Bags | Accessories |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 9 | 2 | 6 | 20 | 5 | 18 |

The photos are stand-ins cropped from reference pictures, and the names, sizes and prices of the added pieces are made up for the demo.

## A walk through the app

### Cart and checkout

The cart lives in the browser. Checkout takes a shipping address and a payment method, then places the order in one database transaction.

![The cart with three pieces and the checkout form](docs/screenshots/cart.jpeg)

### My orders

A customer sees their own orders, read through the `GetOrdersByCustomer` stored procedure, with the items and payment of the one they pick.

![The my orders page with one order opened](docs/screenshots/orders.jpeg)

### Admin

Admins add, edit and delete products, confirm payments and move each order forward one status at a time.

![The admin product table](docs/screenshots/admin-products.jpeg)

![The admin order table with the actions each order allows](docs/screenshots/admin-orders.jpeg)

### On a phone

The grid drops to two columns and nothing scrolls sideways.

<img src="docs/screenshots/shop-mobile.jpeg" width="320" alt="The shop page on a phone">

## Design

The look is a flat-lay catalogue: every piece sits in a square frame on a warm paper background, with square corners and no shadows or gradients.

![The palette as six flat blocks](docs/screenshots/palette.png)

| Colour | Hex | Used for |
| --- | --- | --- |
| Paper | `#f6f2ec` | Page background |
| Backdrop | `#e7e1d7` | Photo frames |
| Ink | `#2b2825` | Text and outlines |
| Sage | `#5e6a52` | Primary buttons and the active category |
| Taupe | `#75604d` | Links and the last-piece label |
| Alert | `#a8442b` | Error borders |

| Typeface | Used for |
| --- | --- |
| Archivo | Headings and product names |
| Inter | Body text, forms and buttons |
| IBM Plex Mono | Piece numbers, stock labels and table headings |

All of it is one stylesheet, `src/UkayShop.Api/wwwroot/css/styles.css`, with no CSS library.

## Stack

- ASP.NET Core Web API on .NET 10, controllers, cookie authentication
- Entity Framework Core 9, database-first, with Pomelo.EntityFrameworkCore.MySql 9.0.0
- MariaDB 10.4 from XAMPP locally, MySQL on the hosted site
- Plain HTML, CSS and JavaScript modules served from `wwwroot`

## Run it locally

### Prerequisites

- .NET SDK 10.0
- XAMPP with MySQL (MariaDB) running on `localhost:3306`, user `root`, empty password

If your `root` account has a password, put it in the `Default` connection string in `src/UkayShop.Api/appsettings.Development.json`.

Teammates on Windows: follow [docs/SETUP-WINDOWS-XAMPP.md](docs/SETUP-WINDOWS-XAMPP.md), then import `database/product_photos.sql` the same way as the first file.

### Database import

From this folder, with MySQL started in XAMPP:

```bash
/Applications/XAMPP/xamppfiles/bin/mysql -u root < database/ukay_shop_db.sql
/Applications/XAMPP/xamppfiles/bin/mysql -u root < database/product_photos.sql
```

The first script creates `ukay_shop_db` with 7 tables, 2 views, 2 stored procedures, 2 triggers and the sample data. The second renames the first 16 products to match their photos and adds the other 54. The first script does not drop anything, so to start over run `DROP DATABASE ukay_shop_db;` first.

### Start the app

```bash
dotnet run --project src/UkayShop.Api
```

Open http://localhost:5025.

### Demo accounts

The sample users in the script keep their original hashes and cannot log in. Create two accounts of your own:

1. Open http://localhost:5025/register.html and register `admin@ukayshop.test` with a password of at least 8 characters.
2. Log out and register `customer@ukayshop.test` the same way.
3. Promote the first one to Admin:

```bash
/Applications/XAMPP/xamppfiles/bin/mysql -u root ukay_shop_db < database/demo_accounts.sql
```

4. Log in again as `admin@ukayshop.test`. The Admin link appears in the navigation.

Every new registration is a Customer. `demo_accounts.sql` is the only way an account becomes Admin.

## Pages

| Page | Who | What it does |
| --- | --- | --- |
| `index.html` | Everyone | Catalog with category filter, search and add to cart |
| `register.html`, `login.html` | Everyone | Create an account and sign in |
| `cart.html` | Everyone, checkout for customers | Cart kept in the browser, quantity edit, checkout form |
| `orders.html` | Customers | Own orders with items and payment |
| `admin.html` | Admins | Product create, edit and delete; payment confirmation and order status |

## Endpoints

Errors are returned as ProblemDetails. Validation errors are 400 with the field messages.

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | 200 with the product count |
| GET | `/api/categories` | Public | 200 with all categories |
| GET | `/api/products` | Public | 200, optional `categoryId` and `search` |
| GET | `/api/products/{id}` | Public | 200 or 404 |
| POST | `/api/products` | Admin | 201 with Location |
| PUT | `/api/products/{id}` | Admin | 204 or 404 |
| DELETE | `/api/products/{id}` | Admin | 204, 404, or 409 when the product is in an order |
| POST | `/api/auth/register` | Public | 201, or 409 when the email exists |
| POST | `/api/auth/login` | Public | 200 and the session cookie, or 401 |
| POST | `/api/auth/logout` | Public | 204 |
| GET | `/api/auth/me` | Signed in | 200 with id, name, email and role, or 401 |
| POST | `/api/orders` | Customer | 201 with Location, or 409 when stock is not enough |
| GET | `/api/orders/mine` | Customer | 200, from the `GetOrdersByCustomer` procedure |
| GET | `/api/orders` | Admin | 200, from the `Order_Summary` view, optional `status` |
| GET | `/api/orders/{id}` | Owner or admin | 200 with items and payment, otherwise 404 |
| POST | `/api/orders/{id}/confirm-payment` | Admin | 204, or 409 from the `ConfirmPayment` procedure |
| PATCH | `/api/orders/{id}/status` | Admin | 204, or 409 for a move that is not allowed |

Allowed status moves: Confirmed to Shipped, Shipped to Delivered, and Pending or Confirmed to Cancelled. Pending becomes Confirmed only through confirm-payment.

`src/UkayShop.Api/UkayShop.Api.http` has ready requests for the public catalog endpoints.

## How the database is used

- Checkout runs in one transaction: it locks the product rows with `SELECT ... FOR UPDATE`, inserts the order and its items, deducts stock and inserts the payment. Any failure rolls everything back.
- The `Before_Order_Item_Insert` trigger is the last guard on stock. Its error is returned as 409.
- The `After_Order_Status_Update` trigger writes `Order_Status_Log`. The app never writes to that table.
- Cancelling an order does not return its stock.

## Layout

```
UkayShop.sln
Dockerfile
database/            ukay_shop_db.sql, product_photos.sql, demo_accounts.sql
docs/                Windows setup, architecture diagram, deployment guide, screenshots
src/UkayShop.Api/    Controllers, Data, Dtos, Models/Entities, Services, wwwroot
```

The files in `Models/Entities` and `Data/UkayShopDbContext.cs` are scaffolded from the database and are not edited by hand. See [docs/architecture.md](docs/architecture.md) for how the parts connect, [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the hosted site, and [HANDOFF.md](HANDOFF.md) for the project status.
